"""SPD Bank Hong Kong. Synthetic documentary checks only, never credit scoring."""
from datetime import date, timedelta

DESK = "spd-mortgage"
NAME = "Mortgage Application Follow-up"
# Application, applicant, branch, property district, HKD requested, income source, days waiting.
APPLICATIONS = (
    ("MH-4821", "Chloe Lau", "Central", "Mid-Levels", 4_380_000, "external", 12),
    ("MH-4835", "Adrian Ng", "Kowloon Bay", "Kai Tak", 5_120_000, "variable", 10),
    ("MH-4852", "Tiffany Yip", "Sha Tin", "Tai Wai", 3_680_000, "spd", 4),
    ("MH-4859", "Marcus Cheung", "Wan Chai", "Happy Valley", 6_240_000, "variable", 16),
    ("MH-4874", "Sophia Leung", "Tsuen Wan", "Tsing Yi", 3_270_000, "external", 7),
    ("MH-4886", "Leo Wong", "Mong Kok", "Prince Edward", 4_100_000, "spd", 9),
    ("MH-4893", "Jasmine Ho", "Central", "Kennedy Town", 5_850_000, "variable", 3),
    ("MH-4906", "Ethan Poon", "Sha Tin", "Ma On Shan", 3_420_000, "external", 14),
    ("MH-4912", "Ashley Ko", "Kwun Tong", "Lam Tin", 3_760_000, "spd", 2),
    ("MH-4928", "Nathan Tsui", "Wan Chai", "Tin Hau", 5_390_000, "variable", 8),
    ("MH-4937", "Isabelle Mak", "Tsuen Wan", "Tsuen Wan", 4_220_000, "external", 5),
    ("MH-4946", "Ryan Lam", "Mong Kok", "Kowloon Tong", 5_940_000, "spd", 11),
)
# Values are verified consecutive monthly statements, tax notice, verified monthly payslips.
INCOME = {
    "MH-4821": (2, False, 0), "MH-4835": (6, True, 0), "MH-4859": (4, False, 0),
    "MH-4874": (1, False, 0), "MH-4893": (6, False, 6), "MH-4906": (3, False, 0),
    "MH-4928": (6, False, 4), "MH-4937": (3, False, 0),
}
PAYROLL = {"MH-4852": "verified", "MH-4886": "pending", "MH-4912": "verified", "MH-4946": "verified"}
PENDING = {"MH-4835": "Tax notice", "MH-4906": "Purchase agreement", "MH-4912": "Identity document"}
HOLDS = {"MH-4946": "Property reference mismatch · branch confirmation required"}
LABELS = {"spd": "SPD payroll", "external": "External salary", "variable": "Variable income"}


def months(day: date, count: int) -> list[str]:
    cursor = day.replace(day=1)
    periods = []
    for _ in range(count):
        cursor -= timedelta(days=1)
        periods.append(cursor.strftime("%b %Y"))
        cursor = cursor.replace(day=1)
    return periods


def casebook(day: date) -> list[dict]:
    """Join the branch register, scanned index, payroll and verification desk by reference."""
    rows = []
    for ref, name, branch, district, amount, income, age in APPLICATIONS:
        n, tax, slips = INCOME.get(ref, (0, False, 0))
        submitted = day - timedelta(days=age)
        rows.append(dict(
            id=ref, name=name, branch=branch, district=district, amount=amount, income=income,
            opened=submitted.isoformat(), since=submitted.isoformat(), sourceVersion=1,
            email=name.lower().replace(" ", ".") + "@applicant.example",
            hold=HOLDS.get(ref, ""), payroll=PAYROLL.get(ref), tax=tax,
            statements=months(submitted, n), slips=months(submitted, slips),
            identity=True, agreement=ref != "MH-4874", pending=[PENDING[ref]] if ref in PENDING else [],
        ))
    return rows


def check(case: dict, day: date) -> dict:
    """Assess presence and verification separately. Never ask for a document twice."""
    income = case["income"]
    missing = []
    pending = case["pending"].copy()
    checks = []
    for field, label in (("identity", "Identity document"), ("agreement", "Purchase agreement")):
        if not case[field]:
            missing.append(label)
        checks.append(label)
    if income == "spd":
        checks.append("Internal payroll match")
        if case["payroll"] != "verified":
            pending.append("Internal payroll match")
    else:
        count = 6 if income == "variable" else 3
        periods = months(date.fromisoformat(case["opened"]), count)
        checks.append(f"{count} monthly statements")
        gaps = [p for p in periods if p not in case["statements"]]
        if gaps:
            missing.append("Bank statements (" + ", ".join(reversed(gaps)) + ")")
        if income == "variable":
            checks.append("Tax notice or 6 payslips")
            gaps = [p for p in periods if p not in case["slips"]]
            if not case["tax"] and gaps:
                missing.append("Tax notice or payslips (" + ", ".join(reversed(gaps)) + ")")
    if case["hold"]:
        status, owner = "On hold", "Branch manager"
    elif missing:
        status, owner = "Missing documents", "Evelyn Chan"
    elif pending:
        status, owner = "Awaiting review", "Document desk"
    else:
        status, owner = "Ready for assessment", "Assessment team"
    days = max(0, (day - date.fromisoformat(case["since"])).days)
    return {**case, "status": status, "owner": owner, "days": days, "checks": checks,
            "pending": pending, "missing": missing, "incomeLabel": LABELS[income]}


def update_source(case: dict, action: str, day: date) -> dict | None:
    row = check(case, day)
    if row["hold"]:
        return None
    if action == "receive" and row["missing"]:
        n = 6 if case["income"] == "variable" else 3
        received = ["Tax notice" if item.startswith("Tax notice or ") else item for item in row["missing"]]
        updated = {**case, "identity": True, "agreement": True, "pending": case["pending"] + received}
        if case["income"] != "spd":
            updated["statements"] = months(date.fromisoformat(case["opened"]), n)
            if case["income"] == "variable" and not case["tax"] and len(case["slips"]) < 6:
                updated["tax"] = True
    elif action == "verify" and row["pending"] and not row["missing"]:
        updated = {**case, "pending": [], "payroll": "verified" if case["income"] == "spd" else None}
    else:
        return None
    return {**updated, "since": day.isoformat(), "sourceVersion": case["sourceVersion"] + 1}


def draft(row: dict, threshold: int) -> dict | None:
    if row["hold"] or row["days"] <= threshold:
        return None
    ref = row["id"]
    if row["missing"]:
        channel, to = "Gmail", row["email"]
        subject = f"{ref} · Documents for your mortgage application"
        body = (f"Dear {row['name']},\n\nFor application {ref}, please provide only the following through "
                "the secure portal or at our " + row["branch"] + " branch.\n\n• " +
                "\n• ".join(row["missing"]) + "\n\nPlease do not email identity or financial documents."
                "\n\nEvelyn Chan\nMortgage Specialist · SPD Bank Hong Kong")
    elif row["pending"]:
        channel, to = "Teams", "Mortgage Operations / Document desk"
        subject = f"{ref} · Verification pending"
        body = (f"Please check {ref}, waiting {row['days']} days. Pending verification · "
                + ", ".join(row["pending"]) + ". Update the document register when complete.")
    else:
        return None
    return dict(id=ref, channel=channel, to=to, subject=subject, body=body,
                sourceVersion=row["sourceVersion"], status="pending")
