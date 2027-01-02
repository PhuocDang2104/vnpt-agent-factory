"""Import the published training edition into the existing, isolated knowledge service."""
import time

from factory.domain.training_graph import EDITION
from factory.bfsi import LIBRARIES
from factory.acb_publication import documents

from .db import ACTOR, transaction
from .knowledge_graph import enqueue, snapshot
from .knowledge_search import MODES, search
from .knowledge_store import ingest, link, node

EDITIONS = {
    "procurement": (EDITION, "acb.training.read"),
    "atm": ("SPD-ATM-20270103-v1", "acb.atm.read"),
    "compliance": ("SPD-CMP-20270103-v1", "acb.compliance.read"),
}


def seed(conn, scope, role):
    edition, grant = EDITIONS[role]
    sources = {}
    data = LIBRARIES[role]()
    # Reissue synthetic materials without altering historical evidence.
    previous = {
        "procurement": ["ACB-20261222-v1", "ACB-20261222-v2"],
        "atm": ["ACB-ATM-20261222-v1", "ACB-ATM-20261222-v2", "ACB-ATM-20261222-v3"],
        "compliance": ["ACB-CMP-20261222-v1", "ACB-CMP-20261222-v2"],
    }
    conn.execute("""UPDATE kg_node n SET retired=true FROM kg_document d
        WHERE (n.scope,n.id)=(d.scope,d.id) AND NOT n.retired AND d.source=ANY(%s)""", (previous[role],))
    for kind, rows in data.items():
        for row in rows:
            code = row["code"]
            layer = {"policies": "business", "profile": "enterprise", "services": "enterprise"}.get(
                kind, "operational")
            text = "SPD Bank " + kind + " " + " · ".join(f"{k}: {v}" for k, v in row.items())
            ref = ingest(conn, scope, source=edition, layer=layer, record_key=code, version="1",
                         location=f"edition://{edition}/{kind}/{code}", text=text, required=[grant])
            sources[code] = ref["id"]
            if kind == "policies":
                owner = node(conn, "Owner", f"{edition}/{code}", row["owner"], required=[grant])
                link(conn, ref["id"], "ASSIGNED_TO", owner)
                for suffix, _, extracted in documents(row):
                    name = code + "." + suffix
                    doc = ingest(conn, scope, source=edition, layer=layer, record_key=name, version="1",
                                 location=f"edition://{edition}/documents/{name}", text=extracted,
                                 required=[grant])
                    link(conn, ref["id"], "SUPPORTED_BY", doc["id"])
    for kind, rows in data.items():
        for row in rows:
            key = sources[row["code"]]
            for field, relation in (("service", "USES"), ("vendor", "DEPENDS_ON"),
                                    ("request", "FOR_CASE"), ("policy", "REQUIRES"),
                                    ("terminal", "USES"), ("transaction", "FOR_CASE"),
                                    ("finding", "FOR_CASE"), ("action", "SUPPORTED_BY")):
                if field in row:
                    if field == "action":
                        link(conn, sources[row[field]], relation, key)
                    else:
                        link(conn, key, relation, sources[row[field]])
            for code in {"requests": ["MS-01", "KS-03", "NCC-02"], "orders": ["DC-04"],
                         "services": ["HT-05", "VH-09"], "vendors": ["NCC-02"]}.get(kind, []):
                link(conn, key, "REQUIRES", sources[code])
    return len(sources)


QUERIES = {"procurement": [
    ("ba báo giá", "MS-01"), ("hóa đơn nghiệm thu", "DC-04"),
    ("RTO RPO", "HT-05"), ("phân tách nhiệm vụ", "KS-03"),
    ("MCP agentic", "AI-08"), ("gián đoạn P1", "SC-11"),
    ("least privilege IAM", "QL-12"), ("phiếu thay đổi CAB", "VH-09"),
    ("lô chi lương", "LO-10"), ("PII CCCD masking", "DL-06"),
    ("banking watch", "TT-07"), ("hồ sơ nhà cung cấp KYS", "NCC-02"),
], "atm": [
    ("cân quỹ ATM", "TM-13"), ("nhật ký điện tử switch", "GD-14"),
    ("tra soát rút tiền", "TS-15"), ("dự báo tiếp quỹ", "TQ-16"),
], "compliance": [
    ("kiến nghị khắc phục", "KN-17"), ("xác minh bằng chứng", "BC-18"),
    ("xung đột quyền", "PQ-19"), ("lỗi tái diễn", "TL-20"),
]}


def verify():
    for _ in range(40):
        with transaction(ACTOR, write=False) as db:
            _, edges, state = snapshot(db.conn, ACTOR)
        if state["source"] == "NEO4J":
            break
        time.sleep(2)
    else:
        raise RuntimeError("Knowledge projection has not caught up")
    print(state)
    for role, (edition, grant) in EDITIONS.items():
        print(edition, "edition edges", sum(edition in src for src, _, _ in edges))
        check_library(role, edition, grant)


def check_library(role, edition, grant):
    data = LIBRARIES[role]()
    reader = ACTOR | {"permissions": [grant]}
    with transaction(ACTOR, write=False) as db:
        count = db.conn.execute(
            """SELECT count(*) AS n, count(c.embedding) AS vectors, count(DISTINCT d.artifact_id) AS objects
            FROM kg_document d LEFT JOIN kg_chunk c USING (scope,id) WHERE d.source=%s""", (edition,)
        ).fetchone()
        print(count)
        assert count["n"] == count["vectors"]
        assert count["objects"] == sum(map(len, data.values())) + 2 * len(data["policies"])
        for mode in MODES:
            times, misses = [], []
            for text, expected in QUERIES[role]:
                start = time.monotonic()
                hits = search(db.conn, reader, text, mode=mode, limit=5)
                assert not any(h["source"] in {s for s, _ in EDITIONS.values()} - {edition} for h in hits)
                times.append(1000 * (time.monotonic() - start))
                if not any(h["source"] == edition and h["record_key"].split(".")[0] == expected for h in hits):
                    misses.append(expected)
            print(mode, "hit@5", len(times)-len(misses), "/", len(times),
                  "p95(ms)", round(max(times), 2), "miss", misses)
        limited = ACTOR | {"permissions": []}
        assert not any(h["source"] == edition for h in search(db.conn, limited, QUERIES[role][0][1], limit=50))


if __name__ == "__main__":
    with transaction(ACTOR) as db:
        for role in EDITIONS:
            print(role, "records", seed(db.conn, ACTOR, role))
        enqueue(db.conn)
    verify()
