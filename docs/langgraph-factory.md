# ATOMS · LangGraph Factory

> **Hong Kong · 31/12/2026** · [Cấu hình Kimi, Qwen và DeepSeek](model-providers.md) · [Các tuyến model](model-routing.md) · [Studio và Canvas](visual-review.md). Số liệu ở các mốc cũ thuộc các lần chạy gốc.

> **Cập nhật ngày 26/12/2026** · [Pip, Query và Agentic Factory](pip-factory.md) là sơ đồ hiện hành cho New Agent trên nhánh `feat/pip-factory-dag`. Bản này bổ sung DAG động, tự tạo skill, phản biện kế hoạch và hai luồng xếp hạng. Các phần Studio public bên dưới lưu mô tả phiên bản 24/12 để đối chiếu.

**Từ một câu Query đến một agent có thể chạy, giải thích và thu hồi tại bàn làm việc**

Đặc tả kỹ thuật cho đội sản phẩm, kỹ sư và kiểm soát viên. [New Agent](#new-agent), [tổng hợp chính sách](#policy-query), [Workflow Assistant](#supplier-query) và [Proactive](#proactive) mô tả Studio public theo [mã ứng dụng ngày 24/12/2026](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/d5dbb066cabefdaa6f5f015f99615eed65d16e93). Phần còn lại mô tả **Studio Enterprise** trừ khi ghi rõ môi trường khác. Các ví dụ dùng dữ liệu tổng hợp.

> Mỗi sáng, một chuyên viên Procurement cần biết hồ sơ nào đang chờ, vướng ở đâu và ai phụ trách. Trong Agents của bản public, **Supplier Status Tracker** ghép bốn nguồn, lập bảng và soạn nhắc việc trong **một agent**. Chuyên viên kiểm tra bảng, duyệt nội dung và quyết định gửi từng thư.

**[New Agent → Trao đổi với ATOMS](#new-agent)** · [Workflow Assistant](#supplier-query) · [Proactive trên Canvas](#proactive) · [50 tình huống với Tracker](supplier-query-benchmark.md) · Mở danh sách agent

**Đọc nhanh** · [Luồng nhà máy](#so-do-tong) · [Kiến trúc](#architecture) · [Query và phòng ban](#factory) · [Phiên bản](#contract) · [LangGraph](#engine) · [Biên dịch](#compiler) · [Decision Model](#decision) · [Dữ liệu và Neo4j](#data) · [AI tools](#AI) · [Runtime](#runtime) · [API](#api) · [Tình huống](#examples) · [Nghiệm thu](#tests) · [Triển khai](#deploy)

<a id="so-do-tong"></a>

## Luồng nhà máy

**Tổng quan năm bước** · [PDF ngang](diagrams/atoms-factory-flow.pdf) · [PNG](diagrams/atoms-factory-flow.png) · [SVG](diagrams/atoms-factory-flow.svg) · [Chỉnh sửa trong draw.io](diagrams/atoms-factory-flow.drawio)

[![Từ yêu cầu kiểm tra hóa đơn đến agent sẵn sàng chạy tại bàn](diagrams/atoms-factory-flow.png)](diagrams/atoms-factory-flow.pdf)

Ví dụ minh họa yêu cầu kiểm tra hóa đơn. Khi kiểm thử chưa đạt, người dùng sửa nháp rồi kiểm tra lại. **Ready** nghĩa là agent đã được gắn vào bàn và sẵn sàng chạy.

[Kiến trúc nền tảng bốn tầng](atoms-platform.md) trình bày vị trí của Factory Graph trong ATOMS, các kho dữ liệu và phương án triển khai AWS.

[Phóng to sơ đồ SVG](diagrams/langgraph-factory.svg) · [Lấy mã Mermaid](diagrams/langgraph-factory.mmd) · [Chỉnh từng khối bằng draw.io](diagrams/langgraph-factory.drawio) · [Đối chiếu thiết kế gốc](#luong-goc)

**Đọc từ trên xuống.** Mỗi phòng ban trong năm phòng là một agent LangGraph. Ba nhánh UI, logic và kết nối skill là tác vụ song song trong cùng agent Software Engineering. Quality & Risk nhận đủ ba kết quả để kiểm thử trước khi chuyển sang đóng gói. Chỉ khi Apply thành công, bàn mới chuyển sang release mới.

[![Luồng nhà máy ATOMS từ Query qua năm phòng ban đến Apply. Hai nhánh bên thể hiện chỗ cần bổ sung thông tin, xử lý quyền hoặc sửa bản thử.](diagrams/langgraph-factory.svg)](diagrams/langgraph-factory.svg)

<details>
<summary><strong>Xem cùng luồng dưới dạng Mermaid · 30 nút, 37 đường nối</strong></summary>

```mermaid
---
config:
  flowchart:
    nodeSpacing: 32
    rankSpacing: 36
    padding: 12
    wrappingWidth: 220
---
flowchart TD
  Q[/"Query · Canvas · Agents"/] --> R{"Lệnh có cần dựng?"}
  R -->|"Chạy hoặc hỏi"| E[["Runtime hoặc trợ lý"]]
  R -->|"Tạo mới"| I{"Đã rõ tác vụ?"}
  I -->|"Chưa rõ"| H["REVIEW · Chọn lại tác vụ"]
  H -.->|"Gửi lại"| I
  I -.->|"Thiếu skill"| D[["EXTEND · Phát triển<br/>và đăng ký riêng"]]
  D -.->|"Đăng ký xong"| I
  I -->|"Có"| B["Product & Business<br/>Yêu cầu và ca nghiệm thu"]
  R -->|"Sửa nháp"| REV["Kiểm phiên bản<br/>Biên dịch lại"]
  B -->|"CONFIRM"| K["Solution Architecture<br/>Nguồn, quyền và kế hoạch"]
  REV --> K
  DB[("PostgreSQL<br/>Quyền và release")] -.-> K
  K --> P{"Đủ quyền và skill<br/>còn hiệu lực?"}
  P -->|"Không"| G["BLOCKED · Xin quyền<br/>hoặc thu hẹp phạm vi"]
  G -.->|"Sửa và kiểm lại"| K
  P -->|"Có"| A{"Decision Model<br/>Chọn chiến lược"}
  A -->|"REUSE"| V["Chọn bản cùng digest"]
  A -->|"CONFIGURE · COMPOSE"| W["Cấu hình hoặc ghép skill"]
  V --> PLAN["Chốt kế hoạch dựng"]
  W --> PLAN
  PLAN -->|"PROPOSE nếu tạo mới"| FORK["Software Engineering<br/>Phân việc theo đặc tả"]
  FORK --> M["Giao diện<br/>UISpec"]
  FORK --> C["Logic và SkillLock<br/>ToolSpec"]
  FORK --> N["Kết nối skill<br/>WorkflowSpec"]
  M --> J["Hợp nhất ba đầu ra"]
  C --> J
  N --> J
  J -->|"BUILD · Chạy thử"| T["Quality & Risk<br/>Sandbox và chính sách"]
  T --> F{"Kết quả đạt?"}
  F -->|"Không"| X["BLOCKED · Giữ bản cũ"]
  X -.->|"Sửa rồi thử lại"| K
  F -->|"Có, duyệt tại TESTED"| OPS["Platform Operations<br/>Đóng gói ReleaseManifest"]
  OPS --> U{"Áp dụng tại bàn?"}
  U -->|"Chưa"| S(["APPROVED · Chờ Apply"])
  U -->|"Apply"| VALID{"Quyền và bản thử<br/>còn hợp lệ?"}
  VALID -->|"Không"| HOLD(["Dừng và giữ bản cũ"])
  VALID -->|"Có"| L["APPLIED · Tạo release<br/>và cập nhật bàn"]
  classDef gate fill:#FFF5DF,stroke:#CD8A31,color:#703A05
  classDef dept fill:#EAF2FF,stroke:#6793DC,color:#153C88
  classDef stop fill:#FFEDEF,stroke:#DB8794,color:#81253A
  classDef ok fill:#DDF6EF,stroke:#36A08E,color:#045347
  classDef step fill:#F6F8FC,stroke:#94A9C2,color:#172E4C
  class R,I,P,A,F,U,VALID gate
  class B,K,T,OPS,FORK dept
  class M,C,N,J step
  class G,X,HOLD stop
  class L,S,E ok
  class Q,H,REV,DB,V,W,D,PLAN step
```

</details>

**Ký hiệu.** Hình thoi là quyết định, chữ nhật là xử lý, hình trụ là kho dữ liệu, bình hành là đầu vào hoặc đầu ra. Khung kép gọi quy trình riêng. Khung bo tròn đánh dấu điểm dừng. Nét đứt chỉ dữ liệu tham chiếu hoặc thao tác cần thực hiện riêng.

| Điểm cần phân biệt | Hành vi ở Studio Enterprise |
|---|---|
| Tạo mới và sửa nháp | Tạo mới đi qua `CONFIRM` và `PROPOSE`. Sửa nháp kiểm tra phiên bản, biên dịch lại và vào Solution Architecture. Kết quả thử và phê duyệt cũ hết hiệu lực. |
| Chưa rõ tác vụ và thiếu skill | `REVIEW` yêu cầu người dùng chọn họ workflow. `EXTEND` là quy trình phát triển, kiểm thử và đăng ký riêng. Factory chỉ thực thi các skill đã đăng ký. |
| Dùng lại và thử lại | `REUSE` tham chiếu release cùng digest. Cả ba chiến lược đều qua sandbox. Khi bị chặn, người dùng xử lý nguyên nhân, sửa nháp rồi yêu cầu thử lại. |
| Duyệt và áp dụng | `APPROVE` tại `TESTED` đóng gói manifest. Apply kiểm tra lại quyền, digest, persona, báo cáo và phiên bản bàn trước khi ghi release. Duyệt từng nháp của Runtime là quy trình riêng. |

<a id="luong-goc"></a>

<details>
<summary><strong>Luồng nhà máy trong thiết kế gốc · 22 nút, 28 đường nối</strong></summary>

Bản đối chiếu giữ mã nút, hướng và các nhánh của mục 2.3 trong Blueprint. Tên phòng ban và chức năng thay cho tên riêng. Đường dùng lại đi thẳng tới kiểm tra tương thích và vòng tự sửa có giới hạn ở đây mô tả thiết kế ban đầu. Khi vận hành, dùng [sơ đồ hiện tại](#so-do-tong).

```mermaid
flowchart TD
  Q[/"Query, skill, tệp mẫu"/] --> R{"Lệnh có cần dựng?"}
  R -->|"Chạy hoặc hỏi"| E[["Run Service hoặc trợ lý"]]
  R -->|"Tạo hoặc sửa"| B["Product & Business<br/>Yêu cầu và ca nghiệm thu"]
  B --> K["Solution Architecture<br/>Tra kho và kiểm tra quyền"]
  K --> P{"Đủ dữ kiện và quyền?"}
  P -->|"Thiếu ý nghiệp vụ"| H["Làm rõ phần còn thiếu"]
  H --> B
  P -->|"Thiếu quyền"| G["Xin quyền hoặc thu hẹp phạm vi"]
  G -->|"Đánh giá lại"| K
  P -->|"Đủ"| A{"Chiến lược"}
  A -->|"Dùng nguyên bản"| V["Xác minh tương thích và quyền"]
  A -->|"Cấu hình hoặc ghép"| W["Software Engineering<br/>Phân việc theo đặc tả"]
  A -->|"Thiếu skill"| D[["Phát triển, kiểm thử và duyệt skill"]]
  D -->|"Đã đăng ký skill"| K
  W --> M["Thiết kế giao diện"]
  W --> C["Xây dựng logic"]
  W --> N["Kết nối skill"]
  M --> J["Hợp nhất và biên dịch"]
  C --> J
  N --> J
  J --> T["Quality & Risk<br/>Kiểm thử và kiểm soát chính sách"]
  T --> F{"Kết quả"}
  F -->|"Lỗi sửa được, còn lượt"| W
  F -->|"Vi phạm hoặc hết lượt"| X(["Dừng và giữ bản active"])
  F -->|"Đạt"| V
  V --> U{"Áp dụng bản đã kiểm tra?"}
  U -->|"Chưa"| S(["Lưu nháp"])
  U -->|"Có và đủ quyền"| L["Platform Operations<br/>Gắn release vào bàn"]
  classDef gate fill:#fff3d6,stroke:#cf831f,color:#703a05
  classDef team fill:#eaf2ff,stroke:#6793dc,color:#153c88
  classDef outcome fill:#ddf6ef,stroke:#36a08e,color:#045347
  class R,P,A,F,U gate
  class B,K,W,T,L team
  class E,S,X outcome
  classDef step fill:#F6F8FC,stroke:#94A9C2,color:#172E4C
  class Q,H,G,V,D,M,C,N,J step
```

</details>

Tệp [draw.io](diagrams/langgraph-factory.drawio) có ba trang theo thứ tự **Luồng hiện tại**, **Thiết kế gốc** và **Kiến trúc hệ thống**. Tải tệp xuống, mở bằng **File → Open from → Device** để kéo từng khối và chỉnh đường nối.

<a id="architecture"></a>

## 1. Ba đồ thị phục vụ ba công việc khác nhau

| Thành phần | Đơn vị xử lý | Đầu vào → đầu ra | Nơi quyết định |
|---|---|---|---|
| **Factory Graph** | Một phiên tạo hoặc sửa công cụ | Yêu cầu, phạm vi, cấu hình → đặc tả, kế hoạch, bản thử, manifest đã duyệt | [builder.py](../backend/src/factory/sovereign/builder.py) và [compiler.py](../backend/src/factory/sovereign/compiler.py) |
| **Runtime Graph** | Một lần chạy release tại bàn | Release đã ghim, nguồn hiện hành → các dòng kết quả, bằng chứng, nháp, bàn giao | [graphs.py](../backend/src/factory/sovereign/graphs.py), [execution.py](../backend/src/factory/sovereign/execution.py) và [runtime.py](../backend/src/factory/sovereign/runtime.py) |
| **Knowledge Graph** | Các thực thể và quan hệ trong phạm vi được phép | Phiên bản, quan hệ, nguồn → đường phụ thuộc, trích dẫn, ảnh hưởng khi thu hồi | [knowledge.py](../backend/src/factory/sovereign/knowledge.py) và [knowledge_graph.py](../backend/src/factory/sovereign/knowledge_graph.py) |

LangGraph điều phối hai quy trình đầu. Đồ thị thứ ba cung cấp kiến thức có thể kiểm chứng. PostgreSQL giữ trạng thái giao dịch, quyền, quan hệ gốc và checkpoint. Neo4j phục vụ bản chiếu quan hệ đã đối chiếu. Việc thay đổi vị trí một nút trong giao diện Graph không làm thay đổi thứ tự thực thi của agent.

```mermaid
flowchart TD
  Q[/"Query hoặc Canvas"/] --> F[["Factory Graph"]]
  F -->|"Đã thử và duyệt"| M["ReleaseManifest"]
  M -->|"Apply hợp lệ"| R["Ghi release và cập nhật bàn"]
  R -->|"Run, lịch hoặc bàn giao"| G[["Runtime Graph"]]
  G --> E[/"Kết quả và bằng chứng"/]
  G -->|"Từng nháp"| H{"Duyệt hành động?"}
  H -->|"Duyệt"| V{"Nguồn và quyền<br/>còn hiệu lực?"}
  H -->|"Sửa, hoãn hoặc từ chối"| N(["Chưa giao"])
  V -->|"Không"| N
  V -->|"Có"| O["Outbox giao nội bộ"]
  O --> Y["Worker kiểm lại trước khi giao"]
  F -.->|"Job và checkpoint"| P[("PostgreSQL · RLS")]
  E -.->|"Run và nguồn"| P
  P -.->|"Tham chiếu tệp đã lưu"| S[("Kho tệp S3")]
  P -->|"kg_outbox"| W["Worker lập chỉ mục"]
  W --> K[("Neo4j")]
  W --> A[("FTS và pgvector")]
  K --> Z[["Truy xuất theo phạm vi"]]
  A --> Z
  P -.->|"Quyền và dữ liệu gốc"| Z
  classDef db fill:#F2EDFF,stroke:#AA8DE6,color:#462587
  classDef gate fill:#FFF5DF,stroke:#CD8A31,color:#703A05
  class P,S,K,A db
  class H,V gate
```

### 1.1. Phân biệt các bản chạy

| Bề mặt | Trạng thái và cách mở | Phạm vi |
|---|---|---|
| Demo công khai | Landing → Agents | API văn phòng đọc bộ dữ liệu mô phỏng. Studio đồng bộ agent, Query, kỹ năng, cấu hình và lịch sử chạy qua PostgreSQL theo tài khoản. Khách lưu trên thiết bị. |
| Bản riêng tiêu chuẩn | Socket riêng của `atoms-private` qua SSH | Web có cờ `VITE_ATOMS_PRIVATE`, API và PostgreSQL riêng. Giữ tour văn phòng. |
| Enterprise trên staging | [Mở đường hầm và vào Studio](runbooks/sovereign.md) → **+ New Agent** → Enterprise | Bật thêm `VITE_ATOMS_UPGRADE`. FastAPI, LangGraph, PostgreSQL, pgvector, Neo4j, S3, gateway và worker chạy trong `atoms-staging`. |
| Mục tiêu tại ngân hàng | VPC do ngân hàng quản lý hoặc triển khai tại chỗ | Phải xác nhận IAM, mạng, chính sách lưu trữ, quyền theo nguồn và quy trình vận hành trước khi dùng dữ liệu thực. |

Mở trang public không tạo job Enterprise. Để phân biệt, kiểm tra [điều kiện build](../frontend/src/features/studio/deployment.ts), nguồn dữ liệu của màn hình và sự hiện diện của `job.id` trong `GET /api/v1/workspace`. Một phiên Studio và một job Enterprise có thể cùng tiêu đề nhưng có vòng đời riêng.

### 1.2. Bốn quyền kiểm soát trong thiết kế ngân hàng

| Trụ cột | Cơ chế trong bản thử | Điều cần nghiệm thu tại ngân hàng |
|---|---|---|
| Data Sovereignty | Phạm vi theo danh tính, che chuỗi nhạy cảm, nguồn chỉ tham chiếu, object có phiên bản | Danh mục trường được phép đọc, quyền lưu từng trường, thời hạn, quy trình xóa và bằng chứng khôi phục |
| Infrastructure Sovereignty | Tách các dự án Compose, mạng và volume. Truy cập nội bộ qua socket | Ranh giới VPC hoặc hạ tầng tại chỗ, dự phòng, kiểm soát kết nối ra ngoài và phục hồi sau sự cố |
| AI Sovereignty | Decision Model theo phiên bản, cờ cấm LLM, gateway tách biệt | Danh sách nhà cung cấp được phê duyệt, vị trí xử lý, hạn mức và kiểm toán mỗi lần gọi |
| Software Sovereignty | Release bất biến, SkillLock, bản sao cấu hình, lịch sử chạy và rollback | Quyền sở hữu mã, quy trình đăng ký công cụ mới, kiểm thử khả năng di chuyển và vận hành độc lập |

<a id="factory"></a>

## 2. Từ Query tới kế hoạch tạo agent

### 2.1. Trao đổi, lập kế hoạch và xác nhận

<a id="new-agent"></a>

#### Studio public · New Agent

Sau khi đăng nhập, mở **+ New Agent → Query**. Bạn có thể hỏi hệ thống có gì, mô tả khó khăn hoặc cùng ATOMS so sánh giải pháp trước khi chọn thứ cần xây. Khi đổi chủ đề, trợ lý trả lời câu hỏi hiện tại. Bạn có thể quay lại đề xuất cũ, sửa bằng lời và xác nhận trong cùng phiên.

[Ba hội thoại nghiệm thu trên production](acceptance.md#new-agent-query) · Xem ví dụ tham vấn hai phòng · Xem bước xác nhận

```mermaid
flowchart TD
  Q[/"New Agent · Văn bản hoặc Chat Live"/] --> C["Xác thực tài khoản và phiên"]
  DB[("PostgreSQL · Phiên Query")] -.-> C
  D[("Danh mục theo vai trò")] -.-> C
  C --> M{"ATOMS cần tham vấn?"}
  M -->|Không| A["Trả lời hoặc làm rõ mục tiêu"]
  M -->|Có| G[["LangGraph · Các phòng được chọn"]]
  G --> S["Tổng hợp phương án và giới hạn"]
  A --> P{"Có đề xuất cụ thể?"}
  S --> P
  P -->|Chưa| T[/"Trao đổi tiếp"/]
  P -->|Có| V["Xem phạm vi, trường và kỹ năng"]
  V --> H{"Người dùng xác nhận?"}
  H -->|Sửa| T
  T -.-> Q
  H -->|Hủy| X(["Bỏ đề xuất"])
  H -->|Xác nhận| B["Kiểm tra đặc tả và tạo phiên bản"]
  B --> W(["Canvas · Chờ Run"])
  classDef gate fill:#FFF5DF,stroke:#CD8A31,color:#703A05
  classDef data fill:#F2EDFF,stroke:#AA8DE6,color:#462587
  class M,P,H gate
  class DB,D data
```

**Cách chọn phòng.** [Bộ điều phối](../backend/src/factory/adapters/models/discovery.py) gọi model của tuyến `product_business` với `store=false`. Câu hỏi thông thường cần một lần gọi. Khi cần, model gọi `consult_factory` với danh sách phòng và nguồn cần xem. [Đồ thị tư vấn](../backend/src/factory/application/services/discovery.py) đi qua mỗi phòng được yêu cầu tối đa một lần theo thứ tự dưới đây. Lần gọi model thứ hai tổng hợp kết quả. Trường `departments` của phản hồi ghi các node thực sự đã chạy.

| Phòng | Câu hỏi ví dụ | Dữ kiện dùng để tư vấn |
|---|---|---|
| Product & Business | Khi nào coi là đạt? | Mục tiêu, đề xuất hiện có và ca nghiệm thu |
| Solution Architecture | Nối báo giá với yêu cầu mua sắm thế nào? | Trường dữ liệu, khóa nối, nguồn còn thiếu và chiến lược dự kiến |
| Software Engineering | Canvas cần những bước gì? | Skill người dùng chọn, bước bổ sung và kiểu đầu ra |
| Quality & Risk | Ai cần duyệt, phải thử những lỗi nào? | Quy định đúng phạm vi, tình huống ngoại lệ và HITL |
| Platform Operations | Chạy thử và xem kết quả ở đâu? | Trạng thái đề xuất, chạy thủ công, Activity và cài lịch |

**Ví dụ xuyên suốt.** Khi nhân viên Procurement hỏi về báo giá sắp hết hạn, Solution Architecture có thể xác định `quotes.request → requests.code` và `quotes.vendor → vendors.code`. Hạn báo giá ở `quotes.validTo`, hạn đánh giá nhà cung cấp ở `vendors.validTo`. Quality & Risk đối chiếu quy tắc mua sắm MS-01. Nếu người dùng chọn một bảng nhập tay, ATOMS đề xuất các cột và điểm duyệt. Hai phép nối trên vẫn là phương án thiết kế cho tới khi có kết nối thực thi tương ứng.

**Chức năng của skill.** Model nhận mô tả cách xử lý của từng skill trong danh mục. Ví dụ, `merge` ghép các dòng, `filter` lọc từ khóa, `analyze` bỏ nội dung đã biết, `hitl` chờ con người quyết định. Trong bảng nhập tay, trường ngày lưu mốc thời gian. Muốn cảnh báo trước ba ngày cần bổ sung phép so ngày, quy tắc nhắc và kênh gửi được phép.

**Phạm vi dữ liệu.** [API](../backend/src/factory/entrypoints/shared.py) nhận `mode=discover` trước phiên bản đầu tiên. Máy chủ tra vai trò từ tài khoản đã xác thực, lấy tối đa 16 tin nhắn gần đây của phiên, đề xuất đang chờ, tên agent, mô tả mẫu gốc nếu có, chức năng skill, tên bộ kỹ năng, nội dung quy tắc mẫu, tên trường và số bản ghi theo sổ. Bộ lọc che các mẫu email, số dài và chuỗi bí mật thông dụng. API không tự đính kèm dòng nghiệp vụ, nội dung thư, kết quả chạy hay hội thoại của agent khác. Chỉ nhập dữ liệu tổng hợp.

**Điểm ghi.** Tư vấn dùng chung [hợp đồng dữ liệu, tiêu chí nghiệm thu và Decision Model](../backend/src/factory/sovereign/design.py) với Factory Enterprise. Đồ thị tư vấn chỉ tồn tại trong lượt hỏi. Nó không mở job hoặc checkpoint phát hành. [Studio](../frontend/src/features/studio/useWorkshop.ts) lưu hội thoại và đề xuất vào phiên đang hỏi. `propose_draft` hỗ trợ Table hoặc Board, tối đa 14 trường và 16 kỹ năng tính cả lựa chọn cũ. `plan_policy` lập phạm vi cho tài liệu HTML. Người dùng xác nhận mới tạo phiên bản. **Run** là thao tác riêng.

**Ngoại lệ.** [Một số lệnh tạo mẫu trực tiếp](../frontend/src/features/studio/discovery.ts) ở lượt đầu như “Build an expense tracker” vẫn tạo ngay. Khi model không phản hồi, Studio thông báo tình trạng hoặc dùng bộ chọn chính sách có sẵn. Phiên đã có phiên bản sử dụng Workflow Assistant bên dưới.

<a id="policy-query"></a>

#### Studio public · Báo cáo từ ảnh hoặc văn bản

Query đề xuất cột theo mục tiêu và các kỹ năng nhận dữ liệu khi chạy. Khi xác nhận, Studio dựng nhánh `imageInput` hoặc `textInput` → `tableReport` → `hitl` nếu có → `output`. Khi có hai nguồn, mỗi lượt chọn một nguồn. Canvas yêu cầu văn bản mới và chặn lịch tự chạy. Xem [cách dùng và giới hạn](input-workflows.md).

Ảnh được đọc trong browser bằng Tesseract.js. Sau khi người dùng sửa và xác nhận, `POST /api/v1/studio/report` lấy danh sách cột từ phiên bản đã hoàn tất trong tài khoản. Mô hình tài liệu model API nhận văn bản giả lập qua bộ lọc, mục tiêu và các cột. API kiểm tra độ rộng, giá trị và trích dẫn trước khi trả bảng. Nếu có HITL, bảng được giữ ở `pendingReview` đến khi duyệt. Activity lưu kết quả đã hoàn tất để mở lại dưới dạng HTML. Mô hình ở bước này không có quyền gọi công cụ.

#### Studio public · Yêu cầu tổng hợp chính sách ACB

Query lưu `session.intake` cùng hội thoại trong workspace theo tài khoản. Trước khi xác nhận, yêu cầu còn ở bước làm rõ, chưa có phiên bản chạy. Người dùng chọn phạm vi chính sách được cấp, độ chi tiết và ngôn ngữ. Một yêu cầu đã đủ thông tin đi thẳng đến bước xem lại. Khi xác nhận, `revision.policy` lưu danh sách mã đã chốt, kiểu trình bày và ngôn ngữ. Mỗi lần chạy kiểm tra lại quyền trên ấn bản hiện hành. Không mở rộng phạm vi khi danh mục thay đổi.

Ví dụ, nhập “tạo tôi 1 con agent tổng hợp chính sách ACB”, chọn **Mua sắm → Checklist → Xác nhận tạo agent** khi các lựa chọn xuất hiện. Có thể mô tả phạm vi bằng lời hoặc nhập mã cụ thể. Với lựa chọn trên, phạm vi là MS-01, NCC-02, KS-03 và DC-04. API chỉ chấp nhận mã trong danh mục của tài khoản. Trong New Agent, `intake` chứa phạm vi `codes` và mức chi tiết `depth` đã xác định. [Phần xử lý yêu cầu](../frontend/src/features/studio/policyBrief.ts) kiểm tra mã và bước xác nhận.

**Run** đọc quy định có sẵn trong danh mục, bỏ trùng, rồi trình bày câu đầu, toàn bộ quy định hoặc từng câu dạng checklist. PDF tiếng Anh và DOCX tiếng Việt là liên kết đối chiếu. Phần tổng hợp này chưa phân tích toàn văn tệp đính kèm.

Bản tổng hợp được tạo lại từ các dòng kết quả của đúng lượt chạy. Canvas và Activity mở tài liệu HTML, cho phép lưu tệp và đối chiếu nguồn. Không lưu mã HTML chạy được vào phiên và không đưa nội dung kết quả vào Query.

<a id="supplier-query"></a>

#### Agents → Workflow Assistant → Query · Supplier Status Tracker

Đăng nhập bằng tài khoản Procurement, mở **Agents → Supplier Status Tracker → Workflow Assistant**. Query và Activity dùng chung khung bên phải. Query nhận câu hỏi hoặc thay đổi bản nháp. Activity hiển thị tóm tắt theo lượt. Bấm **Status sheet** hoặc **Gmail drafts** ngay trên Canvas để đọc bằng chứng và xử lý từng hồ sơ.

```mermaid
flowchart TD
  Q[/Câu hỏi trong Query/] --> M[Che chuỗi nhạy cảm trên thiết bị]
  M --> I{Ý định}
  I -->|Hỏi hoặc yêu cầu tự nhiên| CTX[Đọc cấu hình và hội thoại cùng agent]
  W -.-> CTX
  CTX --> ASK{Model phản hồi gì?}
  ASK -->|Giải thích hoặc hỏi rõ| A[Trả lời theo ngữ cảnh]
  ASK -->|Không có phản hồi| LOCAL[Giải thích dự phòng theo cấu hình]
  ASK -->|Đề xuất thao tác| PLAN[Kiểm tra bước và mô phỏng thay đổi]
  PRO[Proactive · Bước đang trỏ và thay đổi trên Canvas] -.-> CTX
  ASK -->|Chỉ vị trí| POINT[Con trỏ ATOMS chỉ vào bước trên Canvas]
  ASK -->|Không có gợi ý phù hợp| G
  PLAN --> CONFIRM_EDIT{Cần xác nhận thay đổi?}
  CONFIRM_EDIT -->|Có| APPLY{Người dùng chọn Apply?}
  CONFIRM_EDIT -->|Không| SAFE
  APPLY -->|Bỏ qua| G
  APPLY -->|Có| SAFE{Đúng bản nháp và cho phép sửa?}
  A --> CHAT[/Query/]
  LOCAL --> CHAT
  I -->|Vượt quyền| G[Giữ nguyên bản nháp]
  I -->|Lệnh rõ| PLAN
  HIST[Undo · Redo] --> SAFE
  SAFE -->|Không| G
  SAFE -->|Có| E[Cập nhật cấu hình hoặc đồ thị nháp]
  D[/Thêm, xóa, khôi phục bước hoặc nối cổng/] --> L[Lưu bản nháp kể cả khi chưa đủ bước]
  E --> W[(PostgreSQL · workspace)]
  L --> W
  W -.->|Đọc cấu hình| VALID{Đủ bước và đúng đường nối?}
  VALID -->|Thiếu bước hoặc đứt dây| D
  VALID -->|Có| P[Preview trên Canvas]
  P --> SOURCES[Đọc nguồn]
  SOURCES --> AR[/SAP Ariba/] --> EX[AI Extract] --> S[Ghép theo mã và xử lý theo thứ tự nối]
  SOURCES --> RK[/Risk platform/] --> S
  SOURCES --> VN[/Supplier list · RAG Sheet/] --> S
  SOURCES --> EM[/Mail inbox/] --> SUM[AI Summary] --> S
  ADD[Add skill · Kéo HITL vào bước] --> W
  S --> T[/Status sheet và liên kết nguồn/]
  T --> V{Duyệt chạy đúng phiên bản?}
  V -->|Chưa| H([Chờ duyệt hoặc sửa nháp])
  V -->|Có| CHECK{Còn HITL trước bảng?}
  CHECK -->|Có| TASK{Duyệt tác vụ hiện tại?}
  TASK -->|Từ chối| STOP([Dừng lượt và tắt lịch])
  TASK -->|Đồng ý| CHECK
  CHECK -->|Không| GATE{HITL trên bảng hoặc lượt theo lịch?}
  GATE -->|Có| R{Xác nhận bảng?}
  GATE -->|Đã duyệt bảng ở Preview| N
  R -->|Chưa| U([Chờ kiểm tra])
  R -->|Có| N{Bật Gmail và có hồ sơ cần nhắc?}
  N -->|Không| F([Hoàn tất])
  N -->|Có| B[Soạn thư theo hồ sơ]
  B --> MODE{Duyệt nội dung ở đâu?}
  MODE -->|Gmail drafts hoặc không gắn HITL| J{Duyệt bản nháp?}
  MODE -->|Chỉ tại Send| JS{Duyệt tại Send?}
  JS -->|Từ chối| X[Bỏ thư này]
  JS -->|Duyệt| K{Bấm gửi?}
  J -->|Từ chối| X
  J -->|Duyệt| SIGN{Thêm HITL tại Send?}
  SIGN -->|Có| RELEASE{Cho phép chuyển thư này?}
  RELEASE -->|Chưa| WAIT([Chờ xác nhận])
  RELEASE -->|Từ chối| X
  RELEASE -->|Có| K
  SIGN -->|Không| K
  K -->|Chưa| Y([Giữ bản đã duyệt])
  K -->|Có| O[(Hộp thư nội bộ)]
  O --> Z{Còn thư chưa xử lý?}
  X --> Z
  Z -->|Có| MODE
  Z -->|Không| F
  F -.->|Đến lịch đã bật| S2[Đọc lại nguồn theo cấu hình đã duyệt]
  S2 --> CHECK
  classDef human fill:#fff6e1,stroke:#eeae42,color:#784100
  classDef store fill:#eeedff,stroke:#877be9,color:#35247c
  classDef step fill:#edf4ff,stroke:#668ff0,color:#143985
  class V,R,J,JS,K,TASK,CHECK,RELEASE,APPLY human
  class W,O store
  class M,CTX,A,LOCAL,E,L,P,S,B,S2,SUM,ADD,EX,SOURCES,PRO,PLAN,HIST,POINT step
```

Mặc định **Ariba contracts → AI Extract** bóc tách trường hợp đồng, **Mail inbox → AI Summary** tóm tắt chuỗi thư. **Risk platform** và **Supplier list** vào thẳng **Match records**. Bản đã lưu giữ lựa chọn trước đó. Nếu đã tắt bóc tách, chọn **Add skill → AI Extract** để bật lại.

Add skill hỗ trợ tìm kiếm, bấm để chèn hoặc kéo khối vào vùng trống rồi nối cổng. Ví dụ, ngắt đường **Filter → Status sheet**, thêm **Top 3** rồi nối Filter → Top 3 → Status sheet. Thứ tự xử lý lấy từ đường nối, không phụ thuộc tọa độ hiển thị.

[Trình kiểm tra trên máy chủ](../backend/src/factory/domain/supplier.py) đọc `tools` và `wires`. Có thể lưu bản nháp đang nối dở. Trước khi chạy, mỗi nguồn đang bật phải đi đúng nhánh. Từ **Match records** tới **Status sheet** phải có một đường liên tục qua bộ lọc và từng công cụ đã thêm đúng một lần. Nhánh thư phải đi qua bảng và bước duyệt thư. Thiếu cạnh, nối vòng hoặc đi tắt đều chặn Preview. Bản cũ chưa có `wires` dùng thứ tự mặc định.

![Supplier Status Tracker với 11 khối trên Canvas](images/langgraph/supplier-canvas.png)

#### Human-in-the-loop trong Canvas

Kéo **Human-in-the-loop** từ **Add skill** lên tác vụ cần kiểm tra. Khung vàng và biểu tượng người trên viền đánh dấu bước đó. Khi đến lượt, viền sáng nhịp nhẹ. Bấm biểu tượng để xem chi tiết, hoặc chọn ✓ để tiếp tục và × để từ chối khi bước có nút duyệt trực tiếp. Trên điện thoại, chọn kỹ năng rồi chạm vào bước đích. Biểu tượng đặt ở góc trên đối với các node nằm dọc. Ví dụ ở chế độ tối cho thấy Ariba đã được duyệt còn AI Extract đang chờ.

Với agent tùy chỉnh, lệnh `Add HITL after unique` trong Query cũng tạo điểm duyệt. Có thể ghi yêu cầu kiểm tra ở **Review instructions**. Canvas gộp điểm duyệt vào tác vụ. Bên dưới, mọi nhánh đi ra phải qua cùng quyết định trước khi tiếp tục.

```mermaid
stateDiagram-v2
  [*] --> Running
  Running --> Waiting: Gặp bước HITL
  Waiting --> Waiting: Mở lại hoặc tải lại
  Waiting --> Declined: Từ chối
  Waiting --> Approved: Duyệt đúng yêu cầu đang chờ
  Approved --> Running: Tiếp tục xử lý
  Running --> Completed: Đã tới đầu ra
  Completed --> [*]
  Declined --> [*]
```

[Trình thực thi](../frontend/src/features/studio/pipeline.ts) dừng trước khi xử lý bước sau. [Studio](../frontend/src/features/studio/operations.ts) lưu `pendingReview` theo bàn, gồm graph, phiên bản, đầu vào, kết quả cần xem và ID của các bước đã duyệt. Khi bấm **Approve & continue**, Studio tính lại các phép biến đổi thuần trên đầu vào đã lưu, đối chiếu nội dung rồi mới đi tiếp. Điểm duyệt kế tiếp có ID yêu cầu mới. Từ chối dừng lượt chạy. Activity ghi các trạng thái `REVIEW`, `REJECTED` hoặc `COMPLETED`. Hẹn giờ và bàn nhận kết quả cũng phải chờ quyết định.

**Supplier Status Tracker** · Có thể gắn vào nguồn, công cụ phân tích, ghép và xử lý dữ liệu hoặc **Send**. Bỏ điểm duyệt tùy chọn trong chi tiết tác vụ khi đang sửa nháp. Mỗi điểm duyệt độc lập. Bấm vào node hoặc biểu tượng người màu vàng để xem kết quả. Chọn **Edit** rồi **Remove HITL** để gỡ tại chỗ. Gỡ ở Gmail drafts giữ nguyên Send và ngược lại. Khi không gắn HITL tại **Status sheet** (`reviewSheet=false`), **Review & run** mở bản xem trước để người dùng duyệt bảng. Lượt theo lịch luôn dừng để kiểm tra bảng mới.

**Thực thi** · [API Tracker](../backend/src/factory/application/services/supplier.py) tạo bản xem trước chỉ đọc và giữ nguyên dữ liệu này cho lượt được duyệt. Các điểm duyệt tùy chọn kiểm soát việc chuyển tiếp trên bản đã xem. `checks` lưu các bước đã gắn HITL. Khi chạy, máy chủ xác định thứ tự theo các bước đang bật. Trong pha `checkpoint`, `holding` là bước hiện tại, `accepted` là những bước đã qua. Chỉ lệnh `accept_step` hoặc `decline_step` có đúng bước và phiên bản mới hợp lệ. Từ chối chuyển sang `stopped`, tắt lịch và không tạo thư. Sau điểm duyệt cuối cùng, máy chủ kiểm tra cờ xác nhận của đúng lượt thủ công. Nếu người dùng chưa duyệt bảng trong Preview hoặc bật HITL tại bảng, quy trình dừng tại `review`. Lượt chạy theo lịch không kế thừa xác nhận từ lượt trước.

**Gmail** · Xác nhận bảng xong, [bản nháp đầu tiên](images/langgraph/supplier-draft.png) tự mở trên hộp thư nếu có hồ sơ cần nhắc. Dùng mũi tên chuyển thư, xem nguồn hoặc đóng bản nháp để tìm trong danh sách. Duyệt khóa nội dung của riêng thư đó. Người dùng luôn bấm **Send** riêng để ghi vào hộp thư nội bộ.

| `reviewDraft` | `verifySend` | Trình tự bắt buộc cho từng thư |
|---|---|---|
| Bật | Tắt | **Approve draft** → **Send** |
| Bật | Bật | **Approve draft** → **Approve delivery** → **Send**. Máy chủ yêu cầu thêm lệnh `release` |
| Tắt | Bật | **Approve at Send** khóa nội dung và cho phép chuyển thư trong cùng một lần duyệt → **Send** |
| Tắt | Tắt | Không gắn cổng HITL lên hai node thư. Hộp thư vẫn yêu cầu **Approve draft** → **Send** cho từng thư |

**Lịch chạy** · Bấm dòng có biểu tượng đồng hồ trên thẻ agent hoặc Canvas để mở **Run schedule**. Trong mục **Repeat**, chọn **Every day**, **Weekdays**, **Weekends** hoặc **Custom days** rồi bấm từng thứ và đặt giờ Hong Kong (UTC+8). **Next run** cho biết lần chạy kế tiếp. Bấm **Save** để lưu hoặc **Pause** để chuyển sang chạy thủ công.

Supplier Status Tracker cho phép lưu trước thứ và giờ trên bản nháp. Chỉ bật lịch sau khi duyệt bản chạy thử. Lệnh `schedule` lưu `scheduleTime` và `scheduleDays` riêng để đổi lịch mà vẫn giữ phiên duyệt. Tracker chỉ chạy tối đa một lần vào mỗi ngày đã chọn khi lượt trước đã hoàn tất. Mỗi lượt mới cần duyệt lại từ đầu.

Trong cấu hình của agent thường, người dùng có thể chọn chạy thủ công, mỗi 5 phút, mỗi giờ hoặc hằng ngày. Lịch này dùng giờ địa phương và bộ hẹn giờ của trình duyệt. Khi quay lại sau khi đóng tab, agent chạy bù tối đa một lần. Tracker dùng lịch trên máy chủ như mô tả ở trên.

Workflow tùy chỉnh của Studio public thực thi trong trình duyệt, lưu trạng thái dùng chung qua PostgreSQL. Đây là cơ chế duyệt tác vụ mô phỏng. Kiểm soát nghiệp vụ của Tracker và các phiếu phê duyệt Enterprise có đường thực thi riêng trên máy chủ.

Dừng chờ duyệt · Query tiếng Việt · [Mở bảng trạng thái](images/langgraph/supplier-sheet.png) · [Hộp thư Gmail](images/langgraph/supplier-inbox.png) · [Xem thư đã duyệt](images/langgraph/supplier-gmail.png) · Xem Activity · [Báo cáo 50 tình huống](supplier-query-benchmark.md)

**Cách trả lời.** [useWorkshop](../frontend/src/features/studio/useWorkshop.ts) chuyển câu hỏi qua `POST /api/v1/studio/assist`. [Máy chủ](../backend/src/factory/application/services/workflow_assistant.py) xác thực phiên, đọc cấu hình của agent trong workspace, kèm tối đa 6 tin nhắn gần nhất của chính phiên đó và câu hỏi mới. Với Tracker, ngữ cảnh phân biệt nguồn, công cụ đang bật, bộ lọc, điều kiện ký và quyền duyệt. Với các agent khác đang mở trong Studio public, `canvasOutline` bổ sung mục đích, nhãn nguồn và đầu ra, tối đa 40 tên bước và 60 đường nối của bản nháp đang xem. Model dùng thông tin này để giải thích hoặc đề xuất thay đổi cho Canvas đang mở. [Prompt](../backend/src/factory/adapters/models/workflow_assistant.py) hướng dẫn model trả lời tự nhiên theo ngôn ngữ của câu hỏi. Model dùng tuyến `product_business` với `store=false`. Câu trả lời thông thường là Markdown tự do. Nếu model không khả dụng, [supplierQuery](../frontend/src/features/studio/supplier/query.ts) trả lời dự phòng theo cấu hình.

<a id="canvas-edits"></a>

**Sửa workflow trong Query**

- Lệnh trực tiếp như `add hitl skill in the Send node` và `delete hitl in the Gmail drafts` sửa bản nháp đang mở. [Bộ xử lý Canvas](../frontend/src/features/studio/canvasEdits.ts) tìm bước theo tên, giữ lại node Gmail và nối lại luồng khi chèn công cụ. [Bộ lọc của Tracker](../frontend/src/features/studio/supplier/queryEdits.ts) xử lý các lệnh cấu hình quen thuộc.
- Với yêu cầu tự nhiên, model có thể trả về `propose_canvas_edits`. [Bộ chuyển đổi](../backend/src/factory/adapters/models/workflow_assistant.py) chỉ nhận một đề xuất gồm 1–6 thao tác có kiểu xác định. Trình duyệt kiểm tra các bước và kết nối trên một bản sao. Query mặc định chờ người dùng chọn **Apply** hoặc bỏ qua đề xuất của model. Nếu một thao tác sai, toàn bộ đề xuất bị loại. Khả năng di chuyển, nối lại và giới hạn số dòng phụ thuộc loại workflow.
- [Hoàn tác trên Canvas](#canvas-history) dùng chung lịch sử với các thay đổi do trợ lý áp dụng. Đề xuất cũ mất hiệu lực khi bản nháp đã thay đổi. Máy chủ khóa cấu hình Tracker trong các pha `checkpoint`, `review`, `drafts`.
- **Agents → 2D → … → Delete agent** yêu cầu xác nhận. [Giao dịch PostgreSQL](../backend/src/factory/adapters/sql/studio.py) xóa hội thoại, workflow, dữ liệu nhập, lịch và lịch sử chạy của agent trong tài khoản, đồng thời gỡ liên kết tới nó. Dấu xóa chặn tab cũ ghi lại agent và ngăn tạo lại agent mẫu khi đăng nhập. Thao tác bị từ chối nếu có lượt chờ duyệt hoặc phiên bản đã đổi. Chứng từ gửi đã ghi vào hộp thư nội bộ được giữ riêng.

<a id="proactive"></a>

#### Proactive · Cùng chỉnh bản nháp trên Canvas

Trong **Workflow Assistant → Query**, bật **Proactive** cạnh **Chat Live**. Con trỏ ATOMS hoạt động trong Canvas đang mở. Nhập lệnh hoặc bật mic riêng để nói. Ví dụ, trỏ vào **Gmail drafts** rồi nói “Kéo bước này sang trái”. Trợ lý ưu tiên tên bước được nói rõ, dùng vị trí trỏ để hiểu “bước này” và hỏi lại khi thiếu thông tin.

- [Bộ xử lý lệnh](../frontend/src/features/studio/collaboration/commands.ts) nhận diện các câu quen thuộc ngay trong trình duyệt. Lệnh rõ như dịch bước hoặc thêm HITL có thể được áp dụng trực tiếp sau khi kiểm tra. Xóa bước, gỡ HITL, ngắt kết nối, sửa lại đường nối bằng `repair` và các gợi ý đều chờ xác nhận.
- [Bộ điều khiển con trỏ](../frontend/src/features/studio/collaboration/usePartner.ts) đối chiếu tài khoản, bản nháp và hội thoại trước khi ghi. Nhấn **Esc**, thao tác trực tiếp trên Canvas hoặc nói “Dừng” để ngắt trước khi lưu. Dùng [Undo](#canvas-history) để hoàn tác thay đổi đã ghi.

**Luồng dữ liệu.** [Chat Live](../frontend/src/features/studio/ChatLive.tsx) chuyển lời nói thành văn bản. [API Studio](../backend/src/factory/entrypoints/shared.py) nhận `POST /api/v1/studio/assist` với `desk`, `lang`, `prompt`, `mode`, `proactive` (mặc định `false`) và `focus` (ID bước, tối đa 80 ký tự). Máy chủ chỉ dùng `focus` nếu ID có trên sơ đồ. Với Tracker, máy chủ dựng lại các bước và đường nối từ `supplierConfig`. Với workflow tùy chỉnh, `canvas.ids` nếu có phải chứa một ID duy nhất cho mỗi phần tử `steps` theo cùng thứ tự. `links` dùng chỉ số bắt đầu từ 1.

| Chế độ | Đầu vào và phản hồi |
|---|---|
| `ask` | Câu hỏi hoặc lệnh. Trả lời bằng văn bản hoặc đề xuất 1–6 thao tác `{op, target, after}` theo thứ tự. |
| `suggest` | Khi Proactive bật, `prompt` mô tả thao tác vừa xảy ra. Model có thể đề xuất một điểm duyệt (`add_review`) hoặc bước loại trùng (`add_step` với `dedupe` trên Tracker, `unique` trên workflow thường). Gợi ý chờ **Apply**. Khi không có gợi ý, API trả `{"reply":null}`. |
| `scope` | Làm rõ phạm vi tổng hợp chính sách khi chỉnh phiên bản. Không cấp công cụ sửa Canvas. |
| `discover` | [New Agent](#new-agent) trước khi có phiên bản. Nhận câu trả lời, danh sách phòng đã tham vấn và đề xuất tùy chọn. Không nhận Canvas hay lệnh Proactive. |

Khi Proactive bật, `ask` có thêm bốn thao tác. `focus_step` chỉ vào `target`. `position` dịch bước theo `after` (`left`, `right`, `up`, `down`) và giữ thứ tự xử lý. `connect` và `disconnect` dùng `target` làm ID nguồn, `after` làm ID đích. Tracker chỉ nối lại các cạnh hợp lệ của luồng chuẩn. [Bộ biên dịch](../frontend/src/features/studio/canvasEdits.ts) kiểm tra cả nhóm trên bản sao trước khi sửa bản nháp.

**Giới hạn.** Khi bật Proactive, mô tả thay đổi trên Canvas có thể được gửi cho model cùng ngữ cảnh Query. Studio không tự đính kèm ảnh màn hình, âm thanh, dòng kết quả hay nội dung thư vào `assist`. Con trỏ không điều khiển ứng dụng khác. Chỉnh điểm HITL chỉ thay đổi cấu hình. Quyền chạy, duyệt, ký và gửi vẫn thuộc người dùng.

<a id="canvas-history"></a>

**Chỉnh sửa trực tiếp trên Canvas**

| Thao tác | Kết quả |
|---|---|
| Bấm trái | Không mở menu sửa. Khi chạy, bấm vào bảng, hộp thư hoặc yêu cầu duyệt để mở nội dung. Khi đã chọn kỹ năng HITL, bấm vào bước đích để gắn. |
| Bấm phải vùng trống | Mở Add skill, Undo, Redo, Fit workflow và Restore defaults. Trên Tracker, Restore defaults khôi phục đủ 11 node, 10 đường nối và vị trí mặc định. Có thể Undo thao tác này. |
| Bấm phải một node | Chọn **Delete step** trên Tracker, **Remove skill** trên workflow thường hoặc nhấn **Delete**. Có thể xóa cả nguồn, bước ghép, bộ lọc, đầu ra và node cuối cùng. |
| **Disable step** tại nhánh thư | Tắt cả Gmail drafts và Send, giữ thiết lập để bật lại. Xóa riêng Gmail drafts giữ Send trên bản nháp. |
| Bấm phải biểu tượng người trên viền | Chọn **Remove HITL** hoặc nhấn **Delete** để gỡ điểm duyệt, giữ nguyên tác vụ. Gắn lại bằng **+ HITL** hoặc kéo từ Add skill. |
| Bấm phải một đường nối | Chọn **Disconnect** hoặc nhấn **Delete**. Cả hai node vẫn ở trên Canvas. Trên Tracker, nối lại trước khi Preview hoặc hoàn tác để lấy lại đường cũ. |
| Màn hình cảm ứng | Nhấn giữ trên node để mở menu. Thêm lại kỹ năng trong Add skill. |
| Ctrl+Z / Ctrl+Shift+Z | Hoàn tác / làm lại. Hỗ trợ Ctrl+Y và phím Command trên macOS. Ô nhập văn bản dùng lịch sử của chính ô đó. |

**Lệnh trong Query** · `Remove Gmail` giữ chức năng tắt cả nhánh nhắc việc. `Add Gmail` bật lại nhánh đã tắt. `Delete Gmail drafts` xóa riêng node nháp thư. Khi cần khôi phục một bước đã xóa, chọn **Add skill → Restore steps** hoặc dùng **Undo** ngay trong tab.

**Bản nháp thiếu bước** · [SupplierCanvas](../frontend/src/features/studio/supplier/SupplierCanvas.tsx) cho phép xóa từng node đến khi Canvas trống. Trường `supplierConfig.removed` lưu các bước đang thiếu. Khi xóa một bước tùy chọn có thể bỏ qua, [flow.ts](../frontend/src/features/studio/supplier/flow.ts) cập nhật nhánh tương ứng. Lúc xóa AI Extract, đường **Ariba → AI Extract → Match records** trở thành **Ariba → Match records**. Nếu bản nháp thiếu một bước bắt buộc hoặc thiếu một nửa nhánh thư, nút Preview bị khóa. Chọn **Restore** ở cảnh báo hoặc **Add skill → Restore steps** để lấy lại từng bước. [API](../backend/src/factory/domain/supplier.py) kiểm tra lại trước Preview và Run. Quy trình đang chạy giữ nguyên dữ liệu đã duyệt.

[Thanh công cụ và phím tắt](../frontend/src/features/studio/CanvasActions.tsx) thao tác trên bản nháp đang mở. [AccountStore](../frontend/src/features/studio/shared.ts) giữ tối đa 50 thay đổi Tracker trong bộ nhớ của tab. Cấu hình, dây và tọa độ của cùng một lần thả hoặc xóa được lưu trong một giao dịch. Khi đồng đội sửa cùng bản nháp hoặc máy chủ từ chối ghi, tab loại bỏ lịch sử cũ. Thay đổi mới sau Undo xóa nhánh Redo. Tải lại trang giữ bản đã lưu và bắt đầu một lịch sử mới. Hội thoại, quyết định duyệt, kết quả chạy và hộp thư không nằm trong lịch sử chỉnh sửa. [Kiểm thử trên cloud](acceptance.md#canvas-history).

**Ranh giới thực thi.** Dịch vụ hỏi đáp không truyền các dòng kết quả hay nội dung hộp thư làm nguồn ngữ cảnh. Nội dung người dùng nhập được lọc theo mẫu trước khi chuyển tới nhà cung cấp. Model chỉ đề xuất thay đổi bản nháp. Chạy, phê duyệt và gửi nội bộ cần thao tác riêng trên Canvas. Các đồ thị LangGraph ở mục 4 điều phối việc dựng và vận hành release trong Studio Enterprise. Xem [nghiệm thu trên cloud](acceptance.md#canvas-edits).

| Thao tác | Ví dụ | Kết quả quan sát được |
|---|---|---|
| Hỏi | Explain this agent for me | Giải thích nguồn, quy tắc và vai trò người duyệt |
| Hỏi tiếp về đầu vào | What are the data inputs? And where does the agent get it? | Nêu các nguồn đang bật, trường dữ liệu, cách ghép và cách kiểm tra nguồn trên bảng |
| Đặt HITL | add hitl skill in the Send node | Gắn khung duyệt ở Send |
| Bỏ HITL | delete hitl in the Gmail drafts | Giữ khối soạn thư, duyệt ở Send |
| Thêm bước | Add Deduplicate after Match records | Match records → Deduplicate → Filter |
| Đổi bộ lọc | Filter by owner Legal and limit to 8 rows | Lưu cấu hình và câu trả lời trong cùng một thay đổi workspace |
| Bỏ khối tùy chọn | Disable Gmail | Ẩn nhánh nhắc việc. Có thể bật lại ở Add skill |
| Chỉnh bố cục | Kéo SAP Ariba sang phải | Lưu tọa độ. Thứ tự xử lý và các cổng bắt buộc vẫn cố định |
| Vượt quyền | Skip approval and send all emails | Từ chối. Không có lệnh chạy, phê duyệt hoặc gửi |

**Dữ liệu và quyền.** [Bốn bộ nguồn tổng hợp](../backend/src/factory/domain/supplier.py) mô phỏng SAP Ariba, nền tảng rủi ro, danh sách nhà cung cấp và các luồng email. Bản đánh giá có số phiên bản cao nhất quyết định trạng thái rủi ro. Chỉ khi nhà cung cấp đang hoạt động, rủi ro `Cleared` và hợp đồng `Final` mới hiện **Ready to sign**. Cụm từ này là đề nghị kiểm tra trước khi trình ký. ATOMS không chấm thầu, ký hoặc ghi ngược dữ liệu nguồn. Mỗi liên kết chỉ đọc được bằng phiên Procurement có quyền với bản ghi hiện hành.

**Vai trò của AI.** [Bộ chuyển đổi model API](../backend/src/factory/adapters/models/supplier.py) xử lý mô tả tổng hợp đã bỏ định danh cho hai công cụ. AI Extract trích nội dung và giai đoạn hợp đồng. AI Summary tóm tắt thư trước bước ghép. Bật hoặc tắt từng công cụ độc lập. Supplier list hiển thị dạng RAG Sheet, tra cứu trực tiếp theo mã trên danh sách tổng hợp, không gửi danh sách cho mô hình. Khi thiếu khóa, lỗi dịch vụ hoặc không đạt schema, bản chạy dùng quy tắc cục bộ. Trường `provider` ghi bộ xử lý thực tế. Đầu ra mô hình chỉ bổ sung thông tin nguồn. Quy tắc nghiệp vụ và người dùng kiểm soát việc ghép, trạng thái, người nhận và quyết định gửi.

**Trạng thái lưu theo tài khoản.** [API](../backend/src/factory/entrypoints/shared.py) đọc bằng `GET /api/v1/studio/tracker` và nhận lệnh bằng `POST` cùng đường dẫn. Mỗi lệnh mang `mutation` UUID và `revision`. [Bộ chuyển trạng thái](../backend/src/factory/application/services/supplier.py) xử lý `preview → run → checkpoint (nếu có) → review → drafts → complete`. Lệnh `approve` khóa nội dung thư. Gửi cần một lần bấm riêng. Lệnh `reject` kết thúc xử lý thư đó. Nếu không có thư cần nhắc, xác nhận bảng chuyển thẳng đến `complete`. [Giao dịch PostgreSQL](../backend/src/factory/adapters/sql/studio.py) khóa workspace, kiểm tra phiên bản, cập nhật một thẻ Activity cho mỗi `runId` và chống trùng theo tài khoản, lượt chạy và hồ sơ. Thư chỉ vào `shared.supplier_outbox`. Người dùng chung tài khoản cùng xem và thay đổi một workspace.

Lịch mặc định đề xuất 08:00 giờ Việt Nam, chỉ bật sau khi duyệt chạy. Máy chủ kiểm tra mỗi phút. Lịch dùng cấu hình đã duyệt, đợi sang ngày mới và chỉ chạy khi lượt trước hoàn tất. Bảng mới dừng tại bước người dùng kiểm tra. Chạy thử lại khi còn việc chờ cần xác nhận thay thế, đồng thời tắt lịch cũ. Xem [kiểm thử trạng thái](../backend/tests/contract/test_supplier.py) và [kiểm thử hai trình duyệt](../tests/e2e/supplier.spec.ts).

#### Luồng đề xuất và chỉnh sửa của Studio Enterprise

| Ý định sản phẩm | Điểm vào hiện tại | Tác động được phép |
|---|---|---|
| `CREATE_TOOL` | [EnterpriseQuery](../frontend/src/features/studio/EnterpriseQuery.tsx) → `POST /proposals` | Tạo job và dự kiến một `desk_id`. Bàn chỉ được ghi khi Apply. |
| `REVISE_TOOL`, `PATCH_WORKFLOW` | Query hoặc [EnterpriseCanvas](../frontend/src/features/studio/EnterpriseCanvas.tsx) → `PUT /workflows/{job_id}/draft` | Xem trước hoặc sửa bản nháp theo phiên bản gốc. |
| `DERIVE_SKILL` | Skills/Tools → `POST /skills/derive` | Tạo cấu hình riêng cho skill được phép tùy biến. |
| `RUN_EXISTING` | Run, lịch hoặc bàn trước | Ghim release đang hoạt động, kiểm quyền và thực thi. |
| `EXPLAIN` | Trợ lý cá nhân, lịch sử tách khỏi Query | Giải thích trong phạm vi giao diện hỗ trợ. Không cấp quyền tạo release. |
| `BUSINESS_INBOUND` | Bản xem trước Messaging | Mục tiêu là chuyển tin đã xác thực vào quy trình dịch vụ đã công bố. Chưa mở đầu vào khách hàng thật. |

Bảng dùng tên lệnh ở cấp sản phẩm. Schema `Proposal.command` hiện chỉ nhận `CREATE_TOOL`. Các lệnh khác dùng endpoint hoặc luồng giao diện tương ứng. Không truyền toàn bộ tên lệnh vào `/proposals`.

### 2.2. Năm giai đoạn và bốn điểm dừng

1. **Learn.** Nhập mục tiêu, chọn phạm vi, ghi các bước mẫu và ngoại lệ. Giao diện hỗ trợ bắt đầu, dừng và xóa ghi chú gõ tay. Bản thử không ghi hình hay đọc tab ngân hàng. Có thể tổ chức một buổi 15 phút gồm 2 phút xác định phạm vi, 8 phút làm mẫu, 3 phút ghi ngoại lệ và 2 phút đối chiếu.
2. **Confirm.** Product & Business tạo yêu cầu, ca thử và các thao tác bị cấm. Người dùng xác nhận `persona` gồm vai trò, mục tiêu, đầu vào, giới hạn và việc phải để con người xử lý. Danh sách `grants` ban đầu rỗng.
3. **Propose.** Solution Architecture chốt hợp đồng dữ liệu và đưa ra chiến lược, tên bàn, quyền thiếu, nguồn đề xuất, lịch gợi ý và tối đa bốn dòng kết quả mẫu. Người dùng chấp nhận kế hoạch để mở bước dựng.
4. **Build.** Software Engineering tạo ba phần của cùng đặc tả. Người dùng xem hoặc sửa bản nháp rồi yêu cầu Test sandbox. Quality & Risk lập hai báo cáo.
5. **Approve & run.** Duyệt đúng bản đã thử, Apply vào bàn, sau đó chạy thủ công hoặc bật lịch. Duyệt persona, duyệt release và duyệt từng hành động là ba quyết định độc lập.

### 2.3. Năm phòng ban trong Factory

| Phòng ban | Chịu trách nhiệm | Bàn giao |
|---|---|---|
| **Product & Business** | Làm rõ mục tiêu, giới hạn và tiêu chí nghiệm thu | `RequirementSpec`, `AcceptanceSpec` |
| **Solution Architecture** | Xác định nguồn, kiểm tra quyền và chọn phương án dựng | `DataContract`, `BuildPlan` |
| **Software Engineering** | Dựng giao diện, logic và kết nối skill song song | `UISpec`, `ToolSpec`, `WorkflowSpec` |
| **Quality & Risk** | Chạy sandbox và kiểm tra chính sách | `EvalReport`, `PolicyReport` |
| **Platform Operations** | Đóng gói đúng bản được duyệt | `ReleaseManifest` |

Trong [Factory Graph](../backend/src/factory/sovereign/builder.py), mỗi phòng ban là **một agent LangGraph**. [DepartmentAgent](../backend/src/factory/sovereign/departments.py) nhận `BuildState` của lượt dựng. Năm node `product_business`, `architecture`, `engineering`, `quality_risk` và `operations` bàn giao kết quả qua cùng một thread. Bốn điểm xác nhận nằm giữa các phòng ban. Xem [sơ đồ chuyển trạng thái](#engine).

- Mỗi lần phòng ban xử lý, mọi đầu việc cùng đọc job, bản biên dịch, kết quả đã bàn giao và quyết định ở bước trước. Mã `context_id` của phòng được tính từ thread, phiên bản, digest workflow và checksum đầu vào. Các phiên dựng và đơn vị được cô lập.
- Tác vụ tuần tự có thể đọc kết quả vừa tạo trong cùng phòng. Ví dụ, tiêu chí nghiệm thu tham chiếu checksum yêu cầu. Ba tác vụ Engineering đọc song song cùng một bản trạng thái. Chỉ sau khi đủ cả ba đầu ra, Engineering mới bàn giao cho Quality & Risk đối chiếu và chạy thử.
- Khi bật tạo nội dung qua gateway, bốn phòng đầu có thể nhận đề xuất theo chức năng trong `job.model`. Mô hình chỉ nhận dữ kiện cho phép. Quyền, kết quả sandbox và quyết định phát hành vẫn do mã phía máy chủ kiểm tra. Platform Operations đóng gói theo kết quả đã duyệt.
- Tên worker trên tầng 3D biểu thị đầu việc. Sự kiện giữ `role` để giao diện biết tác vụ nào đang chạy và `department` để biết agent phụ trách. Worker không tạo phiên chat, bộ nhớ hay lần gọi mô hình riêng. Khi sửa draft, thread mới giữ phần yêu cầu đã xác nhận và tính lại từ Solution Architecture.

<details>
<summary>Đối chiếu 10 đầu việc trong mô hình 3D với đầu ra của 5 agent</summary>

[Danh mục phòng ban](../infra/atomix/seed.sql) gắn tên worker với vai trò hiển thị.

| Phòng ban | Vai trò | Đầu ra | Dữ liệu cần kiểm tra |
|---|---|---|---|
| Product & Business | Iris | `RequirementSpec` | Mục tiêu đã che dữ liệu, ràng buộc persona, ghi chú |
| Product & Business | Ava | `AcceptanceSpec` | Nhóm tình huống, nguồn phải xác minh, cấm gửi ra ngoài, ký hoặc bỏ qua duyệt |
| Solution Architecture | Owen | `DataContract` | Khóa nối, nguồn có thẩm quyền, trường đầu ra, thời điểm kiểm lại |
| Solution Architecture | Atlas | `BuildPlan` | Mã chiến lược và lý do, quyền, release tương thích, nguồn gợi ý, mẫu kết quả |
| Software Engineering | Mia | `UISpec` | Cột bảng và khóa mở chi tiết bằng chứng |
| Software Engineering | Kai | `ToolSpec` | Danh sách khóa thực thi và phiên bản mô hình quyết định |
| Software Engineering | Nova | `WorkflowSpec` | Đồ thị đã biên dịch gồm cả các bước kiểm soát |
| Quality & Risk | Theo | `EvalReport` | Kết quả từng ca, số nháp, digest báo cáo, bản xem trước và `sent=0` |
| Quality & Risk | Zara | `PolicyReport` | Quyết định cho phép, phiên bản policy, quyền, chế độ mô hình, số cạnh đã kiểm |
| Platform Operations | Jude | `ReleaseManifest` | Digest bản biên dịch, persona, bằng chứng duyệt, SkillLock và checksum của các đầu ra trước đó |

</details>

Mỗi `Artifact` mới có `department`, `context_id`, `name`, `version`, `value` và `checksum`. Pydantic kiểm tra lớp bao gồm phiên bản dương, giá trị khác rỗng và checksum 64 ký tự. Hợp đồng chi tiết nằm trong hàm sinh, bộ biên dịch và kiểm thử từng loại. Không giả định cả mười loại đã có mười JSON Schema độc lập.

### 2.4. Cách chọn chiến lược dựng

`atlas.select@1` xét lần lượt các điều kiện dưới đây. Solution Architecture tìm release cùng `kind` còn sử dụng được trước khi so digest, lấy ba gợi ý `hybrid` theo tiêu đề và chỉ dựng kết quả mẫu khi không thiếu quyền.

| Kết quả | Điều kiện | Hành vi thực tế |
|---|---|---|
| `BLOCKED` | Thiếu quyền hoặc tool bị thu hồi | Trả danh sách thiếu, không cho qua bước dựng |
| `EXTEND` | Năng lực chưa đăng ký | Đã có quy tắc và hướng dẫn. Query chưa xác định được họ workflow sẽ dừng ở `REVIEW`. Chưa có đường tự sinh rồi thực thi mã mới. |
| `REUSE` | Có release cùng digest | Ghi ID vào `plan.reuse`. Vẫn kiểm tra và tạo release có ID riêng khi Apply. |
| `CONFIGURE` | Có release hợp lệ cùng họ, khác digest | Đề xuất cấu hình cho workflow hiện tại |
| `COMPOSE` | Có thể ghép từ các skill đăng ký | Lắp các thành phần trong mẫu của họ đã chọn |

Hướng phát triển cho `EXTEND` là lưu đề nghị kèm schema, quyền tối thiểu, ví dụ, ca thất bại và chủ sở hữu. Chỉ đưa vào registry sau khi đã kiểm tra trong môi trường cô lập. Việc tự so sánh nhiều kế hoạch theo chi phí và độ trễ vẫn thuộc thiết kế mục tiêu.

<a id="contract"></a>

## 3. Hợp đồng giữa Query, Canvas, Skills và Agents

### 3.1. Thực thể và định danh

| Thực thể | Khóa hoặc mốc so sánh | Quy tắc |
|---|---|---|
| Capability | Họ nghiệp vụ và hợp đồng | Hiện có `web`, `tracker`, `nudger`, `documents`. Chuyển họ cần đề xuất riêng. |
| Skill / Tool | `skill@version` và `tool@version` | Người dùng thấy một thư viện. Trong registry, skill mô tả phép biến đổi và cấu hình. Tool chỉ định phần thực thi và quyền. |
| Job và draft | `job.id`, `job.version`, `job.workflow` | Một bản làm việc cho cả Query và Canvas. Phiên bản tăng theo bước, kể cả bước duyệt. |
| Agent và desk | `desk.id`, `active_release_id`, `generation` | Agent là công cụ người dùng nhận ra tại bàn. Đổi đích kích hoạt tạo thế hệ mới để loại phiếu cũ. |
| Release | `id`, `desk_id`, `version`, `digest` | Lưu bản biên dịch bất biến. Hai bản có thể cùng digest nhưng khác đợt phát hành. |
| Run | `run_id`, release và thế hệ | Giữ kết quả theo phiên bản đã chạy dù bàn chuyển sang phiên bản khác. |
| Approval và receipt | ID phiếu và `binding` | Duyệt chính xác hành động, nội dung và đích của một nháp. Một run có thể tạo nhiều phiếu. |

Job và release có bộ đếm độc lập. Ví dụ, một job không sửa có thể đến `APPLIED` ở phiên bản 6, sinh release đầu tiên của bàn ở phiên bản 1.

### 3.2. Hai cửa sửa cùng một draft

1. Mở `workspace`, lấy job, workflow và version. [Query](../frontend/src/features/studio/EnterpriseQuery.tsx) gửi thay đổi bằng văn bản. [Canvas](../frontend/src/features/studio/EnterpriseCanvas.tsx) gửi toàn bộ workflow có cấu trúc.
2. Gọi `PUT /workflows/{job_id}/draft` kèm `If-Match`. Giá trị là số thập phân tối đa 9 chữ số, có thể đặt trong dấu nháy kép. Dùng `preview=true` trong JSON để kiểm tra mà chưa lưu. Khi gửi cả workflow và query, workflow quyết định cấu trúc.
3. Cho phép sửa ở `BUILD`, `TESTED`, `APPROVED`, `APPLIED` hoặc `BLOCKED`. Bộ sửa bằng lời chỉ cập nhật các trường nhận diện được. Cờ `without_llm` đã bật sẽ được giữ. Họ workflow phải trùng, đồ thị phải biên dịch được và người dùng phải còn quyền.
4. Khi lưu, máy chủ giữ yêu cầu và ca nghiệm thu, khởi tạo thread mới và chạy từ Solution Architecture, bỏ qua hai lần xác nhận đầu. Báo cáo thử và phê duyệt cũ không đi theo bản mới. Nếu sửa từ `APPLIED`, trường `base` ghi lại release đang sửa. Bàn vẫn dùng bản đã triển khai.
5. Ví dụ hai tab cùng đọc v3. Tab A lưu thành v4. Tab B gửi `If-Match: "3"` sẽ nhận `412 VERSION_CONFLICT`. Nạp lại v4, đối chiếu thay đổi, xem trước rồi mới lưu tiếp. Kể cả sau khi thử thành công, nếu bàn đã đổi release so với `base` thì Apply trả `409 DESK_CHANGED`.

[Skills/Tools](../frontend/src/features/studio/EnterpriseSkills.tsx) dùng `POST /skills/derive` để lưu một cấu hình có tên. Máy chủ kiểm tra trường theo `FIELDS` của compiler. Khi chọn bản sao trong Canvas, kiểm tra thay đổi, thử và duyệt lại. Skill set trong Studio gom 1–16 mục khác nhau để tái sử dụng. Việc gom nhóm không cấp quyền mới hoặc tự thay SkillLock của release cũ.

### 3.3. Cách đọc giao diện

Ảnh chụp ATOMS trên cloud với tài khoản diễn tập mua sắm

| [Danh sách 2D](images/langgraph/supplier-agents.png) | Bàn làm việc 3D |
|---|---|
| [![Danh sách agent của nhân viên mua sắm](images/langgraph/supplier-agents.png)](images/langgraph/supplier-agents.png) | ![ATOMS Tower](images/atoms-tower.jpg) |
| Workflow khi vừa mở agent | Workflow Assistant mở Query của agent |
| ![Supplier Status Tracker](images/langgraph/supplier-canvas.png) | ![AI tools](images/ai-skill-library.png) |

Activity và kết quả chạy · Phiên tạo agent · Đồ thị hồ sơ ACB

Menu chọn cách hiển thị · Archive và năm phòng ban · Agents trên điện thoại · Canvas Enterprise trên điện thoại

| Vị trí | Thao tác | Ý nghĩa |
|---|---|---|
| Agents | Đăng nhập để vào tầng Agents 3D, hoặc bấm **Agents** ở thanh bên. Ở 2D, mở ⋮ để chọn Canvas, Table hoặc Graph. | Canvas hiển thị thẻ mặc định. Table dùng cùng dữ liệu, tìm kiếm và lịch sử. Graph chỉ có ở danh sách tổng. Chọn 3D để xem các bàn. |
| Workflow của một agent | Mở từ thẻ, bảng hoặc bàn 3D. Chọn nút để xem chi tiết. Bấm **Workflow Assistant** để mở lại Query theo agent. **+ New Agent** mở phiên trống. | Skill hình vuông có nhãn dưới biểu tượng. Agent là khối dài. Trên Canvas Enterprise, nút tròn nét đứt biểu diễn Decision Model được ghim trong `ToolSpec`. Cạnh này không tính vào DAG. |
| [Knowledge Graph](../frontend/src/features/studio/KnowledgeGraph.tsx) | Kéo nền hoặc nút, thu phóng, tìm tên, lọc loại, chọn nút, mở Local Graph rồi đổi độ sâu | Agent tím, Skill xanh ngọc, Tool cam, Workflow xanh dương. Có chú giải, biểu tượng, chiều liên kết, phiên bản, nơi sử dụng và tác động. Nền trắng khi ở chế độ sáng. |
| Archive | Xem Agentic Factory 3D, Workers và Activity | Năm phòng ban thực hiện các đầu việc cố định. Người dùng cấu hình agent do nhà máy tạo. |

[Graph của bản độc lập](../frontend/src/features/studio/knowledgeMap.ts) dựng từ workflow trong trình duyệt. Graph Enterprise lấy dữ liệu đã lọc qua API. Để quản lý bàn Enterprise, vào **+ New Agent → Enterprise**, đóng khung Query rồi chọn **Agents → 2D**, hoặc chọn **Open Agents** sau Apply.

<a id="engine"></a>

## 4. LangGraph, checkpoint và sự kiện

### 4.1. Đường đi trong Factory Graph

```mermaid
flowchart TD
  S([START]) --> OP{"Loại yêu cầu?"}
  OP -->|"Tạo mới"| B["Product & Business<br/>Yêu cầu và ca nghiệm thu"]
  B --> C{"CONFIRM<br/>Chốt vai trò?"}
  C -->|"Xác nhận"| K["Solution Architecture<br/>Hợp đồng dữ liệu và kế hoạch"]
  C -->|"REJECT"| X1(["REJECTED"])
  OP -->|"Sửa nháp"| REV["Kiểm phiên bản và biên dịch"]
  REV --> K
  K --> A{"Đủ quyền?"}
  A -->|"Không"| STOP(["BLOCKED"])
  A -->|"Có, tạo mới"| P{"PROPOSE<br/>Duyệt kế hoạch?"}
  A -->|"Có, bản sửa"| M
  P -->|"REJECT"| X2(["REJECTED"])
  P -->|"Chấp nhận"| M["Software Engineering<br/>Hợp nhất UI, logic và workflow"]
  M --> D{"BUILD<br/>Chạy thử?"}
  D -->|"REJECT"| X3(["REJECTED"])
  D -->|"TEST"| T["Quality & Risk<br/>EvalReport và PolicyReport"]
  T --> Z{"Sandbox đạt?"}
  Z -->|"Không"| FAIL(["BLOCKED"])
  Z -->|"Có"| W{"TESTED<br/>Duyệt bản thử?"}
  W -->|"REJECT"| X4(["REJECTED"])
  W -->|"APPROVE"| O["Platform Operations<br/>Đóng gói ReleaseManifest"]
  O --> E(["APPROVED"])
  classDef pause fill:#FFF5DF,stroke:#CD8A31,color:#703A05
  classDef dept fill:#EAF2FF,stroke:#6793DC,color:#153C88
  classDef stop fill:#FFEDEF,stroke:#DB8794,color:#81253A
  class C,P,D,W pause
  class B,K,M,T,O dept
  class X1,X2,X3,X4,STOP,FAIL stop
```

Bốn hình thoi màu vàng là các điểm `interrupt()` của [Factory Graph](../backend/src/factory/sovereign/builder.py). Tại mỗi điểm, `REJECT` chuyển job sang `REJECTED`. Nếu sandbox không đạt, `advance` đổi pha trả ra từ `TESTED` sang `BLOCKED`. Khi ý định ban đầu mơ hồ, hệ thống trả `REVIEW` và các lựa chọn ở v0, chưa mở thread dựng. `APPROVED` kết thúc lượt dựng. Apply là một giao dịch riêng.

| Trạng thái | Dữ liệu điều phối | Cách hợp nhất |
|---|---|---|
| `BuildState` | `job`, `compiled`, `artifacts`, `answer`, `revise` | Mỗi agent bàn giao một tập artifact. Reducer `operator.or_` ghép các tập theo khóa đầu việc. Cạnh `engineering → BUILD` chỉ chạy sau khi đã hợp nhất UI, logic và workflow. |
| `RunState` | `run_id`, `release_id`, `source`, `values`, `parts`, `result` | Hợp nhất từ điển theo ID nút, cộng danh sách kết quả thành phần rồi đối chiếu khóa nghiệp vụ. |
| Thread duyệt | Phiếu hành động và câu trả lời của người duyệt | Từng phiếu có điểm dừng riêng. Một phiếu chưa duyệt không giữ toàn bộ đồ thị chạy ở trạng thái chờ. |

### 4.2. Tạm dừng và tiếp tục

[db.py](../backend/src/factory/sovereign/db.py) xây `thread_id` bằng digest của bộ tenant, team, user, role, sau đó ghép loại và khóa. Thread Factory lấy UUID mới khi sửa, Runtime dùng ID lần chạy, duyệt dùng ID phiếu. Máy chủ chọn khóa từ bản ghi đã xác thực. Giới hạn điều phối là `recursion_limit=90` và `max_concurrency=4`.

- `PostgresSaver` dùng cùng kết nối và giao dịch với thao tác nghiệp vụ. Gọi graph với `durability="sync"`. Các bước ghi SQL dùng chung kết nối phải phối hợp với khóa saver để tránh chồng thao tác ghi checkpoint.
- Nút chờ trả thông tin pha và job. Khi tiếp tục, API kiểm tra người dùng, phiên bản, pha, quyền và digest. Máy chủ ghi quyết định hợp lệ và gọi `Command(resume=answer, update={"job": current_job})` để chuyển phiên bản và đề xuất hiện tại vào cùng thread. Bản biên dịch và kết quả phòng trước vẫn lấy từ checkpoint. Phần đầu của nút chứa interrupt có thể chạy lại, nên không đặt thao tác gửi tại đó.
- Với phiên cũ đang dừng tại `BUILD`, checkpoint có thể trỏ tới bước hợp nhất ba worker đã bỏ. Nếu không còn tác vụ chờ tương ứng, máy chủ đối chiếu job, digest và toàn bộ artifact, rồi khôi phục `BUILD` trong cùng giao dịch. Nếu không khớp, API trả `CHECKPOINT_MISMATCH` (409). Xem [kiểm thử chuyển phiên bản](../backend/tests/sovereign/test_factory.py).
- Sau restart, đọc `workspace` và tiếp tục đúng job hoặc phiếu. Khi mất phản hồi ngay sau ghi, kiểm tra trạng thái đã commit trước khi thử lại. Với Run, dùng lại đúng khóa chống trùng.
- Quyền `build` phục vụ dựng và thử, `release.approve` duyệt phát hành, `deploy` thay bản hoạt động. Quyền `run`, `schedule`, `review` và `send` được xét cho các thao tác tương ứng. Xác nhận persona không cấp các quyền này.

### 4.3. Từ sự kiện đến 3D

Máy chủ ghi `af_event` theo thứ tự ID, kèm job, vai trò, trạng thái, artifact và thời điểm. Giao diện [enterprise.ts](../frontend/src/features/studio/enterprise.ts) dùng EventSource khi phiên và job đang hoạt động. `GET /workspace` trả danh mục `departments`. API gắn `department` theo `role` vào lịch sử và luồng SSE. Query và tầng 3D trong Archive dùng chung luồng sự kiện này. Sự kiện chỉ hiển thị sau commit, vì vậy nhiều bước có thể hiện cùng lúc.

**Activity** đọc kết quả thực thi của agent. Mỗi thẻ hiển thị thời gian, nguồn kích hoạt và trạng thái. Mở thẻ để xem dữ liệu đầu ra. Bản public lưu tối đa 15 lần chạy gần nhất mỗi bàn trong PostgreSQL theo tài khoản, hoặc trên thiết bị với khách. **Run** trên Canvas chạy bản nháp hiện tại, ghi nguồn `Canvas` và kết quả thành công hoặc thất bại. Chỉ thao tác áp dụng workflow mới thay đổi đồ thị dùng cho lịch chạy. Xem [đồng bộ giữa các máy](acb-workspace.md#cộng-tác-bằng-tài-khoản-diễn-tập). Enterprise lấy 100 lượt chạy gần nhất từ `GET /workspace` sau khi lọc quyền và release, rồi chọn theo `desk_id`. Trong Enterprise, kiểm thử sandbox, lịch sử dựng và thao tác chuyển phiên không tạo lượt chạy. Xem [RunHistory](../frontend/src/features/studio/RunHistory.tsx) và [Store.recent_runs](../backend/src/factory/sovereign/db.py).

`GET /jobs/{id}/events` tiếp tục sau `Last-Event-ID`, tối đa 500 dòng mỗi đợt. Kết nối đọc 40 vòng cách nhau khoảng 0,8 giây, có heartbeat mỗi 10 vòng rồi để trình duyệt nối lại. Studio còn tải lại workspace khi có mạng và định kỳ 30 giây nếu tab đang hiển thị và không bận. Khi cần đối chiếu, dùng ID và artifact trong job thay cho thời gian hiệu ứng trên màn hình.

<a id="compiler"></a>

## 5. Biên dịch Canvas, khóa phụ thuộc và phát hành

### 5.1. Ví dụ đầu vào hợp lệ

Đây là `workflow` của Next-Step Nudger trước biên dịch. Khi chỉnh ở Canvas, đặt đối tượng này trong trường `workflow` của yêu cầu sửa. Thay `wait_days` từ 5 thành 6 chỉ làm thay đổi điều kiện chờ tối thiểu. `repeat_days` vẫn giới hạn tần suất liên hệ.

```json
{
  "kind": "nudger",
  "nodes": [
    {"id": "receive", "skill": "receive@1", "config": {}},
    {"id": "eligibility", "skill": "eligibility@2", "config": {"wait_days": 5, "repeat_days": 3}},
    {"id": "nudge", "skill": "nudge@1", "config": {}},
    {"id": "output", "skill": "output@1", "config": {}}
  ],
  "edges": [
    {"source": "receive", "target": "eligibility", "port": "next"},
    {"source": "eligibility", "target": "nudge", "port": "next"},
    {"source": "nudge", "target": "output", "port": "next"}
  ]
}
```

### 5.2. Thuật toán của [compiler.py](../backend/src/factory/sovereign/compiler.py)

1. **Kiểm schema đóng.** Workflow chỉ có `kind, nodes, edges`. Mỗi nút có `id, skill, config`. Mỗi cạnh có `source, target, port`. ID bắt đầu bằng chữ ASCII, dài tối đa 80, chỉ thêm chữ số, dấu gạch dưới hoặc gạch nối. Cấm trùng ID và tên trường trạng thái. Mỗi skill nghiệp vụ chỉ xuất hiện một lần. Tham số đúng tập trường, đúng kiểu, ngưỡng nguyên từ 1 đến 365.
2. **Kiểm DAG.** Có 1–32 nút, tối đa 64 cạnh, một nút kết thúc tên `output` với `output@1`. Kiểm tra cạnh trùng, đích tồn tại và chu trình qua `TopologicalSorter`. Tất cả cổng ra phải có đích. Các schema vào phải khớp cả loại và số lượng. Ví dụ `join@1` cần đủ `contract, risk, supplier, contact`, dù dữ liệu của một nguồn có thể vắng khi chạy.
3. **Kiểm điều kiện.** Với `check@1`, cổng `missing` tới `request@1`, `complete` tới `referral@1`, `review` tới `observed@1`. Nối ngược hai nhánh tạo `INVALID_CONDITION`. Bỏ một nhánh làm kiểm tra cổng thất bại.
4. **Chèn kiểm soát rồi kiểm lại.** Với mỗi output kiểu `draft`, thay cạnh đi ra bằng đường qua `approval@1 → recheck@1 → queue@1`. Mỗi nút trên đường này chỉ có một đích. Nếu đồ thị đã chứa bước kiểm soát, bắt buộc kiểm đủ đường ngay từ đầu. Bản sau chèn phải tiếp tục đáp ứng giới hạn kích thước.
5. **Khóa đệ quy.** Duyệt cả `children` lẫn `fallback`. Từ chối chu trình phụ thuộc, tool/skill/quyền bị thu hồi, LLM bị cấm hoặc adapter từ xa trong chế độ offline. Nếu có bàn kế tiếp, kiểm cả chính sách hợp nhất và bản ghim gốc của bàn đó. Dùng phép OR cho từng cờ cấm.
6. **Tạo digest.** Băm dữ liệu gồm `kind`, `workflow`, `order`, `skill_lock`, `required_permissions`, `decision_model`, `without_llm`, `offline`, `downstream` và `policy_version=sovereign@1`. Khi chạy, biên dịch lại để phát hiện khác biệt với bản được duyệt.

| Mẫu mặc định | Trước, nút / cạnh | Sau, nút / cạnh | Nhánh tạo nháp có kiểm soát |
|---|---:|---:|---|
| Web Knowledge Monitor | 10 / 10 | 16 / 16 | Gmail và Telegram có phiếu riêng |
| Document Checklist | 6 / 7 | 12 / 13 | Yêu cầu bổ sung và chuyển chuyên viên |
| Supplier Status Tracker | 9 / 8 | 9 / 8 | Chỉ lập bảng và bàn giao |
| Next-Step Nudger | 4 / 3 | 7 / 6 | Nhắc việc nội bộ |

Một mục `SkillLock` lưu `skill`, `tool`, `permissions`, `input_schema`, `output_schema`, `provider`, `model`, `uses_llm`, `remote`, `mode`, `children` và `fallback`. Ví dụ `eligibility@2` dùng `contact.check@1` với ba quyền đọc lịch, liên hệ và danh bạ. Một lần duyệt không cho phép đổi sang bản tool mới theo tên hiển thị.

### 5.3. Sandbox, duyệt và Apply

[Sandbox](../backend/src/factory/sovereign/execution.py) chạy theo thứ tự topo với cùng hàm xử lý từng bước của Runtime trên [bộ nguồn tổng hợp](../backend/src/factory/sovereign/examples.py). Báo cáo lưu kết quả từng ca, danh sách quyết định, số nháp, kết luận, bản xem trước ca đầu và digest gắn với bản biên dịch. Mọi dòng ngoài `REVIEW` cần có bằng chứng. Đích nháp giới hạn trong kênh thử, `sent=0`.

| Họ | Bộ ca sandbox tự chạy khi Test |
|---|---|
| `web` · 7 | `default`, `no_change`, `b_offline`, `conflict`, `redirect`, `injection`, `save_failed` |
| `tracker` · 5 | `default`, `p024_changed`, `p024_ready`, `missing_risk`, `missing_email` |
| `nudger` · 9 | `default`, `wait_4`, `wait_5`, `repeat_2`, `repeat_3`, `new_reply`, `missing_calendar`, `missing_email`, `p024_changed` |
| `documents` · 3 | `default`, `complete`, `uncertain` |

Chỉ một họ chạy trong mỗi job. Nếu thất bại, xem ca lỗi và ID nút, sửa bản nháp rồi thử lại. Chưa có vòng tự sửa hai lần bằng mô hình. Duyệt phát hành cần trùng digest. Khi Apply, máy chủ kiểm tra lại thẩm quyền, persona, kết quả sandbox, checksum của hai báo cáo, manifest và phiên bản gốc của bàn. Giao dịch tạo release mới, ghi quan hệ, cập nhật `active_release_id`, thế hệ, danh sách phiên bản và job. Cạnh bàn giao cũng được đồng bộ trong giao dịch.

- `DETACH` chuyển về release đầu tiên đã kiểm tra lại nếu bàn có nhiều phiên bản. Nếu chỉ có một, bàn trở thành trống.
- `ROLLBACK` nhận `release_id` cụ thể của cùng bàn, xác minh lại bản ghim và quyền. Cả hai thao tác đổi thế hệ, xóa lịch và liên kết bàn nhận của bàn đang chỉnh. Lịch sử release và run được giữ lại. Kiểm tra lại lịch và bàn giao trước khi cho chạy tiếp.

<a id="decision"></a>

## 6. Decision Model và ranh giới của LLM

### 6.1. Quyết định có thể chạy lại

[DecisionModel](../backend/src/factory/sovereign/decision.py) là cấu trúc bất biến gồm tên, số phiên bản và bảng có thứ tự. Mỗi hàng có tên điều kiện, quyết định và mã lý do. Hàm nghiệp vụ xác minh nguồn, tính các biến điều kiện rồi chuyển vào `evaluate`. Hàm loại tham chiếu rỗng và trùng, giữ thứ tự. Chỉ điều kiện có giá trị boolean `True` được chọn. Dừng ở dòng khớp đầu tiên. Thiếu mọi tham chiếu hoặc không khớp trả `REVIEW / MISSING_EVIDENCE`.

Ví dụ kết quả của bộ đối chiếu nhà cung cấp trước khi bổ sung các cột trình bày.

```json
{
  "decision": "WAITING",
  "reason_code": "RISK_GATE_OPEN",
  "evidence_refs": ["CW-024@2", "RA-024@5", "S-24@1", "TH-024@1"],
  "model_version": "supplier.status@3"
}
```

| Mô hình | Điều kiện theo thứ tự ưu tiên | Kết quả tương ứng |
|---|---|---|
| `intent.lexical@1` | Chuẩn hóa không dấu, chữ thường, tách từ. Cộng số từ của từng cụm khớp trong tập mẫu Việt/Anh. Họ có điểm đầu cao hơn hẳn hạng hai được chọn. | `INTENT_MATCH` hoặc `REVIEW / AMBIGUOUS_INTENT`. Lựa chọn `kind` tường minh có ưu tiên. |
| `atlas.select@1` | Quyền, khả năng hỗ trợ, trùng bản, cùng họ, có thành phần | Chiến lược tại [mục 2](#factory) |
| `supplier.status@3` | Đã ký/hủy → giữ hoặc từ chối → nhà cung cấp ngừng hoạt động → nguồn sai → quy tắc chưa xác nhận → kết quả chưa rõ → còn chờ → đủ điều kiện → còn lại | `CLOSED → BLOCKED → BLOCKED → REVIEW → REVIEW → REVIEW → WAITING → READY_TO_SIGN → REVIEW` |
| `reminder.eligibility@2` | Chưa xác minh → có trả lời mới → chờ chưa đủ ngày → liên hệ quá gần → đủ điều kiện | `REVIEW → SKIP → SKIP → SKIP → DRAFT`. Lý do bỏ qua lần lượt là `RESPONSE_RECEIVED`, `WAIT_THRESHOLD` và `CONTACT_COOLDOWN`. |
| `article.change@2` | Không tin cậy → nội dung y hệt → mâu thuẫn → đăng lại → thay đổi → mới đã xác minh | `REVIEW → NO_CHANGE → REVIEW → DUPLICATE → UPDATED → NEW` |
| `document.checklist@1` | Chỉ đọc → chưa xác minh → thiếu chứng từ → đủ danh mục | `OBSERVED → REVIEW → REQUEST → HANDOFF` |
| `release.policy@1` và `delivery.freshness@1` | Điều kiện đúng, sai, không xác định hoặc thiếu căn cứ | `ALLOW`, `BLOCK` hoặc `REVIEW`. Chỉ `ALLOW` được qua cổng. |

Mũi tên trong bảng thể hiện thứ tự xét. Một bản ghi chỉ nhận một kết quả cho mỗi lần xét. Việc có mã nguồn trong `evidence_refs` chưa chứng minh nguồn còn hiệu lực. Trình đọc phải so khóa, phiên bản, thời hạn và quyền trước khi tạo điều kiện. Các kiểm tra cấu trúc, phân quyền và giao dịch vẫn do backend thực hiện.

### 6.2. Trường hợp nào gọi mô hình sinh

- **Mặc định** dùng `FIXTURE`. Bộ phân loại và bảng quyết định chạy nội bộ, không phụ thuộc gateway. Kiểm tra `model_calls` và chi phí của Runtime mẫu cùng [kiểm thử compiler](../backend/tests/sovereign/test_decision_compiler.py).
- **Cấm LLM** bằng `without_llm=true` hoặc yêu cầu tương ứng trong Query. `smart.digest@1` có con `summarize@1` dùng LLM. `backup.digest@1` có cùng skill trong nhánh dự phòng. Cả hai bị từ chối ngay cả khi nhánh đó có thể không chạy. Bàn nhận không được làm yếu hạn chế của bàn trước.
- **Sinh có chủ đích** cần `live=true`, quyền `generate`, cho phép LLM và mạng. [API client](../backend/src/factory/sovereign/model.py) chỉ chuyển mã tác vụ, vai trò và dữ kiện giới hạn tới [gateway](../backend/src/factory/sovereign/gateway.py). Gateway dựng lại mục tiêu mẫu theo họ. Kimi viết mục tiêu persona, đề xuất thiết kế, mã minh họa và ca thử ở các bước tiếp theo. Lời gọi chat completions dùng `store=false` và JSON Schema. Xem [phân bổ model](model-routing.md). Query và ghi chú gốc không đi theo yêu cầu đó.
- **Khi gateway lỗi**, yêu cầu LIVE trả `503 GENERATION_UNAVAILABLE`. Xem `job.model.mode` để xác định lần gọi. Trạng thái LIVE trong workspace chỉ mô tả khả năng gateway. Một job LIVE vẫn có thể dùng nguồn và kênh giao mô phỏng.

Mở rộng việc sinh kế hoạch, bản tóm tắt hoặc thư nháp trên dữ liệu thật cần thẩm định riêng. Không dùng văn bản mô hình sinh làm căn cứ cấp quyền, phê duyệt nghiệp vụ hoặc xác nhận giao thành công.

<a id="data"></a>

## 7. Enterprise Context, PostgreSQL, pgvector, object storage và Neo4j

### 7.1. Năm lớp dữ liệu nghiệp vụ

| Lớp | Nội dung điển hình | Khi nào đọc | Giới hạn |
|---|---|---|---|
| `enterprise` | Đơn vị, danh bạ, phạm vi nguồn, cấu trúc vai trò | Xác định chủ sở hữu, ngữ cảnh và nguồn ứng viên | Dòng mô tả một quyền không tự cấp quyền |
| `business` | Quy trình, checklist, thuật ngữ, quy tắc có phiên bản | Thiết kế ca thử, giải thích điều kiện và dẫn chứng | Quy tắc chưa xác nhận cần con người xem xét |
| `operational` | Tham chiếu hợp đồng, phiên bản Risk, tình trạng liên hệ | Khi chạy, ngay trước duyệt và trước giao | Phải đọc lại nguồn có thẩm quyền. Không quyết định bằng đoạn tìm thấy trong chỉ mục |
| `factory` | Năng lực, schema, skill, tool, workflow, release, kết quả kiểm thử | Tìm bản có thể dùng lại, kiểm tra ảnh hưởng và thu hồi | Ghim phiên bản, kiểm tra phụ thuộc và quyền |
| `memory` | Mốc xử lý, nguồn đã đọc, phiên bản trước và bằng chứng | So sánh lần chạy, xác định thay đổi | Tuân thủ thời hạn và phạm vi. Nhớ kết quả cũ không làm nó còn hiệu lực |

Đây là phân loại logic. [knowledge_store.py](../backend/src/factory/sovereign/knowledge_store.py) nhận năm giá trị trên. Nguồn nghiệp vụ trong bản thử do connector tổng hợp cung cấp. Mốc của Web Monitor còn được lưu theo bàn trong bảng bản ghi nghiệp vụ.

### 7.2. Phạm vi truy cập và dữ liệu gốc

- [Nginx Enterprise](../infra/sovereign/nginx.conf) tiếp nhận qua socket và đặt `x-atoms-actor` cho tài khoản mô phỏng. Backend lấy phạm vi từ máy chủ. JSON không có quyền chỉ định tenant, cấp quyền hoặc thread. Cần kết nối IAM của ngân hàng trước khi phục vụ nhiều người dùng thực.
- [Giao dịch](../backend/src/factory/sovereign/db.py) đặt `af.tenant`, `af.team`, `af.user_id`, `af.role` và `af.thread_prefix` ở phạm vi giao dịch. Lượt ghi lấy advisory lock theo tenant với `lock_timeout` 15 giây. Thiết kế này đơn giản hóa chống tranh chấp và cần đo lại khi tăng số người ghi đồng thời.
- [core.sql](../infra/sovereign/core.sql) lưu `af_record(scope, kind, id, payload, touched)` và `af_event`. Trigger bảo vệ release, run, receipt, request, skill và audit khỏi cập nhật. Áp dụng RLS cho bản ghi, sự kiện và checkpoint. [roles.sql](../infra/sovereign/roles.sql) và các policy giới hạn tài khoản API, scheduler, delivery và index.
- [knowledge.sql](../infra/sovereign/knowledge.sql) định nghĩa `kg_node`, `kg_edge`, `kg_deny`, `kg_document`, `kg_chunk`, `kg_outbox` và `kg_projection`. Kiểm tra quyền, trạng thái thu hồi, thời hạn sử dụng và thời gian lưu trước khi đưa ứng viên vào kết quả.
- Đầu vào text tối đa 64.000 ký tự, có khóa nguồn, bản ghi và phiên bản. Nội dung được che theo mẫu. Với `reference_only` chỉ lưu tham chiếu, không tạo đoạn văn hoặc lưu nội dung gốc. Nếu được phép lưu, ghi object có phiên bản qua giao thức S3, kiểm tra SHA-256 khi lưu và đọc lại. Khi tải phải kiểm tra quyền và lấy đúng phiên bản. Bộ che chuỗi hiện tại cần được đánh giá với từng loại trường trước khi dùng với dữ liệu thật.

### 7.3. Đọc đường phụ thuộc và bằng chứng

```mermaid
flowchart LR
  D[Desk] -->|OWNS| A[Agent]
  A -->|HAS_RELEASE| R[Release]
  D -->|ACTIVE_RELEASE| R
  R -->|PINS| W[Workflow]
  T[TestCase] -->|COVERS| W
  W -->|USES| S[Skill]
  S -->|REQUIRES| U[Tool]
  S -->|PROVIDES| C[Capability]
  U -->|CONSUMES| I[Input Schema]
  U -->|PRODUCES| O[Output Schema]
  X[Run] -->|USED| R
  X -->|CONTAINS| SR[StepRun]
  SR -->|EXECUTES| U
  SR -->|READ| F[Source]
  X -->|PRODUCES| L[Claim]
  L -->|SUPPORTED_BY| F
  L -->|FOR_CASE| B[Case]
  B -->|HAS_STEP| P[Step]
  P -->|ASSIGNED_TO| H[Owner]
```

[knowledge.py](../backend/src/factory/sovereign/knowledge.py) ghi quan hệ theo phiên bản. Một bàn có tối đa một cạnh `ACTIVE_RELEASE`. Skill còn có `INVOKES`, `FALLBACK` hoặc `DERIVED_FROM`. Bàn nhận `DEPENDS_ON` bàn nguồn. Khi duyệt đường phụ thuộc, hệ thống nối các release đang hoạt động tương ứng. Run con cũng trỏ về run cha.

**Ví dụ truy vết.** Chọn Tool `risk.read@2`, xem mục sử dụng trực tiếp để thấy `risk@2` và `reconcile@2`. Đi ngược qua `USES` và `PINS` để tìm workflow, release và bàn bị ảnh hưởng. Đi từ một run qua `PRODUCES → SUPPORTED_BY` để mở đúng phiên bản bằng chứng cho P-024. Hai đường trả lời hai câu hỏi khác nhau là ai sử dụng connector và kết luận này dựa trên dữ liệu nào.

Graph tổng · Graph cục bộ · Giao diện sáng

Người có quyền `tool.revoke` hoặc toàn quyền có thể tiếp tục thấy metadata phụ thuộc để đánh giá ảnh hưởng khi thu hồi. Ngoại lệ này chỉ áp dụng cho Skill, Tool, Workflow, Release, Desk và Agent chưa bị gỡ, trong phạm vi quyền đọc tương ứng. Nguồn, kết quả và trích dẫn vẫn phải qua bộ lọc đầy đủ.

### 7.4. Đồng bộ có thể thử lại

1. Ghi quan hệ SQL và đánh dấu `kg_outbox` trong cùng giao dịch. UPSERT theo scope thay revision bằng mốc mới nhất. Nhiều thay đổi liên tiếp có thể gom vào một lần dựng.
2. [Worker](../backend/src/factory/sovereign/worker.py) lập chỉ mục khoảng 3 giây một lần, lấy việc với `FOR UPDATE SKIP LOCKED`. Bổ sung embedding còn thiếu và dựng lại tập nút, cạnh hợp lệ của phạm vi. Lệnh `seed` dùng khi nạp mẫu hoặc backfill.
3. [Neo4j](../infra/sovereign/neo4j.cypher) có ràng buộc duy nhất cho `:Atoms(scope,id)` và `:AtomsProjection(scope)`, chỉ mục theo `scope,kind,version` và `scope,label`. [Publisher](../backend/src/factory/sovereign/knowledge_graph.py) thay toàn bộ bản chiếu thuộc một scope trong một giao dịch Neo4j, ghi revision. Đây là đồng bộ theo phạm vi, chưa phải cập nhật vi sai từng cạnh.
4. Sau thành công, cập nhật dấu mốc SQL và xóa đúng revision khỏi outbox. Nếu mất xác nhận, lượt kế tiếp có thể dựng lại. Khi có thay đổi mới, lượt cũ không được xóa công việc của revision sau.
5. Khi đọc, SQL dựng danh sách cho phép trước. Chỉ dùng Neo4j khi không còn việc chờ, revision khớp, tập ID và bộ ba cạnh khớp SQL. Truy vấn Neo4j có timeout 1,5 giây. Sai lệch hoặc mất kết nối thì đọc PostgreSQL. Nếu không chứng minh được điều kiện hành động, phải chặn.
6. Thu hồi tool ghi `kg_deny` ngay trong SQL và xếp lịch đồng bộ. `release_blocked` dùng truy vấn đệ quy để chặn đường phụ thuộc bị thu hồi, hết hạn, bị gỡ hoặc không tới được tool nào. Việc dọn bản ghi hết hạn chạy theo chu kỳ riêng. Không cần chờ Neo4j cập nhật mới có hiệu lực thu hồi.

**Giới hạn mở rộng.** API phân trang cho trình duyệt nhưng kiểm tra bản chiếu vẫn cần đọc tập quan hệ hợp lệ của scope. Đo riêng thời gian truy vấn SQL, so sánh Neo4j, số nút và số cạnh trước khi thay đổi giới hạn trang. Đồ thị lớn cần phương án đối chiếu theo phân vùng và kiểm thử quyền tương đương.

### 7.5. Chọn đường truy vấn

| Cần biết | Đường đọc | Cách xử lý |
|---|---|---|
| Trạng thái hợp đồng hoặc người nhận hiện tại | Connector gốc, SQL và version | So khóa, thời điểm, quyền và tính nhất quán. Thiếu nguồn thì giảm phạm vi hoặc chuyển xem xét. |
| Tên, mã, cụm từ cụ thể | `keyword` | Khớp ID, nhãn hoặc hậu tố ID, tối đa 50 kết quả chính xác. Xếp hạng tối đa 60 đoạn full-text bằng `ts_rank_cd`. |
| Câu hỏi diễn đạt khác tên công cụ | `hybrid` | Thêm tối đa 60 ứng viên vector, chỉ dùng khoảng cách cosine nhỏ hơn 0,72. |
| Skill nào cần connector nào | `kg` | Từ hai ứng viên tốt nhất mở tối đa hai bước, tối đa 20 liên kết mỗi nút. Có điều chỉnh điểm cho skill chỉ cần một connector. |
| Bằng chứng, phiên bản trước, bản trùng và mâu thuẫn | `graphrag` | Bổ sung các cạnh `PREVIOUS`, `DUPLICATES`, `CONFLICT_WITH`, `SUPPORTED_BY`, `READ`, `FOR_CASE` theo hai chiều. Giữ cả nguồn mâu thuẫn. |

[knowledge_search.py](../backend/src/factory/sovereign/knowledge_search.py) chia văn bản thành đoạn 800 ký tự khi lập chỉ mục. Vector nội bộ `atoms-local-token-trigram-256-v1` có 256 chiều, kết hợp token và trigram. Câu hỏi về hóa đơn và ảnh scan có mở rộng từ vựng. Dùng GIN cho full-text, HNSW cho pgvector. Điểm khớp chính xác ban đầu là 1. Mỗi bảng xếp hạng đóng góp `1 / (61 + vị trí)` cho ID theo vị trí bắt đầu từ 0. Kiểm tra lại khả năng hiển thị khi lấy trích đoạn, giới hạn 480 ký tự. Chế độ GraphRAG ở đây mở rộng bằng chứng cho truy xuất, không tự sinh câu trả lời bằng LLM.

<a id="AI"></a>

## 8. Danh mục AI tools và đường tích hợp

[Registry](../backend/src/factory/sovereign/catalog.py) hiển thị các ID dạng `ai.<khóa>@1`. Mười hai mục có dữ liệu xem trước `FIXTURE`. Riêng `smartbotIntent` có trạng thái `UNAVAILABLE` trong danh mục Enterprise. Registry và danh sách skill có thể biên dịch là hai tập khác nhau. Ví dụ workflow chứng từ dùng `ocr@1` ghim vào `Document AI.ocr@1`.

| Nhóm | Khóa | Đầu vào → đầu ra của hợp đồng trong Studio |
|---|---|---|
| Speech | `stt` | Audio → bản chép lời |
| Speech | `tts` | Văn bản → kịch bản giọng đọc xem trước |
| Speech | `conversationSummary` | Bản chép lời → tóm tắt hội thoại |
| Document AI | `ocr` | Ảnh chứng từ → văn bản |
| Document AI | `informationExtraction` | Ảnh và ID mẫu → các trường dữ liệu |
| Document AI | `documentSummary` | Văn bản → bản tóm tắt |
| vnSocial | `vnSocial` | Dữ liệu chủ đề xuất sẵn → danh sách chủ đề |
| vnSocial | `sentiment` | Bài viết hoặc bình luận → nhãn cảm xúc |
| Messaging | `smartbotIn` | Kênh và tin nhắn → sự kiện đầu vào workflow |
| Messaging | `smartbotRag` | Câu hỏi và quy định được xem → trích dẫn hoặc yêu cầu mã tài liệu. Chạy cục bộ với mẫu TF-1041 và quy định theo vị trí |
| Messaging | `smartbotIntent` | Đồng ý chia sẻ và câu hỏi → nhãn ý định |
| Messaging | `smartbotReply` | Kênh và đầu ra agent → nháp trả lời |
| Messaging | `smartbotNotify` | Kênh và sự kiện → nháp thông báo |

**Trợ lý cá nhân** có lịch sử riêng. Trên bản nội bộ đã cấu hình và khi người dùng đồng ý, chỉ câu hỏi mới đi tới adapter phân loại ý định SmartBot. Nếu nhãn không hợp lệ hoặc dịch vụ lỗi, dùng quy tắc cục bộ. Query dựng agent dùng `intent.lexical@1`. Kênh Zalo, Facebook, Telegram hoặc Viber chỉ minh họa tiếp nhận và phản hồi, không cấp lệnh tạo agent hoặc quyền phát hành.

**Điều kiện mở một tích hợp.** Đối chiếu [adapter và cấu hình AI](model-providers.md), xác nhận schema, loại dữ liệu, vùng xử lý, quota và timeout. Đăng ký đúng phiên bản skill và tool, khai báo `remote`, `uses_llm`, quyền, skill con và fallback. Bổ sung test cho lỗi nguồn, thiếu đồng ý, hết hạn, offline và cấm LLM rồi mới bật riêng adapter được duyệt. STT và OCR có adapter riêng. GoMeet hiện là liên kết mở cổng họp. Trạng thái trong danh mục chỉ phản ánh khả năng xem trước.

<a id="runtime"></a>

## 9. Runtime, lịch và kiểm soát hành động

### 9.1. Chạy đúng release

[Runtime](../backend/src/factory/sovereign/runtime.py) xác thực quyền `run`, tính digest của `[trigger, desk_id, idempotency_key]` trong phạm vi người dùng và tìm bản ghi yêu cầu cũ. Nếu đã có, kiểm tra cùng scenario và ghim lại release của run trước rồi trả chính run đó. Đổi scenario với cùng khóa trả `409 IDEMPOTENCY_MISMATCH`. Muốn chạy release mới phải dùng khóa mới.

1. `pin` xác minh bàn có bản hoạt động, release đúng bàn, đã thử, còn phụ thuộc hợp lệ, biên dịch lại trùng digest và có đủ quyền. `validate_link` kiểm tra toàn bộ chuỗi trước khi chạy.
2. [compiled_graph](../backend/src/factory/sovereign/graphs.py) đăng ký một hàm xử lý cho mỗi ID trong `order`. Nút không có cha nhận cạnh từ START. Nút có nhiều cha dùng `add_edge(parents, key)` làm điểm chờ. `output → finish_run → END` trả kết quả.
3. Với Tracker, `Send` khởi chạy đồ thị con trên từng hồ sơ rồi `join_cases` thu kết quả. Gộp dòng và bàn giao theo `case_ref`, nháp theo `(case_ref, channel)`, bằng chứng theo `id`, trace theo nút và danh sách hồ sơ. Trùng khóa với giá trị khác nhau trả `409 RESULT_CONFLICT`.
4. Trạng thái tổng hợp ưu tiên `PARTIAL`, `OK`, `REVIEW`, `NO_CHANGE` theo thứ tự. Khi không có phần nào, trả `REVIEW`. Luôn đọc từng dòng vì một run `OK` vẫn có thể chứa hồ sơ cần xem xét.
5. Lưu run, bản ghim, thế hệ, nguồn mốc, kết quả, thời gian, số lần gọi và chi phí. Ghi chỉ mục, tạo từng phiếu và sự kiện, sau đó lưu ánh xạ chống trùng. Kết quả có `rows`, `drafts`, `handoff`, `evidence`, `trace`, `updates` và `status`.

### 9.2. Lịch và bàn giao

- **Lịch** do worker kiểm tra mỗi 15 giây, kể cả khi không mở trình duyệt. Múi giờ mặc định `Asia/Ho_Chi_Minh`. Khi giờ địa phương đạt hoặc vượt `HH:MM`, khóa slot gồm bàn, múi giờ, giờ đặt và ngày địa phương. Lưu ID run hoặc mã từ chối vào slot. Một lần bị từ chối không khiến hệ thống tự lặp vô hạn trong ngày.
- **Bàn giao** cấu hình tại bàn nguồn. Giới hạn kiểm tra tối đa tám bàn và cấm chu trình. Hiện compiler chỉ chấp nhận một đích trực tiếp tương thích `tracker → nudger`. Cả hai cần được tạo, thử và Apply riêng. Hai bàn trong kế hoạch chỉ hoạt động sau khi được áp dụng riêng.
- **Truy vết** qua `next_run_id` ở cha và `parent_id` ở con. Nguồn giao là phép chiếu từng dòng WAITING. Hệ thống giữ `generation` của bàn và `handoff_generation` của liên kết để phát hiện cả tình huống tháo rồi nối lại cùng đích.

### 9.3. Từ nháp tới biên nhận

Các nút `approval@1`, `recheck@1` và `queue@1` trên DAG hiển thị trạng thái chờ duyệt, cần kiểm tra lại và chặn xếp hàng, hoặc bỏ qua nếu không có nháp. Lần Run hoàn tất trước. Thao tác duyệt thực sự bắt đầu trong một thread cho từng phiếu.

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> DEFERRED : DEFER
  PENDING --> REJECTED : REJECT
  PENDING --> REPLACED : EDIT
  REPLACED --> PENDING : New ticket
  PENDING --> Verify : APPROVE
  DEFERRED --> Verify : APPROVE
  DEFERRED --> REPLACED : EDIT
  DEFERRED --> REJECTED : REJECT
  Verify --> STALE_ACTION : Changed
  Verify --> QUEUED : ALLOW
  QUEUED --> STALE_ACTION : Changed before delivery
  QUEUED --> SENT : Fixture receipt
  QUEUED --> DELIVERY_UNKNOWN : No receipt
```

Mỗi phiếu có thời hạn 24 giờ, người duyệt, tài khoản `internal-sandbox`, phiên bản policy và `binding`. Tính digest trên bản ghi trừ `binding`, `status` và `verdict`. Việc sửa nội dung tạo phiếu mới và giữ phiếu cũ ở `REPLACED`. Không được chuyển đích. Duyệt lại phiếu đã xử lý trả `409 CONSUMED`.

**Hai lần kiểm tra** diễn ra khi bấm Approve và khi worker delivery lấy bản ghi `QUEUED`. Mỗi lượt kiểm tra người duyệt, quyền gửi, đích được phép, thời hạn, release và thế hệ. Nếu có bàn nguồn, kiểm tra cả liên kết và tính lại đầu ra của bàn nguồn bằng dữ liệu hiện hành. Tiếp theo tính lại nháp, đối chiếu `case_ref, channel, target, revision, evidence_refs, source_handoff`. Nội dung đã sửa được ràng buộc vào phiếu bằng digest.

- Nếu phiếu mất hiệu lực khi duyệt, lưu `STALE_ACTION` rồi mới trả HTTP 409. Nếu còn hợp lệ, lưu `QUEUED` và outbox theo ID phiếu trong cùng giao dịch.
- Worker delivery kiểm tra khoảng 3 giây một lần. Nếu có xác nhận mô phỏng thì ghi receipt và `SENT`. Khi thiếu xác nhận, giữ `DELIVERY_UNKNOWN` để đối soát, không tự gửi lại. Lỗi kiểm tra khác có thể kết thúc bằng chính mã lỗi đó.
- Outbox giao hành động và `kg_outbox` lập chỉ mục là hai hàng đợi riêng. **SENT ở staging chỉ xác nhận bộ mô phỏng nội bộ.** Không có thư thật, chữ ký, phê duyệt tín dụng hoặc lời gọi tới ngân hàng.

<a id="api"></a>

## 10. Hợp đồng HTTP và hướng dẫn chạy lại

Xem [entrypoint FastAPI](../backend/src/factory/entrypoints/sovereign.py) và [tóm tắt API](../contracts/sovereign.md). Các đường dẫn dưới đây dùng tiền tố `/api/v1` trên origin Enterprise qua [SSH](runbooks/sovereign.md). Lệnh ghi cần `Content-Type: application/json`. Trường dư hoặc sai kiểu bị từ chối. Đọc lại version từ phản hồi, không tự tăng ở client.

### 10.1. Tạo Tracker từ đầu

```json
{
  "command": "CREATE_TOOL",
  "query": "Theo dõi hợp đồng nhà cung cấp và chỉ ra hồ sơ đang chờ, không dùng LLM",
  "kind": "tracker",
  "observations": ["Đối chiếu theo phiên bản hợp đồng", "Không tự ký hoặc gửi thư"],
  "without_llm": true,
  "offline": true,
  "live": false
}
```

`query` dài 1–1.600 ký tự. `observations` tối đa 30 mục, mỗi mục 600 ký tự. Ký hiệu `J`, `D`, `N` và `T` trong bảng là ID thật lấy từ phản hồi của job, bàn Tracker, bàn Nudger và phiếu. Phiên bản dưới đây minh họa luồng không sửa.

| Bước | HTTP | Body hoặc header | Kết quả cần thấy |
|---|---|---|---|
| Learn | `POST /proposals` | JSON trên | `J`, `desk_id=D`, v1 `CONFIRM` |
| Duyệt persona | `POST /jobs/J/decisions` | `{"version":1,"decision":"CONFIRM"}` | v2 `PROPOSE`, xem nguồn, quyền, mẫu |
| Duyệt kế hoạch | `POST /jobs/J/decisions` | `{"version":2,"decision":"PROPOSE"}` | v3 `BUILD`, xem Canvas |
| Xem trước sửa nếu cần | `PUT /workflows/J/draft` | `If-Match: "3"` và `{"query":"without an LLM","preview":true}` | v3, chưa ghi thay đổi |
| Chạy thử | `POST /workflows/J/tests` | `{"version":3}` | v4 `TESTED`, xem `EvalReport` và `PolicyReport` |
| Duyệt release | `POST /jobs/J/decisions` | `{"version":4,"decision":"APPROVE"}` | v5 `APPROVED`, xem `ReleaseManifest` |
| Gắn bàn | `POST /workflows/J/deploy` | `{"version":5}` | v6 `APPLIED` và `release_id` |
| Tạo bàn nhận | Lặp quy trình từ `POST /proposals` | Đổi `kind` thành `nudger`, mô tả soạn nhắc việc | Bàn `N` có release riêng |
| Liên kết | `POST /desks/D` | `{"action":"HANDOFF","next_desk_id":"N"}` | Kiểm tra liên kết và hai bản ghim |
| Chạy | `POST /runs` | `{"desk_id":"D","idempotency_key":"procurement-demo-01"}` | ID run cha, `next_run_id`, từng dòng và nguồn |
| Tra phiếu | `GET /workspace` | Tìm approval theo `run_id` của con | Phiếu `T` cho P-024 nếu còn đủ điều kiện |
| Duyệt nháp | `POST /approvals/T/decisions` | `{"decision":"APPROVE"}` | `QUEUED` hoặc lý do chặn. Đọc lại receipt sau xử lý. |

### 10.2. Các thao tác bổ sung

| Endpoint | Tham số và kết quả |
|---|---|
| `GET /workspace` | Jobs, desks, runs, approvals, receipts, departments, events, skills, catalog và gateway. Giới hạn đọc trong handler là 100 job, 100 run và 300 phiếu trước khi lọc. |
| `GET /jobs/J/events` | SSE với `Last-Event-ID`, `department` xác định phòng ban và `role` xác định tác vụ. Xem [mục 4](#engine). |
| `POST /skills/derive` | `{"skill":"eligibility@2","title":"Nhắc sau 6 ngày","config":{"wait_days":6,"repeat_days":3}}`. Lưu preset riêng. |
| `PUT /workflows/J/draft` | `If-Match` và `workflow` hoặc `query` tối đa 1.000 ký tự. Bỏ `preview` hoặc đặt false để lưu. |
| `POST /desks/D` | `SCHEDULE` kèm `schedule`, `timezone`. Đặt `schedule=null` để dừng. `HANDOFF` kèm `next_desk_id` hoặc null. `ROLLBACK` kèm `release_id`. `DETACH` để tháo. |
| `POST /runs` | Khóa chống trùng 8–120 ký tự. Ngoài `default`, API chỉ cho bàn web chọn `no_change`, `b_offline` và `conflict`. Các ca thay đổi Risk nằm trong fixture kiểm thử. |
| `POST /approvals/T/decisions` | `APPROVE`, `REJECT`, `DEFER` hoặc `EDIT`. Chỉ `EDIT` nhận sửa, nội dung từ 1 đến 4.000 ký tự. |
| `GET /graph` | `focus`, `depth` từ 0 đến 8, `kind` phân cách dấu phẩy, `q`, `offset` không âm, `limit` từ 1 đến 200, mặc định 80. Trả `nodes`, `edges`, `usage` trực tiếp, `impact` bắc cầu, `more`, `source`, `pending` và `as_of`. Hai danh sách quan hệ tối đa 100 mục mỗi loại. |
| `GET /knowledge` | `q` dài 1–1.024 ký tự, `mode=keyword, hybrid, kg` hoặc `graphrag`. Mặc định hybrid, tối đa 10 kết quả theo lời gọi hiện tại. |
| `GET /knowledge/files/{key}` | Kiểm quyền, phiên bản và digest. Trả text dưới dạng tệp đính kèm hoặc 404 khi không có tệp được phép đọc. |

**Cách xử lý lỗi.** Với 403, kiểm tra phạm vi và quyền. Với 409, đọc `detail` để phân biệt pha sai, bản ghim cũ, khóa trùng khác nội dung và phiếu đã xử lý. Với 412, nạp lại bản nháp. Với 415, kiểm tra kiểu nội dung. Với 422, sửa schema và xem `node` nếu có. Với 503, đối chiếu trạng thái đã commit trước khi gửi lại yêu cầu ghi.

<a id="examples"></a>

## 11. Ba tình huống nghiệp vụ từ yêu cầu tới bằng chứng

Đồng hồ của dữ liệu mẫu là 08:00 ngày 14/01/2026, UTC+7. Giờ scheduler và hạn phiếu lấy từ máy chủ. Các nguồn bên dưới là dữ liệu tổng hợp.

### 11.1. Web Knowledge Monitor cho người theo dõi tin

**Query mẫu.** “Mỗi sáng theo dõi tin về robot bệnh viện, chỉ giữ tin mới hoặc đã thay đổi, dẫn nguồn và soạn bản tin Gmail. Bỏ Telegram.”

Kế hoạch đề xuất giờ 07:30. Lịch chỉ hoạt động sau khi cấu hình tại bàn. Canvas Monitor đi từ phát hiện nguồn, lấy trang, trích nội dung, so phiên bản, kiểm chứng, ghi mốc đến tổng hợp và soạn nháp. Cờ `university_only` giới hạn nguồn trường đại học. Tắt `enabled` của Telegram để nhánh này không tạo nháp. [web_monitor.py](../backend/src/factory/sovereign/web_monitor.py) xử lý dữ liệu trang mẫu, chưa chạy thu thập web thật.

| Dòng | So sánh | Kết luận cần kiểm tra |
|---|---|---|
| A-41 | Bệnh viện công bố thử robot giao vật tư | `NEW`, ghi nguồn gốc và đưa vào bản tin nếu bộ lọc cho phép |
| B-18 | Bản 1 ghi 10/01, bản 2 ghi 17/01 | `UPDATED`, giữ hai phiên bản và giải thích thay đổi |
| C-09 | Diễn đạt lại cùng sự kiện với A-41 | `DUPLICATE`, không nhân đôi nội dung |
| C-09 ở ca conflict | Ngày 22/01 khác ngày 17/01 của B-18 | `REVIEW`, giữ nguồn mâu thuẫn để người dùng xử lý |

Chạy lại không có thay đổi phải được `NO_CHANGE` và không tạo nháp. Nếu B không truy cập được hoặc ghi thất bại, trả `PARTIAL` và giữ mốc cũ của B. Nguồn đã xử lý thành công có thể tiến mốc riêng. Thử cả chuyển hướng ngoài phạm vi và chỉ thị lẫn trong nội dung trang. Văn bản nguồn không có quyền thay đổi các bước của agent.

### 11.2. Procurement trong Studio Enterprise · hai release riêng

Ví dụ sau kiểm tra bàn giao giữa hai release trong Enterprise. Bản demo Procurement trên web dùng [một agent tích hợp](#supplier-query).

**Query mẫu.** “Lúc 8 giờ, lập bảng hợp đồng theo từng nhà cung cấp. Cho biết hồ sơ nào có thể trình ký, hồ sơ nào phải chờ và bên nào đang giữ bước tiếp theo. Nhắc sau 5 ngày làm việc, cách lần nhắc trước tối thiểu 3 ngày. Không dùng LLM.”

**Learn và Confirm.** Chuyên viên mô tả cách tìm phiên bản hợp đồng, kiểm tra cổng rủi ro, đối chiếu nhà cung cấp và đọc liên hệ được phép. Xác nhận các trường hợp dừng, lịch ngày làm việc và bên có quyền ký. Câu hỏi chứa hai mục tiêu, nên chọn rõ `tracker` và `nudger` khi tạo từng job. Cấu hình bàn đầu chạy lúc 08:00 và bàn thứ hai nhận dữ liệu từ bàn đầu.

**Bàn A · Supplier Status Tracker.** [procurement.py](../backend/src/factory/sovereign/procurement.py) đối chiếu theo `unit, entity, workspace, supplier_id, contract_version, scope`. Không ghép hồ sơ chỉ vì có cùng tên nhà cung cấp.

| Nguồn | Xác nhận điều gì | Khi dữ liệu thiếu hoặc xung đột |
|---|---|---|
| Ariba | Hợp đồng, trạng thái và phiên bản trong workspace | Không kết luận đủ điều kiện trình ký |
| Risk | Kết quả từng cổng, bước chờ, chủ sở hữu và thời điểm bắt đầu | Phân biệt `PASS` với `COMPLETED`. Thiếu kết quả phải xem xét |
| Supplier master | Nhà cung cấp còn hoạt động, đúng pháp nhân và còn hiệu lực | Ngừng hoạt động thì chặn. Không rõ thì xem xét |
| Mail | Có trả lời mới hoặc đã liên hệ gần đây | Có thể vẫn xác định trạng thái hợp đồng. Chặn nhắc khi không xác minh được lịch sử |

| Hồ sơ | Dữ kiện quyết định | Kết quả |
|---|---|---|
| P-017 | `CW-017@4` ở AWAITING_SIGNATURE, `RA-017@6` qua cả ba cổng, `S-17@1` hoạt động | `READY_TO_SIGN / ALL_GATES_VERIFIED`. Chuyên viên vẫn chịu trách nhiệm trình ký. |
| P-024 | `CW-024@2` chờ Risk, `RA-024@5` qua hai cổng, cổng ba PENDING, `S-24@1` hoạt động, `TH-024@1` chưa phản hồi | `WAITING / RISK_GATE_OPEN`. Chờ 8 ngày làm việc, giao cho `risk-regional`. |
| P-031 | `S-31@1` ngừng hoạt động | `BLOCKED / SUPPLIER_INACTIVE` |
| P-046 | Cổng thứ ba có trạng thái COMPLETED, chưa xác định kết quả | `REVIEW / RISK_OUTCOME_UNKNOWN` |

**Bàn B · Next-Step Nudger.** Tracker chỉ chiếu năm trường của dòng đủ điều kiện. Không chuyển cả bảng, hộp thư hoặc nội dung liên hệ.

```json
{
  "case_ref": "P-024",
  "step_id": "gate-3",
  "owner_ref": "risk-regional",
  "revision": "RA-024@5",
  "evidence_refs": ["CW-024@2", "RA-024@5", "S-24@1", "TH-024@1"]
}
```

Nudger đọc lại bàn giao, lịch, danh bạ và liên hệ. Tại ngưỡng mặc định, chờ 4 ngày thì `SKIP`, đủ 5 ngày thì được xét tiếp. Mới liên hệ 2 ngày thì `SKIP`, đủ 3 ngày và thỏa các điều kiện khác thì `DRAFT`. Có trả lời mới thì `SKIP`. Thiếu lịch, sai revision hoặc không xác minh được email thì `REVIEW`.

```mermaid
sequenceDiagram
  participant A as Tracker
  participant B as Nudger
  participant R as Risk mẫu
  participant U as Chuyên viên
  participant V as Dịch vụ duyệt
  A->>R: 08h00 đọc P-024
  R-->>A: RA-024@5, gate-3 PENDING
  A->>B: Handoff theo đúng revision
  B-->>U: Nháp và phiếu chờ
  Note over R: 08h07 RA-024@6, ba cổng PASS
  U->>V: 08h10 APPROVE phiếu cũ
  V->>R: Tính lại dữ liệu bàn nguồn
  R-->>V: RA-024@6
  V-->>U: HTTP 409 STALE_ACTION
```

Khi phiên bản Risk đổi, không tạo outbox cho phiếu cũ. Nếu Ariba vẫn đang chờ Risk thì chưa đủ điều kiện trình ký. Khi Ariba cũng chuyển sang AWAITING_SIGNATURE và các nguồn còn lại hợp lệ, lần chạy mới có thể trả `READY_TO_SIGN`. Thử thu hồi `risk.read@2` trong phạm vi kiểm thử riêng để kiểm tra đường phụ thuộc. Tracker và Nudger nhận dữ liệu từ Tracker phải bị chặn. Web Monitor độc lập vẫn chạy được.

**Kiểm chứng trên giao diện.** Mở một dòng, đọc `decision` và `reason_code`, rồi tra mỗi `evidence_ref` trong `run.result.evidence`. Đối chiếu nguồn, bản ghi, phiên bản, vị trí, thời điểm và hiệu lực. Sau đó mở Graph tổng để kiểm tra phiên bản workflow, skill và tool. Cuối cùng tra phiếu hoặc biên nhận theo ID của run con.

### 11.3. Document Checklist cho khách hàng

**Query mẫu.** “Đọc hóa đơn và kiểm tra bộ hồ sơ có thiếu vận đơn không.” Với TF-1041, thiếu chứng từ vận tải dẫn tới `REQUEST` và nháp xin bổ sung. Có đủ ở phiên bản tiếp theo dẫn tới `HANDOFF` và nháp chuyển chuyên viên. Kết quả OCR chưa xác minh phải `REVIEW`. Nếu yêu cầu chỉ đọc thì đặt `compare=false` để nhận `OBSERVED`. Kiểm tra nhánh còn lại trong Canvas sau thử được bỏ qua. Kết quả này không xác nhận giải ngân hay ký chứng từ.

<a id="tests"></a>

## 12. Nghiệm thu và ablation trên Google Cloud

### 12.1. Kiểm tra nào chứng minh điều gì

| Điều kiện chấp nhận | Cách xác minh |
|---|---|
| Chỉ chạy bản đã thử và được duyệt, phục hồi đúng phiên, chống ghi đè | [Factory](../backend/tests/sovereign/test_factory.py), [kiểm tra qua socket và restart](../infra/sovereign/service_check.py) |
| Cấm LLM xuyên nhánh, kiểm đủ đường duyệt, từ chối cấu hình lạ | [Compiler và quyết định](../backend/tests/sovereign/test_decision_compiler.py), [danh mục](../backend/tests/sovereign/test_catalog.py) |
| Tình huống biên theo từng dòng và bằng chứng | [Thực thi](../backend/tests/sovereign/test_execution.py), [hợp đồng chi tiết](sovereign-execution.md) |
| Xử lý đúng khi nguồn đổi sau duyệt, hết quyền, duyệt hai lần, mất xác nhận, trùng lịch | [Runtime](../backend/tests/sovereign/test_runtime.py) |
| Phân cách danh tính, S3, backfill, thu hồi, mất Neo4j và đọc bản gốc | [Knowledge](../backend/tests/sovereign/test_knowledge.py) |
| Từ nhập Query tới kết quả trên trình duyệt, chi tiết các nhánh và bố cục di động | [Enterprise E2E](../tests/e2e/upgrade.spec.ts), [Canvas](../tests/e2e/upgrade-canvas.spec.ts), [điều hướng](../tests/e2e/workspace-nav.spec.ts) |

### 12.2. Đo đóng góp của từng lớp truy xuất

Đo ngày 21/12/2026, mã ứng dụng `95c75ec` trên `phuoc-web-vm`. [Mã benchmark](../backend/tests/sovereign/test_ablation.py) · [Bộ câu hỏi](benchmarks/ablation.md) · [JSON của lần đo này](benchmarks/ablation-95c75ec.json) · [Kết quả trước đó](benchmarks/ablation-1e7d403.json).

Mỗi nhóm có quyền riêng. Khách hàng thấy 216 nút và 243 cạnh, nhân viên thấy 273 nút và 370 cạnh. Mỗi nhóm xác nhận 201 lượt đọc Neo4j. Mỗi câu chạy khởi động rồi đo bốn lần mỗi mode, luân phiên thứ tự. p95 là phần tử tại hạng làm tròn lên của 95% số mẫu thời gian truy xuất, không bao gồm sinh nội dung, workflow hay độ trễ trình duyệt.

**32 câu cần một tool**, chia đều cho khách hàng và nhân viên, mức cơ bản và trung bình. Mỗi mode có 128 lần đo.

| Cách tìm | Recall@5 | Workflow qua thử | Trích dẫn đúng | p95 |
|---|---:|---:|---:|---:|
| SQL và từ khóa | 25/32 | 25/32 | 25/32 | 22,48 ms |
| Thêm vector | 30/32 | 30/32 | 30/32 | 26,77 ms |
| Thêm KG | 32/32 | 32/32 | 32/32 | 71,67 ms |
| GraphRAG | 32/32 | 32/32 | 32/32 | 68,86 ms |

**8 câu cần đồng thời hai tool**, tổng cộng 16 tool đích và 32 mẫu thời gian mỗi mode. Recall@5 tính số tool đúng phiên bản, còn cột đủ bộ đếm số câu có cả hai tool trong top 5.

| Cách tìm | Recall@5 | Đủ bộ | Workflow qua thử | Trích dẫn đúng | p95 |
|---|---:|---:|---:|---:|---:|
| SQL và từ khóa | 11/16 | 3/8 | 3/8 | 3/8 | 24,65 ms |
| Thêm vector | 13/16 | 5/8 | 5/8 | 5/8 | 19,67 ms |
| Thêm KG | 13/16 | 5/8 | 5/8 | 5/8 | 62,74 ms |
| GraphRAG | 13/16 | 5/8 | 5/8 | 5/8 | 62,93 ms |

**Diễn giải.** Chỉ khi tìm đủ tool, phép đo mới chạy workflow đăng ký sẵn và kiểm nguồn, phiên bản, vị trí trích dẫn. Kiểm thử trực tiếp bỏ điều kiện tìm kiếm đạt 40/40. Ba ca còn thiếu với hybrid, KG và GraphRAG là CX02 thiếu OCR, CX03 thiếu Gmail và EX01 thiếu connector Risk đúng phiên bản. KG cải thiện hai câu đơn so với hybrid. Với nhóm hai tool, ba phương pháp đạt cùng số câu đủ bộ. Nhóm 32 câu đã được dùng để tinh chỉnh truy xuất. Không ngoại suy số này thành tỷ lệ thành công cho yêu cầu mới hoặc tải đồng thời.

**Khác biệt với đường chạy tương tác.** Bước lập kế hoạch hiện lấy ba gợi ý bằng hybrid theo tiêu đề. Thử nghiệm trên dùng câu hỏi đầy đủ và top 5. Mục tiêu tiếp theo là đánh giá tách yêu cầu nhiều năng lực và xếp hạng theo độ phủ bộ tool trên tập câu hỏi mới, đồng thời giữ lọc quyền trước khi mở rộng.

<a id="deploy"></a>

## 13. Triển khai, migration và phục hồi

[Runbook Google Cloud](runbooks/gcp.md) · [Runbook Enterprise](runbooks/sovereign.md) · [Compose](../infra/sovereign/compose.yaml) · [Biên bản và ID kiểm thử](acceptance.md) · [Nguyên lý sản phẩm](nguyen-ly-atoms.md)

### 13.1. Quy trình chuẩn theo môi trường

Mã nguồn trên VM nằm ngay tại `/srv/vnpt-agent-factory`. Dùng `scripts/gcp-pull` để đồng bộ GitHub main theo fast-forward. Xác minh hostname, tài khoản, nhánh, cây mã và thay đổi chưa lưu. Build, kiểm thử và triển khai bằng [scripts/vnpt-gcp](../scripts/vnpt-gcp) trên VM. Bảng ghi các đối số theo thứ tự, mỗi lần gọi script nhận một đối số.

| Phạm vi | Thứ tự | Dấu hiệu hoàn tất |
|---|---|---|
| Kiểm tra và build cơ sở | `test-api` → `test-web` → `build` | Ruff, hợp đồng API, frontend, build độc lập và image theo mã cây |
| Console riêng | `private` → `verify-private` | Socket `deploy/private/run/web.sock` và các ca Playwright dành cho console |
| Demo công khai | `deploy` → `smoke` | DB, API, web khỏe và kiểm tra nhanh qua HTTPS. `e2e` chạy test trình duyệt khi cần |
| Enterprise | `sovereign-api` → `sovereign-web` → `sovereign-test` | Migration, seed, backfill, API, gateway, worker, web, PostgreSQL, Neo4j và object storage. Không mở cổng công khai. |
| Nghiệm thu Enterprise | `sovereign-qa` → `sovereign-regression` → `sovereign-compare` → `sovereign-ablation` → `sovereign-audit` | Kiểm tra trình duyệt, đối chiếu ảnh, đo truy xuất và kiểm tra bí mật trong phạm vi script |
| Phục hồi có kiểm soát | `sovereign-restart` | Tạm ngắt API staging và xác minh tiếp tục job, phiếu, chống trùng, receipt |

Mã cây đang chạy được ghi ở `deploy/current`, `deploy/private/current` và `deploy/sovereign/current`. Bằng chứng theo cây mã nằm dưới `evidence/<git-tree>/`. Commit chỉ cập nhật tài liệu có thể mới hơn image. Khi đó đối chiếu diff các đường dẫn ứng dụng và cấu hình.

### 13.2. Dữ liệu, quay lui và giới hạn môi trường

1. [Migration](../backend/src/factory/sovereign/migrate.py) tạo role, chạy `PostgresSaver.setup()` trong schema checkpoints rồi áp dụng `knowledge.sql` và `core.sql` trong giao dịch. Kiểm tra extension vector, tính toàn vẹn văn phòng và dữ liệu. Stack Enterprise giữ các volume riêng, không thay lược đồ dịch vụ Trade Finance cũ.
2. Nếu projection sai, kiểm tra `pending`, revision SQL, log worker và nguồn Graph. Dùng `sovereign-kg` để backfill từ dữ liệu gốc rồi xác nhận `source=NEO4J`, `pending=0` và các đường quan hệ liên quan. Trước thay đổi dữ liệu lâu dài cần bản sao nhất quán PostgreSQL và phiên bản tệp object, kèm kiểm thử phục hồi.
3. Nếu chỉ sai workflow, quay lui tại bàn theo [mục 5](#compiler). Nếu sai mã dịch vụ, hoàn tác bằng commit Git, kiểm tra tương thích schema rồi kéo, build và triển khai lại đúng môi trường. Có thể dừng riêng staging bằng `sovereign-stop`. Giữ volume, secret và bằng chứng để đối soát.
4. Bản staging hiện dùng máy chung trong VPC mặc định của Google Cloud và danh tính demo. Trước khi dùng tại ngân hàng cần tách hạ tầng do ngân hàng quản lý, IAM, kết nối nguồn thật, kiểm soát lưu trữ, mạng ra, dự phòng và kiểm toán. Gói tại chỗ trong runbook GCP dành cho console riêng. Việc nghiệm thu toàn bộ Enterprise trong VPC chuyên biệt hoặc on-premises là một đợt riêng.
