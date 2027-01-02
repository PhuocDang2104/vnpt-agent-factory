from contextlib import contextmanager
from datetime import UTC, datetime
from hashlib import sha256
import json
import secrets
from uuid import UUID, uuid4

from sqlalchemy import Engine, text

from factory.adapters.sql.report_review import ReportStore, guard_reports
from factory.application.ports.studio import (
    PROCUREMENT, SESSION, SUPPLIER, Capacity, Change, Conflict, Expired, SupplierConfig, SupplierInsights, TrackerCommand,
)
from factory.application.services.supplier import advance, due, idle, protect_saved_drafts
from factory.application.services.edit_batch import SESSION_KEY, VerifiedEdits, verify_effect
from factory.application.services.skill_registry import TRACKER_PARAMETERS
from factory.domain.manual_register import valid_entries
from factory.application.services import mortgage
from factory.domain.mortgage import DESK as MORTGAGE


def fingerprint(value: str) -> str:
    return sha256(value.encode()).hexdigest()


class PgStudio(ReportStore):
    def __init__(self, engine: Engine, insights: SupplierInsights | None = None, *, edits: VerifiedEdits | None = None):
        self.engine = engine
        self.insights = insights
        self.edits = edits

    def issue(self, username: str, sandbox: UUID | None) -> str:
        token = secrets.token_urlsafe(32)
        account = f"qa:{sandbox}:{username}" if sandbox else username
        with self.engine.begin() as db:
            db.execute(text("DELETE FROM shared.login WHERE expires_at <= now()"))
            db.execute(text("DELETE FROM shared.workspace WHERE expires_at <= now()"))
            db.execute(text("""
                INSERT INTO shared.workspace(account, expires_at)
                VALUES (:account, CASE WHEN :qa THEN now()+interval '24 hours' END)
                ON CONFLICT (account) DO NOTHING
            """), {"account": account, "qa": bool(sandbox)})
            db.execute(text("""
                INSERT INTO shared.login(fingerprint,account,username,expires_at)
                VALUES (:key,:account,:name,now()+CASE WHEN :qa THEN interval '12 hours' ELSE :session END)
            """), {"key": fingerprint(token), "account": account, "name": username, "qa": bool(sandbox),
                  "session": SESSION})
        return token

    def revoke(self, token: str):
        with self.engine.begin() as db:
            db.execute(text("DELETE FROM shared.login WHERE fingerprint=:key"), {"key": fingerprint(token)})

    @contextmanager
    def transaction(self, username: str, token: str, *, write=False):
        with self.engine.begin() as db:
            account = db.scalar(text("""
                SELECT account FROM shared.login
                WHERE fingerprint=:key AND username=:name AND expires_at>now()
            """), {"key": fingerprint(token), "name": username})
            if not account:
                raise Expired()
            db.execute(text("SELECT set_config('atoms.account',:account,true)"), {"account": account})
            lock = " FOR UPDATE" if write else " FOR SHARE"
            version = db.scalar(text("""
                SELECT version FROM shared.workspace
                WHERE account=:account AND (expires_at IS NULL OR expires_at>now())
            """ + lock), {"account": account})
            if version is None:
                raise Expired()
            yield db, account, version

    def authenticate(self, username: str, token: str) -> None:
        # Check both the login and its workspace without reading any shared items or receipts.
        with self.transaction(username, token):
            pass

    def calls(self, username: str, token: str) -> list[dict]:
        with self.transaction(username, token) as (db, _, _):
            return [dict(row) for row in db.execute(text("""
                SELECT reference, topic, transcript, audio IS NOT NULL AS playable
                FROM shared.training_call WHERE owner=:name ORDER BY reference DESC LIMIT 30
            """), {"name": username}).mappings()]

    def audio(self, username: str, token: str, reference: str) -> bytes | None:
        with self.transaction(username, token) as (db, _, _):
            return db.scalar(text("""
                SELECT audio FROM shared.training_call WHERE owner=:name AND reference=:reference
            """), {"name": username, "reference": reference})

    def read(self, username: str, token: str, since: int):
        with self.transaction(username, token) as (db, account, version):
            if since == version:
                return None
            params = {"account": account}
            items = dict(db.execute(text("""
                SELECT key,body FROM shared.item
                WHERE account=:account
                  AND key NOT LIKE 'report:%'
                  AND key NOT IN ('session:acb-sourcing', 'desk:acb-sourcing', 'flow:acb-sourcing')
                ORDER BY key
            """), params).all())
            if "tracker" in items:
                protect_saved_drafts(items["tracker"])
            history = {}
            for desk, receipt in db.execute(text("""
                SELECT desk,body FROM shared.run WHERE account=:account ORDER BY id DESC
            """), params):
                history.setdefault(desk, []).append(receipt)
            return {"version": version, "items": items, "history": history}

    @staticmethod
    def _delete_agent(db, p, desk):
        p = {**p, "desk": desk, "supplier": desk == SUPPLIER, "mortgage": desk == MORTGAGE}
        if not db.scalar(text("""
            SELECT EXISTS(SELECT 1 FROM shared.item WHERE account=:account AND key='session:'||:desk)
        """), p):
            raise Conflict()
        if db.scalar(text("""
            SELECT EXISTS(SELECT 1 FROM shared.item WHERE account=:account AND
              ((key='desk:'||:desk AND body->>'pendingReview' IS NOT NULL)
               OR (:mortgage AND key='mortgage' AND body->>'phase' IN ('review','drafts'))
               OR (:supplier AND key='tracker' AND body->>'phase' IN ('checkpoint','review','drafts'))))
        """), p):
            raise Conflict()
        db.execute(text("""
            DELETE FROM shared.item WHERE account=:account AND (
              key IN ('desk:'||:desk,'flow:'||:desk,'session:'||:desk,'report:'||:desk)
              OR (split_part(key,':',1)='rows' AND split_part(key,':',2)=:desk)
              OR (:mortgage AND key='mortgage')
              OR (:supplier AND key IN ('supplierConfig','supplierPositions','tracker','trackerEdit')))
        """), p)
        db.execute(text("DELETE FROM shared.run WHERE account=:account AND desk=:desk"), p)
        db.execute(text("""
            UPDATE shared.item SET body=jsonb_set(body,'{settings,next}','""'),version=:version,updated_at=now()
            WHERE account=:account AND key LIKE 'desk:%' AND body#>>'{settings,next}'=:desk
        """), p)
        db.execute(text("""
            UPDATE shared.item SET body=body-CAST(:desk AS text),version=:version,updated_at=now()
            WHERE account=:account AND key='layout' AND jsonb_exists(body,:desk)
        """), p)
        db.execute(text("""
            INSERT INTO shared.item(account,key,body,version) VALUES (:account,'deleted:'||:desk,'true',:version)
        """), p)

    @staticmethod
    def _edit_items(db, account):
        return dict(db.execute(text("""
            SELECT key,body FROM shared.item
            WHERE account=:account AND key IN ('supplierConfig','tracker','trackerEdit',:session)
        """), {"account": account, "session": SESSION_KEY}).all())

    def commit(self, username: str, token: str, change: Change) -> int:
        # Keep the original byte representation for legacy retries. A confirmed edit
        # additionally belongs to the exact login that reviewed it.
        body_hash = fingerprint((token if change.proposalRef else "") + change.model_dump_json())
        with self.transaction(username, token, write=True) as (db, account, version):
            p = {"account": account, "id": change.id, "fingerprint": body_hash, "version": version + 1}
            previous = db.execute(text("""
                SELECT version,fingerprint FROM shared.mutation WHERE account=:account AND id=:id
            """), p).first()
            if previous:
                if previous.fingerprint != body_hash:
                    raise Conflict()
                return previous.version
            if version != change.base:
                raise Conflict()
            guard_reports(db, account, change)
            deleted = set(db.scalars(text("""
                SELECT split_part(key,':',2) FROM shared.item WHERE account=:account AND key LIKE 'deleted:%'
            """), p))
            if change.deleteDesk:
                self._delete_agent(db, p, change.deleteDesk)
            for key, body in change.items.items():
                if (':' in key and key.split(':')[1] in deleted
                        or key.startswith("desk:") and body["settings"]["next"] in deleted
                        or key in {"supplierConfig", "supplierPositions"} and SUPPLIER in deleted):
                    raise Conflict()
            if any(r.desk in deleted or r.receipt.next in deleted for r in change.runs):
                raise Conflict()
            writes = change.items
            if self.edits and SESSION_KEY in change.items:
                # Session writes may revise notes, but only a confirmed proposal
                # can create, drop or replace the record of a setting.
                def facts(session):
                    versions = session.get("versions") or [{}]
                    return json.dumps((versions[-1].get("intent") or {}).get("parameterFacts", {}), sort_keys=True)

                saved = self._edit_items(db, account).get(SESSION_KEY, {})
                if facts(saved) != facts(change.items[SESSION_KEY]):
                    raise Conflict()
            if change.proposalRef:
                if not self.edits or SUPPLIER in deleted:
                    raise Conflict()
                before = self._edit_items(db, account)
                writes = self.edits.commit_edit(username, token, before, version, change)
            elif "supplierConfig" in change.items:
                if username != PROCUREMENT:
                    raise Conflict()
                if self.edits:
                    current = self._edit_items(db, account)
                    original = SupplierConfig.model_validate(current.get("supplierConfig", {}))
                    proposed = SupplierConfig.model_validate(change.items["supplierConfig"])
                    if change.editVersion != 2 or any(getattr(original, field) != getattr(proposed, field)
                                                      for field in TRACKER_PARAMETERS):
                        raise Conflict()
                tracker = self._state(db, account)
                if tracker["phase"] in {"checkpoint", "review", "drafts"} and (
                        SupplierConfig.model_validate(change.items["supplierConfig"])
                        != SupplierConfig.model_validate(tracker["config"])):
                    raise Conflict()
            # Hosted files share rows only for a completed revision in this workspace.
            # An import can include a definition and rows in either order.
            for key, rows in change.items.items():
                if not key.startswith("rows:"):
                    continue
                _, agent, number = key.split(":")
                session = "session:" + agent
                data = change.items.get(session) or db.scalar(text("""
                    SELECT body FROM shared.item WHERE account=:account AND key=:key
                """), {**p, "key": session})
                if not data or int(number) > len(data["versions"]):
                    raise Conflict()
                revision = data["versions"][int(number)-1]
                if revision.get("error") or len(revision["checkpoints"]) != 10:
                    raise Conflict()
                if not valid_entries(revision, rows):
                    raise Conflict()
            for key, value in writes.items():
                db.execute(text("""
                    INSERT INTO shared.item(account,key,body,version)
                    VALUES (:account,:key,CAST(:body AS jsonb),:version)
                    ON CONFLICT (account,key) DO UPDATE
                      SET body=excluded.body, version=excluded.version, updated_at=now()
                """), {**p, "key": key, "body": json.dumps(value)})
            if change.proposalRef:
                verify_effect(before, writes, self._edit_items(db, account))
            affected = set()
            for run in change.runs:
                if run.desk not in affected:
                    affected.add(run.desk)
                    if not db.scalar(text("""
                        SELECT EXISTS(SELECT 1 FROM shared.item WHERE account=:account AND key=:key)
                    """), {**p, "key": "desk:" + run.desk}):
                        raise Conflict()
                db.execute(text("""
                    INSERT INTO shared.run(account,desk,mutation,body)
                    VALUES (:account,:desk,:id,CAST(:body AS jsonb))
                """), {**p, "desk": run.desk, "body": run.receipt.model_dump_json()})
            for desk in affected:
                db.execute(text("""
                    DELETE FROM shared.run WHERE account=:account AND desk=:desk AND id IN (
                        SELECT id FROM shared.run WHERE account=:account AND desk=:desk ORDER BY id DESC OFFSET 15
                    )
                """), {**p, "desk": desk})
            if db.scalar(text("""
                SELECT (SELECT coalesce(sum(octet_length(body::text)),0) FROM shared.item WHERE account=:account)
                     + (SELECT coalesce(sum(octet_length(body::text)),0) FROM shared.run WHERE account=:account)
                     > 12582912
            """), p):
                raise Capacity()
            db.execute(text("UPDATE shared.workspace SET version=:version WHERE account=:account"), p)
            db.execute(text("""
                INSERT INTO shared.mutation(account,id,fingerprint,version)
                VALUES (:account,:id,:fingerprint,:version)
            """), p)
            db.execute(text("""
                DELETE FROM shared.mutation WHERE account=:account AND created_at < now()-interval '24 hours'
            """), p)
            return version + 1

    @staticmethod
    def _state(db, account):
        state = db.scalar(text("""
            SELECT body FROM shared.item WHERE account=:account AND key='tracker'
        """), {"account": account}) or idle()
        return protect_saved_drafts(state)

    def tracker(self, username: str, token: str, command: TrackerCommand | None = None):
        if username != PROCUREMENT:
            raise Expired()
        notes = {}
        # Authenticate before enrichment. Never hold a database connection during network calls.
        if command is None or command.action == "preview":
            with self.transaction(username, token) as (db, account, _):
                current = self._state(db, account)
                if command is None:
                    return current
            if account == PROCUREMENT and self.insights and current["revision"] == command.revision:
                cfg = command.config
                if cfg.extract or (cfg.mail and cfg.mailSummary):
                    notes = self.insights.summarize(cfg.mail and cfg.mailSummary, cfg.extract)
        with self.transaction(username, token, write=True) as (db, account, version):
            state = self._state(db, account)
            return self._transition(db, account, version, state, command, notes, datetime.now(UTC),
                                    verified_edits=self.edits is not None)

    @staticmethod
    def _transition(db, account, version, state, command, notes, now, automatic=False, verified_edits=False):
        p = {"account": account, "id": command.mutation, "version": version + 1,
             "fingerprint": fingerprint("tracker:" + command.model_dump_json()), "desk": SUPPLIER}
        previous = db.scalar(text("""
            SELECT fingerprint FROM shared.mutation WHERE account=:account AND id=:id
        """), p)
        if previous:
            if previous != p["fingerprint"]:
                raise Conflict()
            return state
        if db.scalar(text("SELECT 1 FROM shared.item WHERE account=:account AND key='deleted:'||:desk"), p):
            raise Conflict()
        if not automatic and (command.action == "run" or verified_edits and command.action == "preview"):
            draft = db.scalar(text("""
                SELECT body FROM shared.item WHERE account=:account AND key='supplierConfig'
            """), p)
            if command.action == "preview":
                if command.config != SupplierConfig.model_validate(draft or {}):
                    raise Conflict()
            elif draft is not None and SupplierConfig.model_validate(draft) != SupplierConfig.model_validate(state["config"]):
                raise Conflict()
        new, receipt = advance(state, command, now, notes, automatic=automatic)
        p["run_id"] = UUID(new["runId"])
        if command.action == "send":
            draft = next(d for d in new["drafts"] if d["id"] == command.id)
            db.execute(text("""
                INSERT INTO shared.supplier_outbox(account,run_id,draft_id,body)
                VALUES (:account,:run_id,:draft_id,CAST(:body AS jsonb))
            """), {**p, "draft_id": command.id, "body": json.dumps(draft)})
        db.execute(text("""
            INSERT INTO shared.item(account,key,version,body) VALUES (:account,'tracker',:version,CAST(:body AS jsonb))
            ON CONFLICT (account,key) DO UPDATE
            SET version=excluded.version, body=excluded.body, updated_at=now()
        """), {**p, "body": json.dumps(new)})
        PgStudio._activity(db, p, receipt)
        PgStudio._commit_command(db, p)
        return new

    @staticmethod
    def _activity(db, p, receipt):
        # Keep exactly one activity card per run across preview, review and individual decisions.
        db.execute(text("""
            DELETE FROM shared.run WHERE account=:account AND desk=:desk AND mutation=:run_id
        """), p)
        db.execute(text("""
            INSERT INTO shared.run(account,desk,mutation,body) VALUES (:account,:desk,:run_id,CAST(:body AS jsonb))
        """), {**p, "body": json.dumps(receipt)})
        db.execute(text("""
            DELETE FROM shared.run WHERE account=:account AND desk=:desk AND id IN (
                SELECT id FROM shared.run WHERE account=:account AND desk=:desk ORDER BY id DESC OFFSET 15
            )
        """), p)

    @staticmethod
    def _commit_command(db, p):
        db.execute(text("UPDATE shared.workspace SET version=:version WHERE account=:account"), p)
        db.execute(text("""
            INSERT INTO shared.mutation(account,id,fingerprint,version) VALUES (:account,:id,:fingerprint,:version)
        """), p)
        db.execute(text("""
            DELETE FROM shared.mutation WHERE account=:account AND created_at < now()-interval '24 hours'
        """), p)

    @staticmethod
    def _casebook(db, account):
        return db.scalar(text("SELECT body FROM shared.item WHERE account=:account AND key='mortgage'"),
                         {"account": account})

    def mortgage(self, username: str, token: str, command: mortgage.MortgageCommand | None = None):
        if username != PROCUREMENT:
            raise Expired()
        with self.transaction(username, token, write=command is not None) as (db, account, version):
            now = datetime.now(UTC)
            if db.scalar(text("SELECT 1 FROM shared.item WHERE account=:account AND key=:key"),
                         {"account": account, "key": "deleted:" + MORTGAGE}):
                raise Conflict()
            current = self._casebook(db, account) or mortgage.initial(now)
            if command is None:
                return current
            return self._mortgage_write(db, account, version, current, command, now)

    def _mortgage_write(self, db, account, version, current, command, now, automatic=False):
        p = {"account": account, "id": command.mutation, "version": version + 1,
             "fingerprint": fingerprint("mortgage:" + command.model_dump_json()), "desk": MORTGAGE}
        previous = db.scalar(text("SELECT fingerprint FROM shared.mutation WHERE account=:account AND id=:id"), p)
        if previous:
            if previous != p["fingerprint"]:
                raise Conflict()
            return current
        updated, receipt = mortgage.advance(current, command, now, automatic=automatic)
        db.execute(text("""
            INSERT INTO shared.item(account,key,version,body) VALUES (:account,'mortgage',:version,CAST(:body AS jsonb))
            ON CONFLICT (account,key) DO UPDATE
            SET version=excluded.version, body=excluded.body, updated_at=now()
        """), {**p, "body": json.dumps(updated)})
        if receipt:
            self._activity(db, {**p, "run_id": UUID(updated["runId"] or current["runId"])}, receipt)
        self._commit_command(db, p)
        return updated

    def _mortgage_tick(self):
        now = datetime.now(UTC)
        with self.engine.begin() as db:
            p = {"account": PROCUREMENT}
            db.execute(text("SELECT set_config('atoms.account',:account,true)"), p)
            state = self._casebook(db, PROCUREMENT)
            if not state or not mortgage.due(state, now):
                return
            version = db.scalar(text("""
                SELECT version FROM shared.workspace WHERE account=:account AND expires_at IS NULL
                FOR UPDATE SKIP LOCKED
            """), p)
            current = self._casebook(db, PROCUREMENT)
            if version is not None and current and mortgage.due(current, now):
                cmd = mortgage.MortgageCommand(action="run", revision=current["revision"], mutation=uuid4())
                self._mortgage_write(db, PROCUREMENT, version, current, cmd, now, automatic=True)

    def tick(self):
        self._mortgage_tick()
        self._supplier_tick()

    def _supplier_tick(self):
        """No QA scheduler. The same workspace row serializes manual and scheduled transitions."""
        p = {"account": PROCUREMENT}
        scope = text("SELECT set_config('atoms.account',:account,true)")
        with self.engine.begin() as db:
            db.execute(scope, p)
            state = self._state(db, PROCUREMENT)
        now = datetime.now(UTC)
        if not due(state, now):
            return
        cfg = SupplierConfig.model_validate(state["config"])
        notes = {}
        if self.insights and (cfg.extract or (cfg.mail and cfg.mailSummary)):
            notes = self.insights.summarize(cfg.mail and cfg.mailSummary, cfg.extract)
        with self.engine.begin() as db:
            db.execute(scope, p)
            version = db.scalar(text("""
                SELECT version FROM shared.workspace WHERE account=:account AND expires_at IS NULL
                FOR UPDATE SKIP LOCKED
            """), p)
            if version is None or self._state(db, PROCUREMENT)["revision"] != state["revision"]:
                return
            cmd = TrackerCommand(mutation=uuid4(), revision=state["revision"], action="run")
            self._transition(db, PROCUREMENT, version, state, cmd, notes, now, automatic=True)
