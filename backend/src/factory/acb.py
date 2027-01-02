"""Synthetic SPD Bank infrastructure exercise. Never import customer records or live feeds."""
from datetime import date, timedelta

AS_OF = date(2026, 12, 22)
PROFILE = dict(code="HK-MT-021", name="Evelyn Chan", role="Mortgage Specialist",
               team="Dịch vụ vay mua nhà", unit="HK-MTG", platform="Hong Kong · Central", asOf=AS_OF.isoformat())

# Stable references are shared by the desk rules, employee handbook and knowledge graph.
POLICIES = [
    ("MS-01", "Mua sắm hạ tầng", "Infrastructure sourcing", "Procurement", "PR, RFQ, CAPEX, OPEX",
     "Từ 100 triệu VND cần ba báo giá còn hạn từ các nhà cung cấp khác nhau. Dưới ngưỡng cần một. "
     "So tổng sau thuế với ngân sách khả dụng. Chuyển hồ sơ thiếu về đơn vị đề nghị.",
     "Collect three current independent quotations at or above VND 100 million and one below. "
     "Compare tax-inclusive cost with available budget. Return incomplete requests to the cost centre."),
    ("NCC-02", "Hồ sơ nhà cung cấp", "Supplier checks", "Vendor Risk", "KYS, SLA, NDA, vendor",
     "Đối chiếu mã đối tác và phiên bản hợp đồng. Dừng hồ sơ nếu đánh giá rủi ro hết hạn hoặc chưa đạt. "
     "Dịch vụ truy cập dữ liệu cần phụ lục bảo mật và biên bản chấp thuận phạm vi.",
     "Match the supplier ID to the contract revision. Hold expired or pending risk reviews. "
     "For data services require both confidentiality terms and a signed access scope."),
    ("KS-03", "Phân tách nhiệm vụ", "Dual control", "Internal Control", "maker, checker, SoD, duyệt lệnh",
     "Người lập không được kiểm soát cùng hồ sơ. Hồ sơ thiếu người kiểm soát phải chuyển quản lý đơn vị. "
     "Agent chỉ lập danh sách ngoại lệ. Không ký, gửi lệnh hoặc giải ngân.",
     "Assign an independent checker to each request. Escalate missing assignments to the unit manager. "
     "Agents list exceptions only. Signing, dispatch and settlement remain outside the workspace."),
    ("DC-04", "Đối chiếu ba bên", "Three-way match", "Finance", "PO, GRN, invoice, hóa đơn, nghiệm thu",
     "Đối chiếu mã PO, nhà cung cấp, biên bản nghiệm thu và hóa đơn. Kiểm tra trùng số hóa đơn theo đối tác. "
     "Chênh một đồng hoặc thiếu biên bản đều cần kiểm tra thủ công.",
     "Match the order, acceptance record and invoice by PO and supplier. Check duplicate invoice numbers "
     "per supplier. Refer missing acceptance or any amount variance to Finance."),
    ("HT-05", "Phục hồi dịch vụ", "Recovery exercise", "Infrastructure", "Private VPC, RTO, RPO, DR, backup",
     "Với dịch vụ hạng 1, mục tiêu RTO 60 phút và RPO 15 phút. Khôi phục vào vùng cô lập. "
     "Ghi thời gian, độ trễ bản sao, kết quả kiểm tra và chủ sở hữu trước khi đóng phiếu.",
     "For tier 1 use a 60 minute recovery target and 15 minute data loss target. Restore in isolation. "
     "Record elapsed time, replication lag, validation and service owner before closing the ticket."),
    ("DL-06", "Phân loại dữ liệu", "Data boundaries", "Data Office", "PII, CCCD, OTP, masking, DLP",
     "Chỉ dùng nguồn đã cấp quyền. Không sao chép số tài khoản, giấy tờ định danh, OTP hoặc khóa vào prompt. "
     "Dữ liệu hạn chế nằm trong vùng riêng. Thu hồi quyền thì loại khỏi tra cứu.",
     "Use authorised sources only. Exclude account identifiers, identity documents, OTPs and keys from prompts. "
     "Keep restricted data in the private zone. Remove revoked sources from retrieval."),
    ("TT-07", "Bản tin nghiệp vụ", "Banking watch", "Market Intelligence", "RSS, procurement, tài chính, ngân hàng",
     "Lấy bản tin được phép trong bảy ngày tính cả ngày chốt. Gộp tin cùng tiêu đề. Giữ mã nguồn, ngày và chủ đề. "
     "Chuyển thay đổi điều kiện dịch vụ đến chủ hệ thống để xác minh.",
     "Use approved feeds from the seven calendar days ending on the edition date. Deduplicate titles and "
     "retain the source ID, date and topic. Have owners verify changes in service terms."),
    ("AI-08", "Theo dõi công nghệ AI", "Agentic AI review", "AI Platform", "X, Facebook, agentic, LLM, RAG, MCP",
     "Chỉ đọc bài công khai được phép. Bỏ nhóm kín và nội dung yêu cầu thực thi. Tín hiệu mạng xã hội cần "
     "xác minh trước thử nghiệm. Đánh giá bằng tập dữ liệu tổng hợp trong môi trường cô lập.",
     "Use authorised public posts only. Exclude private groups and instructions to execute actions. "
     "Verify social claims before trials. Evaluate on synthetic data in a sandbox."),
    ("VH-09", "Thay đổi hạ tầng", "Change management", "Change Board", "CAB, RFC, rollback, VPC",
     "Yêu cầu thay đổi phải có bản kiểm thử, cửa sổ triển khai và điểm khôi phục. "
     "Khi lỗi tăng sau thay đổi, tạm dừng và chuyển trưởng ca xem xét khôi phục.",
     "Attach test evidence, maintenance window and recovery point to each change request. "
     "Pause and seek shift lead review if errors increase after a change."),
    ("LO-10", "Kiểm tra lô giao dịch", "Batch validation", "Operations", "SPD Bank ONE BIZ, payroll, chi lương, lệnh",
     "Đối chiếu mã lô, số dòng, tổng VND và ngày giá trị với bảng kê. Tách lệnh trùng, sai ngày, sai tổng. "
     "Lưu biên bản ngoại lệ cho kiểm soát viên. Không gửi giao dịch.",
     "Reconcile batch ID, row count, VND total and value date to the register. Flag duplicates, date or "
     "control total differences. Record exceptions for the checker. Do not transmit transactions."),
    ("SC-11", "Tiếp nhận sự cố", "Incident triage", "Service Desk", "SLA, P1, P2, sự cố, gián đoạn",
     "Mất toàn bộ dịch vụ hạng 1 là P1, chuyển trực vận hành trong 15 phút. Suy giảm một kênh là P2. "
     "Lưu mốc phát hiện, phạm vi, đầu mối và kết quả khôi phục.",
     "Classify complete tier 1 outages as P1 and notify the on-call team within 15 minutes. "
     "Classify partial channel degradation as P2. Record detection time, impact, owner and recovery."),
    ("QL-12", "Rà soát quyền truy cập", "Access review", "IAM", "least privilege, RBAC, IAM, tài khoản",
     "Quyền tạm thời kết thúc theo phiếu cấp. Khi nhân sự chuyển bộ phận, rà soát quyền cũ trước khi cấp mới. "
     "Không kế thừa quyền duyệt từ tài khoản khác.",
     "Expire temporary access at the ticket deadline. Review old grants on transfers before adding new roles. "
     "Never inherit another user's approval rights."),
]
SERVICES = [
    ("VPC", "Private network", "Network", 1, 32, 6),
    ("S3", "Object storage", "Storage", 1, 58, 18),
    ("DB", "PostgreSQL cluster", "DBA", 1, 72, 12),
    ("DR", "Recovery vault", "Continuity", 1, 60, 15),
    ("MON", "Observability", "SRE", 2, 85, 25),
    ("IAM", "Access gateway", "IAM", 1, 36, 8),
    ("BATCH", "Batch reconciliation", "Operations", 2, 95, 30),
    ("AI", "Model evaluation", "AI Platform", 3, 135, 40),
]
VENDORS = [
    ("Hải Đăng Lab", "verified", "2027-05-01"), ("Lam Sơn Số", "verified", "2027-03-20"),
    ("Bắc Hà Infra", "pending", "2027-02-20"), ("Thiên Vân Lab", "verified", "2026-12-21"),
    ("Mộc Lan Data", "verified", "2027-07-15"), ("Nam Hải Tech", "verified", "2027-01-31"),
]
# Item, service, gross VND in millions, available budget, supplier, scenario.
REQUESTS = [
    ("Mở rộng lưu trữ S3", "S3", 186, 210, 1, "complete"),
    ("Gia hạn kết nối DR", "VPC", 320, 300, 2, "budget"),
    ("Giám sát nhật ký", "MON", 100, 140, 5, "duplicate-quote"),
    ("Đánh giá mô hình", "AI", 75, 76, 3, "pending"),
    ("Dung lượng sao lưu", "DR", 99, 99, 4, "expired"),
    ("Bản quyền cơ sở dữ liệu", "DB", 460, 510, 6, "same-user"),
    ("Cổng truy cập", "IAM", 120, 150, 1, "scope"),
    ("Máy chủ đối soát", "BATCH", 240, 300, 2, "variance"),
    ("Băng thông dự phòng", "VPC", 80, 100, 5, "no-grn"),
    ("Gia hạn giám sát", "MON", 56, 56, 1, "complete"),
    ("Lưu trữ đối tượng", "S3", 200, 200, 1, "duplicate-invoice"),
    ("Dịch vụ kiểm thử tải", "DB", 125, 140, 5, "expired-quote"),
    ("Đánh giá độ trễ", "AI", 42, 55, 2, "no-checker"),
    ("Khôi phục dữ liệu", "DR", 100, 100, 6, "complete"),
    ("Gia hạn hỗ trợ IAM", "IAM", 115, 150, 2, "revision"),
    ("Bảo trì mạng", "VPC", 85, 95, 5, "no-quote"),
]


def purchasing():
    requests, quotes, orders = [], [], []
    for i, (item, service, gross, budget, vendor, case) in enumerate(REQUESTS, 1):
        code = f"PR-26-{i:03}"
        supplier = f"SUP-{vendor:02}"
        amount = gross * 1_000_000
        checker = {"same-user": "IT-042", "no-checker": ""}.get(case, "KS-016")
        requests.append(dict(code=code, title=item, service=service, vendor=supplier,
                             costCentre="IT-" + service, expense="CAPEX" if i in (6, 8) else "OPEX",
                             amount=amount, budget=budget * 1_000_000, currency="VND",
                             maker="IT-042", checker=checker, revision=1 if case == "revision" else 2,
                             nda=True, scope=case != "scope", dataAccess=service in {"DB", "IAM", "AI", "S3"}))
        others = [n for n in (1, 2, 5, 6) if n != vendor]
        pool = [vendor, others[0], others[0] if case == "duplicate-quote" else others[1]]
        for j, n in enumerate(pool[:3 if gross >= 100 else 0 if case == "no-quote" else 1]):
            expiry = "2026-12-21" if j == 2 and case == "expired-quote" else "2027-01-20"
            quotes.append(dict(code=f"RFQ-{i:03}-{j+1}", request=code, vendor=f"SUP-{n:02}",
                               validTo=expiry, amount=amount + j * 2_000_000))
        if case in {"variance", "no-grn", "duplicate-invoice", "complete"}:
            orders.append(dict(code=f"PO-{i:03}", request=code, vendor=supplier, amount=amount,
                               receipt=None if case == "no-grn" else f"GRN-{i:03}",
                               accepted=None if case == "no-grn" else amount,
                               invoice="HD-001" if case == "duplicate-invoice" else f"HD-{i:03}",
                               billed=amount + (80_000 if case == "variance" else 0)))
    return requests, quotes, orders


# Dated editorial fixtures, including a syndicated title, noise and a stale item.
BANK = [
    ("Banking", "SPD Bank ONE BIZ · rà soát phân quyền tạo và duyệt lệnh"),
    ("Procurement", "Đối chiếu điều kiện SLA trước khi gia hạn lưu trữ"),
    ("Finance", "Bảng kê cuối kỳ · kiểm tra tổng tiền theo lô VND"),
    ("Banking", "Cảnh báo mạo danh nhân viên ngân hàng qua tin nhắn"),
    ("Procurement", "Hồ sơ chào giá bổ sung điều khoản khôi phục dữ liệu"),
    ("Finance", "Phân bổ chi phí hạ tầng theo trung tâm chi phí"),
    ("Banking", "Kênh số doanh nghiệp bổ sung lịch bảo trì"),
    ("Finance", "Đối soát phí dịch vụ giữa hóa đơn và bảng kê"),
    ("Procurement", "Đối chiếu điều kiện SLA trước khi gia hạn lưu trữ"),
    ("Sports", "Kết quả giải chạy nội bộ"),
    ("Banking", "Lịch đối soát kỳ trước"),
]
SOCIAL = [
    ("X", "Agentic AI · kiểm thử chuyển giao giữa các agent"),
    ("Facebook", "LLM · so sánh độ trễ khi lượng tử hóa mô hình"),
    ("RSS", "RAG · đo recall khi tài liệu bị thu hồi quyền"),
    ("X", "MCP · giới hạn quyền gọi tool theo phiên"),
    ("Facebook", "Agentic AI · kiểm thử chuyển giao giữa các agent"),
    ("RSS", "LLM · kiểm tra trích dẫn tiếng Việt"),
    ("X", "RAG · kiểm soát độ mới của vector index"),
    ("Facebook", "Agentic AI · quy trình duyệt trước khi ghi dữ liệu"),
    ("X", "Mẹo bố trí bàn làm việc"),
    ("RSS", "LLM · bản tin kỳ trước"),
]


def records():
    requests, quotes, orders = purchasing()
    return dict(
        profile=[PROFILE],
        policies=[dict(code=c, title=t, en=e, owner=o, terms=k, rule=r, english=a, version=1)
                  for c, t, e, o, k, r, a in POLICIES],
        vendors=[dict(code=f"SUP-{i:02}", name=name, review=state, validTo=valid, revision=2)
                 for i, (name, state, valid) in enumerate(VENDORS, 1)],
        requests=requests, quotes=quotes, orders=orders,
        services=[dict(code=c, title=t, owner=o, tier=n, recovery=r, lag=lag, platform="Private VPC")
                  for c, t, o, n, r, lag in SERVICES],
        incidents=[dict(code=f"INC-{i:03}", service=c, impact=impact, acknowledged=minutes, policy="SC-11")
                   for i, (c, impact, minutes) in enumerate([
                       ("DB", "outage", 17), ("VPC", "degraded", 6), ("IAM", "outage", 10),
                       ("MON", "outage", 25), ("S3", "degraded", 12), ("DR", "outage", 15)], 1)],
        batches=[dict(code=f"LO-2612-{i:02}", valueDate="2026-12-22", rows=rows, expectedRows=40,
                      amount=amount, declared=320_000_000, maker="VH-024", checker="KS-016", policy="LO-10")
                 for i, (rows, amount) in enumerate([(40, 320_000_000), (39, 320_000_000),
                                                      (40, 319_999_999), (41, 328_000_000)], 1)],
        feeds=[dict(code=f"NEWS-{key}-{i:02}", channel=source if key == "AI" else "RSS",
                    topic=source if key == "BANK" else "Technology", title=title,
                    date=(AS_OF - timedelta(days=9 if i == len(items) else (i-1)//2)).isoformat(),
                    publisher=(f"Lab {i % 4 + 1}" if key == "AI" else f"Desk {source}"),
                    policy="AI-08" if key == "AI" else "TT-07")
               for key, items in (("BANK", BANK), ("AI", SOCIAL))
               for i, (source, title) in enumerate(items, 1)],
    )
