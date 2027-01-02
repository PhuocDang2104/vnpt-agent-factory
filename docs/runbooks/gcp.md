# ATOMS trên Google Cloud

## Kiểm chứng P0 trên 8104

Dùng `scripts/vnpt-gcp` trên phuoc-web-vm, thư mục `/srv/vnpt-agent-factory`. Chốt SHA gốc, digest snapshot `h` và digest manifest. Đối chiếu các tệp nguồn với Git. Không đưa báo cáo, khóa, dữ liệu hay bộ chứng cứ vào build context.

1. Chạy `bash scripts/vnpt-gcp recorder-hk "$h"` và `bash scripts/vnpt-gcp recorder-quality-images "$h"`. Lệnh sau chỉ tạo image thử. Kiểm tra `public-test` cho cả ba image.
2. Xác minh dự án Compose `vnpt-factory-test`, địa chỉ `127.0.0.1:8104`, volume DB, tiến trình nền, tên môi trường trace và [cờ QA](recorder.md#p0-trên-stack-qa-8104). Kiểm tra cấu hình sau khi ghép với bản đã biết. Dừng nếu có khác biệt ngoài image, cờ QA và bind chứng cứ OCR chỉ đọc. Khóa thao tác triển khai, lưu marker cũ và biên nhận trạng thái trước đổi.
3. Chỉ thay `api`, `recorder`, `skill_worker` và `web` bằng đúng snapshot đã dựng, không khởi động dependency. Chờ healthy và kiểm tra API từ loopback. Kiểm tra lại định danh DB thử và container production, revision và trạng thái đã lưu. Cập nhật marker bằng thao tác nguyên tử sau khi đã kiểm tra. Chạy thử OCR, kiểm tra phân quyền, ghi trùng, mở lại phiên cũ và các ca P0 bằng Chromium.
4. Nếu có lỗi khởi động, sai DB, mất dữ liệu, ghi lặp hoặc vượt quyền, ngừng nhận lượt thử mới. Dùng đúng tập Compose và các image đã ghim trước đó để khôi phục bốn dịch vụ QA. Không dùng `down -v`, không hạ schema và không phát lại thao tác. Kiểm tra lại revision, lịch, biên nhận và phiên đang chờ duyệt rồi mới mở lại. Chỉ quay lại v1 trên dữ liệu khi đã xác minh không mở đường ghi tắt.
5. Chạy `bash scripts/vnpt-gcp recorder-hk "$h" release "$pin"` theo [quy trình đánh giá](../benchmarks/hk-quality.md). Mã 1 giữ ở QA, mã 2 yêu cầu sửa bộ chứng cứ. Việc triển khai production cần phê duyệt riêng.

> [Cấu hình model cho Studio Hong Kong](../model-providers.md). Tên thư mục, dự án Compose và lệnh quản trị cũ tiếp tục xác định đúng môi trường đã triển khai.

[Tài khoản diễn tập ACB](../acb-workspace.md) dùng ấn bản PostgreSQL công khai, tách biệt với [kho Enterprise](sovereign.md). Khi thay đổi nguồn `backend/src/factory/acb.py` hoặc trình tạo tài liệu, dùng `deploy` để cập nhật cả bản ghi và tệp đính kèm. Lệnh `web` chỉ dành cho thay đổi giao diện. Bộ smoke HTTPS kiểm tra cả hồ sơ nhân viên và khách.

### Cấu hình địa chỉ triển khai

Trong thời gian diễn ra Hong Kong · No-Code Agent Studio, chia sẻ [video giới thiệu](../images/header/tour.gif) thay cho địa chỉ thật. Các đường dẫn trong tài liệu chỉ ghi phần sau tên miền.

- Trên VM, `deploy/studio-hosts` thuộc tài khoản triển khai, quyền `0600`. Tệp gồm ba dòng lần lượt là tên miền Studio, tên miền phụ và tên miền Sheets thử nghiệm. Chỉ ghi tên DNS, không ghi giao thức, cổng, đường dẫn hay thông tin đăng nhập.
- Từ thư mục gốc, chạy `root=$PWD`, `source scripts/studio-hosts` rồi `python3 scripts/check-studio-urls.py` để kiểm tra các tệp Git. Ba biến `ATOMS_STUDIO_HOST`, `ATOMS_ALT_HOST`, `ATOMS_SHEET_HOST` cấp cấu hình cho Studio, Mirror, Nginx và bộ kiểm thử. Với Caddy, truyền các biến cho dịch vụ trước khi nạp cấu hình mẫu. Dựng lại web khi đổi miền.
- Đặt `ATOMS_SSH_HOST` là bí danh SSH đã xác minh trên máy quản trị. Trong GitHub Actions, secret `ATOMS_VERIFY_ORIGIN` chứa HTTPS origin chính không kèm dấu gạch chéo cuối. Log và bản tóm tắt chỉ cần mã commit và trạng thái. Bộ kiểm tra trên VM chạy sau khi đồng bộ Git, trước khi triển khai.
- Khi chia sẻ mã nguồn ra ngoài, dùng một bản xuất đã rà soát. Lịch sử commit cũ và nhật ký CI có thể chứa địa chỉ trước đây.

[Dịch vụ nhận dạng](../model-providers.md) · Tòa nhà trên Studio (`/?view=building`)

Bản demo chạy trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`. Compose project `vnpt-factory` có web, FastAPI và PostgreSQL 16 riêng. API văn phòng chỉ đọc dữ liệu mô phỏng. API Studio ghi vào schema `shared` theo tài khoản diễn tập.

Mã nguồn và `.git` ở ngay `/srv/vnpt-agent-factory`. Các thư mục trạng thái `deploy/`, `qa/` và `evidence/` nằm ngoài Git và ngữ cảnh dựng image. Không dùng `git clean -x` trên máy chủ.

### Chuyển phiên bản Studio công khai

Trên VM, dùng `d /run/atoms-hk-switch 2750 dev-phuoc caddy -` trong `/etc/tmpfiles.d/atoms-hk-switch.conf` và chạy `systemd-tmpfiles --create /etc/tmpfiles.d/atoms-hk-switch.conf`. Sao lưu Caddyfile, chỉ thay khối Studio bằng mẫu trong `infra/deploy/gcp/Caddyfile` với hai tên miền đã cấu hình, kiểm tra `caddy validate` trước khi reload. Nếu kiểm tra HTTPS thất bại, khôi phục khối cũ và reload. Không đưa endpoint thử nghiệm vào cấu hình công khai.

Khi thư mục trên đã được cấp quyền, `deploy` và `web` mở tạm Nginx từ image hiện hành trong lúc giữ khóa triển khai. Nginx này tách mạng, chỉ phục vụ trang và tài nguyên công khai. Một tiến trình API riêng chỉ có quyền đọc và không chạy lịch. Caddy chỉ chuyển GET /api/v1/office đến socket này khi cổng chính ngắt kết nối. Các yêu cầu đọc khác có thể phải đợi tới 60 giây. Trước khi thay dịch vụ, kiểm tra khởi tạo Studio trong image API công khai, kiểm tra cả hai socket rồi dừng proxy cũ trước backend. Yêu cầu ghi có thể thất bại khi chuyển bản. Kiểm tra kết quả trong Studio trước khi chủ động gửi lại. Lệnh `rollback` vẫn dùng trực tiếp image dự phòng nếu bước chuẩn bị Nginx lỗi.

Đo HTTPS mỗi giây ở `/login` và `/api/v1/office`, đối chiếu số lỗi và thời gian chờ với nhật ký Caddy. Kiểm tra hai container `atoms-hk-standby` và `atoms-hk-office-standby` đã dừng sau phát hành. Trước khi dựng, hệ thống cảnh báo khi còn dưới 10 GiB và dừng nếu còn dưới 3 GiB. Giữ image hiện hành, bản khôi phục và mọi volume. Dùng `bash scripts/vnpt-gcp clean list` để xem phạm vi dọn dẹp.

<a id="workspace-test"></a>
## Workspace trên server test

Server test · Mở Sheets tiếng Việt (`/sheet-test`) · English (`/sheet-test?lang=en`)

Tên miền test dùng HTTPS qua [Caddy](../../infra/deploy/gcp/test-site/Caddyfile). Máy khách không cần SSH.

| Đường dẫn | Đích trên VM | Phiên và dữ liệu |
|---|---|---|
| `/`, `/login`, Agents, Canvas, API Studio | `127.0.0.1:8014` | Web và API từ bản production đã nghiệm thu. Compose project `vnpt-studio-test` có PostgreSQL, volume, mạng và bộ khóa riêng. |
| `/supplier-status-test` | `8014` | Bảng chỉ đọc lấy từ ấn bản mẫu cùng phiên bản web. |
| `/sheet-test` | Tệp tĩnh, rồi `/?view=workspace&mode=free` trên `8104` | Sheets của nhóm Recorder, dữ liệu trong phiên tab. Không ghi vào Studio. |
| `/assets/*` | `8014`, nếu 404 mới tìm ở `8104` | Chỉ chuyển GET và HEAD tới web Workspace. Bỏ cookie và thông tin xác thực. |

Web production ở `8103`. Trên test, API Recorder, PA, dịch vụ mô hình có tính phí, video thực hành và trạng thái CI đều tắt. Xem [hướng dẫn Recorder](recorder.md) để kiểm tra riêng qua SSH. Tài khoản demo giống tên giữa hai môi trường nhưng lịch sử và nội dung đã lưu độc lập.

### Đồng bộ sau nghiệm thu

Khi CI ghi `deploy/ci/approved`, [systemd.path](../../infra/deploy/gcp/test-site/atoms-studio-test.path) kích hoạt [dịch vụ đồng bộ](../../infra/deploy/gcp/test-site/atoms-studio-test.service). Lệnh `studio-test` đối chiếu commit với `main`, mã cây với `deploy/current` và trạng thái chuyển phiên bản. [Compose](../../infra/deploy/gcp/test-site/web.yaml) dùng lại image đã kiểm thử, nạp dữ liệu ACB mô phỏng, kiểm tra trang chính và API trước khi ghi `deploy/studio-test-site/current`. Trong lúc production chạy smoke test, domain test vẫn phục vụ phiên bản đã đạt gần nhất. Nếu bản mới bị rollback, test không nhận bản lỗi.

Cài bộ đồng bộ trên `phuoc-web-vm` từ thư mục gốc sau khi CI đã nghiệm thu. Khi cần chạy lại, dùng `bash scripts/vnpt-gcp studio-test` rồi đối chiếu hai mã cây.

```bash
sudo install -m 644 infra/deploy/gcp/test-site/atoms-studio-test.{service,path} /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now atoms-studio-test.path
sudo systemctl start atoms-studio-test.service
systemctl status atoms-studio-test.path --no-pager
cmp deploy/current deploy/studio-test-site/current
curl -fsS https://$ATOMS_SHEET_HOST/api/v1/office >/dev/null
```

### HTTPS và Sheets

- Trên VM, `/etc/caddy/Caddyfile` dùng `import /etc/caddy/atoms-test.caddy` cho site này. Khi cập nhật, chỉ cài đoạn cấu hình của site test. Giữ nguyên các site khác, kiểm tra `sudo caddy validate --config /etc/caddy/Caddyfile` trước khi chạy `sudo systemctl reload caddy`.
- Hai tệp [HTML](../../infra/deploy/gcp/test-site/sheet-test.html) và [JavaScript](../../infra/deploy/gcp/test-site/sheet-test.js) nằm trong `/etc/caddy/atoms-sheet/` cùng `sheet-data.json`. Cấu hình ở máy chủ độc lập với các lần deploy web chính. Bản thử trên 8104 phải hỗ trợ `?view=workspace&mode=free` và khóa phiên `atoms.workspace.free.v1`. Kiểm tra lại khi thay bản Recorder.
- Bảng khởi tạo từ ấn bản mô phỏng, không có lịch sử đăng nhập. Khi cần làm mới bảng, chạy các lệnh sau tại thư mục gốc dự án trên VM rồi mở một tab mới. Không lấy dữ liệu từ một lượt chạy của nhân viên.

```bash
python3 - "deploy/pa/$(cat deploy/current)/examples/supplier.json" > deploy/studio-test-site/sheet-data.json <<'PY'
import json, sys
rows = json.load(open(sys.argv[1]))["rows"]
assert len(rows) == 10 and all(r["id"].startswith("AR-26") for r in rows)
grid = [["Supplier", "Contract", "Risk", "Waiting (days)", "Owner", "Status", "Active", "Next step"]]
for r in rows:
    grid.append([r["supplier"], r["id"], r["risk"], r["days"], r["owner"], r["status"],
                 "Yes" if r["active"] else "No", r["next"]])
assert all(not str(value).startswith("=") for row in grid for value in row)
print(json.dumps(grid))
PY
sudo install -m 644 deploy/studio-test-site/sheet-data.json /etc/caddy/atoms-sheet/
```

## PA và Skill Recorder công khai

[Theo dõi bằng Langfuse](langfuse-preview.md) mô tả cách bật, tắt và kiểm tra dữ liệu cho từng môi trường. Cấu hình riêng của production không thay đổi quyền truy cập trình duyệt của bản thử SSH.

Studio production (`/?view=agents&lang=en&mode=3d`) mở Pip (`/?view=pa&lang=en`) từ **New Agent** và thanh điều hướng. **Xem demo** mở Workspace đối soát hóa đơn trong tab mới. Nếu trình duyệt chặn tab, cho phép trang mở cửa sổ bật lên rồi chọn **Thử lại**. Sau khi người dùng làm mẫu, Pip đối soát HD-008 và cho thử dữ liệu mới. Đóng tab demo để quay lại Pip. Chọn Skill Recorder (`/?view=recorder&lang=en`) bên dưới demo để ghi thao tác ngay trong Studio. Để tạo dự án, mô tả yêu cầu trong PA và chọn **Gửi sang Query**.

Bản demo (`/?view=recorder&lang=vi`) và production dùng chung dịch vụ PA. Nginx kiểm tra đúng origin của từng tên miền khi nhận POST và kết nối WebSocket. Gói tiện ích tải từ trang nào chỉ có quyền trên tên miền của trang đó. Chỉ dùng dữ liệu mô phỏng. Bản SSH vẫn độc lập. Bản riêng, Enterprise và tên miền thử nghiệm không mở API PA công khai.

- Trước lần build đầu, đặt ba clip thực hành đã duyệt vào `deploy/pa/fixtures/{one,two,three}.webm`. Tổng kiểm nằm trong `scripts/pa-public`. Hai tệp `voice-answer.wav` và `voice-vi.wav` cùng thư mục là giọng tổng hợp cho bài kiểm thử, không được phục vụ trên web. Các tệp này nằm ngoài Git và ngữ cảnh build.
- `bash scripts/vnpt-gcp build` kiểm tra model secret có sẵn, dùng container tạm không có mạng để đọc ấn bản đồ thị mô phỏng, rồi lưu bản chiếu vào `deploy/pa/<tree>/catalog.json` cùng bản sao các clip. Giữ thư mục và image PA của cả bản hiện tại lẫn bản trước để có thể khôi phục. Lần phát hành mới lấy lại dữ liệu từ đồ thị.
- Dịch vụ `pa_graph` chỉ đọc bản chiếu. Chỉ `recorder` nhận model secret lúc chạy. Không gắn socket Enterprise, tài khoản DB, nguồn API doanh nghiệp hoặc ổ đĩa của stack SSH vào hai dịch vụ. Các phiên nháp hết hạn sau 6 giờ không dùng và mất khi khởi động lại.
- Trên production, các phiên Pip dùng chung 600 lượt trong 60 phút gần nhất của mỗi tiến trình `recorder`. Mỗi thao tác tạo, xem trước hay sửa có thể dùng một lượt riêng. Compose đặt `ATOMS_PA_HOURLY_LIMIT` trong khoảng 1–3600, môi trường chạy trực tiếp không đặt biến này vẫn dùng 120. Áp dụng thay đổi khi tạo lại dịch vụ. Mỗi phiên chỉ được xử lý một yêu cầu tại một thời điểm, tối đa 3 yêu cầu đồng thời cho cả tiến trình. Bài hóa đơn cũ và Tracker có giới hạn riêng.
- `smoke` kiểm tra HTTPS, phân quyền theo origin, gói ZIP và ba clip. Trên VM, chạy thêm `bash scripts/vnpt-gcp pa-check screen` cho chia sẻ màn hình, `invoice` cho thực hành hóa đơn hoặc thay `screen` bằng `chat`, `voice`, `speech`, `video`, `extension`, `invoice-chat` để kiểm thử có dùng model thật. Xem bằng chứng trong `evidence/<tree>/pa-*`.

## Đăng nhập bằng Google

Trang `/login` công khai có nút của Google trên cả hai tên miền. Đăng nhập xong sẽ vào workspace dùng chung của Trần Minh An, giống tài khoản demo. Xem [hợp đồng](../../contracts/atomix.md#google-sign-in) và quyền riêng tư (`/landing/privacy.html`).

- Client ID công khai nằm trong `infra/deploy/gcp/web.yaml`. Luồng này không có client secret, không xin quyền Gmail hoặc Drive. Client thuộc Google Cloud project `atomix-production`, dùng chung với ATOMIX. Mỗi tên miền phục vụ phải có trong **Authorized JavaScript origins**, không kèm đường dẫn, và để trống redirect URI.
- API cần ra được `www.googleapis.com` để đọc khóa công khai. Mạng `supplier_out` trong `pa.yaml` đã cho phép. Mã 503 ở `POST /api/v1/studio/google` nghĩa là API chưa đọc được khóa. Mã 401 nghĩa là token sai hoặc đã dùng.
- Muốn tắt riêng Google, bỏ `ATOMS_GOOGLE_CLIENT_ID` trong `web.yaml` rồi phát hành. Trang đăng nhập tự trở về trạng thái “Sắp có”, tài khoản demo không đổi.
- Server test, bản riêng và Enterprise không có biến này nên không bật Google.

## Dữ liệu dùng chung của Studio

- Khi chạy `deploy`, [script](../../scripts/vnpt-gcp) tạo mật khẩu cho `studio_editor` nếu chưa có, nạp [schema](../../infra/deploy/gcp/studio.sql) trong giao dịch, rồi mới bật API và web. Tài khoản đọc dữ liệu công bố vẫn là `studio_reader`. Việc nạp lại ACB không tạo lại workspace. Chỉ dùng `web` khi schema, backend và cấu hình triển khai đã tương thích.
- Giữ volume PostgreSQL và thư mục bí mật khi dọn Docker. Bản sao lưu workspace phải được bảo vệ như dữ liệu người dùng. Không đưa bảng đăng nhập, token, bản xuất nội dung hay tệp mật khẩu vào Git, log hoặc ảnh nghiệm thu. Đổi phiên bản ứng dụng không hoàn tác schema hoặc khôi phục dữ liệu đã bị xóa.
- Kiểm tra qua [shared.spec.ts](../../tests/e2e/shared.spec.ts). Mỗi lần chạy dùng mã UUID riêng cho vùng QA khi đăng nhập. Máy chủ dọn vùng QA hết hạn sau 24 giờ vào lần đăng nhập tiếp theo. Để xác minh vận hành, chỉ lấy số lượng theo nhóm, tách QA bằng `expires_at IS NOT NULL` trên `shared.workspace`. Các lần gửi lại cùng mã ghi chỉ thêm một kết quả. Trình duyệt khác nhận thay đổi khi lấy lại tiêu điểm hoặc trong chu kỳ 3,5 giây.
- Khi người dùng báo thiếu agent, kiểm tra cùng tên miền và tài khoản, cảnh báo đồng bộ và [dữ liệu cũ trong trình duyệt](../acb-workspace.md#cộng-tác-bằng-tài-khoản-diễn-tập). Mã 401 cần đăng nhập lại. Mã 409 cần lấy trạng thái mới trước khi áp dụng lại thay đổi. Kiểm tra giới hạn hoặc cấu trúc yêu cầu khi gặp 413 hoặc 422.

Caddy phục vụ HTTPS tại tên miền trên và chuyển về `127.0.0.1:8103`. Địa chỉ cũ `$ATOMS_ALT_HOST` dùng chung bản demo để người dùng có thể mở lại phiên cũ tại đúng origin. [Đoạn cấu hình Caddy](../../infra/deploy/gcp/Caddyfile) chỉ mô tả site AI. Cấu hình đầy đủ nằm trong `/etc/caddy/Caddyfile` và còn phục vụ các dự án khác. Các lần cập nhật ứng dụng không cần thay đổi Caddy. Không dùng kịch bản phát hành ATOMIX, tên miền cũ hay alias `my-cloud` cho dự án này.

## Nguồn mời thầu Apify

Trong Studio công khai, `POST /api/v1/studio/apify` xác thực phiên trước khi gọi [Website Content Crawler](https://apify.com/apify/website-content-crawler/input-schema) qua [API đồng bộ](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post). Actor đọc duy nhất bảng mời thầu tổng hợp của ATOMS (`/tenders.html`), giới hạn một trang, độ sâu 0, tối đa 20 giây. Người dùng không chọn URL, cấu hình Actor hay mã thực thi. API phân tích HTML và kiểm tra kiểu dữ liệu, trạng thái, hạn và liên kết trước khi trả các trường cho Studio.

- Cấp token qua kênh quản lý bí mật trên VM. Tệp `deploy/apify/token` nằm ngoài Git và build context. [Compose](../../infra/deploy/gcp/pa.yaml) chỉ gắn thư mục này vào API ở `/run/apify:ro`. Cho phép UID của API đi qua thư mục và đọc tệp bằng ACL, thu hồi quyền của nhóm và người dùng khác. Khi đổi token, thiết lập lại ACL trên tệp mới và thay thế nguyên tử. Không in token vào log, tham số URL hay kết quả kiểm thử.
- API dùng chung cache một giờ trong từng tiến trình. Nếu thiếu token hoặc Actor lỗi, Studio ghi rõ `Sample board` và đọc bản tĩnh cùng nguồn. API đợi 90 giây trước lần thử mới. Lượt dùng cache không chứng minh khóa mới đã hoạt động.
- Kiểm tra bằng **Tender Radar → Run** trong phiên thử riêng. Lần tải sau khi cache hết hạn phải hiện `Apify · live`, lần kế tiếp hiện `Apify · cached`. Đối chiếu mã NET-108 với nguồn số 9 (`/tenders.html#notice-9`). Kiểm tra cả liên kết và nội dung, vì bản dự phòng cho cùng dữ liệu.

## Cấu hình workflow công khai

- `scripts/pa-public` chạy Chromium trên web ứng viên không có cổng công khai. Cần image `atoms-recorder-qa:display-1.57` và `atoms-workflow-qa:deps` có đúng lockfile frontend. Chương trình kiểm tra dùng tệp worker, WASM và dữ liệu ngôn ngữ mà web ứng viên cung cấp. Không tái sử dụng bằng chứng của 8104.
- Mỗi bản lưu [cấu hình workflow](../../infra/deploy/gcp/workflow.yaml) và bằng chứng OCR tại `deploy/pa/<tree>/`. Thử lại bộ đọc trước khi đổi traffic. Recorder chỉ chạy khi nhận đúng mã bản, bằng chứng, cờ xác minh và tuyến Pip. Lỗi build giữ bản cũ. Khi quay lui, dùng nguyên bộ image và cấu hình của bản đã chọn.
- Recorder bật `ATOMS_FACTORY_CONTRACT_V2`, `ATOMS_DECISION_CHECKS_V2`. API bật `ATOMS_VERIFIED_EDITS_V2`, `ATOMS_FIELD_REVIEW_V2`. Hai dịch vụ chọn `kimi-flash-low` cho Pip. Không đưa cờ QA hoặc khóa OpenAI thử nghiệm vào production. Kiểm tra cả hai hostname qua smoke. Đối chiếu mô hình tại `/api/pa/learn/context` và trong trace, trạng thái duyệt trong Workspace và revision sau khi mở lại.
- Bảng cũ thiếu chứng cứ duyệt cần từ chối và chạy lại. Trước khi quay lui bản không có bộ lọc `report:`, kiểm tra và xử lý các bản nháp còn lại theo [đánh giá tương thích](../benchmarks/p0-main-compatibility.md).

## Tự động phát hành từ main

Mỗi lần đẩy hoặc gộp thay đổi vào `main`, xem [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml). Đội dự án chỉ cần đẩy code lên đúng nhánh. Không chạy `gcp-pull` song song khi bộ tự động đang triển khai.

1. [Timer](../../infra/deploy/gcp/atoms-main.timer) trên VM kiểm tra GitHub sau mỗi lần bộ xử lý nghỉ khoảng 45 giây. Service chạy dưới tài khoản `dev-phuoc`. Máy chủ tự nhận thay đổi sau khi bật lại. Khi có nhiều commit liên tiếp, ưu tiên đầu nhánh mới nhất, bao gồm thay đổi của các commit trước.
2. [Bộ triển khai](../../scripts/atoms-main) dùng khóa riêng chỉ đọc của repo, ghim khóa máy chủ GitHub, xác minh tên VM, người dùng, đường dẫn, nhánh, lịch sử và checkout sạch. Khóa job ngăn chạy trùng. Khóa pull bảo vệ checkout. Chỉ cập nhật bằng fast-forward. Quét các đường dẫn bị cấm trước khi đổi cây mã nguồn.
3. [vnpt-gcp](../../scripts/vnpt-gcp) kiểm tra TypeScript và build. Trong giai đoạn MVP, đội thử sản phẩm ngay trên bản công khai nên luồng này không chạy Ruff, Pytest, ESLint, Vitest hay Playwright. Xem [chạy kiểm thử thủ công](#kiem-thu-thu-cong). Khi thay backend hoặc phần Enterprise liên quan, nạp ấn bản ACB vào staging. Kiểm tra lại đầu nhánh trước khi phát hành. Nếu có commit mới, vòng tiếp theo nhận bản mới.
4. Triển khai web và API công khai, cập nhật PostgreSQL bằng giao dịch, chờ container khỏe rồi chạy `smoke`, gồm các lệnh kiểm tra nhanh qua HTTPS. Sau đó cập nhật API và index ACB trên staging nếu có thay đổi liên quan. Không thay console riêng hay dịch vụ của dự án khác. Các thay đổi schema riêng hoặc dịch vụ ngoài luồng này cần theo [runbook Enterprise](sovereign.md).
5. Sau khi đạt, ghi SHA commit và mã cây đang phục vụ tại `deploy/ci/approved`. Nếu chỉ đổi tài liệu hoặc metadata GitHub, giữ image cũ và xác minh trực tiếp API. Vì thế `deploy/current` có thể khác cây của commit tài liệu mới nhất.

[Workflow GitHub](../../.github/workflows/atoms-main.yml) theo dõi trạng thái HTTPS của từng SHA, không checkout code, giữ khóa SSH hay mở cổng điều khiển. Đường dẫn `/.well-known/atoms/<sha256-của-commit-hex>` chỉ trả một trạng thái ngắn từ thư mục gắn chỉ đọc. Không xem mã băm là kiểm soát quyền. Tắt Actions, hủy theo dõi hoặc hết phút Actions không dừng timer trên VM. Chạy lại workflow chỉ đọc lại trạng thái.

<a id="kiem-thu-thu-cong"></a>
### Chạy kiểm thử thủ công

Chạy trên VM bằng tài khoản `dev-phuoc` khi cần chốt một bản, ví dụ trước buổi demo. `test-api`, `test-web` và `sovereign-test` kiểm mã nguồn đang checkout. `e2e` chạy Playwright trên bản công khai khoảng 10 phút. Trong lúc các lệnh này giữ khóa checkout, bản phát hành mới phải chờ.

```bash
cd /srv/vnpt-agent-factory
bash scripts/vnpt-gcp test-api
bash scripts/vnpt-gcp test-web
bash scripts/vnpt-gcp e2e
```

Muốn đưa kiểm thử trở lại luồng tự động, thêm các bước này vào `scripts/atoms-main` rồi chạy lại `scripts/install-atoms-main`.

### Dọn image cũ

Lệnh `build` trên main chỉ dựng giao diện Studio công khai. Lệnh `private` dựng giao diện nội bộ với cờ riêng trước khi khởi động. Lệnh `package-private` vẫn yêu cầu đúng phiên bản đã chạy nội bộ. Giữ nguyên kiểm tra TypeScript, OCR, health check, smoke và khả năng rollback.

Trước mỗi lần build, bộ triển khai chạy `bash scripts/vnpt-gcp clean`. Lệnh này xóa image cũ của ATOMS và giữ lại:

- bản đang chạy, bản ngay trước đó tại `deploy/previous` và ba bản build web mới nhất
- bản của console riêng, server test, staging và nền Recorder
- mọi image đang có container dùng, hoặc có mã cây không còn trong Git

Lệnh không đụng volume, bí mật, build cache dùng chung, `evidence/`, `qa/` hay image của Recorder, ATOMIX và dự án khác. Dọn lỗi thì vẫn phát hành tiếp. Xem trước danh sách sẽ xóa bằng `bash scripts/vnpt-gcp clean list`. Muốn quay về bản cũ hơn, revert trên GitHub để dựng lại.

### Theo dõi và phục hồi

```bash
cd /srv/vnpt-agent-factory
systemctl list-timers --all atoms-main.timer
systemctl show atoms-main.service -p ActiveState -p Result
cat deploy/ci/approved
tail -60 "qa/main-$(git rev-parse HEAD).log"
docker ps --filter name=vnpt-factory
df -h /srv
```

Trước khi chuyển container, lỗi TypeScript hoặc build sẽ giữ nguyên dịch vụ công khai. Lỗi nghiệp vụ hay giao diện không tự kích hoạt quay lui. Khi gặp, đẩy commit sửa hoặc revert. Nếu triển khai hoặc smoke thất bại, bộ xử lý thử dùng lại ba image web, API và test của cây trước, nạp lại seed và bộ dữ liệu công khai từ phiên bản tương ứng. Dấu `deploy/ci/switching` còn tồn tại sau khi bị ngắt sẽ kích hoạt phục hồi ở vòng sau. Đây là cơ chế dành cho bộ dữ liệu diễn tập có thể tái tạo. Không tự đảo DDL tùy ý, cập nhật staging hoặc mất dữ liệu ngoài bộ xuất bản. Bảo lưu các image của bản đang chạy và bản trước. Theo dõi dung lượng Docker cùng log và ảnh trong `qa/`, `evidence/`.

Khi có `failed`, xem log và đẩy commit sửa lỗi. Nếu nguyên nhân tạm thời đã hết, dùng lệnh sau trên VM để thử lại SHA thất bại. Với `recovery-required`, kiểm tra trực tiếp container, DB và bản phục hồi trước khi thử lại.

```bash
touch deploy/ci/retry
sudo systemctl start --no-block atoms-main.service
```

Tạm dừng nhận phiên mới bằng `sudo systemctl stop atoms-main.timer`. Lệnh này không ngắt lần triển khai đang chạy. Bật lại bằng `sudo systemctl start atoms-main.timer`. Muốn hoàn tác phiên bản đã nghiệm thu, dùng commit revert trên GitHub.

### Cài lại bộ theo dõi

Tài khoản VM đã có khóa riêng tại `~/.ssh/atoms-main/pull`. Khi đổi máy, tạo khóa riêng mới trên VM, chỉ đăng ký phần công khai trong [Deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) của đúng repo, tắt quyền ghi. Ghi khóa máy chủ Ed25519 của GitHub vào `~/.ssh/atoms-main/known_hosts`, đối chiếu [dấu vân tay chính thức](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints). Kiểm tra checkout đã đồng bộ và có bản công khai khỏe. Chạy `bash scripts/install-atoms-main` một lần khi khởi tạo hoặc khi cập nhật chính bộ điều khiển và unit. Phiên bản đã cài ở `~/.local/libexec/atoms-main` độc lập với checkout.

Quyền ghi vào `main` cho phép thay đổi mã dùng để build và triển khai với Docker trên VM. Chỉ cấp cho thành viên tin cậy. Nên bật bảo vệ nhánh và duyệt thay đổi phần triển khai. Hai workflow thủ công kế thừa dành cho môi trường khác không thuộc luồng này.

## Đồng bộ thủ công từ GitHub khi khởi tạo hoặc phục hồi

Repo riêng là `https://github.com/PhuocDang2104/hongkong-agent-factory.git`. Từ Git Bash trên máy làm việc, thực hiện khi đã kiểm tra nội dung commit.

```bash
git push origin main
bash scripts/gcp-pull
ssh -o StrictHostKeyChecking=yes "dev-phuoc@$ATOMS_SSH_HOST"
```

`gcp-pull` lấy `origin/main` từ GitHub, đối chiếu HEAD và chỉ chuyển phần lịch sử còn thiếu bằng Git bundle tạm qua SSH. VM kiểm tra SHA-256, cập nhật nhánh `main` bằng `git pull --ff-only` rồi đối chiếu commit và mã cây. Token GitHub ở máy làm việc. Nếu có thay đổi cục bộ trên VM hoặc lịch sử phân kỳ, dừng để kiểm tra. Mọi lệnh build và triển khai chạy trong một checkout cố định. Không tạo thư mục mã nguồn cho từng phiên bản.

## Bản nội bộ và bản demo

Trên VM, dùng checkout đã đồng bộ với GitHub. Các lệnh sau xây dựng cả hai image web. Bản riêng được đánh dấu bằng nhãn image `io.atoms.private=true`. Hai môi trường có container, mạng, mật khẩu và volume PostgreSQL khác nhau. Chỉ bản public gắn thông tin xác thực `editor`. API nội bộ vẫn chỉ đọc.

```bash
cd /srv/vnpt-agent-factory
git status -sb
bash scripts/vnpt-gcp test-api
bash scripts/vnpt-gcp test-web
bash scripts/vnpt-gcp build
bash scripts/vnpt-gcp private
bash scripts/vnpt-gcp verify-private
```

Lần đầu cần có sẵn image PostgreSQL theo digest trong `infra/atomix/compose.yaml`. Bản riêng dùng `--pull never`, không công bố cổng host, lưu trạng thái tại `deploy/private`. Truy cập qua SSH từ máy có quyền vào VM.

```bash
ssh -N -o ExitOnForwardFailure=yes -o StrictHostKeyChecking=yes -L 127.0.0.1:4180:/srv/vnpt-agent-factory/deploy/private/run/web.sock "dev-phuoc@$ATOMS_SSH_HOST"
```

Mở [ATOMS nội bộ](http://127.0.0.1:4180) trong lúc giữ kết nối. Không trỏ Caddy công khai vào socket này. Người dùng cần tự đóng tunnel khi xong. Đây là bản thử trên máy dùng chung trong VPC mặc định, chưa có VPC chuyên biệt, SSO hay dữ liệu ngân hàng. Cần xác nhận tách máy, tài khoản, vùng và chính sách truy cập trước khi chuyển môi trường.

Để cập nhật **demo công khai** riêng biệt, chạy `bash scripts/vnpt-gcp deploy` rồi `bash scripts/vnpt-gcp smoke`. `deploy/current` theo dõi demo công khai, `deploy/private/current` theo dõi nội bộ.

## Bộ cài máy chủ tại chỗ

Sau `verify-private`, chạy lần lượt `bash scripts/vnpt-gcp package-private` và `bash scripts/vnpt-gcp verify-package`. Tệp nén cùng tổng kiểm nằm ở `qa/ATOMS-on-prem-<tree>.tar.gz` và `qa/ATOMS-on-prem-<tree>.tar.gz.sha256`. Bước kiểm tra dùng dự án Compose tạm và volume mới, thử nạp gói trong điều kiện quyền tệp hạn chế rồi chạy lại trên cùng volume. Chỉ môi trường thử tạm được thu hồi sau kiểm tra.

Đối chiếu tổng kiểm trong [biên bản nghiệm thu](../acceptance.md) và làm theo [hướng dẫn cài khi không có Internet](../../ATOMS.md#83-cài-tại-chỗ-khi-máy-đích-không-có-internet). Lưu gói ở kho phát hành riêng. Không đưa bí mật hoặc bản sao volume vào gói.

## Kiểm tra và khôi phục bằng GitHub

- Hai bước kiểm thử chạy Ruff và kiểm thử giả lập AI tools, ESLint, Vitest, TypeScript và build độc lập trong Docker. Bước build tạo image riêng theo mã cây, giữ digest của base image và lockfile. Alpine dùng bản vá còn trong chỉ mục theo cách triển khai của VM.
- Khi chỉ thay giao diện, dùng `bash scripts/vnpt-gcp web` thay bước `deploy` sau khi build. Lệnh đối chiếu mã backend và cấu hình DB với bản trước rồi chỉ cập nhật container web. Hãy chạy `smoke` sau khi cập nhật.
- Bước deploy có thể gây gián đoạn ngắn khi Compose tạo lại container. PostgreSQL dùng volume `vnpt-factory_studio`. Hai mật khẩu riêng chỉ được sinh lần đầu tại `deploy/secrets` trên VM. Seed cập nhật dữ liệu mô phỏng ở DB này. Không ghi đè khóa khi volume còn tồn tại.
- `deploy/current` ghi mã cây khi web, API và DB báo khỏe và dữ liệu mẫu đạt kiểm tra. Lệnh `e2e` dùng image kiểm thử có sẵn `atomix-qa:1.57` với Chromium, Xvfb và Mesa, chạy qua HTTPS. Thư mục `evidence/<mã cây>` giữ log và ảnh kiểm tra. Ghi lại kết quả `smoke` và `e2e` trước khi coi bản đó là mốc khôi phục.
- Khi cần quay lui, tạo commit hoàn tác trên `main` bằng `git revert` cho thay đổi ứng dụng cần hủy. Giữ quy trình triển khai từ checkout cố định. Kiểm tra tương thích schema, đẩy lên GitHub, chạy `gcp-pull`, build và triển khai lại đúng môi trường, rồi kiểm tra `smoke` hoặc `verify-private`. Giữ nguyên các volume, thư mục trạng thái và bí mật.

## Cấu hình AI tools

Public Nginx chỉ trả trạng thái tắt của Speech và Document AI. Các đường dẫn tải tệp không được công khai. Khi đội có thông tin tích hợp, chạy gateway và proxy riêng theo [cấu hình AI tools](../model-providers.md) trên VM. Có thể xem qua SSH bằng `ssh -N -L 127.0.0.1:4173:127.0.0.1:4173 -o StrictHostKeyChecking=yes "dev-phuoc@$ATOMS_SSH_HOST"` khi Vite preview trên VM dùng cổng 4173. Không đưa token vào mã frontend, kho Git hoặc phiên đăng nhập demo.
