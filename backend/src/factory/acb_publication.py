"""Build the public exercise on the VM, offline. The web runtime needs no PDF authoring library."""
import base64
from datetime import date, datetime, time, timedelta, timezone
from email.utils import format_datetime
from html import escape as html_escape
from io import BytesIO
import json
import os
import textwrap
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from zipfile import ZipFile, ZIP_DEFLATED

from .bfsi import public_records


def banking_rss(items):
    root = ET.Element("rss", version="2.0")
    channel = ET.SubElement(root, "channel")
    ET.SubElement(channel, "title").text = "ATOMS · Banking & finance"
    ET.SubElement(channel, "link").text = "https://" + os.getenv("ATOMS_STUDIO_HOST", "studio.example.invalid") + "/"
    ET.SubElement(channel, "description").text = "ATOMS training edition"
    zone = timezone(timedelta(hours=7))
    for row in items:
        if row["policy"] != "TT-07" or row["channel"] != "RSS":
            continue
        item = ET.SubElement(channel, "item")
        ET.SubElement(item, "guid", isPermaLink="false").text = row["code"]
        ET.SubElement(item, "title").text = row["title"]
        ET.SubElement(item, "category").text = row["topic"]
        stamp = datetime.combine(date.fromisoformat(row["date"]), time(8), zone)
        ET.SubElement(item, "pubDate").text = format_datetime(stamp)
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def signals_html(items):
    # Only the locally authored AI bulletin can be marked for public syndication.
    parts = ['<!doctype html><html lang="vi"><meta charset="utf-8">',
             '<title>ATOMS · Agentic AI</title><main><h1>ATOMS · Agentic AI</h1>']
    for row in items:
        if row["policy"] != "AI-08" or row["channel"] not in {"X", "Facebook", "RSS"}:
            continue
        r = {k: html_escape(v) for k, v in row.items()}
        parts.append(
            f'<article data-code="{r["code"]}" data-channel="{r["channel"]}" '
            f'data-topic="{r["topic"]}" data-visibility="public" data-authorized="true">'
            f'<h2>{r["title"]}</h2>{r["channel"]} · {r["publisher"]} · {r["code"]} · '
            f'<time datetime="{r["date"]}">{r["date"]}</time></article>'
        )
    return "".join(parts) + "</main><footer>ATOMS · Bản tin diễn tập</footer></html>"


def pdf(row):
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen.canvas import Canvas
    output = BytesIO()
    c = Canvas(output, pagesize=A4, invariant=1)
    c.setTitle(row["code"] + " | " + row["en"])
    c.setFillColor("#143489")
    c.rect(0, 670, 596, 172, fill=1, stroke=0)
    c.setFillColor("#ffffff")
    c.setFont("Helvetica-Bold", 14)
    c.drawString(44, 788, "ATOMS    /    SPD Bank    /    " + row.get("department", "Infrastructure Operations"))
    c.setFont("Helvetica-Bold", 25)
    c.drawString(44, 723, row["en"])
    y = 626
    for heading, body in (
        ("DOCUMENT CONTROL", f"{row['code']}    /    v1    /    {row['owner']}    /    22 Dec 2026"),
        ("SCOPE", row.get("department", "Infrastructure desk") +
         ", Private VPC scenario. Use the edition date for all expiry checks."),
        ("OPERATING RULE", row["english"]),
        ("REVIEW RECORD", "Capture the reference, evidence revision, exception, owner and review time. "
                          "If evidence conflicts, keep the case open for the owner. Never infer approval."),
        ("HANDOVER", "Record the independent reviewer and disposition. Recheck evidence after changes. "
                     "No live instruction, external message or funds transfer is permitted."),
    ):
        c.setFillColor("#2354df")
        c.setFont("Helvetica-Bold", 10)
        c.drawString(44, y, heading)
        c.setFillColor("#14254b")
        c.setFont("Helvetica", 12)
        y -= 24
        for line in textwrap.wrap(body, 79):
            c.drawString(44, y, line)
            y -= 18
        y -= 29
    c.setFont("Helvetica", 10)
    c.drawString(44, 44, "ATOMS training scenario   /   SPD Bank synthetic policy")
    c.save()
    return output.getvalue()


def docx(row):
    output = BytesIO()
    paragraphs = [
        "ATOMS   /   SPD Bank   /   " + row.get("team", "HẠ TẦNG VÀ VẬN HÀNH").upper(),
        row["code"] + "   ·   " + row["title"],
        "Phiên bản 1   ·   22/12/2026   ·   " + row["owner"],
        "Phạm vi áp dụng", "Kịch bản vận hành hạ tầng Private VPC. Kiểm tra theo ngày chốt dữ liệu.",
        "Quy tắc xử lý", row["rule"],
        "Phiếu kiểm soát", "Mã hồ sơ  ___________________     Phiên bản chứng từ  __________",
        "Người lập  __________________     Người kiểm soát  ______________",
        "Ngoại lệ và bằng chứng  ______________________________________",
        "Hướng xử lý  __________________________    Ngày hẹn  ____________",
        "Khi thiếu hoặc mâu thuẫn chứng từ, chuyển chủ hồ sơ. Kiểm tra lại sau mỗi lần điều chỉnh.",
        "ATOMS · Tài liệu diễn tập, không phải văn bản ban hành của SPD Bank.",
    ]
    body = ""
    for i, paragraph in enumerate(paragraphs):
        style = '<w:b/><w:color w:val="2354DF"/>' if i in (0, 1, 3, 5, 7) else ""
        body += ('<w:p><w:pPr><w:spacing w:after="220"/></w:pPr><w:r><w:rPr>'
                 + style + f'<w:sz w:val="{34 if i == 1 else 23}"/></w:rPr><w:t>'
                 + escape(paragraph) + '</w:t></w:r></w:p>')
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", """<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
        </Types>""")
        z.writestr("_rels/.rels", """<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
        </Relationships>""")
        z.writestr("word/document.xml",
                   '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
                   + body + '</w:body></w:document>')
    return output.getvalue()


def documents(row):
    from pypdf import PdfReader
    en, vi = pdf(row), docx(row)
    english = PdfReader(BytesIO(en)).pages[0].extract_text()
    with ZipFile(BytesIO(vi)) as z:
        root = ET.fromstring(z.read("word/document.xml"))
        vietnamese = "\n".join(p.text for p in root.iterfind(".//{*}t"))
    return [("pdf", en, english), ("docx", vi, vietnamese)]


def publish():
    # No external input. Base64 keeps line boundaries and SQL metacharacters out of COPY.
    def encode(data):
        return base64.b64encode(data).decode("ascii")

    print("""BEGIN;
    SELECT pg_advisory_xact_lock(178093);
    CREATE TABLE IF NOT EXISTS acb_record (
        kind text NOT NULL, code text NOT NULL, payload jsonb NOT NULL,
        PRIMARY KEY (kind,code), CHECK(payload->>'code'=code));
    CREATE TABLE IF NOT EXISTS acb_file (name text PRIMARY KEY, content bytea NOT NULL);
    CREATE TEMP TABLE edition(kind text, code text, data text) ON COMMIT DROP;
    COPY edition FROM STDIN;""")
    for kind, items in public_records().items():
        for row in items:
            print(kind, row["code"], encode(json.dumps(row).encode()), sep="\t")
            if kind.endswith("_policies"):
                for suffix, body, extracted in documents(row):
                    if row["code"] not in extracted:
                        raise ValueError("Attachment lacks a policy reference")
                    print("file", row["code"] + "." + suffix, encode(body), sep="\t")
    print(r"""\.
    DELETE FROM acb_file;
    DELETE FROM acb_record;
    INSERT INTO acb_record SELECT kind,code,convert_from(decode(data,'base64'),'UTF8')::jsonb
        FROM edition WHERE kind <> 'file';
    INSERT INTO acb_file SELECT code,decode(data,'base64') FROM edition WHERE kind='file';
    CREATE OR REPLACE VIEW acb_profiles AS
      SELECT workspace,jsonb_object_agg(section,rows) AS bank FROM (
        SELECT split_part(kind,'_',1) AS workspace, split_part(kind,'_',2) AS section,
               jsonb_agg(payload ORDER BY code) AS rows FROM acb_record GROUP BY kind
      ) groups_by_kind GROUP BY workspace;
    CREATE OR REPLACE VIEW acb_publication AS SELECT bank FROM acb_profiles WHERE workspace='procurement';
    GRANT SELECT ON acb_profiles,acb_publication,acb_file TO studio_reader;
    COMMIT;""")


if __name__ == "__main__":
    publish()
