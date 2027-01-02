"""Intersect active knowledge-graph facts with a reviewed synthetic edition and local runtimes."""
from collections import defaultdict

from factory.acb import records

from .sheets import OPERATORS, ensure
from .workflow import digest

EDITION = "SPD-20270103-v1"
TABLES = {
    "incidents": "code service impact acknowledged",
    "services": "code title owner tier recovery lag platform",
    "batches": "code valueDate rows expectedRows amount declared",
    "requests": "code title service vendor costCentre expense amount budget currency",
    "vendors": "code name review validTo",
    "orders": "code request vendor invoice amount billed",
    "quotes": "code request vendor validTo amount",
    "feeds": "code channel topic title date publisher",
}
LINKS = {"service": ("USES", "services"), "request": ("FOR_CASE", "requests"),
         "vendor": ("DEPENDS_ON", "vendors")}
BINDINGS = {"join": ("Skill:join@1", "Tool:join.keys@1"),
            "output": ("Skill:output@1", "Tool:results.show@1")}
MEANINGS = {
    "incidents": "acknowledged = minutes to acknowledge (thời gian xác nhận, phút), impact = outage "
                 "(complete service interruption) or degraded (partial), service references services.code",
    "services": "tier = service tier, owner = responsible team, recovery = recovery time in minutes (RTO), "
                "lag = replica delay in minutes (RPO)",
    "batches": "One summary per transaction batch. Each summary already pairs actual figures with the "
               "declaration. amount = actual VND total, declared = reference VND total, rows = actual "
               "record count, expectedRows = reference count. code identifies the summary and valueDate "
               "is its single date. "
               "There are no transaction-level entries or separate reference dates in this register.",
    "requests": "amount = requested gross spend in VND, budget = available budget in VND",
    "orders": "billed = invoice total in VND, amount = PO total in VND",
    "vendors": "review = verification status, validTo = expiry date",
    "quotes": "amount = quoted total in VND, validTo = expiry date",
    "feeds": "channel = X, RSS or Facebook, topic = editorial category, date = publication date",
}


def identifier(table: str, code: str) -> str:
    layer = {"policies": "business", "services": "enterprise"}.get(table, "operational")
    return f"Source:{layer}:{EDITION}:{code}@1"


def active(page: dict) -> tuple[set[str], set[tuple[str, str, str]]]:
    ensure(page["more"] is False and page["source"] in ("NEO4J", "POSTGRES"), "INCOMPLETE_GRAPH")
    allowed = {n["id"] for n in page["nodes"] if n["revoked"] is False and str(n["version"]) == "1"}
    edges = {(e["source"], e["type"], e["target"]) for e in page["edges"]
             if e["source"] in allowed and e["target"] in allowed}
    return allowed, edges


def project(sources: dict, registry: dict) -> dict:
    # Materialize facts from the graph, never forward arbitrary labels, documents or user presets.
    data = records()
    nodes, edges = active(sources)
    _, tools = active(registry)
    skills = {name: {"id": f"sheet.{name}@1", "tool": "sheet.local@1", "origin": "sandbox"}
              for name in ("read", *OPERATORS) if name not in BINDINGS}
    for name, (skill, tool) in BINDINGS.items():
        if (skill, "REQUIRES", tool) in tools:
            skills[name] = {"id": skill, "tool": tool, "origin": "graph"}
    ensure("output" in skills, "OUTPUT_UNAVAILABLE")
    policies = {identifier("policies", r["code"]): r for r in data["policies"]}
    needed = defaultdict(set)
    for src, rel, target in edges:
        if rel == "REQUIRES" and target in policies:
            needed[src].add(target)
    tables, paths, used = {}, [], set()
    for table, names in TABLES.items():
        refs = [identifier(table, row["code"]) for row in data[table]]
        if not set(refs) <= nodes:
            # Partial matches would silently change group totals or the meaning of top N.
            continue
        if table != "quotes" and not all(needed[ref] for ref in refs):
            continue
        controls = sorted({p for ref in refs for p in needed[ref]})
        used.update(controls)
        rows = [{k: row[k] for k in names.split()} for row in data[table]]
        fields = {k: "number" if type(v) is int else "text" for k, v in rows[0].items()}
        binding = {"example": refs[0], "count": len(refs),
                   "policies": [policies[p]["code"] for p in controls],
                   "fingerprint": digest([refs, rows, [[ref, sorted(needed[ref])] for ref in refs]])}
        tables[table] = {"fields": fields, "rows": rows, "binding": binding}
    ensure(tables, "TRAINING_EDITION_UNAVAILABLE")
    for table, dataset in tables.items():
        for key, (relation, other) in LINKS.items():
            if key not in dataset["fields"] or other not in tables or "join" not in skills:
                continue
            triples = [(identifier(table, r["code"]), relation, identifier(other, r[key]))
                       for r in dataset["rows"]]
            if all(t in edges for t in triples):
                paths.append({"from": table, "key": key, "to": other, "relation": relation,
                              "example": list(triples[0]), "count": len(triples), "fingerprint": digest(triples)})
    controls = {policies[p]["code"]: {"vi": policies[p]["rule"], "en": policies[p]["english"]}
                for p in sorted(used)}
    content = {"edition": EDITION, "tables": tables, "paths": paths, "skills": skills, "policies": controls}
    return content | {"revision": digest(content),
                      "source": "NEO4J" if sources["source"] == registry["source"] == "NEO4J" else "POSTGRES",
                      "asOf": sources["as_of"]}


def record_key(table):
    """Expose verified register identity separately from fields available for comparison."""
    rows = table.get("rows", [])
    if rows and "code" in table["fields"]:
        codes = {r.get("code") for r in rows}
        if len(codes) == len(rows) and all(isinstance(code, str) and code.strip() for code in codes):
            return {"unique_record_key": "code"}
    return {}


def planner_context(catalog: dict, locale: str, hint: list[str]) -> dict:
    # The observer's shortlist controls policy expansion. Keep all allowed schemas for corrections.
    selected = [catalog["tables"][s] for s in hint if s in catalog["tables"]]
    policies = sorted({p for table in selected or catalog["tables"].values() for p in table["binding"]["policies"]})
    return {
        "tables": {k: {"columns": t["fields"], "example": t["rows"][0], "rows": len(t["rows"]), **record_key(t),
                       "meaning": MEANINGS[k], "linked_rules": t["binding"]["policies"]}
                   for k, t in catalog["tables"].items()},
        "lookup_paths": [{k: p[k] for k in ("from", "key", "relation", "to")} for p in catalog["paths"]],
        "rules_for_context_only": {k: catalog["policies"][k][locale] for k in policies},
        "skills": {k: {"usage": v, "binding": catalog["skills"][k]["id"]}
                   for k, v in OPERATORS.items() if k in catalog["skills"]},
    }
