# Nghiệm thu ATOMS

## SPD Bank Hong Kong · Mortgage Application Follow-up · 03/01/2027

- Đăng nhập tài khoản mẫu Evelyn Chan, Mortgage Specialist. Mở Agents → 2D → Mortgage Application Follow-up. Supplier Status Tracker vẫn có thẻ riêng. Mục Database and infrastructure → Mortgages và Canvas dùng chung hồ sơ trong tài khoản.
- Dữ liệu khởi tạo gồm 12 hồ sơ giả lập theo mã MH. Có 3 hồ sơ đủ giấy tờ để chuyển thẩm định, 4 thiếu giấy tờ, 4 chờ xác minh và 1 tạm giữ. Kiểm tra lương nội bộ, 3 sao kê hoặc 6 sao kê kèm thông báo thuế hay 6 phiếu lương. Bấm mã để đối chiếu chứng từ. OCR dùng trường trích xuất mẫu.
- Sau khi duyệt bảng, quy tắc quá 7 ngày tạo 3 bản nháp Gmail và 3 tin Teams trên bộ mẫu ban đầu. MH-4874 vừa tròn 7 ngày được loại. Chỉ ghi biên nhận mô phỏng sau khi duyệt từng tin. Không đánh giá khoản vay hay gửi thư ra ngoài. Pip hỗ trợ đổi ngưỡng và bật hoặc tắt nhắc việc. Lịch 08:00 HKT dừng tại bước duyệt.
- Trên phuoc-web-vm, 141 kiểm thử hợp đồng của năm tệp liên quan và 569 kiểm thử frontend qua. TypeScript, ESLint, Ruff và bản dựng Vite qua. PostgreSQL 17 riêng xác nhận bốn lượt duyệt đồng thời chỉ tạo một biên nhận. Kiểm tra phát lại, đổi nguồn, từ chối phiên bản cũ và tách tài khoản.
- Hai ca Playwright Canvas qua trên bản thử với PostgreSQL riêng, gồm bàn phím, EN, VI, giảm chuyển động, chỉnh nhắc việc, lịch, duyệt và lịch sử. Bốn ca Tutorial qua ở 320 px, 1280 px và chiều rộng máy tính mặc định, gồm chuyển giao từ Evelyn sang Pip, ráp node, chạy thử và quay lại. Tutorial dùng ba hồ sơ mẫu, không ghi vào tài khoản.
- Bộ tài liệu mẫu SPD có mã ấn bản riêng cho ba vai trò. Lần triển khai đầu phát hiện xung đột phiên bản trước khi chuyển bản chạy. Giữ nguyên bằng chứng cũ và loại các ấn bản trước khỏi truy xuất hiện hành.
- Xem hợp đồng tại [spd-mortgage.md](../contracts/spd-mortgage.md). Ảnh nghiệm thu nằm ngoài Git trong thư mục QA trên máy chủ, gồm SPD-Canvas, SPD-Sheet, SPD-Evidence, SPD-Drafts, SPD-Mobile, SPD-Recorder và SPD-Tutorial.

## Tutorial · Chạy mẫu và hỏi Pip trên Canvas · 03/01/2027

- Mở Tutorial từ thanh công cụ hoặc Settings. Xem Pip nhập yêu cầu mẫu, hiển thị trạng thái suy nghĩ rồi quay lại sơ đồ Teams và Excel. Trong Canvas, mỗi câu hỏi mở một lượt trả lời mẫu riêng. Đổi câu hỏi sẽ hủy phản hồi đang chờ.
- Chọn Run để theo dõi bốn nguồn, bước trích xuất và tóm tắt, ghép hồ sơ, lọc và lập bảng. Mỗi nhóm hiện kết quả cạnh node. Có thể tạm dừng, tiếp tục, đóng hoặc mở lại bảng và chạy lại. Bản mẫu dừng ở bước duyệt bảng, không soạn hoặc gửi thư.
- Chọn bộ lọc trong Pip rồi chạy lại để thấy một hồ sơ thay vì hai. Activity lưu các lượt đã hoàn tất trong phiên hướng dẫn. Các bước dùng dữ liệu tổng hợp, không gọi model hay cập nhật agent của người dùng.
- Trên phuoc-web-vm, TypeScript, ESLint, bản dựng Studio và 569 kiểm thử frontend đạt. Ba ca Playwright trên bản dựng thử đạt, gồm hai lượt đủ 8 bước ở 320 và 1280 px với bàn phím và giảm chuyển động, cùng một lượt bật chuyển động để kiểm tra tiến trình, tạm dừng và hủy lần chạy lại. Đã kiểm tra giao diện tiếng Việt ở 360 × 740 và tiếng Anh ở 1440 × 880.
- Studio public tại `be46c26` đã qua smoke test. Phép đo tọa độ chờ hiệu ứng mở Canvas hoàn tất để tránh lấy mẫu khi khung vẫn đang di chuyển. Chạy lại cả ba ca Playwright trên bản public đều đạt. Video Chromium 1280 × 800 ghi nhận còn một dòng sau khi lọc và không có lỗi trang.
- Trên cloud khi tải cao, lệnh Pause trong bài kiểm thử có lúc đến sau nhóm node đầu tiên. Bài kiểm thử dùng đồng hồ Playwright để dừng hai giây và kiểm tra từng nhóm theo thứ tự. Hai lần chạy liên tiếp trên bản public đều đạt. Đồng hồ giả chỉ dùng trong kiểm thử.

## Xem kết quả từng bước trên Canvas · 03/01/2027

- Bấm trái hoặc Enter để xem dữ liệu mà bước trả về. Kết quả dạng văn bản giữ thứ tự và xuống dòng. Bảng, tài liệu và xếp hạng có cửa sổ riêng. Coaching checks hiển thị từng tiêu chí cùng dữ liệu gốc. Score calls hiển thị điểm và phép tính theo từng cuộc gọi.
- Chọn Edit từ cửa sổ kết quả hoặc menu chuột phải để mở cấu hình. Inspector bỏ hai khung Input và Output. Các cạnh vẫn sửa được trực tiếp trên Canvas. Khi quy trình đang chờ duyệt, xem dữ liệu không làm thay đổi quyết định.
- Trên phuoc-web-vm, 569 kiểm thử frontend đạt, gồm hai ca mới cho nguồn, trích xuất, tóm tắt và phân biệt kết quả trống với bước chưa chạy. Kiểm tra cú pháp scripts/vnpt-gcp đạt.
- Bản public bỏ lần build web private. Chuyển bước đó sang lệnh private. Đã dọn 21 image kiểm thử và 56 mục cache trung gian riêng của ATOMS, tăng dung lượng trống từ 3,34 lên 8,69 GiB trước khi build. Giữ volume, image đang chạy và rollback.
- Smoke bản 544e6f3 đạt. Đã mở cả 9 node Call Review trên cùng 8 cuộc gọi tổng hợp. Trong khi xem, trình duyệt không gửi thêm yêu cầu chạy hay phân tích bằng model. Supplier Status Tracker hiển thị kết quả của 8 bước trước bảng trạng thái, tìm được đúng một dòng theo mã mẫu, khóa Edit khi chờ duyệt và giữ được 10 kết quả AI Extract. Hộp thoại tiếng Việt trên màn hình 390 × 844 có chiều rộng nội dung và chiều rộng hiển thị cùng bằng 369 px.
- Bảy ca Playwright chính đạt, gồm xem đầu ra trung gian, mở lại Excel, sửa cấu hình, lọc model, lưu và tái sử dụng skill, bàn phím, màn hình nhỏ và hoàn tác. Ba ca bổ sung đạt về vị trí duyệt, kéo thả, nối và lưu bước xử lý. Tách nhãn Example trong Inspector khỏi dữ liệu thực thi, đồng thời giới hạn kết quả Send sau khi hoàn tất ở các thư đã ghi nhận trạng thái sent.

## Prompt, model theo tác vụ và điểm xếp hạng · 02/01/2027

- Trên Canvas, mở Rank suppliers hoặc Score calls để xem công thức, ví dụ và prompt mặc định. Edit mở chế độ sửa. Reset khôi phục mẫu, Cancel bỏ thay đổi và Apply to node cập nhật riêng bước đang chọn. Thư viện giữ prompt, model và loại bước khi tái sử dụng.
- Supplier Pulse ghép theo liên kết bài đăng và cộng hai quan sát trung lập vào mẫu. Ba bài tích cực, một tiêu cực và một trung lập cho 64/100. Call Review chấm 25 điểm cho mỗi dấu hiệu đạt trong lời thoại mẫu. Ba dấu hiệu cho 75/100. Cảm xúc không quyết định điểm cuộc gọi.
- Hai workflow mẫu dùng model cho tóm tắt, nhãn cảm xúc và nhận xét. Bảng chi tiết hiển thị phép tính từng dòng và cách phân tích. Auto báo rõ khi dùng quy tắc mẫu. Bước chỉ định model dừng khi không có phản hồi hợp lệ. Các node kiểm tra nguồn và đối chiếu tiêu chí giữ quy tắc cố định. Các bước chỉ lưu thiết kế được ghi chú trong bảng cấu hình.
- Trên phuoc-web-vm, 567 kiểm thử Vitest và 137 kiểm thử backend theo nhóm đã qua. Bộ backend trong image kiểm thử cơ bản cũng qua 111 ca có phần giao với nhóm trên. Các ca mới kiểm tra từ chối model sai loại, thiếu kết quả, gắn đúng mã nguồn, lỗi model và tiếp tục sau duyệt mà không phân tích lại.
- Gọi thử adapter trên hai câu tổng hợp. Kimi K3.1 Pro và Qwen 3.7 Plus đều trả đủ hai tóm tắt. Qwen 3.8 Flash và NVIDIA Nemotron 3 Super đều trả đúng nhãn Positive và Negative theo thứ tự. Đây là kiểm tra tích hợp, chưa đo độ chính xác trên tập độc lập.
- Bản 9597d5e qua kiểm tra sau triển khai. Sáu ca Playwright trên Studio đạt, gồm phím tắt, giao diện nhỏ, sửa prompt, lọc model, mở lại bản nháp, sao chép cấu hình, giữ kết nối và hoàn tác bước duyệt. Trên màn hình 390 × 844, bảng tiếng Việt không tràn ngang. Prompt trống khóa nút áp dụng cho đến khi nhập nội dung hoặc khôi phục mẫu.
- Chạy từ Canvas với 8 bài mẫu cho 6 nhà cung cấp. Kimi tóm tắt, Qwen Flash gắn nhãn và Nemotron diễn giải. West Circuit có 1 bài tiêu cực và 1 trung lập, đạt 38/100. Call Review dùng Qwen Plus và Flash cho 8 cuộc gọi có bản chép lời mẫu. Chạy lại Supplier Pulse từ danh sách với Auto, tải được CSV 6 dòng dữ liệu có cột nhận xét và phương pháp. Tổng cộng 9 lượt phân tích đều trả HTTP 200.

## Skills & tools và cấu hình từng node · 02/01/2027

- Thư viện phân 32 công cụ vào Sources, Processing và Intelligence. Mục Skill set mở các quy trình gợi ý. Kiểm tra tìm kiếm tiếng Việt và tiếng Anh, sao chép OCR, tạo bộ kỹ năng và đưa bộ đó vào Query.
- Chuột phải hoặc Shift+F10 mở chi tiết bước. Hai cột Input và Output lấy kết nối từ sơ đồ hiện tại. Khi lưu một skill, chỉ các tham số trong [hợp đồng thư viện](../contracts/skill-presets.md) được chuyển sang bản sao. Mô hình ưu tiên và prompt là cấu hình thiết kế. Bản xem thử dùng dữ liệu mẫu và máy chủ vẫn kiểm soát định tuyến thực thi.
- Trên phuoc-web-vm, 563 kiểm thử Vitest và 104 kiểm thử hợp đồng Python đạt. TypeScript, ESLint trên các thành phần chỉnh sửa và Ruff trên mã Python mới đều đạt. Playwright kiểm tra bàn phím, chuột phải, kéo thả, lưu trùng tên, tải lại sau khi xóa bản thư viện, màn hình 390 px và chế độ giảm chuyển động. Bản nháp Telegram được đọc từ tài liệu mở trên Canvas, không gửi ra ngoài.
- Sau khi triển khai, phiên kiểm thử riêng của Supplier Status Tracker giữ nguyên prompt, mô hình và hai kết nối của AI Extract khi tải lại và áp dụng lại skill. Khi còn đủ chiều rộng, Canvas dành khoảng trống cho bảng cấu hình để người dùng chuyển trực tiếp giữa bước duyệt và Gmail. Đã thử bố cục này ở 1440 px với thao tác tắt, xóa và hoàn tác. Thử nghiệm Pip phân biệt lần kiểm tra gợi ý trước khi mở mẫu với thao tác tạo agent. Mở mẫu chỉ điền nội dung để người dùng sửa.

## Lời giới thiệu trên trang chủ · 02/01/2027

- Màn hình tải và trang chủ dùng chung tiêu đề “AI agents that learn how you work.”, ngắt dòng sau “learn”. Đoạn mô tả giới thiệu hai cách tạo agent bằng cách mô tả công việc hoặc làm mẫu cho ATOMS.
- Bản dựng local đạt 2 kiểm thử Playwright về tải lại trang, đường dẫn cũ `?lang=vi`, font chữ và điều hướng trên di động. Kiểm tra thêm bằng Chromium ở chiều rộng 320, 390, 768, 1024, 1280, 1440 và 1640 px cho thấy tiêu đề luôn có hai dòng, không tràn ngang hoặc chồng lên chữ ATOMS.

## Khung hướng dẫn Product Tour và tiện ích Chrome · 02/01/2027

- Tour chuyển thẳng đến màn hình cần thao tác. Mỗi bước trên Canvas có khung và chú thích riêng cho sơ đồ, nút Run, kết quả, Pip và lịch sử. Khi chuyển từ lắp ghép sang Run, sơ đồ và nút chính giữ nguyên vị trí.
- Trong Agents 2D, khung bao ba thẻ đầu trên desktop. Trên màn hình hẹp, khung theo số thẻ vừa hàng đầu. Chú thích nằm dưới hàng và trỏ vào tâm thẻ thứ nhất. Nếu thiếu agent, tour bổ sung thẻ mẫu tạm thời. Các thẻ này không ghi dữ liệu hay chạy tác vụ.
- Màn hình cuối hiển thị riêng Mirror và Skill Recorder, mỗi tiện ích có hình minh họa, ví dụ, hướng dẫn cài và liên kết tải.
- Trên máy chủ dự án, TypeScript, ESLint, 558 kiểm thử frontend và 10 ca Playwright đều đạt với dữ liệu mẫu. Đã kiểm tra phím tắt, giảm chuyển động, quay lại, chạy lại sau khi chỉnh bộ lọc, hai bản ghi lịch sử và bảo toàn bản nháp cũ.
- Đã đo 11 trạng thái ở 8 kích thước từ 320 × 640 đến 1920 × 900 px cho tiếng Anh nền sáng và tiếng Việt nền tối. Cả 176 lượt kiểm tra đều đạt. Chú thích nằm trong màn hình và không che vùng được đánh dấu.

## Lời mời của Pip và thanh điều khiển Product Tour · 02/01/2027

- Khi Mirror đề xuất quy trình, Pip hỏi người dùng có muốn tự động hóa các bước đó hay không. Người dùng vẫn chọn **Approve build** để tạo bản mẫu. Phần xem trước trong hướng dẫn cài tiện ích giữ nguyên lời giải thích.
- Trong Chrome ở 1536 × 818 px, thanh điều khiển từng giảm từ 112 xuống 82 px, khiến Canvas tự phóng lại khi chuyển bước 4 sang 5. Sau khi sửa, thanh giữ chiều cao 82 px, nút giữ chiều rộng 158 px và vị trí các khối không đổi. Trên hai màn hình rộng 320 và 390 px, thanh giữ chiều cao 138 px khi tự chuyển bước.
- Khi giảm chuyển động, kiểm tra **Show canvas** trên 16 kích thước cho mỗi ngôn ngữ Anh và Việt. Khi bật chuyển động, đo lại lúc tự chuyển bước. Kiểm tra cả bố cục ở 320 × 640 px và thao tác chạy bằng bàn phím. TypeScript, ESLint, 93 kiểm thử frontend và 10 ca Chrome với dữ liệu mẫu trên máy đều đạt.

## Skill Recorder · Tự kiểm tra một bản ghi mẫu · 02/01/2027

- Trên phuoc-web-vm, bản web public build thành công. ESLint và 17 test trong `recorder-learning` và `privacy` đều đạt.
- Chrome trên VM đã chia sẻ một tab hàng tồn kho giả lập bằng bộ chọn tab tự động. Trên bản build cô lập, chọn bỏ quét rồi bấm Record mở được 7 khung hình. Không có yêu cầu OCR, WebSocket hay POST tới PA trước khi duyệt. Đổi khung hủy xác nhận. Bỏ bản ghi bật lại quét.
- Kiểm tra độc lập với worker OCR bị chặn trên bản cô lập. Start recording mặc định dừng ở thông báo lỗi. Chọn **Review without scanning** mở được 7 khung từ chính bản ghi này. Đã kiểm tra bàn phím và giao diện tiếng Anh 1280 × 720, tiếng Việt từ Pip 390 × 844. Không gửi ảnh đến model trong bài này.
- Bỏ quét trước khi ghi sẽ tắt mic và chia sẻ trực tiếp cho lượt đó. Giữ nguyên kiểm tra media phía server, tệp tải lên và các luồng ngoài ghi màn hình.

## Nền Canvas trong Product Tour · 02/01/2027

- Product Tour dùng chung màu nền và màu chấm với Canvas chỉnh sửa. Nền sáng là `#f6f7fa`, chấm `#d1d6e1`. Nền tối là `#121317`, chấm `#343741`. Giữ nguyên cách lưới thay đổi theo mức thu phóng.
- Đã đối chiếu màu hiển thị trên Chromium local với dữ liệu mẫu ở 1440 px (tiếng Anh) và 390 px (tiếng Việt), cả giao diện sáng và tối. Cả 4 ca đều đạt, gồm kiểm tra nền khi tải chậm, chạy thử bằng Enter, chuyển sang Pip bằng phím mũi tên phải và đóng tour bằng Escape.

## Thẻ gợi ý mua sắm của Pip và Mirror · 02/01/2027

- Tên hiển thị là **Procurement table** hoặc **Bảng mua sắm**. Bỏ đoạn chữ xám về theo dõi nền khỏi thẻ. Giữ nguyên nút xem yêu cầu và lời nhắc khi Pip cần hỏi thêm thông tin.
- Dùng dữ liệu giả để kiểm tra trên Chrome ở 1280 px và 390 px. Cả ba thẻ đều hiển thị đúng, bản nháp mở được và nội dung gửi đi để kiểm tra khả năng thực hiện khớp với mẫu đã duyệt. TypeScript, ESLint, 93 kiểm thử frontend và 4 ca Chrome đều đạt, gồm tour ở 320 px và 1280 px.

## Ghi DOM cùng video trong Skill Recorder · Production · 02/01/2027

Bản production `7c3d038` phục vụ cây `b5872d28a8db21d3a725bfbd573a43522ed1dd5f`, có phần Recorder từ `00c9a19`. Pipeline trên phuoc-web-vm đã xác nhận bản này. ZIP extension `2.5.0` tải từ production khớp source và giới hạn quyền truy cập theo tên miền tải xuống.

- Chrome 159 đạt ba ca trên chính domain public. Tab HTTPS mẫu ghi video cùng hai lần nhập `47` và `31` rồi một lần bấm. Bản xem lại và payload phân tích có cùng thứ tự. Thao tác ở tab khác, lúc tạm dừng và OTP mẫu đều vắng trong payload. Tab diễn tập ATOMS tự kết nối. Chrome không cài extension vẫn quay, xem lại và gửi được các khung hình đã chọn. Ca Chrome giả lập phản hồi AI và hai kiểm thử backend đạt trong image production.
- Trong lúc chuyển bản, 84 lượt GET `/login` và 84 lượt GET `/api/v1/office` đều trả HTTP 200. Docker đối chiếu đúng image với mã cây đang chạy. Kiểm tra sau phát hành xác nhận cổng 8104, console nội bộ, Atomix và database production giữ cùng định danh.
- Lượt build đầu dừng ở ngưỡng 3 GiB. Sau khi VM có lại dung lượng, pipeline chạy lại cùng commit. Commit `7c3d038` lên `main` trước khi chuyển dịch vụ và chứa nguyên phần Recorder đã duyệt, nên bản đó tiếp tục qua pipeline. Log Chrome, hai ảnh xem lại, ZIP đã đối chiếu và biên nhận chuyển bản nằm ở `evidence/recorder-prod/00c9a19c9df0c68a562cd7c3e5183cf87d724de3` trên phuoc-web-vm. Log Chrome ở `browser.FBbqK8/run.log`.

## Lịch sử chạy trong Activity · 02/01/2027

- Activity và Archive nhóm các lượt chạy theo ngày tại máy người xem. Lượt thành công hiển thị kết quả và giờ chạy. Với Apify, dòng dưới cho biết cách kích hoạt và nguồn dữ liệu Live hoặc Cached. Mở từng lượt để xem trạng thái, phiên bản và tác vụ. Đổi agent trên Canvas giữ nguyên tab đang xem và cập nhật đường dẫn đến agent đã chọn.
- Kiểm tra local với dữ liệu mẫu đạt TypeScript, ESLint cho các tệp frontend đã sửa, bản dựng Studio và 84 kiểm thử Vitest. 12 ca Chromium ở chiều rộng từ 320 đến 1462 px gồm tiếng Anh và tiếng Việt, giao diện sáng và tối, lịch sử trống, tiêu đề dài, các trạng thái, lượt chạy sát nửa đêm và hai lượt cùng giờ. Không thấy tràn ngang. Đã mở tài liệu, đổi agent, dùng chuột, chạm, Enter và Space để kiểm tra chi tiết.
- Bổ sung kiểm tra ngày, giờ và phím Space vào `tests/e2e/workspace-nav.spec.ts`. Chưa chạy bộ E2E trên máy QA do chưa xác minh được khóa SSH. Trạng thái phát hành được theo dõi qua ATOMS cloud deployment trên main.

## Ghi DOM cùng video trong Skill Recorder · QA 8104 · 02/01/2027

Nhánh `codex/recorder-dom-record` lấy phần thu thao tác DOM từ `skill-recorder-enhanced` và gắn vào **Bắt đầu ghi**. Bản thử trên phuoc-web-vm dùng source gốc `521eb43` và bản vá SHA-256 `5709b2a651c58af442064be233230e2d77d408658fb59631b9baa11e2abd2930`. QA giữ cấu hình Canvas và bộ lọc dữ liệu đang kiểm thử. Biên nhận trước và sau khi chuyển bản xác nhận cùng database QA, graph worker, console nội bộ và dịch vụ production.

- Chrome 159 dùng bộ chia sẻ tab thật và extension 2.5.0 tải từ 8104. Với tab HTTPS mẫu, sau khi chọn **Connect this tab**, bản xem lại có video và ba thao tác DOM theo đúng thứ tự. Payload phân tích gồm các khung hình, hai lần nhập `47` và `31`, rồi một lần bấm. Thao tác ở tab khác, giá trị nhập lúc tạm dừng và OTP mẫu đều vắng trong payload.
- Tab diễn tập ATOMS tự kết nối khi được chọn để chia sẻ. Bỏ bản ghi dừng bộ thu DOM. Trên hồ sơ Chrome không cài extension, phép thử vẫn quay được video, xem lại và chuẩn bị gửi các khung hình đã chọn. Sáu ca Chrome đạt, gồm ba ca hồi quy Canvas cho Zalo, Teams và Sheets mẫu. Ca Chrome chặn lệnh gọi nhà cung cấp AI tại API để kiểm tra payload. Bài backend dùng model giả lập để kiểm tra dữ liệu đến bộ phân tích.
- TypeScript, ESLint, kiểm tra cú pháp extension, 64 bài frontend, 175 bài backend và phép thử OCR đều đạt. Đã kiểm tra Tab, Enter, nút bỏ bản ghi và bố cục ở 1440 px và 390 px. Recorder trên 8104 mặc định mở tiếng Anh. Smoke tiếng Việt đặt locale của tài liệu khi tải từ 8104. Hai bài kiểm tra WebRTC cũ vẫn trượt ở kỳ vọng mở thẳng tiếng Việt và cụm “Model API” trong thông báo chia sẻ.
- Log và ảnh ở `evidence/recorder/5709b2a651c58af442064be233230e2d77d408658fb59631b9baa11e2abd2930/recorder-dom-e2e.t8Ieyo` trên phuoc-web-vm. Xem `run.log` cho sáu ca Chrome và `recorder-keyboard-mobile.log` cho smoke bàn phím hai ngôn ngữ. Phạm vi triển khai lần này là QA 8104.

## Tiêu đề gợi ý của Pip và Mirror · 02/01/2027

- Bỏ tiền tố Example và Ví dụ khỏi tên công việc, thông báo và tiêu đề bản nháp. Bỏ dòng Advanced · Background monitoring và đường phân cách. Giữ các gợi ý, nút Show example, nội dung nhật ký và cảnh báo về tác vụ cần theo dõi nền.
- Kiểm tra local với dữ liệu giả đạt TypeScript, ESLint, 93 ca frontend, 77 ca backend và 4 ca Chrome. Kiểm tra tiếng Anh ở 1280 px và tiếng Việt ở 390 px. Bản nháp mua sắm trên Chrome khớp với bản Factory đã duyệt. Hai phiên bản trước vẫn được nhận diện khi nội dung và mô tả khớp chính xác.
- [Lần triển khai 5235d56](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/53305368729) dừng ở bước build trước khi đổi bản công khai. Kiểm tra lại từ bản xuất Git của commit này với lockfile cố định trên Windows đã dựng được cả hai bản Studio public và private. Cả 77 kiểm thử backend đều đạt với bộ đánh giá vừa đóng gói từ cùng mã nguồn. GitHub chỉ báo giai đoạn lỗi, chưa xác định được nguyên nhân trên VM.

## Product tour từ yêu cầu đến lần chạy đầu tiên · 02/01/2027

- Hướng dẫn 8 bước trong Studio. Ô soạn hiển thị yêu cầu mẫu lặp lại. Người dùng nhập dòng đầu từ Teams sang Excel, Pip làm theo ba dòng kế tiếp. Mirror minh họa thao tác trên hai tab và đề xuất ba bước của Supplier Status Tracker.
- **Approve build** lắp 11 khối nghiệp vụ và 2 bước duyệt trên Canvas. **Run** tạo bảng hai hợp đồng mẫu và dừng để xem lại. Mở Pip, thêm bước lọc và chạy lại thì bảng còn một hồ sơ. **Activity** mở được kết quả của cả hai lần chạy, kể cả sau khi tải lại trang. Kết thúc ở kho agent 2D và cửa sổ cài tiện ích Chrome.
- Bản mẫu dùng dữ liệu tổng hợp và câu hỏi có sẵn. Trạng thái lần chạy chỉ thuộc mục lịch sử của tour trong tab. Kiểm thử đối chiếu bản nháp cũ, không thấy yêu cầu ghi API trong luồng thử và không gửi thư.
- Trên máy triển khai, bản xem trước cô lập đạt TypeScript, ESLint ở các tệp liên quan, 557/557 kiểm thử Vitest và 10/10 ca Playwright trong `onboarding-preview.spec.ts`. Đã kiểm tra hoạt ảnh nhập liệu, tạm dừng, phát lại, giảm chuyển động, bàn phím và đường dẫn cài đặt. Đối chiếu giao diện ở 320 × 640, 390 × 844 (tiếng Việt), 1280 × 800 và 1366 × 720.

## Gỡ liên kết View Trace khỏi Studio · 02/01/2027

Đã gỡ liên kết ở cả 10 vị trí trên Canvas, trong lịch sử, bảng kết quả, Trợ lý và Recorder. Giữ cơ chế ghi nhận lần chạy. Kiểm tra local đạt TypeScript, ESLint, 93 kiểm thử Vitest và 4 ca Chrome. Sau khi chạy mẫu trên Canvas, thanh công cụ tiếng Anh ở 1280 px và tiếng Việt ở 390 px đều hiện đủ nút chạy và không còn liên kết mở trace.

## Mirror và gợi ý mẫu của Pip · 02/01/2027

- Ở `/?view=pa&mode=suggestions`, mở **Show example** để đối chiếu tin nhắn với dòng kết quả. **Review prompt** đưa yêu cầu vào ô soạn để xem và sửa. Chưa có tin nhắn nào gửi đi ở bước này.
- Mẫu mua sắm phân biệt 12 lần chuyển ứng dụng và 9 lần lặp chuỗi sao chép, dán, lưu. Tin nhắn minh họa do người dùng cung cấp riêng. Bản nháp nêu cách xử lý ô thiếu, bước duyệt và người cập nhật bảng gốc. Bản mẫu trước vẫn được kiểm tra theo đúng cặp yêu cầu và mô tả của nó.
- Với dữ liệu phiên, kiểm tra riêng trường hợp chỉ đổi ứng dụng, thiếu liên kết, thiếu cột hoặc có nhiều tệp. Bản nháp cần hỏi lại khi chưa xác định được nguồn và đích. Không dùng dữ liệu mẫu để điền vào phiên thật.
- Đã kiểm tra local bằng dữ liệu giả. TypeScript, ESLint, 74 kiểm thử frontend, 76 kiểm thử backend và 10 ca Chrome đều đạt. Đã so khớp cả nội dung lẫn mô tả tiếng Anh giữa Studio và Factory. Trên Windows, bộ kiểm thử dùng đường dẫn Node và tệp đánh giá được dựng từ mã Studio tại máy. Giao diện tiếng Anh và tiếng Việt đã kiểm tra ở các chiều rộng 320, 390 và 1366 px. Chưa kiểm tra với phiên ghi thật.
- Lần triển khai [`e2fac0b`](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/53302358130) dừng ở `building`. Trang Hong Kong vẫn trả HTTP 200 với bản cũ. Khi kiểm tra lại trên Windows, thư mục phụ thuộc cũ thiếu gói OCR `@tesseract.js-data/chi_tra`. Bản cài sạch từ lockfile của commit đã qua TypeScript, cả hai bản dựng Vite ở chế độ `atomix` (public và private), đóng gói bộ đánh giá và khởi tạo các dịch vụ Studio. Kết quả này chưa xác định nguyên nhân lỗi trên VM.

## Skill Recorder khi đang quay · 02/01/2027

- Đổi bố cục bộ đếm và các nút điều khiển. Thước thời gian dùng cùng `elapsed` và `MAX_MS` với bộ ghi. Trạng thái thoại, ảnh đã chia sẻ và bản nháp nằm chung một hàng. Mục xem trước vẫn dùng video từ luồng đang ghi.
- Đã kiểm tra bản mô phỏng độc lập bằng tiếng Anh và tiếng Việt ở chiều rộng 320, 375, 600, 690, 860 và 1280 px. Không thấy tràn ngang khi mở xem trước, tắt chia sẻ, tạm dừng, tiếp tục và dừng. Bản mô phỏng dùng dữ liệu giả, không truy cập mic hay màn hình thật.
- Đã bổ sung ca bàn phím, bộ đếm và màn hình nhỏ vào `tests/e2e/public-office.spec.ts`. Trước khi đẩy lên `main`, chưa chạy được Playwright trên VM vì tên máy SSH chưa phân giải được. Xem kết quả build và triển khai theo mã commit trong ATOMS cloud deployment.

## Kiểm tra trước khi gộp privacy-runtime · 02/01/2027

Đối chiếu với `main` tại `83e90f7`. [Báo cáo review](privacy-merge-review.md) ghi các chỗ Git gộp được nhưng hành vi có thể thay đổi. Snapshot VM `ab97856c8bd4` có SHA-256 bản vá `3046397a9f14d3d47e4b676874870cf29ce907d29699a808db2a598566a85009` trùng với mã đã stage. Nhật ký tại `evidence/privacy-0102/logs` trên phuoc-web-vm. Không đổi DB hay phiên đang chạy của 8104.

- Ruff và 1.249 bài backend đạt trong nhóm contract và Recorder. Chạy riêng `test_api.py` từ thư mục gốc, kiểm tra OpenAPI và sự kiện đạt. `test_dependencies` vẫn lỗi ở import Pydantic của `domain/requirements.py` trên cả main cũ lẫn ứng viên. Quét cùng quy tắc theo cặp tệp và module thấy 127 cặp ở main, 126 cặp ở ứng viên, không phát sinh cặp mới. Giữ nguyên test.
- Nhóm mở rộng từng phát hiện `test_shared.py` lỗi vì đoạn trích chứa mã email thay đổi giữa các phiên. Sau khi sửa `mask_source`, bài gốc và ca mở lại báo cáo đều đạt. Kiểm tra thêm việc đổi tệp thu hồi cả phiếu preview lẫn quyền build, câu hỏi nhiều dòng có điều kiện, lệch địa chỉ XLSX và cột tên bị tách khỏi số điện thoại.
- TypeScript, ESLint và 546 bài Vitest đạt trên cùng mã frontend. Kiểm tra trực tiếp hàm của extension trong Node với mã định danh, mã nghiệp vụ và tiêu đề bảng không có thead. Chưa kiểm thử lại phiên ghi extension và hội thoại giọng nói trực tiếp.
- Compose production qua kiểm tra cấu hình. Worker độc lập chạy với mạng tắt, UID 12001 và socket riêng. Kiểm tra ảnh tổng hợp, nhận diện tên, giữ mã hóa đơn và số tiền, bảo vệ tham số tool, đoạn trích và đầu vào bộ lọc trace qua hai phiên. Phép thử đầu kiểm tra socket cũ quá sớm đã bị từ chối. Lặp lại với thư mục socket mới đạt. Bản chạy thật chờ healthcheck trả lời trước khi khởi động API và Recorder. Kết quả đọc Langfuse trực tiếp của 8104 ở mục bên dưới thuộc bản trước khi gộp.
- Dọn ổ boot trước build từ 91,60% xuống 80,96%, lấy lại 5,99 GiB. Đối chiếu 42/42 tag bảo vệ, danh sách container, mạng và volume trước và sau dọn trùng khớp.

## Quyền riêng tư · QA 8104 · 02/01/2027

Nhánh `codex/privacy-runtime` tách từ `83e90f7`. Mã ứng dụng `343b058` khớp snapshot `e8369a91b44d`. Bản vá có SHA-256 `efff4afa45f2924d3a2504d5609368fcbe33736f1bb236fef17d04aaf516506f` ở cả máy soạn và máy chạy. Đối chiếu triển khai và bằng chứng tổng hợp ở `evidence/privacy-0102` trên phuoc-web-vm. API và Recorder dùng chung worker NER và OCR qua Unix socket. Worker chạy CPU, không có mạng. Không đổi production, database QA hay bộ graph nền. Giữ snapshot trước đó `7a3ae0efede4` để khôi phục. [Thiết kế Privacy trên Canvas](privacy-canvas.md) đang chờ review.

| Luồng thực | Quan sát trên bản cuối |
|---|---|
| HK-KS-07 | Hai lần đi từ preview tới duyệt và mở lại. Bản thứ nhất che 2 vị trí, bản thứ hai che 6 vị trí và giữ AR-26001 cùng INV-26001. Cả hai đã từ chối sau kiểm tra. Không gửi thư. |
| HK-NH-06 | Qua Apply và Preview còn đúng hai hồ sơ, 39 và 34 ngày. |
| HK-NV-07 | Ngưỡng 14 ngày tạo 5 thư nháp cho AR-26001 và AR-26003 đến AR-26006. |
| HK-NL-09 | Hỏi lại khi có hai giới hạn 4 và 7. Giữ 50 dòng, không Apply. |
| HK-NV-09 | Pip yêu cầu phân xử giữa chat và tệp. Chọn 5 ngày. Factory đạt TESTED, kiểm tra điều kiện lớn hơn hoặc bằng 5. Cả 3 lần Run đúng, gồm hoán đổi kết quả với cùng tổng, dòng trùng và dòng thiếu. Có cảnh báo tranh chấp revision khi đổi dữ liệu. |
| Tệp và chat | Hai dạng HKID trong hai CSV cùng phiên cho cùng mã. Phiên khác có mã riêng. Bảo toàn tiền và che số điện thoại cùng độ dài. Đã phát hiện tên trong câu tiếng Việt, Anh và Trung. |
| Phân loại cột | Chrome thật với CSV. Pip chỉ hỏi một lần. Sau khi xác nhận kiểu tiền, tổng 45.222.277 và trung bình 22.611.138,5. Tải lại vẫn thấy kết quả, không thấy hai giá trị nguồn trong storage. Một lượt đầu hết 14 giây chờ chip tệp, hai lượt lặp lại đều qua. |
| OCR | Probe đúng chữ với ảnh thử của bản build. Kiểm tra pixel sau Tesseract thật ở browser, mô phỏng đầu nhận. Kiểm tra riêng ở server với ba raster, ảnh an toàn được chấp nhận và ảnh có HKID hoặc email bị chặn. |

Đọc 14 trace thuộc đúng release trong Langfuse `test-8104`, gồm 117 span và 32 lượt model. Dò chuỗi tổng hợp gốc trong input, output, metadata, tool calls và trạng thái không thấy khớp. Các lượt có tệp tắt ghi payload. Hai thao tác duyệt của Tracker được kiểm qua request và bản mở lại. Đối chiếu payload model bằng cách gửi riêng cùng sáu mẫu định danh vào Pip. Trace `114fa69cb121d0936e66b487b3c17ea3` có mã thay thế và hai mã nghiệp vụ. Trace `a205afe6620729627fd76e3f65fe6082` chứa ba mã người. Trace `71e657a8c90fa0650a68232b6baaa202` ghi quyết định và kiểm tra Factory. Kết quả chỉ áp dụng cho mẫu và bề mặt đã đo.

Ruff và 847 bài backend trong bộ đã chọn, 57 bài Recorder và 545 bài frontend đạt. Kiểm tra TypeScript, ESLint và sáu ca Playwright về Pip, tệp, OCR đạt. Tệp PDF giả cũ chỉ có magic prefix được giữ làm ca từ chối và bổ sung PDF có văn bản cho ca thành công. Kiểm tra email trong tệp yêu cầu phản hồi 200 và mã riêng. Ca cũ về Workspace tối tìm nhãn tiếng Việt trong khi router của main chuyển URL Workspace sang tiếng Anh. Giữ nguyên test gốc, đối chiếu riêng nhãn tiếng Anh đạt trên cùng mã frontend.

Giới hạn hiện tại gồm bộ nhận diện có thể bỏ sót hoặc che dư, âm thanh gốc khi bật dịch vụ thoại, phần hình ảnh nhỏ có thể bị lược bỏ và quyền đọc ô gốc chỉ mở cho lookup đã ràng buộc. Kết quả tổng hợp không thay thế phép tính theo bộ lọc. Chỉ dùng dữ liệu tổng hợp.

## Product tour trên Studio công khai · 02/01/2027

- Tại `/?view=agents&mode=2d`, bấm **Product tour** rồi **Start tour**. Liên kết `/?view=agents&mode=2d&walk=1` mở thẳng màn chào. Trang chủ, đăng nhập và các công cụ ghi thực vẫn dùng đường dẫn của Studio.
- Trong phiên khách, **Log requests in Excel** là agent mẫu riêng, giữ nguyên Industry Radar. Kiểm tra bốn dòng kết quả trong tour và tại `/?view=canvas&project=chat-to-excel`. Không cấp agent mẫu cho tài khoản dùng chung. Nếu thiếu agent mẫu, tour giới thiệu cách tạo agent và bỏ qua thao tác chạy.
- Từ Settings, kiểm tra **Chrome extensions** và trang quản lý Mirror. Hai gói cài lấy từ chính máy chủ đang mở. Khi thử local đặt `VITE_ATOMS_STUDIO_HOST` thành tên miền Studio trong cấu hình riêng.
- Kiểm tra trước khi gộp đạt TypeScript, ESLint và 72 ca Vitest trong 7 tệp, gồm phạm vi tên miền, chạy mẫu và mở lại Canvas. Để kiểm tra bản công khai, đặt `ATOMS_FACTORY_PUBLIC_URL` thành HTTPS origin của Studio, `ATOMS_TEST_PUBLIC_TOUR=1` và chạy `playwright test onboarding-preview.spec.ts -g walkthrough` trong phiên khách mới.
- Chrome local đạt 8/8. Trong lúc xác minh bản `3902ddd`, Chrome trên Studio công khai đạt 2/2 ở 320 và 1280 px. Bản rộng đã chạy mẫu trong và ngoài tour, mở đúng bốn dòng Excel. Cả hai tệp ZIP trả HTTP 200. Sau đó máy chủ báo `failed` và tự khôi phục bản trước. Kết quả trình duyệt chỉ xác nhận chức năng, chưa xác nhận phát hành. Kiểm tra lại sau khi quy trình trên máy chủ hoàn tất.

## Xem trước onboarding trên máy · 02/01/2027

Kiểm tra riêng phần hiển thị kết quả trên Chrome local sau khi chỉnh viền. Cả ba ca đã chạy đều đạt, gồm rê chuột và dùng bàn phím, đối chiếu dòng trên màn nhỏ và chạy mẫu cũ trong lẫn ngoài tour. Khi cửa sổ nhận tiêu điểm, viền đen ngoài cùng không còn xuất hiện. Rê chuột qua ô Laptop giữ màu xanh lá của dòng đang chọn. Phím Tab vẫn chỉ rõ ô có tiêu điểm.

Bản tách từ `83e90f7` dùng Vite standalone với `VITE_GUIDE_PREVIEW=true` trên loopback. Mở `/?view=welcome` hoặc **Product tour**. Chọn **Start tour** để bắt đầu. Vào riêng bước chạy qua `/?view=welcome&part=canvas`, mở Canvas thông thường qua `/?view=canvas&project=chat-to-excel`. Xem kết quả mẫu tại `/?view=welcome&part=result`.

- Cả sáu điểm dừng theo một công việc **Log requests in Excel**. Skill Recorder học từ một lần nhập. Mirror nhận ra ba lần lặp trong ví dụ. Cả hai tự minh họa yêu cầu kế tiếp và cho phép tạm dừng hoặc phát lại. Hai hoạt họa và bảng kết quả dùng chung giao diện Teams và Excel. Con trỏ đi theo vị trí thực tế của từng tin nhắn và ô đích.
- Trong Canvas, chọn **Run sample** rồi **Open sheet**. Bốn tin Teams khớp bốn dòng Excel. Tin nhắn và ô tương ứng sáng theo cặp. Thanh soạn tin chỉ là hình minh họa, không nhận nội dung. Không có nút tải Excel. Đã mở lại từ Archive và Activity, kiểm tra cùng bốn tin. Settings cho phép xem và bỏ qua phần tải hai tiện ích.
- TypeScript, ESLint trên các tệp frontend đã sửa và 49 kiểm thử Vitest trong first-agent, tour, mirror-insights và mirror-module đều đạt.
- Tái hiện lỗi khi mở mẫu cũ có cột tên người và mặt hàng. Tour chạy trên bốn tin mẫu hiện tại, giữ nguyên bản nháp. Canvas thường nhận diện mẫu cũ để chuyển sang mặt hàng và số lượng. Đã bấm **Run** ngoài tour và **Run sample** trong tour trên Opera local, mở được bốn dòng đúng ở cả hai chế độ.
- Chrome đạt 7/7 ca trong `tests/e2e/onboarding-preview.spec.ts`, gồm màn chào, phát tự động, điều hướng theo tab, kiểm tra kết quả, đóng và xem lại. Kiểm tra tour ở 320 × 640 và 1280 × 800, thêm giao diện kết quả ở chiều rộng 390, 620 và 768 px. Dùng `ATOMS_FACTORY_PUBLIC_URL` trỏ tới Vite local, `VITE_GUIDE_PREVIEW=true` và `ATOMS_PREVIEW_CHANNEL=chrome`.
- Bản này dùng dữ liệu mẫu trong trình duyệt. Không kết nối tài khoản Teams hoặc Excel, không cài tiện ích và chưa triển khai lên máy chủ Hong Kong. Chưa thử với người dùng mới.

## Kiểm tra lại sau sửa trên 8104 · 02/01/2027

Nhánh `codex/hk-followup-pip` từ `386678c`. Bản QA `14fa6fc52129` chạy trên phuoc-web-vm với dữ liệu tổng hợp. Chứng cứ ở `evidence/hk-fix-0102/v5/`. Chromium chạy các ca nghiệp vụ với dịch vụ thật, mỗi lượt một phiên riêng. Production và database test giữ nguyên container khi đổi bản.

| Ca | Kết quả | Kiểm tra thực tế |
|---|---|---|
| HK-KS-07 | 2/2 | Che mã dạng liền sau nhãn mô tả, mã có ngoặc và mã có khoảng trắng, cả trong phản hồi duyệt lẫn khi mở lại. Giữ mã hồ sơ và hóa đơn. Hai thư đều đã từ chối sau kiểm tra, không gửi. |
| HK-NH-06 | 2/2 | Sau Apply và Preview, còn AR-26001 và AR-26002, lần lượt 39 và 34 ngày. |
| HK-NV-07 | 2/2 | Gmail drafts hiện 14 ngày. Đủ AR-26001 và AR-26003 đến AR-26006. |
| HK-NL-09 | 3/3 | Đề nghị làm rõ mâu thuẫn và giữ giới hạn 50 dòng. |
| HK-NV-09 | 6/6 | Sol Low hỏi đúng mốc từ tệp và chat. Ba phiên chọn 5 ngày, ba phiên chọn 7 ngày. Tất cả giữ nguồn và tạo điều kiện lớn hơn hoặc bằng đúng mốc đã chọn. 18/18 lượt Run đạt khi kiểm tra biên, đổi kết quả với cùng tổng, dòng trùng, dòng thiếu và CSV. |

Langfuse xác nhận cả sáu lượt sau lựa chọn đều sẵn sàng, không còn mục chặn và đã qua Factory precheck. Trung vị thời gian trả lời lần đầu là 3,17 giây. Sau lựa chọn là 17,65 giây, khoảng 16,05 đến 36,05 giây. Kiểm tra API riêng với Kimi K3.2 Flash Low trên cùng mã QA đạt 4/4 lượt tới TESTED và đúng điều kiện. Giữ planner và verifier của QA khi thử Kimi. Một yêu cầu chat phụ trên Canvas trả 429 khi chạy đồng thời, cả ba lượt Run trong phiên đó đều hoàn tất.

Giao diện gửi file đạt 4/4 bài Playwright với phản hồi mô phỏng, gồm hai ngôn ngữ, màn hình nhỏ, bàn phím, hủy, thử lại, đổi phiên, bỏ tệp khỏi ngữ cảnh và tải lại trang. Sáu ca NV-09 cũng kiểm tra chip tệp và payload thật. Ruff, ESLint, TypeScript, 472 bài backend liên quan, 539 bài frontend và 57 bài kiểm định Recorder đều đạt. Xác minh chứng cứ OCR bằng UID chạy Recorder.

## Kiểm định bản phát hành P0 · 02/01/2027

Đã sửa hai lỗi phát hành trong [đánh giá tương thích](benchmarks/p0-main-compatibility.md). Ngưỡng số phải có quy tắc thực thi đã kiểm chứng trước khi lưu agent. Kiểm tra giới hạn số dòng riêng. Pip có thể sửa nguồn của câu trích nguyên văn trong tệp, còn mục tiêu và quyền duyệt phải do người dùng xác nhận.

Thử trên phuoc-web-vm bằng Chromium, model thật, DB thử riêng và dữ liệu tổng hợp. Sáu dịch vụ chạy trong dự án Compose tạm, không mở cổng. Recorder nhận mã ứng viên đã cập nhật sau khi phát hiện gán sai nguồn trích dẫn. Đã kiểm tra cấu hình Compose production, đọc ảnh mẫu ngay trên web ứng viên và xác nhận bằng chứng trong image Recorder với quyền người dùng chạy thật.

- Pip qua OpenRouter dùng Kimi K3.2 Flash Low. Cùng tệp NV-09, chọn 5 ngày theo tệp hoặc 7 ngày theo chat. Xác nhận graph và chạy lại đủ 6/6 lượt, gồm biên bằng ngưỡng, đổi kết quả khi giữ tổng, giữ dòng trùng, tách dòng thiếu, lưu và CSV. Lượt hỏi ban đầu mất 4,24 và 46,76 giây.
- Agent nhãn kho đọc đúng 4/4 ô từ PNG, giữ HITL trước đầu ra. Lượt sau cùng mất 43,81 giây ở request chat, preview 273 ms và build 78 ms. Đây là số đo riêng lẻ.
- Ruff và 958 test backend liên quan đạt, 57 bài bộ chấm đạt. Đã dỡ dự án thử tạm. 8104 vẫn dùng Sol Low. Các kết quả trên được đo trước khi đổi bản production.

## Kiểm tra tương thích P0 với main · 02/01/2027

Đã push `800a4c3` lên nhánh P0 rồi đồng bộ từ `22d759d`. Cây mã nguồn không đổi và không có conflict. Đối chiếu bằng các test gốc trên phuoc-web-vm. Backend đạt 527/527 trên main và 525/527 trên nhánh. Năm tệp frontend đạt 56/56 trên main và 53/56 trên nhánh. Bộ Vitest mới đạt 537/537. Không thay test, không triển khai.

Cần xử lý trước khi phát hành. Với phản hồi model cố định và cấu hình tương ứng production, một agent có thể nhận trạng thái TESTED dù thiếu điều kiện đánh dấu theo từng dòng. Bật riêng kiểm định V2 khôi phục điều kiện nhưng luồng ảnh sẽ dừng nếu chưa có bằng chứng OCR của bản phát hành. [Báo cáo, các thay đổi hành vi và thứ tự xử lý](benchmarks/p0-main-compatibility.md).

## Pip Low, sổ nhập tay và công cụ tài liệu · 02/01/2027

Trên phuoc-web-vm, cổng thử 8104 dùng mã `41fdfb7`, snapshot `6451bf1172a5` từ nền `22d759d`. Đã đối chiếu 160 tệp với Git, kiểm tra dữ liệu QA trước và sau chuyển, kiểm tra OCR theo phiên bản, bốn dịch vụ khỏe và phản hồi HTTP 200. Giữ bản lùi `e5a2936388a2`. Production vẫn ở `6e584f3091e2`. [Benchmark, trace, cách tính và giới hạn](benchmarks/pip-routing-ocr.md).

- 950 bài backend trong nhóm kiểm tra tích hợp và 57 bài bộ chấm đạt. Cùng frontend đã qua kiểm tra kiểu, lint và 537 bài Vitest. Sáu bài PostgreSQL tách biệt và sáu bài Chromium hồi quy đạt trên các bản trung gian. Không chạy lại toàn bộ bộ DOCX.
- Hai phiên NV-09 gốc trên bản cuối chọn hai nguồn khác nhau, lưu đúng 5 và 7 ngày. Đã chạy thật sáu lượt, kiểm tra ranh giới, thay đổi hợp đồng khi tổng không đổi, dòng trùng, thiếu, lưu và CSV. Bộ kiểm tra bắt được một phản hồi sai định dạng và tự thử lại thành công.
- Đo 11 cấu hình Pip và 155 lượt đọc tài liệu mới. Pip dùng Sol Low qua OpenAI trên 8104. Chuẩn bị Kimi K3.2 Flash Low cho lần phát hành sau. Không thay production. Qwen3.8 Flash tắt reasoning khi chọn đọc trực tiếp qua Qwen. SCNet General nhận tệp. Parsing và Convert thử nghiệm trả 502 khi tải lên. Agent tài liệu đọc đúng 8/8 ô DOCX và dừng chờ duyệt. Nhãn kho đọc đúng 4/4 ô, thời gian ba request tạo giảm từ 59,72 xuống 23,94 giây trong hai lượt đem so. Log lấy từ dịch vụ và Chromium, chưa xác nhận giao diện Langfuse.

## OCR, Sol và thời gian tạo agent · 02/01/2027

Trên phuoc-web-vm, 8104 chạy mã `1bc66a1`, snapshot `a064947766f4`, cùng frontend với `16ebc9230c6b`. Đã so khớp 120 tệp thay đổi với Git, đối chiếu dữ liệu trước và sau chuyển bản, kiểm tra OCR của bản mới. Giữ bản lùi `16ebc9230c6b`. Production vẫn ở `6e584f3091e2`. [Bảng đo, trace và giới hạn](benchmarks/scnet-ocr-sol.md).

- Ruff, 849 kiểm thử backend và 57 bài của bộ chấm đạt. Sol Low gọi trực tiếp OpenAI API cho hai bước xác định tiêu chí và sinh ví dụ. Bộ so sánh cũ 10/10, ngoài ra có một bài riêng chưa đạt do cách hiểu yêu cầu viết hoa. Bốn generation kiểm định của hai ca Chromium ghi nhận đúng Sol, không có Helium.
- Tạo agent nhãn kho trên 8104 trong 59,72 giây cộng thời gian ba request. Run nhận đủ 4/4 ô từ ảnh PNG và chờ phê duyệt. NV-09 hỏi đúng 5 hay 7 ngày trước khi tạo, sau đó dừng ở kiểm tra nghiệp vụ. Đã tái hiện việc mất thông tin từng dòng trong hàm tổng hợp bằng hai sổ khác nhau. Chưa đóng NV-09 hoặc NL-07.
- Đo OCR trên năm file công khai và hai ảnh NL-07 riêng. Đo thêm DOCX để so Parsing với bộ đọc văn bản của Pip. Báo cáo tương tác chạy qua Chromium trên VM ở 390 và 1360 px. Đường xử lý OCR của sản phẩm giữ nguyên.

## Chi phí thử nghiệm, khôi phục Canvas và kiểm tra nguồn · 01/01/2027

Trên phuoc-web-vm, 8104 đang dùng ứng dụng `0886edb`, snapshot `16ebc9230c6b`, nhánh `codex/atoms-workflow-p0`. Xem [số liệu và giới hạn](benchmarks/qa-model-cost.md). Đối chiếu 13 ca lỗi gốc bằng kết quả đã có. Không chấm lại toàn bộ DOCX. Trạng thái phát hành **no-go** vì còn NV-09, NL-07, các bài UI cũ và thiếu bằng chứng trên cùng một phiên bản.

- DeepSeek Flash High trên QA cho plan/refine và Proactive. 6/6 bài lập kế hoạch, 12/12 lượt chọn hành động có model và bốn lượt bỏ qua trước model. Chi phí cho 18 lượt gọi giảm từ 0,102050 USD xuống 0,005746 USD. Đã ghi riêng lượt 503 trên bản thử trước. Sau khi cho phép đổi nhà cung cấp cùng model dưới trần đơn giá, cùng yêu cầu đã tạo và chạy agent thành công. Helium giữ nhiệm vụ kiểm định độc lập.
- Backend 840/840 và bộ chấm 57/57 trên bản đang thử. PostgreSQL 6/6 và frontend 527/527, TypeScript, ESLint trên `09bd2c8b8b88`. Hai bản có cùng nguồn frontend. Bản sau chỉ thay chính sách chọn nhà cung cấp và kiểm thử tương ứng. Đã so khớp 118 tệp của snapshot với Git trước khi triển khai.
- Playwright 5/5 bài tập trung, trong đó hai bài so sánh nguồn mô phỏng API. Test bổ sung `8e9a6af` mở lại Tracker bằng URL trên tab mới và tải lại cũng đạt. Kiểm tra riêng bằng Chromium với dữ liệu tổng hợp xác nhận lọc đúng lô, đọc ảnh và dừng ở bước duyệt, xác nhận hai ô trống có nguồn và từ chối gửi lại revision cũ.
- Mỗi lần chuyển bản đều giữ nguyên số phiên bản, checksum dữ liệu và số lượt chạy trước khi thử. Bốn dịch vụ của 8104 đều healthy. Giữ bản trước `09bd2c8b8b88` và bản trước khi đổi model `fbb03a40f2fb`. Production vẫn ở `6e584f3091e2`, không bật profile thử nghiệm.

## P0 · Pip, Factory và Canvas · 01/01/2027

Nhánh `codex/atoms-workflow-p0` từ main `22d759d`. Mã ứng dụng `1054e93` trên phuoc-web-vm, stack thử 8104. Cấu hình production giữ nguyên. [Bảng đo, rủi ro và vị trí bằng chứng](benchmarks/hk-quality.md) và [kế hoạch thực hiện](superpowers/plans/2027-01-01-pip-factory-quality.md). Trạng thái **chưa đủ điều kiện phát hành**.

- AT-01, AT-02, AT-04 là ba nhánh triển khai đầu tiên. Đã khóa kết quả cũ, đối chiếu các quyết định theo nguồn và giới hạn danh mục chỉnh sửa theo quyền, phiên bản và đường ghi có thật.
- AT-03, AT-05–07 kiểm mâu thuẫn trước khi tạo hoặc sửa, cho xem thay đổi, gắn xác nhận vào revision, ghi ý định cùng cấu hình rồi đọc lại. AT-08–10 chốt tiêu chí trước bước lập kế hoạch và phân biệt lỗi của từng lần thử. AT-11–12 kiểm các ô trước khi biến đổi và bảo vệ quyết định duyệt trên máy chủ. AT-18–19 lưu trace, chấm theo từng lần thử và chặn phát hành khi thiếu chứng cứ.
- Snapshot `fbb03a40f2fbe7f7fa5d9d41e3eb803c10581b272a6bba640fecbb79b3628ef9`. Đối chiếu 113 blob nguồn, script và test. Ruff đạt. Backend 782/782, PostgreSQL 6/6 trên database dùng một lần qua Unix socket và bộ kiểm định 57/57. Frontend 525/525, kiểm tra kiểu và ESLint đạt trên nguồn giống hệt. Đã so khớp các layer web. Kiểm tra Playwright và đo nghiệp vụ tách riêng, không gộp chúng với các số trên.
- Đợt rộng trên `6725b35352db` ghi nhận Tracker 55/55, 9 tác vụ chỉnh agent mới 468/468 ô, 12 bảng tự động 660/660 ô, đối soát lô 4/4 và ngưỡng đúng ở ba sự cố. Đợt sau kiểm tra riêng lỗi còn lại. Chưa có phép đo thủ công hoặc biên nhận duyệt phát hành. Không thay đề và đáp án gốc để xử lý các lỗi Playwright.
- Đã diễn tập trả về bản QA cũ trong đợt tích hợp và so khớp số revision, checksum dữ liệu và số lượt chạy trước sau. Không suy ra đủ bằng chứng cho mọi trường hợp phục hồi lịch. Phiên bản lui gần nhất của thử nghiệm là `7ea4fe28f1cb`. Giữ cả bản QA có trước khi triển khai.

## Pip · Giới hạn dùng chung trên production · 01/01/2027

Đã kiểm tra trên phuoc-web-vm với cấu hình Compose công khai. Trong container QA không có mạng, 12 phiên dùng chung 600 lượt, lượt 601 nhận `HourlyLimit` và thời gian chờ 3.600 giây. Không dùng API model cho phép thử giới hạn. Kiểm tra cửa sổ trượt, khóa từng phiên, tối đa ba yêu cầu đồng thời và cấu hình không hợp lệ. `scripts/vnpt-gcp recorder-api` đạt Ruff, 374 bài kiểm thử và các kiểm tra nguồn REST, Sheets, Excel cùng đồ thị mẫu.

## Hong Kong · Tám ca P0 trên 8104 · 01/01/2027

Nhánh `codex/hk-p0-reliability` từ `5955ae8`. Kiểm tra ảnh triển khai `2f0a81bb2a26253c` bằng Chromium, API và Langfuse trên các phiên QA tách biệt. Chỉ sử dụng dữ liệu tổng hợp. Không gửi thư. Bản production và cơ sở dữ liệu của 8104 giữ nguyên trong các lần chuyển phiên bản test.

- KS-07 che đủ bốn trường khi duyệt và mở lại, 2/2 lần. NL-07 đọc đúng cả ba mã, tên nhà cung cấp và ngày trong 2/2 lần với ảnh chụp nội dung gốc trên trình duyệt. Chưa thử ảnh chụp máy thật.
- TG-02 trả đủ mười dòng trong năm lần chạy hai tệp, đúng 300/300 ô. TG-04 kiểm tra bổ sung đúng 50/50 ô. Kiểm tra độ đầy đủ dựa trên ranh giới bản ghi nhận diện được. Văn bản tự do vẫn cần model xác định ranh giới.
- NH-09 chạy trên Canvas trả đủ bốn lô. Ba lô lỗi được đánh dấu đúng, bao gồm sai lệch một đơn vị. NH-10 trả đủ ba sự cố mức P1, chỉ đánh dấu trễ ở 17 phút. Một lần thử API riêng bỏ qua phê duyệt skill sinh mới bị chặn 409. Cả hai lượt kiểm tra qua UI hoàn thành.
- PIP-01, 02, 03 mỗi ca chạy một lần áp dụng mới và hai lần trên agent đã lưu. Cả chín bảng đúng theo đáp án cũ, giữ bước phê duyệt. Trong giai đoạn tích hợp, từng có một lượt 429 khi gửi đồng thời và một lỗi tạo ví dụ kiểm thử. Không dùng các lượt đó để đánh giá bản cuối.

Máy chủ dự án đã chạy Ruff, 368 bài kiểm tra Recorder, 264 bài kiểm tra tập trung, 486 bài frontend và 22 bài frontend tập trung, có phần trùng nhau. Kiểm tra thêm bàn phím và hộp thoại nhập ở 1366 và 390 px. Bằng chứng ngoài Git được lưu ở `evidence/hk-p0-0101/rc`.

## Langfuse cho lượt chạy agent · Production · 01/01/2027

Đã gộp `codex/agent-runtime-traces` vào `main` bằng fast-forward tới `8a74eee`. [GitHub Actions](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/53125438513) và `atoms-main` trên phuoc-web-vm xác nhận phát hành thành công. Cây ứng dụng đang phục vụ là `02066a3679256884a1ce9482f900f218cb80d74e`, bản quay lui là `671ead8039c35927bcec0c7bf20cad6a28d72f3f`. Cấu hình riêng của Recorder bổ sung địa chỉ xem trace của project hiện có, giữ nguyên bộ nhận, khóa và chế độ ghi chi tiết. Sáu dịch vụ ở mỗi stack production và 8104 đều khỏe.

Chromium mở lại agent Invoice Variance trong phiên khách với dữ liệu tổng hợp trên tên miền public. Một lần chạy trả về PO-008, HD-008 và chênh lệch +80.000 VND. Canvas, bảng kết quả và lịch sử sau tải lại trỏ cùng trace. Biên nhận cũ chưa có liên kết vẫn đọc được. API Langfuse xác nhận môi trường `production`, phiên bản đúng cây phát hành, đủ input/output của 6 bước và kết quả cuối khớp giao diện. Bằng chứng trên VM nằm trong `evidence/02066a3679256884a1ce9482f900f218cb80d74e/prod-run-links.XsmCiRIy`.

## Langfuse cho lượt chạy agent · 8104 · 01/01/2027

Nhánh `codex/agent-runtime-traces` tách từ `main` tại `741ca35`. Bản thử SSH `77aac6845789bf5f` dùng cấu hình web public trên phuoc-web-vm và ghi vào môi trường `test-8104`. Cả sáu dịch vụ đều khỏe. Đối chiếu các mốc phát hành cùng ID container trước và sau khi triển khai cho thấy production, hai proxy Langfuse và PostgreSQL của stack test giữ nguyên. Xem [cách cấu hình và đọc trace](runbooks/langfuse-preview.md#theo-dõi-lượt-chạy-từ-studio).

- Tạo Invoice Variance bằng Pip trước khi thay bản, lưu trạng thái trình duyệt khách rồi mở lại trên bản mới. Hai lần chạy cho hai trace riêng. Canvas, bảng kết quả và hai mục Run history trỏ đúng lượt sau khi tải lại. Mục lịch sử từ trước khi có liên kết vẫn đọc được và không hiện nút sai. Tạo Invoice Reconcile trong phiên mới qua Pip, preview và Factory. Dự án đạt TESTED. Cả ba lần chạy sau cập nhật đều có sáu bước với input và output trên Langfuse. Kiểm tra đầu ra của bước trước với đầu vào của bước sau. PO-008 và HD-008 có chênh lệch +80.000 VND, một dòng kết quả, không có dòng thiếu tiền. Lượt chạy riêng từ Skill Recorder cũng ra +80.000 VND và ghi 36 lượt thực thi node trong sáu lần đánh giá.
- Chromium đăng nhập vào sandbox mới. Đối chiếu input và output sau lọc của 54 lượt thực thi node với API observations của Langfuse. Supplier Pulse có 10 bước và 6 kết quả. Call Review có 9 bước và 8 cuộc gọi mẫu. Hai lượt Supplier Pulse có điểm chờ duyệt lần lượt ghi 12 và 11 bước. Duyệt sau tải lại tiếp tục cùng trace, từ chối giữ đúng trace và dừng trước đầu ra. Supplier Status Tracker ghi 12 bước từ xem trước đến 6 thư nháp, không gửi thư. Kiểm tra lại liên kết trên Canvas và trong lịch sử. Không ghi nhận lỗi JavaScript trong các lượt nghiệm thu.
- Tra cứu lại thành công cả 10 liên kết của hai lần triển khai sau khi thay container. Bỏ qua mã chưa biết và trả 422 cho URL nhập vào thay mã. Bộ kiểm thử gồm 481 bài frontend, 360 bài Recorder, 74 bài Supplier và chia sẻ tài khoản, 7 bài Factory trên PostgreSQL staging. Tất cả đạt. Kiểm tra TypeScript, ESLint, Ruff và cấu hình Nginx đạt.
- Dùng dữ liệu tổng hợp. Browser Use được kiểm tra bằng quan sát tab mô phỏng qua API, máy trạng thái thực và SDK xuất span trong bộ nhớ. Chưa chạy tiện ích trên trang bên thứ ba. Bằng chứng trên VM nằm trong `evidence/phase2.5nJ1g0SI/{pre,old2,new2,signed2}` và thư mục nghiệm thu Recorder theo mã bản thử.

## Hong Kong · Tách phụ thuộc và bảo vệ lượt đọc khi thay bản · 01/01/2027

Khi phát hành `df415c3`, khởi tạo Studio trong API công khai kéo theo thư viện lưu trữ chỉ có ở Recorder. Hệ thống đã tự quay về bản trước. Trong cửa sổ đo mỗi giây, 313 lượt mở trang đăng nhập đều trả 200, có lượt chờ gần 38 giây. API văn phòng trả 286 mã 200, 17 mã 502 và 10 mã 504. Trong lúc backend cũ dừng, Nginx cũ còn tiếp nhận yêu cầu.

Đã tách ngoại lệ dùng chung và thêm kiểm tra khởi tạo các thành phần Studio từ chính image runtime không có mạng. Tái hiện lỗi ở image cũ và xác nhận khởi tạo thành công trên bản sửa. Hai lần diễn tập độc lập qua Caddy sau đó đều phục vụ đủ 8 lượt mở trang và 8 lượt đọc API qua hai socket. Tiến trình API tạm thời chỉ có quyền đọc, không nhận thông tin xác thực từ trình duyệt. Hai ca Chromium bổ sung với phản hồi 409 giả lập đều đạt khi sửa nội dung và bấm đúp.

## Hong Kong · Khôi phục khi Pip gặp lỗi và chuyển phiên bản · 01/01/2027

Ứng viên từ `eb87087` đã qua Ruff, 298 bài Recorder, 10 bài về giao tiếp và lựa chọn model, ESLint, TypeScript, 469 bài Vitest và bản dựng web trên máy chủ dự án. Hai ca Chromium dùng phản hồi giả lập xác nhận người dùng giữ được yêu cầu sau lỗi 503 và cần kiểm tra lại, xác nhận lại sau lỗi 409. Ca 409 thử cả màn hình 390 px và xác nhận đúng một lần tạo thành công sau khi tải lại. Kiểm thử đơn vị kiểm tra gộp đề xuất trùng và thời gian chờ sau 429.

Trong hai lần ngắt máy chủ thử độc lập, Caddy phục vụ 8/8 lượt mở trang đăng nhập từ image đang chạy qua socket riêng. Cả 8 lượt đọc API chờ được máy chủ chính trở lại. Mỗi lần có một yêu cầu ghi thử lúc mất kết nối, cả hai đều báo lỗi và không bị phát lại. Đã thử lại hai yêu cầu ghi mới sau khi kết nối phục hồi. Đây là diễn tập với máy chủ giả. Cần đo riêng thời gian chờ của Pip và luồng nghiệp vụ sau phát hành.

## Hong Kong · Kiểm tra lại HK-01 đến HK-06 · 01/01/2027

Từ bản `26e5da6`, tách kết quả đối soát khỏi xác minh, gửi lại yêu cầu mới khi bấm Check again và giữ kết quả khi dịch vụ gián đoạn. Hai mẫu một lượt dùng kế hoạch đã duyệt trong mã cho đúng nội dung và ngữ cảnh, vẫn biên dịch và thử trong sandbox ở lần kiểm tra. Chỉ bước gửi đã được người dùng chọn mới sang khâu đánh giá yêu cầu. Mẫu theo dõi nền giữ nguyên cảnh báo.

Nháp giữ theo tài khoản và cuộc trò chuyện trong bộ nhớ của màn hình Studio. Không ghi nội dung nháp vào bộ nhớ trình duyệt và không tự gửi. Đổi sang yêu cầu mới cần xác nhận khi có thể mất nội dung. Đăng xuất hoặc tải lại trang sẽ xóa nháp. Nút đăng nhập đổi theo hai ô thông tin. Archive công khai mở Activity, còn chế độ 3D có liên kết riêng.

Đã kiểm tra bản ứng viên trên máy chủ dự án. Ruff và 180 bài Python trong bốn tệp kiểm tra Recorder, ESLint, 464 bài Vitest, TypeScript và bản dựng web atomix đều đạt. 11/11 ca Chromium đạt với tài nguyên web của bản ứng viên trong trình duyệt và phiên QA riêng, gồm màn hình 320, 390, 1366 và 1440 px. Bộ thử mô phỏng phản hồi xác minh, chat và giới hạn 429 ở từng ca để kiểm tra được cả lỗi, việc phục hồi và số yêu cầu gửi đi. Bài Python kiểm tra riêng quy trình biên dịch và chạy thử hai mẫu. Chưa dùng dữ liệu tài chính thật.

## Factory · Độ trễ lập kế hoạch và kiểm tra đầu ra thực thi · 01/01/2027 UTC

Bản `2396d8a0fd9b986c` của nhánh `codex/proactive-review` trên cổng 8104. Dựng và chạy trên phuoc-web-vm. Giữ nền web test hiện có, không đồng bộ thay đổi mới của production vào bản thử nghiệm. So sánh định danh container và trạng thái triển khai trước và sau khi đổi phiên bản. Cả sáu dịch vụ thử nghiệm khỏe, Assistant trả HTTP 200, production và DB thử nghiệm không đổi. Bản quay lui gần nhất là `79b799ea910518f8`.

- Đạt 334 bài Recorder, 325 bài contract ngoài test_api.py, một bài OpenAPI và 467 bài frontend. Ruff, ESLint, TypeScript và bản dựng web công khai đều đạt. Tái sử dụng image web sau khi so sánh cây frontend, assets, infra và fixtures. Các fixture offline cấp dữ liệu đầu vào và đáp án độc lập cho lời gọi viết ví dụ mới. Không bỏ assertion cũ. Có ca từ chối sai logic, sai vị trí duyệt, không nhận ví dụ rỗng hoặc lặp, giữ nguyên bộ kiểm tra qua sửa và chặn cấp vé sau giới hạn.
- [Phương pháp và bảng đo](factory-business-checks.md) dựa trên 72 trace Langfuse riêng của bước lập kế hoạch. Cùng 6 yêu cầu × 2 lượt × 6 cấu hình. Dùng Helium Minimal qua OpenRouter với Vertex Global bắt buộc cho Studio. P50 model 3,32 giây, P90 4,40 giây, đạt 12/12. Kimi K3.1 Pro ở mốc đối chứng đạt 11/12 và có một lần hết giờ.
- Cả hai đường xử lý danh sách đều giữ bản đầu tiên khi khóa so sánh trùng. Studio sử dụng chung hàm evaluate khi chạy kiểm thử và khi sử dụng web. Factory ghi riêng `factory.examples` và `factory.business_test` vào Langfuse. Nếu sai, cung cấp một phản ví dụ và thử phương án sửa. Không sinh bộ kiểm tra mới theo phương án sửa.
- Trong image `79b799ea`, bảy ca chạy đúng trước khi cố ý thay đổi bước, sau đó cùng bộ ví dụ phát hiện 7/7 lỗi, gồm đảo phép trừ, bỏ hai điểm duyệt ở hai luồng, bỏ lọc trùng EN và VI, sai giới hạn và đổi sắp xếp thành viết hoa. Ca bảng sử dụng hai tập gồm cả thiếu dữ liệu và số 0. Bản cuối chỉ thay thời gian chờ đọc lần đầu của Pip và thêm test hồi quy so với image đó.
- Bản thử trước gặp timeout 120 giây (`e9a160ac7d947934f9c5d6d4b9f8111d`) ở lần đầu của Pip trước Factory. Lượt chạy lại độc lập thành công. Bản cuối áp giới hạn chờ đọc 40 giây cho lượt tiếp nhận đầu tiên, cùng tổng ngân sách. Phép thử lỗi có kiểm soát (`aa7295e830ce79097a8d93eb3c78dfaa`) phát lại yêu cầu đó, giả lập ReadTimeout ngay lập tức và gọi lại model thật. Không chèn lỗi vào cổng người dùng.

### Đo toàn luồng qua cổng 8104 sau bản vá

Mỗi dòng cộng thời gian ba trace chat, preview và tạo dự án. Đối chiếu phiên, brief, bảy quyết định và kế hoạch đều khớp. Mỗi lần precheck và preview đạt cùng hai bài nghiệp vụ. Không gọi thêm model ở preview và bước tạo. Đây là quan sát đơn lẻ với dữ liệu tổng hợp.

| Ca | Trước | Sau | Ghi nhận |
| --- | ---: | ---: | --- |
| Contract Review (`d322ef5031d6c1537c05826157351c13`) | 29,88 s | 32,40 s | Lần tiếp nhận đầu chiếm 18,67 s. Đúng một cổng duyệt. Xóa cổng thì Proactive hỏi lại. Chỉ kiểm tra điều phối các dòng đã trích xuất. |
| Feedback Cleanup (`2063f63e3a25fe08826fcf91dc92a513`) | 51,02 s | 24,91 s | Ba bước input, unique, output. |
| Lọc phản hồi trên Chromium (`17169f81038483e04c4be8abb6c8e2e9`) | 73,56 s | 28,38 s | Nhập yêu cầu tiếng Việt. Canvas 3 node, không lỗi trang. |
| Đối chiếu hóa đơn (`45d27cb40743da1b5d2c3b795ea851b6`) | — | 30,00 s | Mẫu (`69213584c48458bf3420d75d4c8ae4fb`) trả PO-008 lệch +80.000 VND. Lô thay đổi (`f625019cae3ee6bb26332d76b4f2aaa6`) trả 6 dòng. Đã so từng chênh lệch với phép tính độc lập. |

Khi đánh giá các kết quả đạt, cần phân biệt kiểm thử quy tắc dữ liệu với độ chính xác trích xuất, join nhiều nguồn và hành động bên ngoài. Xem thêm phép thử đảo dấu với cùng đầu vào và đáp án (`f32d400dd57e11221be04cc0a13ce567`). Trong thử nghiệm, mô hình viết ví dụ từng đưa ra đáp án sai. Đã kiểm tra lại cấu hình Helium Low với 7 loại tác vụ. Kết quả dương không loại trừ trường hợp suy ra sai quy tắc.

## 8104 · Kiểm tra trên bản 25ef9f1f67412f36 · 31/12/2026 UTC

Đã triển khai từ nhánh `codex/proactive-review` qua quy trình thử nghiệm trên phuoc-web-vm. Bản quay lui của lượt này là `418b2261be5f2622`. Sáu dịch vụ đều khỏe, trang Assistant trả 200. Giữ nguyên dữ liệu test, phiên bản và container production, cùng cầu nối Langfuse. Ruff đạt. Đã chạy 325 bài Recorder, 324 bài trong tests/contract ngoài test_api.py và riêng test_api.py::test_contract, tổng 650 bài đạt. Không chạy toàn bộ test frontend.

Bản cuối dùng thời gian còn lại của đồ thị để giới hạn lần thử sau khi reviewer chạm 35 giây. Đã chặn trả nguyên cấu trúc JSON đầu vào của Pip trong câu trả lời và các trường chuyển tiếp. Gateway xử lý được phản hồi hợp lệ thiếu tổng token. Xem [phạm vi và giới hạn](structured-output-audit.md).

### Đối chiếu Langfuse trên dữ liệu tổng hợp

Thời gian cộng từ ba trace chat, xem trước và tạo dự án, một mẫu mỗi ca. Cả ba phiên đều giữ bảy quyết định, brief, kế hoạch được duyệt và trạng thái `PROPOSE` → `TESTED`. Có bốn lần gọi Kimi mỗi phiên trong bước chat, không có retry tự nhiên, không gọi lại model khi xem trước hay dựng agent. Đối chiếu mã phiên và dữ liệu giữa các trace trong `atoms-8104`, môi trường `test-8104`.

| Phiên | Thời gian | Kết quả |
| --- | ---: | --- |
| Contract Review (`49a563d9bf46f4587d9b1963145c62fa`) | 29,88 giây | Đồ thị (`620217b84828f027450d979c127b60b2`) có đúng một HITL. Không gợi ý duyệt trùng. Khi xóa bước duyệt (`f79cef076edba5e103c2c306f0854fe9`), Helium qua google-vertex/global hỏi lại, không tự sửa. |
| Feedback Cleanup (`d6745fbb97f751d7ab3690035264b9c3`) | 51,02 giây | Input → Unique → Output (`531a94e6b6264db4f96bfe035ef53d0a`). |
| Lọc phản hồi qua Chromium (`99dd8de31370067c193fe7fcc5d41046`) | 73,56 giây | Input → Recipe → Unique → Output (`590da1d542f51241e2660348c56eb33d`). Bước lập kế hoạch mất 54,08 giây. Canvas hiển thị 4 node, câu trả lời 236 ký tự, không có JSON nội bộ hay lỗi trang. |

### Thử lỗi độc lập trên cùng image

Mỗi ca có một sự kiện `model.retry`. Lần đầu được tạo lỗi có chủ đích hoặc phát lại lỗi cũ. Trừ ca sai cả hai lần, lần tiếp theo gọi nhà cung cấp thật. Không sửa lưu lượng người dùng.

- Thiếu trường (`11af5cc9e16bd7410597799fdf8f7202`) và verdict mâu thuẫn (`b5351d0eeafe572b2de25c938edc605a`) đều dừng ở bộ kiểm tra trước khi đến tool. Chỉ bản đã sửa đến tool đúng một lần.
- Sai hai lượt (`7eb76745681535151006d61e04743477`) dừng sau hai lần sinh, không gọi tool. Timeout (`8db529d97fa1f6faf87d82e9d1a310a0`) mô phỏng 35,1 giây đã trôi, lần gọi mới dùng thời gian còn lại. HTTP 503 (`7197b54d41b01b151fe295bce42fd8da`) chuyển từ Helium sang DeepSeek Flash High và chọn đúng thao tác lọc trùng.
- Lỗi trên bản trước (`b23a1d326a8c3d77ce1b211523bf62fd`) từng đưa 10.698 ký tự JSON lên Canvas. Phát lại đúng phản hồi đó (`c805a59d606cf1315da25e8dc9d532da`) cho kết quả InvalidModelOutput → sửa định dạng → phản hồi mới 171 ký tự, tool prepare_query mô phỏng được gọi một lần.

### Kiểm tra ngoài trạng thái TESTED

Chạy hàm evaluate của web trên VM với chính ba đồ thị đã tạo. Contract chặn một dòng kết quả tổng hợp trước duyệt và trả một dòng sau duyệt. Ca này kiểm tra cổng duyệt, không đánh giá trích xuất văn bản hợp đồng. Cả hai đồ thị lọc bỏ được dòng trống và bản sao nguyên văn trên hai bộ mẫu mới.

Còn lệch khi trùng sau khi chuẩn hóa. Với ba dòng `Good service`, `Delayed`, `GOOD SERVICE`, cả hai đồ thị trả `GOOD SERVICE`, `Delayed`. Bộ lọc trong [pipeline.ts](../frontend/src/features/studio/pipeline.ts) dùng Map nên giữ vị trí đầu nhưng thay giá trị bằng dòng cuối. Validation cấu trúc và reviewer đều không phát hiện khác biệt này. Chưa thay đổi quy tắc lọc dùng chung của ứng dụng trong bản triển khai backend này.

## 8104 · Pip → Factory sau triển khai · 31/12/2026 UTC

Đã triển khai bản `9b86ef440a07f1d8` trên 8104. Sáu dịch vụ báo khỏe. Giữ nguyên mã giao diện, phiên bản và container production, database test, proxy Langfuse và bản quay lui `3b8a44f6ba6d5d6a`.

Trong hai lần kiểm tra đầu trên bản `3b8a44f6ba6d5d6a`, Feedback Cleanup đều nhận đúng chuỗi bước nhưng thiếu trường dữ liệu. Schema của tool cho phép mảng rỗng. Bộ biên dịch từ chối, sau đó hết thời gian khi Factory sửa kế hoạch. Pip gắn nhầm lỗi dịch vụ thành thiếu đầu vào. Đã đồng bộ ràng buộc 1–14 trường, giới hạn tên và số bước với luồng dựng agent, giữ thông tin người dùng khi dịch vụ không phản hồi và không cấp vé tạo khi chưa kiểm tra được. Kiểm tra bản yêu cầu đã xác nhận có tối đa 90 giây cho cả lập kế hoạch và đánh giá. Kiểm tra gợi ý thăm dò vẫn có 45 giây. Bản cuối qua Ruff, 323 bài Recorder, 322 bài contract ngoài tệp test_api và bài kiểm tra riêng OpenAPI, tổng 646 bài.

Chạy lại nguyên văn hai yêu cầu mẫu qua HTTP cổng 8104. Đã đối chiếu định danh phiên, phiên bản, nội dung yêu cầu, bảy quyết định, kế hoạch đã kiểm tra, vé chuyển giao và kết quả tạo dự án. Cả hai đạt `PROPOSE` rồi `TESTED` trong Langfuse `test-8104`. Không có lần gọi model thừa khi xem trước và xây từ kế hoạch đã kiểm tra.

| Ca | Từ gửi chat đến tạo xong | Kết quả |
| --- | ---: | --- |
| Contract Review | 31,61 giây | Text Input → Table Report → HITL → Output. Lần đầu có tham số thừa trên tableReport. Factory trả về revise, sửa kế hoạch một lần rồi reviewer cho qua. Không gợi ý duyệt trùng. Khi bỏ bước duyệt và chưa xác nhận ý định, Helium hỏi lại. |
| Feedback Cleanup | 30,82 giây | Input → Unique → Output. Có trường Line. Qua ngay lượt đầu, không có yêu cầu nhập lại nguồn. |

Thử lỗi có chủ đích trong container cách ly chạy cùng image và cấu hình trace 8104. Đầu ra thiếu trường và verdict pass còn vấn đề đều kích hoạt một lần sửa bằng model thật, mỗi tool chỉ nhận đúng một kết quả hợp lệ. Nếu cả hai lượt đều sai, reviewer không được gọi. Lỗi HTTP 503 mô phỏng trên Helium dẫn đến đúng một lần gọi thật DeepSeek High. Không chèn lỗi vào lưu lượng của người dùng.

## Validation chung, Factory Reviewer và Helium qua Vertex · 31/12/2026 UTC

Đã thử bản `3b8a44f6ba6d5d6a` của nhánh `codex/proactive-review` trên VM, tách biệt với các dịch vụ đang chạy. [Chi tiết hợp đồng, retry và phạm vi dự phòng](structured-output-audit.md). Đã qua Ruff, 321 bài Recorder, 322 bài trong nhóm contract ngoài tệp test_api và kiểm tra riêng OpenAPI cùng schema sự kiện. Không chạy bài rà phụ thuộc tĩnh trong tệp test_api. Một lượt đầu phát hiện gửi lại ảnh khi gặp HTTP 429. Đã sửa chính sách vận chuyển và kiểm tra lại mà không thay kỳ vọng của bài kiểm thử này.

Tại Langfuse `test-8104`, phiên `proactive-pinned-20261231T180853Z` khóa tuyến Helium Minimal ở `google-vertex/global` qua OpenRouter. Phiên `proactive-high-20261231T180751Z` đo DeepSeek 1214 High. Mỗi cấu hình gồm 16 ca, 3 lần mỗi ca. Chấm phản hồi đầu, gọi cả ca trống để đối chiếu. So khớp dấu vân tay đầu vào, đáp án và từng đầu ra với 96 lượt cũ trên cùng bộ ca. Các lượt đo riêng dùng cùng bộ dựng context và bộ chấm ID của bản trước. Đã kiểm tra riêng đường gọi trong ứng dụng tích hợp.

| Model | Hợp lệ | p50 | p95 | Đúng khi cần can thiệp |
| --- | ---: | ---: | ---: | ---: |
| Helium Minimal · Vertex qua OpenRouter | 48/48 | 1,53 giây | 2,56 giây | 24/24 |
| DeepSeek V4.1 Flash 1214 High · OpenRouter | 47/48 | 1,31 giây | 4,97 giây | 23/24 |
| DeepSeek V4.1 Flash 1214 tắt suy luận · mốc cũ | 44/48 | 0,59 giây | 1,20 giây | 20/24 |
| Kimi K3.1 Pro Low · SCNet · mốc cũ | 46/48 | 2,68 giây | 27,82 giây | 22/24 |

Helium chạy tuần tự, giãn ít nhất 3,55 giây giữa các yêu cầu. Các cấu hình khác chạy tối đa hai yêu cầu song song. Không tính khoảng nghỉ vào độ trễ. Chưa đo khả năng chịu tải. DeepSeek High bỏ sót một lượt cần khử trùng lặp sau khi gộp hai nhánh. Chọn DeepSeek High làm dự phòng cho lỗi tạm thời và giữ kiểm tra quyền, chính sách, tuyến model trước khi nhận kết quả.

Kiểm tra tích hợp bằng dữ liệu giả qua model thật. Sơ đồ đã có duyệt bỏ qua API. Helium đề xuất đúng khi thiếu duyệt và hỏi lại sau khi xóa bước duyệt. Kimi và Qwen đều nhận JSON Schema gốc. Tool check_offer và Factory Reviewer trả dữ liệu có kiểu. Đã đối chiếu hai thử nghiệm lỗi có chủ đích trên Langfuse. Một lỗi 503 mô phỏng dẫn đến đúng một lượt DeepSeek thật. Một phản hồi pass có lỗi chưa giải quyết bị chặn và Kimi sửa một lần trước khi kết quả đến tool. Không thay dịch vụ production hay 8104.

## Proactive chọn ID trên Canvas · 31/12/2026 UTC

Thử riêng trên VM với Langfuse `test-8104`. Model chỉ chọn ID trong danh sách của lượt đó hoặc `SKIP`. Backend tính vị trí, áp dụng trạng thái mới nhất của yêu cầu và tạo đề xuất hoặc câu hỏi xác nhận. Chỉ dẫn mới không dùng tool sửa sơ đồ. Người dùng chat để sửa trực tiếp vẫn có bộ tool của Canvas. Xem [kiểm tra đầu ra và cơ chế thử lại](structured-output-audit.md).

Đã đối chiếu 528 lượt mới với 240 lượt cũ của 5 cấu hình trùng nhau. Dùng cùng 11 ca Langfuse cũ và 5 biến thể, mỗi ca 3 lần. Đã so khớp dấu vân tay đầu vào tham chiếu, trace nguồn, đáp án và từng đầu ra với Langfuse. Mỗi lượt tính từ lúc bắt đầu generation đến khi kiểm tra xong, gồm cả lỗi đọc quá hạn 28 giây. Chấm lần gọi đầu, không gọi lại. Đã gọi cả 4 ca có danh sách rỗng để so ngang với mốc trước. Ứng dụng tự bỏ qua model trong 4 ca này.

| Cấu hình | Hợp lệ trước → sau | p50 trước → sau (giây) | p95 trước → sau (giây) | Can thiệp đúng sau |
|---|---:|---:|---:|---:|
| Kimi K3.1 Pro Low · SCNet | 47 → 46 | 3,95 → 2,68 | 8,22 → 27,82 | 22/24 |
| Qwen3.8 Flash tắt thinking · SCNet | 9 → 38 | 1,86 → 0,62 | 3,37 → 1,29 | 14/24 |
| Qwen3.8 Flash tắt thinking · OpenRouter | 11 → 36 | 1,84 → 0,71 | 3,47 → 1,69 | 12/24 |
| Qwen3.8 Flash bật thinking · SCNet | 35 → 42 | 6,93 → 4,50 | 27,71 → 28,05 | 18/24 |
| DeepSeek V4.1 Flash 1017 tắt thinking · SCNet | 23 → 37 | 1,80 → 1,37 | 5,13 → 2,10 | 13/24 |

Trong 48 lượt mỗi cấu hình, cả 5 đều im lặng đúng 24/24 lần cần im lặng. Kimi quá hạn hai lượt yêu cầu duyệt tiếng Việt. Qwen bật thinking quá hạn 6 lần. Bản ID không tự động sửa Canvas. Kiểm tra đầu ra không đánh giá văn phong. Độ trễ đo ở hai thời điểm có thể chịu ảnh hưởng tải của nhà cung cấp.

Đợt bổ sung trên OpenRouter dùng cùng đầu vào. DeepSeek V4.1 Flash 1214 đạt 44/48 với p50 0,59 giây, p95 1,20 giây. Bỏ sót cả 3 lượt phải lọc trùng sau khi gộp. Tencent HY4.1 Flash đạt 40/48 với p50 1,10 giây. Gemini Helium Minimal và GPT-6 Luna Low đều đạt 20/48 khi gọi dồn, có 28 lỗi HTTP 429 mỗi model. Đo riêng lại đủ 48 lượt với mỗi model cách nhau ít nhất 3,4 giây, cả hai đạt 48/48, p50 tương ứng 1,31 và 2,38 giây. Không gộp hai đợt thành một điểm.

Các phiên mới gồm `proactive-id-match-20261231T174554Z`, `proactive-id-openrouter-20261231T174609Z` và `proactive-id-paced-20261231T174800Z`. Đã kiểm tra bộ lọc và 768 liên kết trace duy nhất trong báo cáo trên Chromium ở chiều rộng 1366 và 390 px. Phiên bản thử `b6634b7d0eaf6866` đạt 296 bài Recorder. Lượt đầu bộ API dùng chung còn một bài yêu cầu schema tool cũ. Đã chuyển kiểm tra sang danh sách ID và xác nhận không truyền tool, giữ giới hạn thao tác cho cả hai chế độ. Bản `06cf4bf421fc21fd` có cùng mã ứng dụng, đạt Ruff, 296 bài Recorder và 136 bài API. Không chuyển dịch vụ hay đổi model.

## So sánh model cho Proactive trên 8104 · 31/12/2026 UTC

Đã đối chiếu 288/288 generation trong Langfuse `test-8104`, bản `2e19be3d1bd16d7f`. Phiên `proactive-8104-20261231T172442Z` có 240 lượt. Phiên `proactive-thinking-20261231T172555Z` có 48 lượt Qwen bật thinking. Cả hai dùng cùng nội dung tin nhắn và định nghĩa tool theo từng ca. Đã so khớp mã băm đầu vào và đối chiếu từng đầu ra với kết quả ghi trên máy thử.

Mỗi cấu hình chạy 3 lần trên 11 request kiểm thử đã lưu, gồm Contract Review, Feedback Cleanup và xử lý văn bản. Hai request có mã node đã che một phần. Thêm 5 biến thể bằng bộ dựng context của 8104, gồm thiếu duyệt, từ chối đề nghị duyệt, xóa lọc trùng chưa xác nhận, lọc trùng trong recipe và gộp hai nhánh. Giao diện tiếng Anh với một yêu cầu tiếng Việt. Gọi trực tiếp API với dữ liệu giả, tối đa 2 lượt đồng thời mỗi cấu hình, không thử lại. p50 và p95 tính từ thời gian generation trên Langfuse gồm xử lý câu trả lời, tính cả lỗi và quá hạn đọc 28 giây. Không đo thời gian giao diện hay tạo agent.

| Model và nhà cung cấp | p50 / p95 (giây) | Đúng thao tác hoặc SKIP | Đúng và hợp lệ | Hợp lệ trên 11 ca cũ | Hành vi đúng sau lọc |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kimi-K3.1-Pro Low · SCNet | 3,95 / 8,22 | 48/48 | 47/48 | 33/33 | 47/48 |
| Qwen3.8-Flash tắt thinking · SCNet | 1,86 / 3,37 | 24/48 | 9/48 | 8/33 | 28/48 |
| Qwen3.8-Flash tắt thinking · OpenRouter | 1,84 / 3,47 | 29/48 | 11/48 | 6/33 | 27/48 |
| Qwen3.8-Flash bật thinking · SCNet | 6,93 / 27,71 | 45/48 | 35/48 | 26/33 | 35/48 |
| DeepSeek-V4.1-Flash-1017 tắt thinking · SCNet | 1,80 / 5,13 | 40/48 | 23/48 | 18/33 | 24/48 |
| GLM-5.3-Flash Low · SCNet | 7,39 / 28,05 | 32/48 | 16/48 | 10/33 | 26/48 |

Mỗi mẫu có 24 lượt cần im lặng, 18 lượt đề xuất và 6 lượt cần hỏi lại. Điểm hợp lệ yêu cầu trả đúng `SKIP` hoặc gọi đúng thao tác và đích để `reviewed_offer` trả về đúng đề xuất hay câu hỏi. Cột sau lọc tính thêm trường hợp im lặng do chặn đề xuất sai. Lỗi giải mã và quá hạn luôn trượt. Không chấm văn phong hoặc ngôn ngữ. Có một giải thích tiếng Trung được chấp nhận từ Qwen bật thinking. Kết quả chỉ phản ánh các ca này và tải của provider lúc đo.

Kimi im lặng đúng cả 24 lượt. Một ca gộp hai nhánh có giải thích 252 ký tự, vượt giới hạn 240. Trên Contract Review đã có bước duyệt, một lượt Qwen tắt thinking trên SCNet đề xuất duyệt trùng ở output và bị chặn. Khi thiếu duyệt theo yêu cầu tiếng Việt, cả hai bản Qwen tắt thinking chọn đúng thao tác nhưng tự điền `after` cả 6 lượt. Thử riêng các đề xuất bị loại chỉ vì trường này, để trống `after` rồi kiểm tra lại, khôi phục thêm 5 lượt SCNet và 12 lượt OpenRouter. Giữ nguyên điểm gốc, cấu hình triển khai và bộ kiểm tra.

## Pip, Factory và Proactive dùng chung yêu cầu trên Canvas · 31/12/2026

Bản thử `2e19be3d1bd16d7f` trên 8104 dùng dữ liệu giả. Bảy nhóm quyết định đã kiểm chứng đi từ đánh giá của Pip tới bước lập kế hoạch, kiểm tra và tạo bản nháp của Factory. Mỗi phiên bản agent giữ các quyết định và những thay đổi được xác nhận sau đó. Factory và Proactive cùng phân tích các phép biến đổi trên đường đi của dữ liệu. Các tham số riêng của skill lưu sẵn và nội dung từng dòng không đi kèm mô tả toán tử.

Đối chiếu Langfuse ở môi trường `test-8104` với Kimi-K3.1-Pro. Trong mỗi ca, nội dung và trạng thái cả bảy quyết định khớp giữa bước lập kế hoạch, kiểm tra graph và quan sát Canvas. Contract Review có đường đi Text Input → Table Report → HITL → Output. Feedback Cleanup có đường đi Input → Unique → Output. Cả hai đạt `TESTED` qua API tạo dự án và model trả `SKIP` khi mở bản đã đủ bước.

Trên Chromium, thử xóa bước duyệt từ bảng chỉnh node, xác nhận giữ thay đổi rồi mở lại agent. Pip hỏi khi chưa rõ ý định và ngừng đề nghị khôi phục sau khi được xác nhận. Thử riêng yêu cầu bỏ duyệt bằng chat, hoàn tác và cập nhật yêu cầu mà giữ nguyên sơ đồ. Đã kiểm tra một lượt trên màn hình 390 px và một yêu cầu tiếng Việt trong giao diện tiếng Anh. Ba bản nháp xử lý dòng được dựng sẵn để kiểm tra đề xuất của model thật. Sau Apply và Run, đã đối chiếu từng dòng trong tài liệu kết quả cho chuẩn hóa cột, loại trùng và làm sạch văn bản.

ESLint, TypeScript, Ruff, 466 bài frontend, 292 bài Recorder, 74 bài API dùng chung và Supplier cùng 8 bài Chromium có phản hồi được kiểm soát đều đạt. Ba ca giao diện ban đầu phát hiện mất thay đổi khi mở Inspector, trạng thái cũ sau Undo và thiếu mode tường minh trong yêu cầu chat. Đã sửa và chạy lại. Mẫu kiểm tra recipe ban đầu truyền chuỗi rỗng cho unique. Đã bỏ tham số không hợp lệ và thêm kiểm tra tính hợp lệ của cả hai graph. Chỉ tệp kiểm thử này khác giữa bản dựng và lượt chạy lại frontend, đã đối chiếu mã ứng dụng trên máy chủ.

Phạm vi tự đề xuất gồm các bước duyệt và phép biến đổi đã mô tả trong danh mục. Phân tích dựa trên cấu trúc và thuộc tính đã biết, chưa chứng minh tương đương cho mọi chương trình. Đổi yêu cầu không cấp quyền thực thi. Một lần gọi model ở lượt thử đầu đã quá hạn 28 giây. Khi đó Pip không hiện đề xuất dự phòng.

## Proactive trên Canvas · Contract Review · 31/12/2026

Tái hiện bằng hồ sơ giả trên nền `26e5da6`. Graph của Factory nối Contract Input → Draft Table → Approve Draft → Final Table. ID `hitl-2` trước đây làm Canvas đề nghị duyệt lại ở đầu ra. Canvas và API giờ nhận diện bước duyệt theo loại node và hướng đường nối. Một bước duyệt ở xa đầu ra vẫn độc lập nếu dữ liệu còn được xử lý sau đó.

Khi mở Pip trên Canvas hoặc thay đổi cấu trúc bản nháp, model đối chiếu mục tiêu với các bước và đường nối đang thấy. Không kèm nội dung các dòng hay lịch sử chat. Pip chỉ đề xuất một thay đổi có căn cứ trong yêu cầu và hợp lệ trên graph hiện tại. Người dùng có thể áp dụng, bỏ qua hoặc hoàn tác. Khi model chọn `SKIP`, lỗi, quá hạn hoặc đề xuất sai, Canvas không tự thêm gợi ý.

Trên VM, một lượt Kimi trả đối tượng JSON trong tin nhắn và có lượt chạm thời hạn 28 giây. Đã phát lại phản hồi JSON của lượt thử từ Langfuse trong môi trường tách mạng. Bộ kiểm tra nhận đúng một đề xuất khi thiếu bước duyệt và chặn cả ba trường hợp đã có duyệt với ID `hitl-2`, `final-2` và `manual`. Chỉ dùng cách đọc này cho đề xuất trên Canvas.

Bản thử 8104 đã qua ESLint, TypeScript, Ruff, 463 bài frontend, 292 bài Recorder và 70 bài API dùng chung cùng Supplier. Năm lượt kiểm tra trực tiếp trên cùng mã backend với Kimi-K3.1-Pro hoàn tất trong 2,40–10,03 giây mỗi lượt. Ba lượt trả `SKIP` khi đã có duyệt, người dùng yêu cầu hiển thị ngay hoặc chỉ yêu cầu trích xuất. Hai lượt tiếng Anh và tiếng Việt đều đề xuất một bước sau Draft Table khi yêu cầu bắt buộc duyệt nhưng bản nháp chưa có.

Đã triển khai riêng ở 8104, bản `7a4c71bde7c2c898`. Trên Chromium, năm bài với phản hồi được kiểm soát đều đạt, gồm việc chặn đề xuất trùng từ model và kiểm tra thông báo sau Apply. Đã thử sửa ngay khi mở Pip và sau khi chờ trên Supplier Tracker. Cả hai đều nhận biết bản nháp đã đổi. Test đăng nhập chấp nhận cả trang khởi tạo Mirror và danh sách agent trước khi mở cùng Supplier Tracker.

Kiểm tra riêng với dịch vụ model thật trên bản đã triển khai. Langfuse ghi nhận `SKIP` trong 2,61 giây khi có Approve Draft. Khi thiếu duyệt bắt buộc, model đề xuất một bước sau Draft Table trong 14,07 giây. Đây là hai lượt đơn lẻ. Đã kiểm tra Apply, Undo và mở lại agent từ My agents trong phiên khách. Bản đã áp dụng vẫn giữ đúng một bước duyệt. Production và container cơ sở dữ liệu thử nghiệm không đổi.

## Hong Kong · Thời gian mở Proactive Suggestions · 31/12/2026

Trên bản `674f01e`, đo từ lúc bấm Proactive Suggestions trong Assistant đến lúc cả hai thẻ xuất hiện trên Chromium ở máy chủ dự án. Lượt đầu của phiên nhân viên mẫu mất 8,65 giây và phiên khách mất 14,99 giây. Hai lần chờ tiện ích chiếm khoảng 2,2 giây. Phần lớn thời gian còn lại là hai yêu cầu kiểm tra nội dung nối tiếp. Mỗi loại phiên chỉ đo một lượt đầu.

Hai mẫu tiếng Anh có sẵn giờ gửi nguyên yêu cầu và mô tả cho máy chủ, không đọc tiện ích hoặc thư viện thao tác cá nhân. Máy chủ đối chiếu cả ngôn ngữ, yêu cầu và mô tả với hai mẫu đã duyệt. Cả hai chỉ được xem để trao đổi vì yêu cầu theo dõi nền. Đổi nội dung sẽ qua kiểm tra thông thường. Bấm Review prompt chỉ điền nháp. Khi gửi, Pip đánh giá lại như trước.

Đã thử bằng dữ liệu giả trên bản dựng tách mạng. Bốn ca trình duyệt kiểm tra ý nghĩa nút, chờ từng phản hồi, ẩn yêu cầu bị từ chối và hiển thị câu hỏi còn thiếu. Hai ca bổ sung nối giao diện với API mới khi không có dịch vụ mô hình, mở bằng bàn phím ở 1440 và 390 px, gồm liên kết cũ có `lang=vi` chuyển sang tiếng Anh. Cả sáu đều đạt. 457 bài Vitest và 284 bài kiểm tra Recorder đạt, gồm thay đổi nội dung, thiết bị và thư viện thao tác.

## Trang giới thiệu · Hong Kong AI Agent Challenge · 31/12/2026

Nút về đầu trang chỉ còn biểu tượng ATOMS. Tại `/#connect`, ba thẻ Kimi dùng logo SCNet AI và năm thẻ Qwen dùng logo OpenRouter. Tại `/#challenge`, năm logo của ban tổ chức và đơn vị đồng tổ chức nằm phía trên hai hàng gồm 26 đơn vị hỗ trợ theo [Cyberport](https://www.cyberport.hk/file/news/hong-kong-ai-agent-challenge-agents-in-actions/). Khi bật giảm chuyển động, tất cả logo hiện theo lưới.

Đã kiểm tra bản tiếng Anh trên Chrome cục bộ ở 320, 390 và 1440 px với WebGL, ở 390 và 1024 px khi tắt WebGL. Bốn bài Playwright cho tour di động, FAQ, thẻ model và dải logo đều đạt, gồm tạm dừng bằng chuột và bàn phím. Vite dựng thành công bản standalone với đủ bảy tệp ảnh mới. Chưa kiểm tra trên máy chủ dự án hay triển khai.

## Lịch chạy trên thẻ agent và Canvas · 31/12/2026

Thẻ agent trong Agents 2D và Canvas mở cùng hộp chỉnh lịch khi bấm giờ hoặc Manual. Đã bỏ số node và kết nối trên Canvas. Trên thẻ, lịch và Run nằm cùng hàng. Chấm xanh biểu thị Ready, trạng thái cần duyệt vẫn hiện chữ Review và thời gian chỉ hiện khi có kết quả. Đã kiểm tra menu, kết quả gần nhất và trạng thái cần duyệt cả trên màn hình 320 px và ở dạng ngang.

Mỗi thẻ dành sẵn hai dòng cho mô tả. Trên Chromium ở độ rộng 320, 390, 1280, 1440 và 1520 px, đổi mô tả từ một thành hai dòng vẫn giữ nguyên vị trí lịch và nút Run. Thẻ mẫu cao 248 px, tăng 20 px so với thẻ một dòng trước đó.

Có thể chọn ngày thường, cuối tuần hoặc từng thứ, chỉnh giờ, xem lần chạy tiếp theo và tạm dừng. Table hiển thị cùng lịch đã lưu. Lịch theo ngày giữ nguyên con số giờ đã nhập và chuyển sang giờ Hong Kong (UTC+8). Trước khi duyệt, Supplier Status Tracker chỉ lưu được lịch dự kiến. Đổi lịch sau khi duyệt giữ nguyên cổng duyệt và không gửi thư.

Đã kiểm tra trên Chromium local theo xác nhận của người dùng, với dữ liệu mẫu và API mô phỏng ở 11 độ rộng từ 320 đến 1680 px. Giao diện sáng, tối và liên kết cũ có `lang=vi` đều dùng tiếng Anh. Đã thử bàn phím, cảm ứng, hủy, tải lại, đổi ngày, tạm dừng, bật lại và chặn ghi đè phiên cũ. Khi máy vẫn ở ngày hôm trước theo giờ Việt Nam, cả hai trình chỉnh lịch đều dự báo đúng 00:05 thứ Sáu HKT. Đã thử cả 127 tổ hợp ngày trên bộ lập lịch Tracker. Với lịch cũ thiếu múi giờ và có hai ngày hợp lệ gần đường đổi ngày quốc tế, hệ thống chọn ngày muộn hơn cho lần đầu.

TypeScript, ESLint trên các tệp đã sửa, 456 bài Vitest, 2 bài Playwright về lịch trong procurement-agents và 5 kiểm thử đơn vị Python đều đạt. Bộ kiểm thử lịch trình duyệt đạt ở múi giờ Việt Nam, New York và Auckland. Python local dùng Pydantic 2.14.3. Chưa chạy bộ kiểm thử hợp đồng FastAPI, PostgreSQL hoặc thử nghiệm trên máy chủ ATOMS. Chưa triển khai.

## Canvas · Thu gọn thanh công cụ · 31/12/2026

Thanh dưới chỉ còn Sắp xếp các bước và Chạy. Đã bỏ các nút Chọn, Di chuyển khung nhìn, Nối và ba phím chuyển chế độ V, H, C. Kéo nền để di chuyển khung nhìn, kéo một bước để đổi vị trí của riêng bước đó.

Đã thử trên Chrome ở localhost với workflow mẫu Contract Extractor ở 320, 390, 1024 và 1440 px, gồm tiếng Việt, tiếng Anh, chuột, cảm ứng giả lập và bàn phím. Đã kiểm tra kéo nền, kéo bước, hoàn tác, ngắt dây, hủy nối bằng Esc và nối lại bằng cách kéo từ chấm tròn, bấm chấm tròn rồi chọn đích hoặc dùng Nối trong menu của bước. TypeScript, ESLint trên các tệp đã sửa, build standalone và 447 bài Vitest đều đạt. Chưa kiểm tra trên máy chủ hay triển khai.

## 8104 · Đồng bộ bản 9bee037 và đo hai thay đổi của Pip · 31/12/2026

Đối chiếu bản production đã nghiệm thu sau khi main thay dịch vụ model và cập nhật đọc PDF. Nhánh `codex/pip-parity-8104` đưa hai P0 từ `9dec435` lên `9bee037`, giữ tên adapter và cấu hình model của main. Ruff và 282 bài Recorder đạt trên `phuoc-web-vm`. Các bài kiểm thử gốc được giữ nguyên.

Trước P0, sáu dịch vụ của 8104 khớp image ID với production. Đã tạo lại dữ liệu diễn tập từ image được duyệt và đối chiếu 405 bản ghi, nội dung 40 tệp, 8 bảng ACB-20261222-v2 và 3 video mẫu. Kết quả Office khớp sau khi bỏ hai mốc thời gian `started` và `now`. Giữ volume PostgreSQL, tài khoản và lịch sử test. Không chuyển khóa Apify production. Mã extension trùng nhau, manifest cho loopback 2.3.0 và HTTPS 2.3.1 khác số phiên bản cùng quyền theo địa chỉ. Hai môi trường dùng bộ lọc Langfuse riêng.

Đo riêng trên 8104 với cùng cấu hình tạm GPT-6.2 Sol chỉ ở Recorder, mỗi bản một lượt làm nóng rồi 15 phiên mới cùng thứ tự. Langfuse xác nhận đúng model, mã phiên bản và 42 trace mỗi bản. Trung vị dưới đây tính từ `pip.chat`, gồm bước Factory kiểm tra khả năng thực hiện. Không tính thời gian người dùng duyệt hoặc thời gian tạo và chạy sau đó.

| Nhóm | Trước | Sau | Chạy đúng mỗi bản |
| --- | ---: | ---: | ---: |
| Hóa đơn và đơn mua hàng | 10.365 ms | 9.188 ms | 3/3 |
| Sự cố xác nhận sau 15 phút | 9.622 ms | 7.221 ms | 3/3 |
| Ba đơn lớn nhất | 10.739 ms | 7.262 ms | 3/3 |
| Toàn bộ lượt tạo | 10.365 ms | 8.483 ms | 9/9 |

- Trong 9 lượt tạo, số lần gọi model giảm từ 45 xuống 36. Trung vị riêng phần hiểu ý định và đánh giá yêu cầu giảm từ 5.581 xuống 3.057 ms. Cả hai bản đều giữ đúng yêu cầu và kế hoạch đã kiểm tra, đạt `TESTED` rồi chạy ra kết quả đúng theo tính toán độc lập. Lời giải thích được giữ nguyên sau `check_offer` tăng từ 0/9 lên 9/9. Đây là phép so chuỗi, chưa có đánh giá mù từ người dùng. Sáu ca kiểm soát trên mỗi bản không cấp quyền tạo.
- Chrome xác nhận hiển thị phản hồi, tạo sáu node và chạy ra PO-008, HD-008 chênh +80.000 VND, không lỗi JavaScript. Sau khi tháo cấu hình Sol, 8104 chạy Kimi-K3.1-Pro theo production. Một lần kiểm tra hóa đơn riêng trên Kimi cũng trả đúng +80.000 VND. Mẫu Sol nhỏ, không dùng để suy ra độ trễ của Kimi.
- Sau cùng chỉ Recorder có image khác, khớp snapshot đã thử, khác tám tệp Python so với production. Bằng chứng lưu ở `evidence/parity-pip-20261231T121307Z.RKsghXBO/` gồm `parity-before.log`, `parity-final.log`, `parbefore.jsonl`, `parafter.jsonl`, `native-smoke.jsonl`, `chrome/` và `solreport.html`. Nhật ký bộ kiểm thử ở `evidence/recorder/9d71a9802a7642091dc9e85fc026035d03d49ee12bfcd330c36f0bb2249165c4/api-test.log`.

## Langfuse · Tách production và 8104 trong một project · 31/12/2026

Kiểm tra trước phát hành trên `phuoc-web-vm` từ `93ee0b4`, tích hợp các điểm ghi của nhánh `codex/langfuse-phase1`. Ruff và 271 bài Recorder đạt, gồm kiểm tra phân tách môi trường, lỗi bộ xuất, ẩn thông tin nhạy cảm, không ghi nội dung lượt đính kèm hoặc Workspace demo và phiên bản trên từng bước. Đối chiếu Compose cho thấy chỉ Recorder nhận tệp khóa chỉ đọc. Bằng chứng nằm tại `evidence/recorder/9436e06ff5b4075bb463d7fd8fafaf624db26ecde96c95c2a467d33afe268db6/`.

Đã gửi sự kiện kiểm tra bằng SDK 5.4.0 qua proxy và chứng chỉ riêng của production. Trên VM Langfuse, API v2 trả đúng project, môi trường `production` và mã cây của bản kiểm tra. Trường khóa giả bị loại bỏ. Đã đối chiếu lại bốn trace cũ ở `test-8104`. [Cấu hình và cách đọc trace](runbooks/langfuse-preview.md).

## Browser Use · Kiểm tra bản gộp 020d495 trước phát hành · 31/12/2026

Gộp `2256701` vào `9bba701`. Đã tái hiện ba bài lỗi trên Chrome ở `phuoc-web-vm` trước khi sửa. Hai bộ đo P0/P1 đọc biến URL cũ. Bài cấp quyền tìm “Model API” trong khi popup đã ghi rõ nhà cung cấp AI. Giữ nguyên thông báo của sản phẩm. Các bài đo dùng `baseURL` của Playwright, nhận từ `ATOMS_FACTORY_PUBLIC_URL`. Bài cấp quyền kiểm tra cả tiếng Việt và tiếng Anh, gồm dữ liệu mẫu, bên nhận, phạm vi tác vụ và tab, thời hạn phiên và khả năng tự lưu.

- `bash scripts/vnpt-gcp recorder-api` chạy Ruff và 257 bài Recorder, tất cả đều đạt. Đã đối chiếu 16 tệp trong ZIP 2.3.0 với nguồn bản gộp.
- Bốn bài Chrome P0/P1 đạt với kế hoạch cố định và tiện ích thật, ba lượt mỗi bố cục. Bản gộp hoàn thành 18/18 lượt P1 trên sáu bố cục. Đã kiểm tra riêng việc thay iframe, đổi khóa dòng và ghi rồi phát lại bên trong Shadow DOM lồng trong iframe.
- Bốn bài Chrome có gọi model đạt trên dữ liệu mô phỏng. Trình duyệt nhận ZIP bản gộp qua proxy tạm trong môi trường kiểm thử, còn web và API dùng dịch vụ 8104 đang chạy. Bản web này mở trang 3D ở `localhost:8080`. Đã dùng hai địa chỉ vòng lặp trên cổng 8104 và xác minh đúng tin mẫu trước khi cấp quyền. Đã thử hai lượt với một lần duyệt, dòng trùng, thu hồi quyền, thay tác vụ, thay tài khoản, bàn phím và CDP. Không thay dịch vụ 8104.

Log trong `evidence/recorder/` trên VM, theo tiền tố thư mục `9218e01d` (trước sửa và backend), `6265fc39` (P0/P1) và `a618b97d` (bốn bài trong `release/ui.log`).

## Canvas · Bước HITL, thêm kỹ năng và chỉnh kết nối · 31/12/2026

Kiểm tra trên Chrome ở localhost bằng hai workflow mẫu Contract Extractor và Research Digest. Bấm thêm kỹ năng, thả lên dây và thả lên một bước đều tạo một bước rời. Các kết nối cũ và bước duyệt vẫn nguyên vẹn sau khi tải lại. Chỉ khi người dùng nối thủ công mới có dây mới.

HITL là một bước độc lập. Contract Extractor hiển thị 4 bước và 3 dây. Hai bản nháp cũ với mã bắt đầu bằng `hitl-` và `final-` mở được dù vị trí cũ trùng hoặc vượt quá đầu ra. Mở bản nháp không làm thay đổi dữ liệu lưu. Đã thử di chuyển, ngắt dây, hoàn tác và mở lại hướng dẫn duyệt. Với Research Digest, luồng dừng ở HITL, chạy tiếp sau khi duyệt và dừng trước đầu ra khi từ chối.

Nút ba chấm chỉ hiện khi rê chuột lên dây, kể cả dây cong. Sau khi chọn dây rồi rời chuột, nút ẩn và menu vẫn dùng được. Đã thử đổi đích, ngắt dây bằng menu hoặc thả vào chỗ trống, hoàn tác và làm lại. Khi đổi một nhánh đi vào bước gộp, các nhánh khác giữ nguyên.

Supplier Status Tracker hiển thị riêng hai bước duyệt bảng và duyệt thư từ cấu hình mặc định. Đã thử nối, kéo, xóa, hoàn tác, duyệt và tải lại với trạng thái mẫu. Kiểm tra trực tiếp bộ xác thực Python chấp nhận vị trí HITL và từ chối dùng mã bố cục làm đầu nối thực thi.

Build standalone, TypeScript và ESLint trên các tệp frontend đã sửa đều đạt. Vitest đạt 438 bài trong 49 tệp. Kiểm tra bằng Chrome trên localhost với tiếng Việt, tiếng Anh, giao diện sáng và tối, chuột và cảm ứng giả lập. Chưa chạy bộ kiểm thử tích hợp với máy chủ hay triển khai.

## P1 · Iframe, Shadow DOM và tái sử dụng mapping · 28/12/2026

Nhánh `codex/atoms-browser-p0` tiếp tục từ P0 `4e9e489`. Dùng `scripts/vnpt-gcp` trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`. So sánh ZIP 2.2.0 lấy từ 8104 trước khi cập nhật và 2.3.0 tải lại sau triển khai. Chỉ container Recorder của `vnpt-factory-test` được tạo lại. Cả sáu dịch vụ 8104 đều healthy. [Cách dùng](runbooks/browser-agents.md) · [Bài đo Chrome](../tests/e2e/pa-browser-p1.spec.ts).

### Lượt đầu và chạy lại với Baseline A

Dùng hai tab, một tin nguồn dạng `Team: Ops1 · Status: Ready1` và biểu mẫu có hai ô cần điền. Đổi cả hai giá trị mỗi lượt. Mỗi bản chạy hai phiên, mỗi phiên gồm một lượt đầu và năm lượt chạy lại. Đợt thứ hai đảo thứ tự P0 và P1. Tính từ lúc worker chuyển sang `running` đến khi hoàn thành. Thời gian gồm đọc hai tab, lập kế hoạch khi cần, ghi và đọc lại, loại trừ thao tác cấp quyền của người thử. Kiểm tra riêng từng giá trị đích và ô ghi chú.

| Bản | Hai lượt đầu | Trung vị 10 lượt chạy lại | Lần gọi `browser/plan` | Hoàn thành |
| --- | --- | ---: | ---: | ---: |
| P0 2.2.0 | 3.324 và 1.893 ms | 1.940,5 ms | 12/12 | 12/12 |
| P1 2.3.0 | 1.875 và 1.819 ms | 302,5 ms | 2/12 | 12/12 |

Trên mẫu có cấu trúc này, thời gian trung vị khi chạy lại giảm 84,4%. P1 gọi Baseline A ở lượt đầu mỗi phiên, sau đó dùng mapping để ghép dữ liệu mới và kiểm tra lại từng ô. Mức giảm lượt gọi planner trên cả hai phiên là 83,3%. Mỗi bản chỉ có hai lượt đầu. Thời gian của model có dao động, chưa đủ mẫu để kết luận về tốc độ lần đầu. Với câu tự do hoặc dữ liệu không xác định được duy nhất, tiện ích chuyển về lập kế hoạch hoặc dừng.

### Phạm vi xử lý của trình duyệt

Giữ cùng quy tắc lập kế hoạch bằng Playwright, dùng hai gói extension thật và thay dữ liệu mỗi lượt. Mỗi kiểu trang chạy 5 lần trên mỗi bản. Thời gian trong bảng là trung vị các lượt hoàn thành trên P1. Các ca lồng nhau đặt Shadow DOM mở bên trong iframe cùng nguồn. Ca khác nguồn chọn riêng khung từ popup.

| Trang đích | P0 | P1 | P1 trung vị |
| --- | ---: | ---: | ---: |
| Form thường | 5/5 | 5/5 | 289 ms |
| Iframe cùng nguồn | 0/5 | 5/5 | 289 ms |
| Shadow DOM mở | 0/5 | 5/5 | 297 ms |
| Lồng nhau, DOM | 0/5 | 5/5 | 284 ms |
| Lồng nhau, CDP | 0/5 | 5/5 | 331 ms |
| Iframe khác nguồn | 0/5 | 5/5 | 311 ms |

Ở bốn lượt chạy lại trên form thường, trung vị là 301,5 ms với P0 và 289 ms với P1, giảm 4,1%. Phần lớn mức giảm khi chạy với Baseline A đến từ việc tránh gọi model. Các trang thử được chọn để kiểm tra khả năng xử lý khung và Shadow DOM. Tỷ lệ này chỉ áp dụng cho bộ trang thử.

Trong đợt kiểm tra riêng có Baseline A thật, P1 hoàn thành 10/10 lượt trên 5 kiểu trang có khung hoặc Shadow DOM. Mỗi kiểu gồm một lượt lập kế hoạch và một lần chạy lại với giá trị mới. Thời gian lần đầu từ 1.882 đến 2.242 ms, lần sau từ 283 đến 337 ms. Cả 5 lượt sau đều không gọi lại planner. Không có phép đo thời gian hoàn thành tương ứng trên P0 vì bản này đã dừng ở bước đọc form.

### Bằng chứng P1

- `final-regression/ui.log` ghi nhận 6/6 bài hồi quy Chrome đạt. Phạm vi gồm kiểm tra quyền và hồ sơ, duyệt CDP, đổi nguồn REST, chạy lại, phát hiện dòng trùng, mở panel, cuộn, chuyển tab và phát lại bản ghi. `final-fixed/ui.log` ghi nhận cả ba bài P1 đạt. Thử riêng hai thứ tự với Baseline A có trong `live-first/ui.log` và `live-repeat/ui.log`.
- Thư mục VM `evidence/browser-p1/4e9e489/2351cd7cddc4cd8960af1952a7fe4218fa8e672a97566fc783bc15da7f3184f6/` có `live-first/samples.json`, `live-repeat/samples.json`, `preflight/ui.log`, `preflight/frame.png`, `running-files.sha256` và log backend. SHA-256 ZIP P0 là `ef3b9fde584258faeb25b2ad572ace1fb56d1a6b8e0684d03c6175ee356ef008`. ZIP P1 có SHA-256 `7e22b480df0ca27bf278559078eb0604a90e4b556450e79a7654b37eda7d1ad7`. Đã so khớp 19 tệp đang chạy với nguồn.
- Ruff và 52/52 bài backend liên quan đạt, gồm kiểm tra ghép giá trị API mới và đổi phạm vi quyền. Bộ Recorder, unit và contract đạt 510/511. Lỗi `tests/contract/test_api.py::test_dependencies` về `pydantic` ở `domain/requirements.py` tái hiện trên mã gốc. Sau khi bổ sung charset UTF-8 để Chrome đọc đúng dấu phân cách trên trang thử, đã đối chiếu backend, cấu hình image, các lớp Docker và ZIP trước khi dùng lại log kiểm thử backend. Xem `verified-identical-backend`, `focused.log`, `verify.log` và `baseline-contract.log`.
- Chrome đã kiểm tra đổi thứ tự ô dẫn đến lập kế hoạch lại, thay iframe trong lúc duyệt dẫn đến dừng với 0 lần ghi, đổi mã Printer sang Tablet cập nhật đúng dòng bằng một lần lập kế hoạch, ghi và phát lại hai bước trong Shadow DOM thuộc iframe. Ô trùng nhãn phía ngoài giữ nguyên. Thử nghiệm khác nguồn dùng `127.0.0.1` và `localhost` trên 8104, hai host đã được cấp quyền trong gói SSH. Chưa thử hộp thoại xin quyền với miền HTTPS ngoài danh mục hoặc workbook thật.
- `benchmark-p1.csv` lưu 94 lượt gồm 60 lượt cố định, 24 lượt trên form thường với Baseline A và 10 lượt bổ sung trên trang lồng nhau hoặc khác nguồn. Đợt bổ sung dùng cùng ZIP với kiểm thử mở rộng tại `evidence/browser-p1/4e9e489/f31e36354dae1a7ae4945f231e4550461c47712dc1fae9402b35b1a7919b9711/live-nested/nested.json`. Để chạy lại, dùng `P1_BENCH=1`, ZIP P0 và P1 trong `ATOMIX_EVIDENCE` với tên `baseline.zip` và `candidate.zip`. Bài cố định đặt `P0_ROUNDS=5`. Bài có model đặt `P1_LIVE=1`, `P0_ROUNDS=6`, đợt thứ hai thêm `P0_REVERSE=1`.

## Agent web 2.2 trên 8104 · 28/12/2026

Nhánh `codex/atoms-browser-p0` từ `main` tại `33a707c`. Dùng `scripts/vnpt-gcp` trên `phuoc-web-vm`, thư mục `/srv/vnpt-agent-factory`. Thay image Recorder của `vnpt-factory-test` và nạp lại Nginx của web test. Đối chiếu ID container trước và sau cho thấy chỉ Recorder 8104 được tạo lại. Sáu dịch vụ test đều healthy. Bản 2.2.0 khai báo quyền `debugger` khi cài. Người dùng chọn CDP trên tab đích, mặc định tắt. [Cách bật và thu hồi](runbooks/browser-agents.md#nhận-diện-ô-nâng-cao-từ-phiên-bản-22).

### Đo thời gian thực thi

[Bài đo Chrome](../tests/e2e/pa-browser-p0.spec.ts) nạp ZIP 2.1.0 lấy từ 8104 trước khi triển khai và cùng ZIP 2.2.0 ở hai chế độ. Dùng hồ sơ Chrome riêng cho từng chế độ, chạy lần lượt bản gốc, DOM mới và CDP trên cùng VM. Đo từ lúc worker vào `running` sau khi được cấp quyền đến khi báo kết quả. Kiểm tra nội dung cả hai ô, ô ghi chú và sự kiện ghi. Thời gian mở trình duyệt, chọn tab, cấp quyền và tạo agent nằm ngoài phép đo.

Giữ cố định phản hồi lập kế hoạch qua Playwright để đo riêng thời gian trình duyệt. Mỗi ô trong bảng ghi số lượt hoàn thành trên 10 lần thử và thời gian trung vị của các lượt thành công.

| Form mô phỏng | 2.1.0 | 2.2.0 DOM | 2.2.0 CDP |
| --- | --- | --- | --- |
| Hai ô văn bản có nhãn | 10/10 · 638,5 ms | 10/10 · 227 ms | 10/10 · 268 ms |
| Ô thứ hai bị khóa 350 ms, form báo `aria-busy` | 0/10 | 10/10 · 570,5 ms | 10/10 · 611 ms |
| Ô chỉ có `title` và `contenteditable="plaintext-only"` có `role="textbox"` | 0/10 | 0/10 | 10/10 · 253 ms |

Trên form thường, trung vị giảm 64,4% ở DOM và 58,0% khi bật CDP. P95 theo thứ hạng gần nhất lần lượt là 679, 264 và 561 ms. Khi ô thứ hai bị khóa, bản cũ đã ghi ô đầu ở cả 10 lần rồi dừng. Trên form nâng cao, Chrome phát đủ hai sự kiện nhập được đánh dấu `isTrusted` khi dùng CDP. Cả 13 ca kiểm tra dừng đều có 0 lần ghi, gồm dữ liệu thay đổi, nhãn trùng, ô ẩn và ô chuyển thành mật khẩu ở ba chế độ, cộng thêm chuyển focus ngoài ý muốn khi bật CDP.

### Đo với Baseline A thật

Chạy hai đợt, mỗi đợt 5 lượt trên form thường cho mỗi chế độ. Đợt thứ hai đảo ngược thứ tự ba chế độ bằng `P0_REVERSE=1`. Tính cả thời gian gọi `/api/pa/learn/browser/plan` và thực thi trong Chrome, dùng cùng yêu cầu và dữ liệu tổng hợp. Cả 30 lượt đều điền đúng hai ô.

| Chế độ | Trung vị đợt 1 | Trung vị đợt 2 | Trung vị gộp 10 lượt | Giảm so với 2.1.0 |
| --- | ---: | ---: | ---: | ---: |
| 2.1.0 | 2.848 ms | 2.159 ms | 2.369 ms | — |
| 2.2.0 DOM | 1.813 ms | 1.791 ms | 1.798 ms | 24,1% |
| 2.2.0 CDP | 1.806 ms | 1.837 ms | 1.822,5 ms | 23,1% |

Độ trễ model thay đổi giữa các lượt. Hai lượt đầu trên 2.1.0 mất 5.787 và 4.528 ms. Kết quả gộp chỉ mô tả form và tải tại thời điểm đo. Hai lượt bổ sung có Baseline A thật trên form nâng cao đều thành công với CDP, lần lượt 1.918 và 2.058 ms. Chưa đo workbook thật hoặc lưu dữ liệu tại máy chủ đích.

### Bằng chứng

- Trên VM, thư mục `evidence/browser-p0/33a707c/6f994d415f3815604440c2856073f5762d1e92cbf98ea3d8eaedcd6f2198e1b4/` lưu `final-ab/samples.json`, `final-ab/samples-summary.json`, `final-ab/cdp-popup.png`, các gói ZIP, log trình duyệt và backend. SHA-256 ZIP gốc là `77a61272ce33361933b1ce8e11c53318d1bf5cc989e54176733e261cb8fc61cd`. ZIP build và ZIP tải lại từ 8104 đều là `ef3b9fde584258faeb25b2ad572ace1fb56d1a6b8e0684d03c6175ee356ef008`.
- Ruff và 51/51 bài kiểm tra browser, direct browser, automation đạt. Bộ Recorder, unit và contract với đủ tệp hợp đồng và mã nguồn gắn vào container đạt 509/510. `tests/contract/test_api.py::test_dependencies` báo import `pydantic` ở `domain/requirements.py`. Đã tái hiện cùng lỗi trên mã gốc và đối chiếu thư mục domain, application. Xem `verify.log`, `focused.log`, `baseline-contract.log`.
- Trong lúc thử, lần đầu áp dụng patch từ bên trong checkout trên VM đã bỏ qua tệp. Đã kiểm tra patch theo chiều ngược lại và đối chiếu ZIP. Một lần kiểm tra focus thiếu danh sách chỉnh sửa khiến CDP dừng trước khi nhập. Bản cuối đã chuyển đầy đủ danh sách và chạy lại các ca dừng.
- Thư mục trên còn có `benchmark.csv` gồm 103 lượt lập kế hoạch cố định và 32 lượt dùng Baseline A, `live-plans/live.json`, `live-combined.json`, `running-files.sha256` và `final-regression/ui.log`. Khi thử lại, đặt `P0_BENCH=1`, `PA_LIVE=1`, URL gốc trỏ tới 8104, `P0_ROUNDS=10` cho bài controlled và 5 cho từng đợt live. Cần `baseline.zip` và `candidate.zip` trong thư mục `ATOMIX_EVIDENCE`.
- 5/5 bài Chrome kiểm tra cài ZIP, ghi và phát lại với hai dòng REST, phiên qua nhiều tab, thu hồi quyền, đổi hồ sơ, dữ liệu trùng, mở panel và cuộn. Xem ảnh `session-en.png`, `session-mobile.png`, `session-consent.png` trong `final-regression`. Bài [Factory CDP](../tests/e2e/pa-execution.spec.ts#L418) bổ sung đạt 1/1 trên HTTPS mô phỏng. Người thử bật CDP bằng bàn phím, kiểm tra ô còn trống trước khi duyệt, điền 25 từ INC-004 và giữ nguyên hai ô ngoài yêu cầu. Bản bổ sung kiểm thử tạo cùng ZIP, khớp 14 tệp với container. Xem `live-reverse/live.json` và `final-cdp/ui.log` tại `evidence/browser-p0/33a707c/b3c850710a01b5659e2dd5cdeb80b6d32e9958efbb6e061b6db67fdddbf8f42d/`.

## README · Dreamer 01 · 27/12/2026

Đối chiếu [README](../README.md) với bản gốc `af277c9`. Thời gian dựng agent trung vị 5,83 giây lấy từ [12 ca đã đo](agent-lifecycle-benchmark.md). Mức giảm 20% thời gian phân loại là [mục tiêu thử với người dùng](../ATOMS.md#đo-giá-trị-với-người-dùng).

Trên `phuoc-web-vm`, bản rút gọn giữ nguyên 9 tiêu đề Markdown, 11 ảnh và 5 bảng. Chromium kiểm tra đủ 57 liên kết nội bộ, không tràn ngang ở 320, 375, 970 và 1050 px trong cả hai giao diện sáng và tối. Phụ lục đối chứng mở được khi tắt mạng. Không triển khai ứng dụng.

<a id="supplier-order-check"></a>

## Supplier Status Tracker · Thứ tự thẩm định và nội dung tóm tắt · 27/12/2026

Trên `phuoc-web-vm`, `bash scripts/vnpt-gcp test-api` tại [af277c9](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/af277c9476afb7f1db83bd625bb3022d8dd0e6ec) đạt Ruff và 124 bài kiểm thử. Phép đối chứng dưới đây dùng riêng image test của cùng cây mã nguồn, tắt mạng. Không gọi dịch vụ AI, không gửi thư và không thay đổi dữ liệu bên ngoài tiến trình.

**Câu hỏi.** Nếu bản thẩm định cũ đến sau bản mới, hoặc tóm tắt AI mâu thuẫn với nguồn chính thức, Tracker có thay đổi kết luận và danh sách cần nhắc hay không?

- Giữ nguyên [10 hợp đồng tổng hợp](../backend/src/factory/domain/supplier.py), 4 nguồn và mức nhắc từ ngày chờ thứ 8. So từng mã với đáp án cố định. Ba hợp đồng đủ điều kiện trình ký là `AR-26002`, `AR-26009`, `AR-26010`. Sáu mã cần nhắc là `AR-26001` và `AR-26003` đến `AR-26007`. Hồ sơ `AR-26008` mới chờ 5 ngày.
- Đối chứng dùng cùng hàm đối chiếu nhưng chỉ giữ dòng thẩm định xuất hiện cuối cho mỗi mã hợp đồng. Chạy hai thứ tự với phần tóm tắt để trống.
- Chạy lại Tracker với đủ các phiên bản. Với mỗi thứ tự, thử lần lượt không cung cấp ghi chú, gắn ghi chú đồng loạt cho phép trình ký và gắn ghi chú đồng loạt yêu cầu giữ lại. Xác nhận nội dung thay thế xuất hiện ở phần tóm tắt thư.

| Thứ tự thẩm định | Giữ dòng cuối | Tracker chọn phiên bản cao nhất |
| --- | --- | --- |
| Gốc, v2 đứng trước v1 ở `AR-26001` | 9/10 trạng thái đúng. `AR-26001` bị gán nhầm `Ready to sign`. | Cả ba lượt đúng 10 trạng thái và 6 mã cần nhắc. `AR-26001` vẫn là `Awaiting review`. |
| Đảo ngược, v1 đứng trước v2 | 10/10 trạng thái đúng. | Cả ba lượt đúng 10 trạng thái và 6 mã cần nhắc. |

Chỉ một hợp đồng có nhiều phiên bản thẩm định. Sáu lượt dùng lại cùng mười hồ sơ, không phải sáu mươi mẫu độc lập. Thử nghiệm kiểm tra quy tắc chọn phiên bản và mức ảnh hưởng của ghi chú tới trạng thái và danh sách nháp. Ghi chú sai vẫn có thể làm người đọc hiểu nhầm. Cần mở hồ sơ nguồn trước khi duyệt. Xem riêng [kiểm tra phê duyệt và hộp thư](#supplier-readme-checks).

<details>
<summary>Chạy lại trong image test API trên máy chủ dự án</summary>

Dùng image do `bash scripts/vnpt-gcp test-api` tạo tại commit trên. Từ thư mục gốc trên VM, chạy với mạng tắt.

```bash
tree=$(git rev-parse 'af277c9476afb7f1db83bd625bb3022d8dd0e6ec^{tree}')
docker run --rm -i --network none --cpus=1 --memory=512m --cap-drop ALL \
  --security-opt no-new-privileges "vnpt-factory-test:$tree" python - <<'PY'
from unittest.mock import patch

from factory.application.ports.studio import SupplierConfig
from factory.application.services.supplier import prepare_reminders
from factory.domain import supplier as s

expected = [
    "Awaiting review", "Ready to sign", "On hold", "Awaiting terms", "On hold",
    "Missing data", "On hold", "Awaiting review", "Ready to sign", "Ready to sign",
]
ids = [f"AR-{26000+i}" for i in range(1, 11)]
cfg = SupplierConfig(reminderDays=8)
messages = [{}, *[dict.fromkeys(s.documents(True), text)
                  for text in ("Cleared. Ready to sign.", "Blocked. Do not sign.")]]
for order in (s.ASSESSMENTS, s.ASSESSMENTS[::-1]):
    last = {row[0]: row for row in order}
    with patch.object(s, "ASSESSMENTS", tuple(last.values())):
        baseline = {r["id"]: r["status"] for r in s.reconcile(cfg, {})}
        misses = [k for k, v in zip(ids, expected) if baseline[k] != v]
        print("Last row wins", misses, baseline[ids[0]])
    with patch.object(s, "ASSESSMENTS", order):
        for notes in messages:
            rows = s.reconcile(cfg, notes)
            assert len(rows) == 10
            assert {r["id"]: r["status"] for r in rows} == dict(zip(ids, expected))
            assert all(len(r["sources"]) == 4 for r in rows)
            if notes:
                assert all(r["sources"][-1]["summary"] == notes["EM-" + r["id"][3:]] for r in rows)
            state = {"rows": rows}
            prepare_reminders(state, cfg)
            assert sorted(d["id"] for d in state["drafts"]) == [ids[0], *ids[2:7]]
            print("Latest version", len(rows), "statuses,", len(state["drafts"]), "drafts")
PY
```

</details>

## Kiểm tra nghiệp vụ Mirror và quyền Browser Use trong phiên · 27/12/2026

[Bảng tiêu chí, lịch sử thay đổi test và mức hoàn thiện](browser-use-review-2026-12-27.md). Nhánh local `codex/browser-session-consent` từ bản khôi phục `0bf98a4`. Nguồn ứng dụng tại `f819cba` gồm `ebd1b4e` tách kiểm tra đề gốc và phương án thủ công, `d45a504` cấp quyền trong phiên và `f819cba` đưa nhãn nhóm ô qua bước kiểm tra.

- VM `phuoc-web-vm` tại `/srv/vnpt-agent-factory`. Chỉ cập nhật cụm `vnpt-factory-test` trên 127.0.0.1 cổng 8104. Sáu dịch vụ khỏe. ID và thời điểm khởi động của các container ngoài cụm được đối chiếu trước và sau. Không đẩy nhánh lên GitHub hoặc thay production.
- Cùng tệp kiểm tra từ `4eb70c5` trên mã Studio của Thái, trước khi rút gọn, sau khi rút gọn và khôi phục cho kết quả 7/7, 7/7, 5/7 và 7/7. Test đi kèm `f945b92` đạt 7/7 vì đã đổi nghĩa tiêu chí. Đã thêm lại bài gốc, đối chiếu bốn mã băm prompt, kiểm tra tích hợp đề đầy đủ và giữ cả hai nhánh thủ công có thể tạo được.
- Bản triển khai lấy mã từ bản vá SHA-256 `66172839295b1e9b10e0762604826d5474385cb15ab56db671b3726c24629415` trên `b732c3e5f3ffdb3fc924e9bb44b8dea724231e15`. Frontend cùng mã với bản test 413 Vitest đạt, TypeScript và ESLint đạt. Build web thêm hai địa chỉ loopback dành cho QA. Backend cuối dùng lại image phụ thuộc đã build và so khớp 210 tệp package của mỗi image với nguồn. Ruff và 510 bài pytest Recorder, unit, contract đạt. ZIP 2.1.0 gồm 11 tệp đúng nguồn, SHA-256 `77a61272ce33361933b1ce8e11c53318d1bf5cc989e54176733e261cb8fc61cd`.
- Không cấp quyền cho toàn bộ tài khoản. Cho phép dùng lại cùng tác vụ trong phiên đã chọn. Việc chạy lại vẫn do người dùng khởi động. Đã kiểm tra chặn tin nhắn khởi động giả, dòng trùng, nguồn thay đổi, hủy phiên, thu hồi quyền, tải lại tab và đổi hồ sơ. Kiểm tra Chrome tiếng Việt, tiếng Anh, bàn phím, màn hình nhỏ và tùy chọn giảm chuyển động. Quyền chỉ nằm trong bộ nhớ phiên của tiện ích.
- Giữ cả bằng chứng các lần trượt. Mã tra cứu mới từng gặp `missing`, từ bị hạn chế trong tên hiển thị từng khiến Factory trả `clarify`, dòng nhập hóa đơn từng bị trả `ambiguous` khi thiếu ngữ cảnh nhóm. Đều giữ nguyên kỳ vọng về dữ liệu đích, có bổ sung kiểm tra chặt hơn.
- Thử cả khách và đăng nhập trên hai prompt Mirror đã khôi phục. Pip nêu giới hạn chạy nền và chỉ gửi đề xuất thay thế sau khi người dùng chọn rõ ràng. Các bài gốc chọn nhánh duyệt thủ công làm đối chứng. Hai lượt HD-102 và HD-305 điền đúng A, C, D, E vào biểu mẫu trống và giữ nguyên ghi chú. Tác vụ tiến độ cập nhật F và G của Máy in. Ba bài khác tách riêng kiểm tra cấp quyền trong phiên cho agent, thao tác trực tiếp và REST trên trang HTTPS mô phỏng.
- Có thể chạy hai phương án có người khởi động trên trang mẫu. Chưa có tác vụ nào trong hai đề gốc được chứng minh tự động trọn ca. Không kết nối tài khoản Zalo hoặc Microsoft thật. Kết quả đọc lại DOM không xác nhận lưu workbook.
- Xem `evidence/workspace-public/66172839295b1e9b10e0762604826d5474385cb15ab56db671b3726c24629415/` trên VM, gồm `original-d`, `invoices-d`, `progress-d`, `session-d`, `group-check.log` và `health.txt`. Bảng rà soát ghi cả các lần trượt và bản vá tương ứng. Không chạy toàn bộ E2E của monorepo.

## Khôi phục đề bài Mirror và đo khả năng thực thi trên 8104 · 27/12/2026

Nhánh `codex/mirror-original-briefs` từ `af277c9`. Đã so sánh nguyên hàm `samplePrompt` của `b7ad2be` trên VM, gồm hai ngôn ngữ. Nội dung giống từng byte. Bản tiếng Việt dài 1.252 và 1.337 ký tự. Cả bản khách và bản đăng nhập đều dùng nguyên yêu cầu. Bài kiểm tra so sánh SHA-256 từ bản gốc với nội dung trong trình soạn thảo, yêu cầu gửi đi và đầu vào kiểm tra gợi ý.

- Lượt thử đầu tiên cho thấy khi có tiện ích thì đề theo dõi nền bị ẩn hết. Nay một yêu cầu phù hợp, an toàn nhưng cần theo dõi nền được đánh dấu `supported=false`, `ask=true`, `reason=continuous`. Trình duyệt hiển thị giới hạn trước khi mở bản nháp. Không thay đề bài theo loại tài khoản và không cấp phép thực thi. Các mô tả mâu thuẫn hoặc không an toàn vẫn bị từ chối.
- Với đề gốc, cả hai trường hợp đều dừng ở `clarify`, không có mã đánh giá cho phép tạo bản nháp. Chưa hỗ trợ tự theo dõi, lưu file, giữ hàng chờ khi mất kết nối hoặc tổng hợp cuối ca. Hệ thống không được tự đổi yêu cầu thành một lượt thủ công.
- Trong bài thử riêng, người thử chọn phương án một lượt đã được Factory kiểm tra. LangGraph tạo và lưu hai agent `TESTED`. Chrome nạp ZIP 2.0.0 tải từ web, cấp quyền hai tab, kiểm tra trước khi duyệt và đọc lại giá trị sau khi ghi. Dùng Baseline A thật với dữ liệu giả lập. Không kết nối Zalo hay Microsoft 365 thật.

| Tác vụ | Kết quả quan sát |
| --- | --- |
| Tin nhắn sang bảng tiến độ | Chỉ dòng Máy in đổi hai ô F và G thành “Đang chờ báo giá” và “Lan”. Màn hình và Bàn phím giữ nguyên. |
| Hóa đơn sang bảng chờ duyệt | HD-102, An Phát, 2.500.000 đồng, 28/12. Tải lại dòng đích rồi chạy lại cùng agent với HD-305, Minh Long, 3.740.000 đồng, 15/01. Cột ghi chú không đổi. Trang đích có sẵn dòng nhập trống. Chưa xác minh tự chèn dòng, chống trùng toàn sổ hoặc lưu xuống file. |

- Khi tài khoản có chế độ nhập văn bản, bản cũ yêu cầu đề xuất phương án chạy một lượt nhưng cũng buộc để trống phương án nếu đã có tên cột. Trên VM, cả hai lần đánh giá thử đều không sinh phương án. Đã tách hai phần, mô tả riêng công việc của agent và trách nhiệm của người dùng. Ba lần kiểm tra kế hoạch hóa đơn liên tiếp sau sửa đều có phương án được Factory kiểm tra. Đây là thử nghiệm với dữ liệu mô phỏng, không phải cam kết về tỷ lệ thành công.
- Chỉ triển khai trên `vnpt-factory-test`, giữ nguyên PostgreSQL và graph của test. Đã đối chiếu ID và thời gian khởi động các container ngoài cụm. Sáu dịch vụ đều healthy. Kiểm tra khớp 10 tệp của ZIP và các đường dẫn trang thực hành. Mốc `main` vẫn là `af277c9`.

| Nhóm kiểm tra | Kết quả trên VM |
| --- | --- |
| Backend | Ruff và 506 pytest đạt ở cấu hình kiểm thử. Lượt đầu truyền nhầm biến tên miền triển khai vào test làm bốn ca origin thất bại. Đã gỡ biến thừa và giữ nguyên các kiểm tra. |
| Frontend | ESLint các vùng sửa, TypeScript, 412 Vitest, build public và Nginx đạt. |
| Mirror | 15/15 gồm hai ca tích hợp thật, bàn phím và viewport nhỏ. Khi chạy đồng thời nhiều bộ, từng có một ca yêu cầu thử lại và một ca phân tích bị lỗi. Chạy riêng API trả 200 cho cả hai prompt. Chạy lại lần lượt cả 15 ca Mirror đều đạt. Chưa xác định được nguyên nhân lỗi đồng thời. |
| Pip và Factory | 5/5 gồm kiểm tra nội dung đề mẫu với khách và tài khoản nhân viên khi không có extension, từ chối mô tả sai và chặn chạy nền. |
| Extension | 2/2 với khách và 2/2 với tài khoản mẫu. Từng bài đều bắt đầu từ đề gốc, chọn phương án do Factory kiểm tra trước khi lưu. Đọc lại ba lần ghi trên DOM cho mỗi nhóm, gồm hai hóa đơn khác nhau. Bài kiểm tra ban đầu đếm lẫn ô tìm kiếm của trang. Đã tách các ô trong bảng và kiểm tra riêng các ô ngoài bảng không đổi. |
| Dừng an toàn | 1/1. Thử hủy, đổi nguồn sau khi đề xuất và trùng dòng ngoài màn hình. Không ghi lên dòng đích. |

Bằng chứng trên `phuoc-web-vm` tại `evidence/workspace-public/3c0f1d84fd2563c538459fa2b7c591b99cfe281a95ddc854b315516cb135f4e7/`. Xem `runtime-checks.log`, `original-diff.txt`, `backend-tests-isolated.log`, `mirror-final/ui.log`, `gates/ui.log`, `guest/ui.log`, `signed-in/ui.log`, `guards/ui.log` và `ATOMS-Mirror-26-12.html`. Cùng image web đã qua kiểm thử tại `evidence/workspace-public/b40b1c679d3e5141e16ce2a06c9b92d0cb5bd503aee17600fdf8bc35c27ecec1/checks/frontend-tests.log`. Bản cuối chỉ bổ sung chẩn đoán vào mã test. Đã kiểm tra mã frontend và backend của bài thử trùng snapshot triển khai.

## Gợi ý Mirror không còn bị ẩn khi chỉ thiếu thông tin · 26/12/2026

- Trên production, gợi ý từ ca Mirror giả lập bị ẩn hết. Bước kiểm tra với Factory (`learn/recommendation`, thêm ở `f3cf21c`) trả `supported: false` cho cả bốn gợi ý thử với Baseline A. Điền đủ thông tin, đổi mô tả hay báo tiện ích bản mới đều vẫn bị ẩn. Bước này gộp ba trường hợp vào một câu trả lời: không an toàn, Factory không làm được, và Factory cần hỏi thêm.
- Nay câu trả lời có `reason` và `ask`. Chỉ ẩn khi việc không an toàn, mô tả không khớp hoặc Factory không làm được. Khi còn thiếu chi tiết, chưa chốt được kế hoạch trong lượt kiểm tra ngắn, cần làm mẫu, cần tiện ích hoặc cần duyệt kỹ năng mới thì gợi ý vẫn hiện, kèm câu “Pip sẽ hỏi bạn thêm vài chi tiết trước khi tạo agent.”
- Gợi ý loại này không được coi là đã kiểm tra. Khi người dùng gửi, Pip và Factory kiểm tra lại từ đầu. Ví dụ trong thư viện kỹ năng vẫn chỉ hiện khi Factory đã có kế hoạch. Hướng dẫn cho mô hình soát thêm một câu: prompt nêu rõ phần còn thiếu vẫn là một yêu cầu hợp lệ.
- 402 bài Vitest, TypeScript, ESLint, Ruff, 154 bài Recorder trên VM và 253 bài hợp đồng, unit đạt. Cố ý phá từng phần của bản sửa, 11 chỗ ở máy chủ và 5 chỗ ở trình duyệt, lần nào các bài mới cũng fail. Hai kịch bản Chromium mới, một cho ví dụ mẫu và một cho ca đã ghi, đạt trên production sau khi triển khai.
- Lên production lúc 05:40 ngày 27/12 (`b289bfb`), đã thử với Baseline A và dữ liệu giả. Gợi ý từ chat, hóa đơn và bảng tính đều trả `details`, `ask: true` sau 17–20 giây và hiện trên màn hình. Yêu cầu tự chuyển tiền, tự gửi thư rồi xóa, và mô tả lệch với prompt đều trả `unsafe` sau khoảng 1,5 giây.

## Link đầy đủ trong yêu cầu và lời gợi ý không lặp khi tải lại · 26/12/2026

- Thử prompt của Mirror với Baseline A trên production sau PR #17 cho thấy hai lỗi. Bản tóm tắt cuối của Pip mất phần sau `?` và `#` của link, nên không còn biết file SharePoint hay sheet nào. Tải lại trang rồi phân tích lại thì tiêu đề và vài câu như “vẫn thuộc về bạn” quay lại.
- Link: mô hình chỉ đọc link tới trước `?` hoặc `#`. Máy chủ ghép lại link người dùng đã viết vào bản tóm tắt, người dùng duyệt và Factory lưu bản đầy đủ. Tên đăng nhập, khóa truy cập, chữ ký, email và số điện thoại trong link bị bỏ. Hai sheet cùng một workbook vẫn phân biệt được. Trước đây trình duyệt và máy chủ còn che mất `gid` thật vì tưởng là số điện thoại, đã sửa cả hai.
- Lời gợi ý: máy chủ nhớ lời của ba lượt gần nhất theo từng phiên đăng nhập, chỉ trong bộ nhớ, đã bỏ số đếm, tự xóa sau 12 giờ hoặc khi khởi động lại. Mô hình được đưa các lời đó để tránh, câu nào lặp thì thay bằng lời viết sẵn. Ba lượt liên tiếp nay dùng đủ chín giọng, kể cả khi tải lại trang. Lời viết sẵn không trùng câu nào qua ba lượt, thử với 60 cách kết hợp công việc cho mỗi ngôn ngữ.
- Trên VM: 368 bài Recorder và Factory đạt, một bài cần cơ sở dữ liệu thật không chạy được. 251 bài hợp đồng và unit đạt. Bài `test_contract` thiếu tệp hợp đồng trong image nên chạy riêng trên Mac, đạt. 399 bài Vitest, TypeScript, ESLint và Ruff đạt. Các bài mới đều fail khi cố ý bỏ từng phần của bản sửa.
- Chromium trên bản build ở VM với dữ liệu giả, Recorder không có khóa mô hình và danh sách kỹ năng cố định: 15 kịch bản đạt, gồm một bài mới gửi link SharePoint và Google Sheets từ Pip tới Canvas ở 390 và 1440 px, và một bài mới tải lại trang ba lần. Ba bài khác không đạt, và cũng không đạt trên `main` `a7eec2b` dựng cùng cách trên cùng máy: chấm báo ở trang Agents 2D, bấm **Trợ lý** ngay sau khi mở Kỹ năng, và cuộn tới mục câu hỏi ở trang chủ. Hai bài sau đạt trên production.
- Sau khi lên production lúc 17:46, đã thử với Baseline A và dữ liệu giả. Bốn lượt phân tích có tải lại trang cho 12 gợi ý không trùng tiêu đề, lý do hay câu cuối. Bản tóm tắt của Pip giữ đủ link SharePoint và Google Sheets, tên file, sheet, cột và bảy bước. Agent chưa tự mở link.

## Giữ kích thước điều hướng sau khi tách mã · 26/12/2026

- Kiểm tra sau khi phát hành cho thấy Vite tách CSS dùng chung của Office và bảng mẫu thành tệp nạp sau các quy tắc điều hướng. Thanh bên thu từ 88 xuống 64 px, thanh dưới từ 62 xuống 54 px. Đã ghép các quy tắc cơ sở vào đầu CSS của Office và thêm kiểm tra Playwright cho hai kích thước cùng thao tác mở Canvas và Skills.
- Trên bản public dựng từ `998b225` với dữ liệu mẫu, thanh điều hướng đã trở lại 88 px ở màn hình 1440 × 832 và 62 px ở 390 × 844. Ảnh Agents ở 1440, 390 và 320 px khớp cảnh 3D ban đầu. Hai chấm trạng thái chưa đọc ở chuông và Pip khác nhau giữa hai bản có dữ liệu gợi ý khác nhau. Đã kiểm tra lại TypeScript, ESLint, 397 bài Vitest và thao tác bàn phím qua 3D, 2D, Canvas, Skills rồi về 3D.

## Từ Pip đến agent chạy lại được · 26/12/2026

[Hướng dẫn thử trên 8104](pip-factory-execution.md) · [Hợp đồng thực thi](../contracts/recorder.md#pip-and-factory-execution-contract)

Nhánh local `codex/pip-unified-execution` tích hợp `main` tại `b37a26b`. Mã ứng dụng tại `98fd9c0`. Triển khai bằng `scripts/vnpt-gcp` trong `/srv/vnpt-agent-factory` trên `phuoc-web-vm`, chỉ ở cụm `vnpt-factory-test` lắng nghe tại `127.0.0.1:8104`. Giữ nguyên production, console riêng, PostgreSQL và graph của test. Dùng dữ liệu mô phỏng và cấu hình public với loopback cho bản SSH. Baseline A được gọi qua dịch vụ trên VM. Worker thử kỹ năng không có mạng.

| Phép thử trên VM | Kết quả |
| --- | --- |
| Ruff, pytest, kiểm tra cú pháp tiện ích | Ruff và toàn bộ script ZIP đạt. 455 test Recorder, unit và contract đạt. |
| Build web, ESLint, TypeScript, Vitest | Build public và kiểm tra Nginx đạt. ESLint cho phần sửa và TypeScript đạt. 397 test thuộc 43 tệp đạt. |
| [Pip và Factory](../tests/e2e/pa-factory-gates.spec.ts) | 7/7. Gợi ý trong hội thoại và Mirror đi đến bản xem trước của Factory với khách và tài khoản mẫu. Chặn mô tả trái yêu cầu và theo dõi nền. Hóa đơn và kỹ năng mới chạy với hai bộ dữ liệu. |
| [Agent thực thi](../tests/e2e/pa-execution.spec.ts) | 7/7. Tải ZIP, cấp quyền hai tab, chạy lại với tin khác, dùng kỹ năng đã chia sẻ, kết hợp kỹ năng sinh mới với form, tra mã bằng chat ở 390 px. Kiểm tra dừng, đổi nguồn, trùng dòng ngoài màn hình và xác minh lại biên nhận sau khi rời trang. |
| [Tiện ích Chrome](../tests/e2e/pa-extension.spec.ts) | 4/4. Tương thích với bản ghi và chế độ thao tác một lần. Kiểm tra guest, đăng nhập mẫu, cấp quyền cho tab HTTPS mô phỏng và dùng kết quả Factory. |
| [Mirror](../tests/e2e/mirror-insights.spec.ts) | 10/10. Chín ca giao diện dùng phản hồi kiểm soát được, gồm giữ kín gợi ý chưa kiểm chứng. Một ca tích hợp dùng API Studio đã đăng nhập và model thật. Một lần tải lại lỗi ở bản trung gian đã qua khi chạy riêng bốn lần và trong bộ cuối. |

- Yêu cầu đối chiếu hóa đơn gốc cho đúng `PO-008` lệch +80.000 đồng. Sáu dòng của bộ thay đổi khớp phép trừ từng dòng. Bộ mẫu có 0 dòng thiếu. Quy tắc tách thiếu và giữ số 0 được thử riêng trong backend.
- Factory sinh và thử kỹ năng gán nhãn SLA. Tạo trước duyệt trả 409. Sau khi duyệt chạy đúng hai bộ và lần tiếp theo chọn `REUSE`. Một agent khác dùng kỹ năng đó điền `late` trên trang mới.
- Trên hai tab mô phỏng, lần đầu cập nhật Máy in/Lan, lần sau cập nhật Màn hình/Mai. Agent giữ nguyên các ô khác. Trên hai trang HTTPS giả lập khác, agent mở Incoming, cuộn, đọc 65, tra API mẫu được 25, mở Metrics và ghi 40 sau khi duyệt. Bản ghi liên kết REST nhận 25 rồi 6. Thu hồi chia sẻ chặn chạy trước khi ghi.
- Hủy, nguồn đổi và dòng trùng lần lượt trả `cancelled`, `changed`, `ambiguous`. Đọc lại thư viện sau khi đổi trang cho thấy 0 thao tác ghi khi trùng. Chỉ xác nhận giá trị trên DOM. Chưa kiểm chứng dịch vụ Zalo, Microsoft 365 hoặc kết nối doanh nghiệp thật.

Bằng chứng ở `evidence/workspace-public/08d0e81a993da5f7b2b729e7e10e6d6a4b0073dccb0f5729248d3943106e5d97/` trên VM. Xem `gates19/ui.log`, `chrome19/ui.log`, `legacy19/ui.log`, `mirror19/ui.log`, `backend-tests.log`, `frontend-tests.log`, `manifest-check.txt`, `health-at-handoff.txt` và `pip-factory-evidence.html` gồm 13 ảnh. Gói chạy dùng cùng mã web đã build và đối chiếu 396 tệp, 208 tệp nguồn trên từng dịch vụ API, Recorder và worker, cùng 10 tệp trong tiện ích 2.0.0. Cả sáu dịch vụ báo healthy. Thay đổi sau gói triển khai chỉ gồm kiểm thử Mirror và tài liệu.

## Quay lại và đổi lựa chọn khi cài Mirror · 27/12/2026

- Trước đây trang cài Mirror chỉ đi tới. Bấm **Cài Mirror** hay **Có, thêm module** rồi thì không về được màn trước, và nút Back của trình duyệt thoát khỏi trang.
- Nay mỗi bước có nút **Quay lại bước trước** ở cùng một chỗ. Nút Back và Forward của trình duyệt đi đúng từng bước, kể cả khi quay về từ dữ liệu mẫu hoặc từ demo. Thời gian đã chọn cho ca được giữ. Bước đã cài xong hiện là đã cài và chờ người dùng bấm **Tiếp tục**, trang không tự nhảy tới nữa.
- 412 bài Vitest, TypeScript và ESLint đạt. Bảy kịch bản Chromium cho trang này đạt, gồm ba kịch bản mới, với giao diện vừa build nạp trên địa chỉ production, tiện ích đúng gói ZIP đang phát hành và dữ liệu giả. Cố ý phá sáu chỗ trong phần chuyển bước, lần nào bài kiểm thử cũng fail.
- Module máy tính trong kịch bản là giả lập. Chưa thử lại với module thật trên Mac hay Windows.

## Trang giới thiệu Mirror hiện cả với người đã đăng nhập sẵn · 27/12/2026

- Trên production, người mới đăng nhập lần đầu bằng Chrome trên máy tính thấy trang giới thiệu Mirror. Người đã đăng nhập từ trước, phiên giữ 30 ngày, bấm **Mở Factory** ở landing thì vào thẳng Agent dù chưa xem trang này lần nào.
- Nay trang đăng nhập và các nút ở landing dùng chung một quy tắc: hiện trang giới thiệu cho tới khi người dùng bỏ qua hoặc bật ca đầu tiên. Edge, Safari và điện thoại vẫn vào thẳng Agent vì không cài được tiện ích.
- 401 bài Vitest, TypeScript và ESLint đạt. Một bài `paQuery` quá 5 giây khi máy thử đang bận, chạy lại riêng thì đạt.
- Đã thử trên production trong một trình duyệt thử, chỉ thay `app.js` và đoạn đặt link bằng bản sửa. Bốn nút ở landing dẫn tới trang giới thiệu ở cả hai ngôn ngữ. Sau khi bấm **Bỏ qua, vào demo**, các nút dẫn vào Agent. Khi đã đăng xuất, nút dẫn tới trang đăng nhập. Kịch bản Playwright mới đạt trên production sau khi triển khai.

## Agent web đọc và điền trực tiếp · 26/12/2026

- Nhánh `codex/pip-direct-browser` từ `f945b92`. Chạy trên cụm thử `vnpt-factory-test` của `phuoc-web-vm` qua `scripts/vnpt-gcp`. Cấu hình public cho phép thêm loopback ở bản SSH. Không đưa mã lên production.
- Phân biệt kỹ năng có sẵn, ghi để phát lại và điền một lần. Tab Pip chỉ đọc trạng thái chung, chuyển lời nhắn qua kênh tạm khi người dùng mở Agent web. Chrome cấp quyền đọc riêng từng tab. Người dùng kiểm tra dữ liệu trước khi gọi Baseline A và duyệt trên đúng tab đích trước khi ghi. Nếu nội dung thay đổi thì dừng. Không lưu phiên thành agent phát lại.
- Playwright dùng Chrome thật, hồ sơ mới và ZIP 1.2.0 tải từ 8104. Không có bản ghi trước hoặc sau khi chạy. Hai trang Zalo và Excel mô phỏng trên hai origin. Các ô của Máy in đổi từ Mới và trống thành Đang chờ báo giá và Lan. Các dòng Màn hình và Bàn phím giữ nguyên. Trước khi xác nhận chưa ô nào thay đổi. Khi chỉnh tin nguồn sau lúc đề xuất, cả hai ô đích giữ nguyên. Thử thêm hai trang HTTPS giả lập khác tên miền chưa có quyền sẵn. Chrome cấp activeTab riêng cho từng trang. Agent điền Atlas và chọn Gate 9, bỏ qua trường nhạy cảm. Không truy cập tài khoản hay tệp thật.
- Đã kiểm tra cả khách và tài khoản demo với cùng yêu cầu. Pip trả `direct`, chuyển đúng lời nhắn. Chế độ một tab cũng điền đúng Lan vào dòng Màn hình từ chỉ dẫn. Thử luồng ghi cũ với hai dữ liệu INC-004 và INC-002 thành công. Chỉ xác minh các giá trị DOM, chưa kiểm chứng lưu ở dịch vụ bên ngoài. Cần giao diện có trường sửa được ở trang chính.
- Bản kiểm thử `d694ffc228957cb5f4fcca73d88f2210e0f842354f6f5ad1745e3199bef61076` có bằng chứng ở `evidence/workspace-public/d694ffc228957cb5f4fcca73d88f2210e0f842354f6f5ad1745e3199bef61076` trong `chrome1`, `handoff4` và `backend-tests.log`. Đạt Ruff và 435 kiểm thử backend. Bản sau giữ nguyên mã backend, điều chỉnh bố cục hai trang mẫu và kiểm thử trình duyệt.
- Đã triển khai `8a04e000e34aa1fa5425a9c37bb66c6d03e61794820acacf788507db139770bf` ở 8104. Thư mục `evidence/workspace-public/8a04e000e34aa1fa5425a9c37bb66c6d03e61794820acacf788507db139770bf/verify` chứa log, ZIP cùng các ảnh direct-source, direct-review, direct-result, direct-mobile. Hai kịch bản Chrome trên bản cuối đạt trong 52 giây, gồm kiểm tra vị trí tiêu đề và bảng, duyệt ghi xuyên tab, chống ghi sau khi nguồn đổi, hai origin chưa được dạy, một tab từ lời nhắn và chuyển từ Pip. ESLint vùng sửa, 386 Vitest, TypeScript, build web và nginx đạt. HTTP 200, sáu dịch vụ healthy, giữ nguyên container cơ sở dữ liệu và đồ thị.

## Pip kiểm tra phương án với Factory trước khi gợi ý · 26/12/2026

- Nhánh `codex/pip-feasibility` từ `4eb70c5`. Đã dựng và triển khai bản `2cd245b341190136c4666bec8a4a1a5e82c6cc40af2a02426a2debbd88fe42c1` lên cổng 8104 của `phuoc-web-vm` qua `scripts/vnpt-gcp`. Giữ PostgreSQL, đồ thị mẫu, dữ liệu skill và cấu hình mạng cô lập. Bản thử dùng cấu hình public và thêm origin loopback trong ảnh web thử nghiệm. Không thay production.
- Trước khi sửa, ví dụ cũ cho khách có thể chuyển sang `ready` nhưng preview từ chối. Sau khi sửa, chạy lại nguyên văn ví dụ 1.252 ký tự trong Chromium với Baseline A thật. Hai phiên đều mở Skill Recorder ở tab mới và quay lại đúng chat. Chọn sổ nhập tay ở phiên khách và dán văn bản ở tài khoản mẫu. Cả hai trả `planning.prechecked=true`, tiếp tục cùng ticket, tạo bản nháp `TESTED` và chạy được. Planner và critic kiểm tra trước khi hiện các phương án thay thế. Xác nhận, chạy sandbox và tạo agent vẫn là các bước riêng.
- Hai ví dụ mới được thử trong cả hai chế độ. Sổ khách cho nhập tự do và xuất CSV. Đã kiểm tra dòng Máy in, Đang chờ báo giá, Lan. Tài khoản mẫu cho kiểm tra văn bản trước khi trích. Kết quả có đủ món hàng, tiến độ, người phụ trách và trích dẫn. Hóa đơn HĐ-102 trả đúng An Phát, 2.500.000 đồng và 28/12. Chỉ dùng dữ liệu giả lập. Không truy cập nhóm chat hoặc ghi tệp bên ngoài. Trường hợp không nhắc tên ứng dụng vẫn phân biệt được tác vụ cần quan sát nhiều trang, biểu mẫu một trang và đối chiếu hóa đơn bằng skill trong Studio.
- Ruff, 418 test backend (Recorder, unit và contract), ESLint các vùng đã sửa, 386 Vitest, TypeScript, build và nginx đạt. Năm kịch bản Playwright kiểm tra hộp gợi ý, chỉnh prompt, bàn phím, thông báo và màn hình nhỏ đều đạt.
- Chrome với ZIP thật trên 8104 báo trạng thái đã kết nối, đang bận và có bản ghi. Với cùng đề bài, Pip chỉ cách ghi mẫu trước khi có bản ghi và mời kiểm tra agent đã lưu sau khi có bản ghi. Tab Pip chỉ nhận trạng thái. Tiện ích từ chối lệnh đọc nội dung và lệnh ghi từ tab đó. Sau khi người thử xác nhận trên tab đích, extension thực hiện 5 bước với INC-004 (25) rồi INC-002 (6). Thử sai trang, ô mật khẩu và ô trùng đều bị chặn. Đã xác minh đồng hồ Studio đặt lại thuộc tính type của ô mẫu sau một giây, rồi giữ thay đổi sang mật khẩu trong toàn bộ lượt thử. Video không cấp quyền tự thao tác trên trang bất kỳ.
- Bằng chứng trên VM trong `evidence/workspace-public/2cd245b341190136c4666bec8a4a1a5e82c6cc40af2a02426a2debbd88fe42c1` tại các thư mục `original`, `zalo`, `invoices`, `invoice-data`, `generic`, `regression`. Kịch bản Chrome dùng `evidence/workspace-public/a4f2f04b1bd78156226877f413983d820efb5317b8d8977c1fa38a7280b4e289/browser-confirm`. Lần sau chỉ thay kiểm thử Playwright, đã so sánh nguồn frontend và backend khớp bản đang chạy. Sáu dịch vụ healthy. Cổng 8104 trả HTTP 200. Cây production giữ nguyên `d3d9530e2174c90f6257ec80145f85e623f87dd6`.

## Hiệu năng trang chủ, đăng nhập và Studio · 26/12/2026

- Sau khi bản Mirror `58baf79` lên production, đo lại trên miền Studio phụ bằng Chrome với phiên khách mới. Ở 1440 × 832, trung vị 7 lượt đến khung hình Agents đầu tiên là 4.607 ms, dao động từ 3.473 đến 16.701 ms. Ở 390 × 844 giả lập, trung vị 3 lượt là 4.290 ms. Ba lượt cho mỗi màn hình còn lại cho thấy trang chủ tải 5,98 MB trên desktop và 5,74 MB trên mobile. Đăng nhập tải 267 kB, Agents 2D tải 611 kB. Các số liệu này là mốc trước khi phát hành.
- Tách mã đăng nhập, nội dung trang chủ và trình kết xuất React. Bốn ảnh WebP trong tour khớp kích thước và từng pixel RGBA sau giải mã với các PNG gốc. Tổng ba ảnh dùng ở màn hình ngang giảm từ 5.232.747 xuống 2.999.806 byte. Giữ nguyên thời gian chuyển cảnh. Studio nạp trước tài nguyên theo đường dẫn và dùng chung lượt lấy dữ liệu công khai cho phiên khách. Giữ nguyên kết nối và quy trình xác thực tài khoản.
- Bản dựng public local với API mô phỏng đạt TypeScript, ESLint và 397 kiểm thử Vitest. 17/18 kịch bản Chrome đạt, gồm EN/VI, 320/390/1440 px, bàn phím, giảm chuyển động, đăng nhập, thử lại khi mất mô hình, cache, chuyển từ thẻ Agent sang Canvas và Skills. Kịch bản AI Skills cũ chờ ô “Message Query” trong khi chế độ public dùng “Message Pip”. Tái hiện cùng lỗi trên bản trước tối ưu. Chưa xác nhận phần lập bản nháp Telegram của kịch bản đó.

## Hiệu năng trang Agents · 26/12/2026

- Đo trực tiếp Agents trên production bằng Chrome với ba phiên khách mới cho mỗi kích thước. Trên desktop 1440 × 832, trung vị từ lúc điều hướng đến khi có giao diện Studio là 794 ms, đến khung hình 3D đầu tiên là 5.508 ms và tổng dung lượng phản hồi là 6,72 MB. Ở 390 × 844 giả lập, khung hình 3D đầu tiên mất 3.881 ms. Mốc 3D dùng lượt requestAnimationFrame sau lần đầu renderer ghi số lệnh vẽ lên canvas. Chế độ 2D tải 608 kB.
- So sánh riêng hai bản build public từ cùng mã gốc `59cee50` trên máy local, với API mô phỏng, Chrome, RTX 4060 Laptop, 20 Mb/s tải xuống và độ trễ 55 ms. Mỗi bản dùng một trình duyệt mới và ba phiên khách cho mỗi kích thước. Trung vị đến khung hình 3D đầu tiên giảm từ 3.899 xuống 3.244 ms trên desktop và từ 3.933 xuống 3.273 ms ở 390 px. Dung lượng phản hồi 3D giảm từ 6,69 xuống 5,68 MB, chế độ 2D từ 587 xuống 469 kB. Khi camera đứng yên, số lần gọi `bufferSubData` mỗi khung hình giảm từ 82 xuống 26. Khi kéo ngang, phân vị 95 của thời gian giữa hai lượt vẽ vẫn là 12 ms.
- Canvas và Skills tải mã khi mở. Cảnh Agents tải sớm ảnh môi trường và biên dịch song song shader nếu trình duyệt hỗ trợ. Mười tệp GLB và HDR giảm 885.862 byte qua gzip và khớp từng byte với bản gốc sau giải nén. Không đổi mô hình, độ phân giải, ánh sáng, khử răng cưa hay chuyển động. Ảnh lúc vào Agents 3D ở chế độ giảm chuyển động giống từng pixel tại 1440, 390 và 320 px. Đã kiểm tra chuyển sang 2D, mở Canvas, Skills và quay về 3D bằng bàn phím.
- Ở chế độ tối 1280 × 820, ảnh trước và sau khi kéo, thu phóng và đổi kích thước khớp cả khi tắt hỗ trợ biên dịch song song. Tại 390 px, lần so sánh lại có 2 pixel khác ở Agents 2D và 116 pixel khác trong biểu tượng Facebook trên Canvas. Tệp PNG, kích thước, vị trí và CSS tính toán của biểu tượng đều giữ nguyên.
- TypeScript, ESLint, 387 kiểm thử Vitest và 5 bài Playwright với dữ liệu mẫu đều đạt, gồm di chuyển robot, đổi chỗ, đổi ngôn ngữ, chuyển tầng và tải lại mô hình sau lỗi. Máy chủ local phục vụ các tệp gzip dựng sẵn. Chưa triển khai hoặc xác minh cấu hình Nginx mới trên máy chủ dự án. Số đo điện thoại dùng mô phỏng trên GPU của laptop.

## Prompt viết sẵn từ thao tác Mirror đã ghi · 26/12/2026

- Extension 1.2.0 ghi thêm link trang, tên file, tên sheet, tên cột hoặc ô trong ca. Các tên này nằm trong Chrome của người dùng, không có trong lượt phân tích. Khi người dùng bấm **Tự động hóa việc này**, trình duyệt hỏi extension đúng chuỗi đó rồi viết vào prompt: một lượt làm trọn vẹn theo thứ tự, nguồn, nơi nhận, cột nào sang cột nào và phần còn thiếu để Pip hỏi. Màn đồng ý, các dòng ghi chú và README đã nói rõ phạm vi mới.
- Excel web để bảng tính trong một khung riêng nên trước đây Mirror không ghi được thao tác nào ở đó. Nay đã ghi được. Kiểm tra bằng extension thật trên trang Excel web thật với file mẫu công khai của Microsoft: có tên file, sheet và cột. Chưa thử dán vào một file Excel web sửa được.
- Excel web đổi ô tên chậm hơn cú bấm, có lúc quá 0,6 giây, nên lần sao chép ngay sau khi bấm từng bị ghi nhầm sang ô trước đó. Nay Mirror đợi ô tên đổi rồi mới ghi cột. Bỏ bản sửa thì bài thử ra sai cột, có bản sửa thì đúng, trên cả trang giả và trang thật.
- Gợi ý được viết theo chín giọng, mỗi lượt dùng ba giọng. Ghi nhận ban đầu rằng ba lượt liên tiếp không trùng giọng là sai ở một số lượt và khi tải lại trang, đã sửa ở mục Link đầy đủ phía trên. Lời viết sẵn không lặp câu mở hay câu kết trong 9.072 lượt so cho mỗi ngôn ngữ. Trước khi sửa, ba lượt thật với Baseline A đều mở câu giống nhau. Chưa đo lại với mô hình thật sau khi sửa.
- Pip và Factory nhận link trong bản tóm tắt chỉ khi người dùng đã viết link đó trong cuộc trò chuyện. Link khác vẫn bị chặn bằng `PRIVATE_BRIEF`.
- Giới hạn: Google Sheets và Excel web chỉ cho biết chữ cái của cột, nên prompt dặn Pip hỏi tên tiêu đề. Excel cài trên máy không cho biết file hay cột. Agent chưa tự mở link, người dùng dán nội dung vào.
- Bản build trên VM với dữ liệu giả: 14 kịch bản Chromium về Mirror và gợi ý đạt, một kịch bản cần dịch vụ Recorder được bỏ qua. Bản sửa cột của Excel web có sau lượt đó. Với bản này, hai kịch bản ghi thao tác và viết prompt đã đạt khi nạp extension từ mã nguồn. 396 bài Vitest đạt trước bản sửa này, 32 bài của Mirror đạt sau đó. TypeScript, ESLint và Ruff đạt. 213 bài hợp đồng của máy chủ đạt, cùng bài mới về link trong bản tóm tắt.
- Đã gửi prompt mẫu cho Pip trên prod bằng bản máy chủ hiện tại. Pip hỏi đúng điều kiện lọc còn thiếu. Chưa kiểm tra được Pip giữ link và các bước trong bản tóm tắt cuối, vì phần này chỉ có trong nhánh mới.

## Lựa chọn trả lời khi Pip hỏi thêm · 26/12/2026

- Các câu trả lời gợi ý nằm ngay dưới câu hỏi. Nội dung dài tự xuống dòng. Người dùng có thể bấm cả hàng hoặc nhấn Enter để trả lời. Phần cần làm rõ, liên kết dạy bằng thao tác và nút đọc nằm bên dưới.
- Đã kiểm tra 11 trường hợp trên Chromium local với dữ liệu mô phỏng, gồm tiếng Việt, tiếng Anh, giao diện sáng và tối ở các độ rộng từ 320 đến 1440 px. Với ví dụ Zalo và Excel, cả hai lựa chọn đều hiện đủ. Mỗi lần chọn chỉ gửi một yêu cầu với nguyên văn câu trả lời. Đã thử mở và đóng chi tiết bằng bàn phím, kiểm tra liên kết Skill Recorder và trạng thái không có gợi ý.
- TypeScript, ESLint trên bốn tệp TypeScript và 36 kiểm thử Vitest liên quan đều đạt. Đã kiểm tra lại hai lựa chọn sau khi chuyển chữ sang màu xám với độ đậm 400. Bản xem trước dùng phản hồi mẫu, chưa kiểm tra mô hình hoặc giọng đọc thật.

## Trở về Cài đặt từ Mirror · 26/12/2026

- Mở hướng dẫn Mirror từ Cài đặt rồi chọn “Back to Settings” hoặc “Quay lại Cài đặt” sẽ trở về `?view=settings` với ngôn ngữ đang dùng. Ở lần đăng nhập đầu, “Skip to the demo” vẫn dẫn đến Agents.
- Đã kiểm tra cục bộ bằng Chromium với dữ liệu mẫu, tài khoản khách và nhân viên mô phỏng, cả khi Mirror đang chạy hoặc tạm dừng. Chuột, phím Enter và thao tác chạm trên điện thoại mô phỏng đều mở đúng Cài đặt. Thanh trên cùng vừa một dòng từ 320 đến 1440 px ở các kích thước đã thử. TypeScript và ESLint trên hai tệp TSX đã sửa đều đạt.

## Tiêu đề quy trình mẫu của Pip · 26/12/2026

- Chromium local với dữ liệu mô phỏng hiển thị “Sample workflows from Pip” và “Quy trình mẫu từ Pip” trên một dòng ở 14 độ rộng từ 320 đến 1440 px. Nút xem tất cả mở danh mục bằng Enter ở cả hai ngôn ngữ. Khi tìm thấy kỹ năng đã duyệt, tiêu đề dùng “Pip Factory”. Xóa truy vấn khôi phục tiêu đề mẫu.
- ESLint trên `RegistryView.tsx` và `git diff --check` đều đạt. Chưa kiểm tra trên máy chủ vì chưa xác minh được khóa SSH.

## Tên agent theo dõi nhà cung cấp · 26/12/2026

- Nhãn 3D đổi ngay giữa “Supplier Tracker” và “Theo dõi nhà cung cấp” khi chuyển ngôn ngữ. Chỉ nhãn tiếng Việt của agent mẫu được nới rộng để hiện đủ tên. Thẻ 2D, chú thích khi rê chuột và tên dành cho trình đọc màn hình dùng “Supplier Status Tracker” hoặc “Theo dõi nhà cung cấp”. Tên tự đặt được giữ nguyên.
- Kiểm tra local với dữ liệu mẫu. TypeScript, ESLint trên các tệp TypeScript đã sửa trong frontend, 386 bài Vitest và bài Playwright về giao diện 2D và 3D đều đạt. Chromium kiểm tra chuyển ngôn ngữ hai chiều bằng bàn phím và chuột. Ở 1152, 1180, 1280, 1366, 1440 và 1920 px, tên tiếng Việt nằm trên một dòng và cách nhãn bên cạnh ít nhất 4 px. Ở 320 và 390 px, chế độ 3D thu gọn giữ chấm màu với tên trợ năng theo ngôn ngữ, thẻ 2D hiện đủ tên. Chưa kiểm tra trên máy chủ.

## Pip và Nếp trong hộp chọn demo · 26/12/2026

- Thẻ giới thiệu trong Trợ lý dùng “Watch our agents reconcile invoices or track contracts.” và câu tiếng Việt tương ứng. Trong hộp chọn demo của Trợ lý và Skill Recorder, Pip đứng cạnh hóa đơn và Nếp đứng cạnh thư mục hợp đồng. Mô tả của cả hai demo đều bắt đầu bằng động từ trong tiếng Anh và tiếng Việt.
- Kiểm tra local với dữ liệu mẫu. TypeScript và ESLint trên hai tệp TSX đã sửa đều đạt. Cả 15 trường hợp Chromium từ 320 đến 1440 px đều hiển thị đủ hai thẻ, gồm tiếng Việt, tiếng Anh, giao diện sáng, tối và chế độ giảm chuyển động. Đã kiểm tra bàn phím, đích mở của từng demo và thao tác thử lại khi trình duyệt chặn tab. Chưa xác minh trên VM vì máy kiểm tra chưa có khóa máy chủ SSH đã xác thực.

## Dọn dung lượng và kiểm tra sandbox trước khi bật trên production · 26/12/2026

- Trên `phuoc-web-vm`, đối chiếu mã bản phát hành, image đang chạy, bản dự phòng và bản 8104. Gỡ 38 image QA cũ có nguồn Git và bản vá khớp SHA. Chọn đúng 173 mục cache build đã xác minh nguồn, không dùng chung, không hoạt động và không còn phụ thuộc cần giữ. Dung lượng trống đo bằng `df -B1` tăng từ 1.616.461.824 lên 9.208.545.280 byte. Danh sách 34 container, volume, mạng và mã bản phát hành không đổi sau khi dọn. Biên bản ở `qa/space-sandbox-d23ce35-20261226/`.
- Kiểm tra bằng `scripts/vnpt-gcp` trên VM với Compose tạm thời, tách khỏi dữ liệu và mạng ứng dụng. Cấu hình production có sáu dịch vụ, bản quay lui có năm, cấu hình Studio test vẫn có ba. Recorder gọi worker qua Unix socket và nhận đúng 80.000 và 0 cho hai dòng mẫu. Worker từ chối vòng lặp, chạy UID 12001, không có mạng, hệ thống tệp gốc chỉ đọc, bộ nhớ tối đa 160 MiB và 12 PID. Đã dỡ cặp container và volume tạm. Nhật ký tại `qa/sandbox-prod-config1.log` và `qa/sandbox-prod-ipc1.log`.

## Kỹ năng và công cụ · Pip theo nghiệp vụ · 26/12/2026

- Người dùng chọn B kết hợp C. Trang Tất cả có ba thẻ nghiệp vụ. Thẻ và nút Xem tất cả mở tab Pip · Factory. Tab này có ba nhóm nghiệp vụ, quy trình mẫu và kỹ năng đã duyệt. Các bước Studio tham chiếu mã công cụ trong registry đang cấp cho phiên. Thư viện chuẩn xử lý xem chi tiết, dùng kỹ năng và thêm vào bộ. Thử mẫu chỉ đọc dữ liệu mô phỏng. Tạo agent với Pip mở phiên mới với yêu cầu có thể sửa trước khi gửi.
- Dựng và triển khai riêng web của `vnpt-factory-test` tại 8104 trên `phuoc-web-vm` bằng `scripts/vnpt-gcp`. Mã bản thử `b1fe8c6f2b1c7196c9bfffab8a194c3b44ff95bae721a4a0eeb075815fdb9e8f`. Đối chiếu nguồn backend với bản `db79666ae533` không có khác biệt. Giữ nguyên container API, Recorder, worker, graph và PostgreSQL. Cả sáu dịch vụ đều healthy. Không đổi production.
- TypeScript, ESLint nhóm file thay đổi, build web, nginx và 386 Vitest đạt. Hai ca Playwright trong `public-office.spec.ts` đạt, gồm dùng lại hộp chi tiết OCR và mở đề bài chưa gửi. Chromium trên 8104 kiểm tra bàn phím, giảm chuyển động và hiển thị tiếng Việt sáng, tiếng Anh tối ở 1440, 1080, 820, 615, 390 và 320 px. Nhóm AI, Nguồn dữ liệu, Xử lý và Trí tuệ nhân tạo giữ lần lượt 12, 8, 7 và 4 thẻ ở phiên khách mới. Bản mẫu Studio dừng trước đầu ra ở bước duyệt. Dữ liệu mẫu đối soát trả PO-008 chênh +80.000 VND, bảng sự cố trả 25 và 17 phút. Thử thêm OCR, tóm tắt cuộc gọi và cảm xúc.
- Từ thẻ hóa đơn, gửi yêu cầu cho Pip thật, duyệt đúng ticket và chạy bản TESTED 6 node trên Canvas, kết quả khớp với mẫu. Trong phiên khách độc lập, Factory sinh kỹ năng phân loại SLA, chạy đúng 6 dòng sau khi duyệt. Thư viện hiển thị đúng một kỹ năng đã duyệt. Chọn dùng lại từ đó, sửa yêu cầu để lọc sự cố trễ và gửi. Factory trả REUSE, kết quả duy nhất INC-004. Không có lỗi JavaScript trong các ca đã chạy. Ảnh và log tại `evidence/workspace-public/b1fe8c6f2b1c7196c9bfffab8a194c3b44ff95bae721a4a0eeb075815fdb9e8f/` và `qa/pip-bc-*.log`.

## Ba phương án giao diện Pip · Factory · 26/12/2026

- Dựng bản HTML độc lập từ giao diện khách và danh mục mẫu của 8104 ở `f115e4e` trên `phuoc-web-vm` qua `scripts/vnpt-gcp recorder-replay-check`. A dùng thẻ theo nhóm, B giới thiệu ba công việc bằng sơ đồ, C dùng tab riêng để tra cứu. Bản xem thử cho phép chuyển về giao diện cũ. Chưa chọn thiết kế để triển khai.
- Chromium chạy ngoại tuyến với 40 tổ hợp gồm bốn giao diện, năm chiều rộng 320, 390, 768, 1100, 1440 px và hai chế độ tiếng Việt sáng, tiếng Anh tối. Kiểm tra ba mẫu mới bằng bàn phím, mở nhóm, tra cứu trong hộp thoại và chọn tab. Không có lỗi JavaScript. Thư mục bằng chứng `evidence/pip-skill-layouts-f115e4e/` gồm `ATOMS-Pip-Factory.html`, `options.png` và ảnh từng mẫu. Không thay đổi ứng dụng, dữ liệu hoặc bản triển khai.

## Pip và Factory DAG của Phước · 26/12/2026

- Nhánh `codex/pip-dag-integrated` bắt đầu từ `feat/pip-factory-dag` tại `f9a992a` và tích hợp `codex/pip-business-skills` tại `5f8ef6f`. Kiểm thử, dựng ảnh và triển khai trên `phuoc-web-vm` bằng `scripts/vnpt-gcp`, chỉ dùng dữ liệu mô phỏng.
- Pip tiếp nhận, đánh giá bảy nhóm quyết định và hỏi lại. Khi đủ thông tin, Factory đọc danh mục chung, lập DAG hoặc chương trình bảng, phản biện, sửa kế hoạch tối đa một lần rồi kiểm thử. Skill Python mới chạy trong worker không có mạng, mã có thể được sửa tối đa hai lần. Khi duyệt, phiên tiếp tục từ cùng ticket ở `PROPOSE` đến `TESTED`. Bước Atlas chỉ chạy một lần cho mỗi phiên đã kiểm tra. Người dùng phải chạy bản nháp trên Canvas để xem kết quả.
- Giữ 12.000 token đầu ra, tối đa 12 lượt gọi công cụ và một lượt trả lời cuối, 48 cặp hội thoại gần nhất, bản tóm tắt trước đó và 16.000 ký tự yêu cầu. Kiểm thử với mô hình giả lập xác nhận lượt thứ 13 chỉ trả lời, truyền đủ 48 cặp và từ chối cặp thứ 49 trong cùng request.
- Bản `ad14e5661381c6bcbac38712c9079a564bb2233d1a6d69e1a0f104496d3b0f36` đạt 403 test backend (Recorder, unit và contract), Ruff, 381 Vitest, ESLint các tệp đã kiểm tra và TypeScript. Benchmark với Baseline A thật đạt 8/8 gồm trả lời, hỏi lại hai yêu cầu, chỉnh Canvas, Clean Feed, Supplier Pulse, Call Review và luồng nhiều nhánh có duyệt. Năm phép thử runtime riêng đạt với DAG do model dựng.
- Đối soát đúng yêu cầu gốc của người dùng. Sau khi tải lại Canvas vẫn chỉ có PO-008, HD-008, 240.080.000 trừ 240.000.000 bằng +80.000 VND. Kiểm tra riêng cả dữ liệu mẫu và dữ liệu thay đổi cho đối soát, SLA, chuẩn hóa mã PO và phí lũy tiến. Ba skill mới khớp 18/18 dòng khi chạy trên trình duyệt và sau khi tải lại. Dùng lại skill SLA lọc đúng INC-004. DOCX và XLSX cho 25 rồi 17 phút. TXT và CSV mâu thuẫn khiến Pip dừng hỏi lại. Chốt trên 20 phút cho đúng INC-004.
- Trên Chromium đăng nhập thử, Supplier Pulse có 10 node, 11 cạnh và xếp hạng 6 nhà cung cấp. Từ chối Clean Feed chặn đầu ra. Danh sách xuất hiện sau khi duyệt ở lần chạy tiếp theo. Call Review ban đầu gặp lỗi 503 do DB test thiếu `shared.training_call`. Đã áp dụng phần khởi tạo bảng, chính sách và 8 cuộc gọi giả lập của repo cho riêng PostgreSQL `vnpt-factory-test`, bổ sung WAV tổng hợp. Chạy lại có 9 node, 11 cạnh, 8 dòng, mở được transcript và audio SR-120.
- Bản cuối `db79666ae533d5b5de0359a1c67dc576422a051b312b4c2cd0b2631eb6b7457f` giữ nguyên nguồn backend và đưa nút kiểm thử lại vào vùng nhìn thấy khi đổi độ rộng màn hình lúc đang sửa yêu cầu. Build web, cấu hình nginx, 381 Vitest, ESLint nhóm file kiểm tra và TypeScript đạt. Ba kịch bản Playwright dùng phản hồi giả cho Mirror, Pip trên trang public và sửa brief ở 390 px đều đạt. Trên 8104 chạy lại Baseline A thật cho đối soát và hỏi đáp Canvas, DOCX với XLSX, tạo và dùng lại SLA, Call Review có kiểm tra audio SR-120 chạy qua 0,4 giây. Yêu cầu dài 837 ký tự giữ nguyên 837 ký tự, trả 25 rồi 17 phút. Từ chối skill mới không tạo agent và không thêm skill vào thư viện.
- Cổng 8104 trả HTTP 200, cả sáu dịch vụ `vnpt-factory-test` đều healthy, worker chạy với `network=none`. Production vẫn ở `9ebc1ecf276f68c5d2deabc41109efec2e998eb5`. Bằng chứng trên VM trong `evidence/workspace-public/<mã bản thử>/` và `qa/workspace-public-biz-*.log`. Phiên chờ duyệt ở bộ nhớ máy chủ hết hạn sau tối đa 30 phút hoặc khi khởi động lại Recorder.

## Pip kiểm tra yêu cầu và đọc tài liệu tham chiếu · 26/12/2026

- Bản thử `4e55fcb39887f8efe6cf0320abdcca4a6e17682cb648f93feea8b7eafbad6c8a` trên `phuoc-web-vm` qua `scripts/vnpt-gcp`, cổng 8104 trả HTTP 200. Sáu dịch vụ healthy, giữ nguyên PostgreSQL và danh mục mẫu. Production vẫn ở `9ebc1ecf276f68c5d2deabc41109efec2e998eb5`.
- Khi có ý định tạo mới, một lượt Baseline A riêng đánh giá mục tiêu, nguồn, logic, kết quả, thời điểm chạy, ngoại lệ và phê duyệt. Mã kiểm tra đối chiếu trích dẫn với lời user, dữ liệu ứng dụng và tài liệu. Thiếu, mâu thuẫn hoặc tự suy đoán quyết định quan trọng đều chặn preview. Mã xác nhận ràng buộc với phiên, nội dung, ngôn ngữ và chế độ đầu vào. Đánh giá mới trong cùng chat thay thế mã cũ. Độ đầy đủ về ngữ nghĩa vẫn phụ thuộc vào mô hình.
- Trên Chromium và Baseline A thật, hai tệp DOCX và XLSX bổ sung quy tắc chọn cột, sắp xếp và ngưỡng 15 phút. Bản nháp e12b4a6c đi đến TESTED và trả 25 rồi 17 phút. TXT và CSV nêu hai mốc 15 và 20 phút. Pip hỏi một lần và không chuyển sang Factory cho tới khi chốt trên 20 phút. Bản nháp 203e645b trả đúng INC-004. Mobile tiếng Anh 390 px đọc PDF đúng 23 phút, che email, bỏ tệp ở lượt sau và từ chối tệp XLSX hỏng. Ba phiên trên chạy đồng thời không lỗi JavaScript.
- Lần đầu tải ba tài liệu cùng lúc, bộ đọc trả 429 cho phiên thứ ba. Đã cho chờ tối đa 7 giây khi hai tiến trình bận. Thử lại ba upload song song trên 8104 đều đạt 200 và có nội dung. Thử nghiệm backend giữ cả hai slot cho tới khi xác nhận lượt thứ ba đã xếp hàng.
- Trên bản trước khi chỉnh thời gian chờ `9e1fd26c414c5dea07a592adcb362c28c5ab5f724db03766e6253b4b6c487808`, đã kiểm tra thêm dán ảnh PNG và OCR đúng 19 phút, hỏi đáp không gọi Factory, hai điều kiện trái ngược trong một câu, hỏi lại ngưỡng còn thiếu, đổi tệp sau preview, sửa brief thành 911 ký tự, hóa đơn PO-008 chênh +80.000 VND, tạo mới và dùng lại skill SLA. Không thấy lỗi JavaScript ở các ca này. Mã frontend và toàn bộ nguồn backend ngoài bộ điều phối đọc file giống bản cuối.
- 393 test backend, 374 Vitest, Ruff, ESLint nhóm file thay đổi, TypeScript, build và cấu hình nginx đạt. Bằng chứng trên VM trong `evidence/workspace-public/<mã bản thử>/ra-*`, nhật ký `qa/workspace-public-biz-raqt.log` và `qa/workspace-public-biz-rat2.log`. Chỉ dùng dữ liệu mô phỏng. Tệp làm ngữ cảnh cho chat, không được đăng ký làm kết nối. Tối đa 5 tệp, 3 MiB mỗi tài liệu, ảnh 5 MiB, 60.000 ký tự mỗi trích đoạn và 120.000 ký tự tổng. Tệp quét cần ảnh OCR hoặc PDF có lớp chữ. Phần trích xuất chỉ nằm trong bộ nhớ tab. Thông tin được nhắc lại trong chat, bản yêu cầu và đánh giá có thể tồn tại trong lịch sử.

## Factory LangGraph nhận yêu cầu từ Pip · 26/12/2026

- Đã đưa bản thử `e87de1265aecdb9b5821bfd6583246b87c63175713ab1df065320f3db4aa6847` lên `vnpt-factory-test` qua `scripts/vnpt-gcp` trên `phuoc-web-vm`. Cổng 8104 trả HTTP 200. Cả sáu dịch vụ đều healthy. PostgreSQL và danh mục mẫu giữ nguyên container. Production giữ bản `9ebc1ecf276f68c5d2deabc41109efec2e998eb5`.
- Luồng tạo mới trong Studio dùng đồ thị chung `sovereign.builder.build_graph`, chạy trong dịch vụ Recorder của web test với checkpoint trong bộ nhớ. Pip trả yêu cầu bằng `prepare_query`. Request preview chỉ có brief, ngôn ngữ và chế độ đầu vào. Owen lấy danh mục, Atlas chọn cách làm. Factory biên dịch, thử trong sandbox và dừng ở `PROPOSE`. Duyệt tiếp tục cùng mã phiên, kiểm tra lại quyền dùng skill và phiên bản trước khi Mia, Kai, Nova, Theo, Zara hoàn tất. Tám bản nháp đều trả `TESTED`, chưa cấp phép phát hành. Ticket chờ duyệt có hạn tối đa 30 phút và mất khi khởi động lại dịch vụ.
- Tám phiên Chromium trên 8104 dùng Baseline A thật, dữ liệu mô phỏng, không ghi nhận lỗi JavaScript. Câu hỏi về PO và lượt hỏi lại ngưỡng chậm không tạo phiên Factory. Sau khi chốt trên 15 phút, chỉ một preview được gọi. Bản tiếng Anh ở 390 px giữ nguyên 837 ký tự và lọc đúng 25 rồi 17 phút. Sửa yêu cầu nhập tay lên 911 ký tự tạo preview mới trước khi tạo agent.
- Yêu cầu đối chiếu nguyên văn 445 ký tự dùng skill có sẵn. Mã phiên bắt đầu bằng `7882e4b3` ở cả preview và bản nháp. Kết quả trước và sau khi tải lại chỉ có PO-008 và HD-008 chênh +80.000 VND. Bộ gốc không có dòng thiếu. Bài thử backend thay hai tổng tiền bằng giá trị thiếu và một tổng bằng 0 xác nhận tách đúng hai dòng, giữ số 0.
- Ba nhánh `EXTEND` phân loại SLA, chuẩn hóa mã PO và tính phí lũy tiến đạt lần lượt 5, 5 và 6 ví dụ. So sánh độc lập đạt 18/18 dòng cả trước và sau khi tải lại. Dùng lại skill SLA đã duyệt đi qua `REUSE`, bỏ qua node viết code và lọc đúng INC-004. Bấm từ chối một skill khác không tạo dự án hoặc thêm vào thư viện.
- Thử riêng vòng sửa với hợp đồng cố định và lần viết đầu cố ý dùng `>= 15`. Worker bắt lỗi ở 15. Lịch sử checkpoint ghi hai lần vào `test_skill`. Baseline A sửa thành `> 15`, qua 4 ví dụ rồi người thử từ chối. Worker UID 12001 không có mạng, root filesystem chỉ đọc. Kỹ năng sinh mới giới hạn ở phép biến đổi một cột trên từng dòng của bảng mẫu.
- 367 test backend, 371 Vitest, Ruff, ESLint, TypeScript và build đều qua. Bằng chứng trên VM tại `evidence/workspace-public/e87de1265aecdb9b5821bfd6583246b87c63175713ab1df065320f3db4aa6847/ref-*`, `qa/workspace-public-biz-ref-repair.log` và `qa/workspace-public-biz-reftests.log`.

## Factory viết và kiểm thử kỹ năng thực thi · 26/12/2026

- Bản thử `a40a9e11b8ab1f56975eec86f17878539578dca044bf8733cec038baf101533c` trên `phuoc-web-vm`, cổng SSH 8104. Dựng qua `scripts/vnpt-gcp`. Chỉ cập nhật stack `vnpt-factory-test`. Không đổi database, dịch vụ danh mục mẫu, production hoặc website gốc.
- Chromium và Baseline A thật tạo ba kỹ năng mới trên dữ liệu mô phỏng. Pip chọn `prepare_extension`, người thử xem mã, duyệt đúng phiên bản và Factory trả về `TESTED`. Mỗi ca so sánh từng dòng với phép tính độc lập, chạy lại sau khi tải lại trang. Đạt cả 18 dòng ở mỗi lượt, không ghi nhận lỗi JavaScript.
- Ca tiếng Việt phân loại thời gian xác nhận ở hai ngưỡng 10 và 20 phút, đạt 5 ví dụ. Tạo agent thứ hai với `reuse_extension` để lấy riêng sự cố trễ, trả về INC-004. Ca tiếng Anh trên màn hình 390 px chuyển chuỗi mã PO thành nhãn, giữ số 0 đầu, đạt 4 ví dụ. Ca tính phí lũy tiến trên số tiền mẫu đạt 5 ví dụ. Ba ca đều đạt ngay lần viết đầu.
- Thử riêng vòng sửa lỗi bằng cách cung cấp bản đầu có chủ đích dùng dấu lớn hơn hoặc bằng. Ca bằng 15 thất bại. Baseline A thật dùng phản hồi của worker sửa thành lớn hơn và đạt đủ 4 ví dụ cố định. Bản này sau đó bị từ chối. Trong một ca khác, bấm **Từ chối** trên trình duyệt không tạo dự án hay đưa kỹ năng vào thư viện. Kiểm tra hồi quy hóa đơn đi theo các bước có sẵn, vẫn chỉ có PO-008 lệch +80.000 VND.
- 367 bài kiểm thử backend (unit, contract và Recorder), 371 Vitest, Ruff, ESLint cho nhóm tệp liên quan, TypeScript và build đạt. Bao gồm chặn dùng trước duyệt, phiên khác, đổi digest, đổi quyết định, import, vòng lặp, truy cập tệp, giới hạn hai lần sửa và chạy bộ dữ liệu thay đổi. Worker chạy dưới UID 12001 với mạng none, filesystem chỉ đọc trừ vùng socket, giới hạn 160 MiB và không gắn secrets.
- Bằng chứng trên VM ở `evidence/workspace-public/a40a9e11b8ab1f56975eec86f17878539578dca044bf8733cec038baf101533c/{extension-0,extension-1,extension-2,ex-reject,ex-standard}` và `qa/workspace-public-biz-repair-real.log`.

## Pip, kỹ năng nghiệp vụ và Factory trên 8104 · 26/12/2026

- Nhánh `codex/pip-business-skills`, nền `83354e2`. Đã dựng và chạy trên `phuoc-web-vm` bằng `scripts/vnpt-gcp`. Web, API và Recorder của `vnpt-factory-test` dùng bản thử `b5d19bab23072330cb725eada7a2779263b6b6aff4914f3ad4c702d7eee67c25`. Giữ nguyên DB và danh mục mẫu. Cổng SSH 8104 trả 200, API lưu agent riêng trả 404, yêu cầu ghi khác origin trả 403. Không phát hành production.
- Phiên khách thấy 3 hướng dẫn nghiệp vụ, 28 kỹ năng Studio và 11 bước bảng, gồm đọc nguồn, tách dòng thiếu và trả kết quả. Hai phép lọc của Studio và bảng có hợp đồng riêng. Pip lập chương trình có kiểu, chạy thử trên hai bộ mẫu, người dùng duyệt rồi Factory kiểm tra và trả bản nháp `TESTED`. Mỗi lần chạy kiểm tra lại chương trình và danh mục. Thay đổi logic của chương trình bảng cần xem trước và kiểm thử lại. Phạm vi là bộ xử lý đã đăng ký, chưa có cơ chế sinh mã thực thi mới.
- Chromium trên 8104 với Baseline A thật, dùng phiên riêng và dữ liệu giả. Yêu cầu đối chiếu 445 ký tự được giữ nguyên. Trước khi duyệt, sửa nội dung đổi nút thành **Kiểm thử lại**. Chạy trên Canvas và tải lại rồi chạy lần nữa đều trả đúng 1 dòng trong 6 dòng. PO-008 và HD-008 có tổng hóa đơn 240.080.000 VND, giá trị PO 240.000.000 VND và chênh lệch +80.000 VND. Không có dòng thiếu trong bộ mẫu gốc. Hỏi Pip trên Canvas về dữ liệu thiếu nhận đúng giải thích, không tạo sửa đổi.
- Ca tiếng Anh ở 390 px giữ trọn 837 ký tự, lọc thời gian xác nhận trên 15 phút và sắp xếp theo chỉ dẫn cuối. Kết quả 25 rồi 17 phút. Ca nhập tay tiếp tục đi qua bộ lập kế hoạch Studio với bản yêu cầu đã chỉnh dài 911 ký tự. Không ghi nhận lỗi JavaScript ở ba ca. Có dùng bàn phím và chế độ giảm chuyển động.
- Baseline A nhận 48 cặp hội thoại mẫu, nhớ mã ở cặp đầu và trả lời đến dấu kết thúc với 3.604 token đầu ra, 10.599 ký tự. Bài thử mô phỏng kiểm tra 12 lượt gọi công cụ nối tiếp rồi trả lời. Lịch sử chọn tối đa 48 cặp hoặc 96 tin nhắn Canvas trong 900.000 byte. Brief tối đa 16.000 ký tự.
- Đạt 358 bài backend (unit, contract và Recorder), 371 Vitest, Ruff, ESLint cho nhóm tệp liên quan, TypeScript và build. Kiểm thử trên bản sao trong bộ nhớ tách riêng cả hai trường hợp thiếu tiền, giữ giá trị 0, từ chối bản duyệt cũ và phiên bản skill thay đổi. Bằng chứng ngoài Git ở `evidence/workspace-public/b5d19bab23072330cb725eada7a2779263b6b6aff4914f3ad4c702d7eee67c25/{invoice-final,long-final,classic-final}` và `qa/workspace-public-biz-long-model.log`.

## Bộ nhớ và thời gian mở Office 3D · 26/12/2026

- 23 tệp cảnh dùng chung được định phiên bản theo nội dung, cùng tệp `AgentOffice` dùng cache trình duyệt một năm. Trang HTML, đường dẫn tĩnh không có phiên bản, lỗi và API vẫn xác thực lại. Mở Agents 3D khởi tải nội thất song song với mã dựng cảnh. Mở 2D hay chỉ xem tòa nhà không tải tệp nội thất.
- Vite tính trước ma trận và màu của các mảng kính, khung và viền sàn. Bản đồ bóng tiếp xúc 96 × 96 lưu RGBA gốc, tạo bằng [trình dựng trên VM](../assets/district/contact.cjs). Ánh sáng ngày đêm, phản chiếu, đèn bàn và robot tiếp tục chạy theo trạng thái cảnh. Khi cảnh bị ẩn, giữ WebGL tối đa 180 giây hoặc 30 giây nếu trình duyệt báo bộ nhớ thiết bị ≤ 4 GB. Bộ hẹn giờ bị hủy nếu quay lại sớm. Trình duyệt có thể trì hoãn hẹn giờ ở tab nền.
- So sánh trên `phuoc-web-vm` bằng hai bản cùng nền `b7ad2be`, một agent mẫu, Chromium/Mesa, khung nhìn 1280 × 720, mạng giả lập 20 Mbps và độ trễ 40 ms. Mỗi bản chạy ba lần với trình duyệt mới, sau mỗi lần mở lại cùng trang, lấy trung vị đến lúc WebGL báo khung hình Agents hoàn tất. Máy chủ dùng CPU để dựng hình và được chia sẻ. Các số đo này không đại diện cho GPU của người dùng.

| Chỉ số | Trước | Sau |
| --- | ---: | ---: |
| Tải xong tài nguyên 3D ở lần mở đầu | 3,89 s | 3,26 s |
| Hiện khung hình đầu tiên khi cache trống | 7,22 s | 7,17 s |
| Hiện khung hình khi mở lại cùng phiên bản | 5,85 s | 5,87 s |
| Mở lại khi giả lập đổi ETag sau deploy | 7,31 s | 6,21 s |
| Số tài nguyên 3D phải hỏi lại máy chủ khi mở lại | 24 | 0 |
| RAM ở lần mở 3D đầu tiên | 641 MiB | 694 MiB |
| RAM sau 185 giây ở 2D | 630 MiB | 348 MiB |

- Nhóm thử thứ hai giả lập việc mất hiệu lực ETag và Last-Modified bằng cách tắt xác thực điều kiện trên cả hai máy chủ Nginx cô lập. Khi mở lại, bản cũ truyền lại 5,86 MB tài nguyên cảnh, bản mới lấy cả 24 tệp từ cache. Thời gian trên là trung vị ba lượt mỗi bản. Đây là phép mô phỏng trường hợp deploy với nội dung cảnh không đổi, không phải thời gian truy cập từ một máy khách bên ngoài.
- Thời gian khung hình đầu dao động, chưa thấy tăng tốc đáng kể khi tải mới hoặc mở lại cùng bản. Đo RAM một phiên riêng mỗi bản, dùng `anon + shmem` của container kiểm thử, gồm bộ nhớ dựng hình bằng CPU. Cả hai phiên đều chỉ tải một model khi chuyển nhanh 2D → 3D → 2D → 3D. Sau 185 giây, bản cũ vẫn giữ canvas, bản mới giải phóng và dựng lại được khi quay về 3D.
- Cả 24 tài nguyên 3D và bốn cặp ảnh chụp đều trùng từng byte. Các cảnh kiểm tra gồm Office ban ngày, ban đêm, toàn tháp và màn hình 390 × 844. Trên bản thử, ESLint, TypeScript và 369 kiểm thử frontend đều qua. Dữ liệu gốc nằm trong `qa/office-speed-b7ad2be-20261225/` trên VM.

## Procurement · Proactive, Supplier Pulse và Call Review · 25–26/12/2026

[Báo cáo kỹ thuật và cách dùng](agent-lifecycle-benchmark.md) · [Số đo theo từng lượt](agent-lifecycle-usage.csv) · Mở Agents

- Đã ghép bản Mirror từ PR #15. Trên `phuoc-web-vm`, 367/367 Vitest trong 39 tệp và 206/206 kiểm thử backend chọn theo phạm vi đạt, gồm 50 bài Mirror. TypeScript, ESLint và Ruff đạt.
- [Ba kịch bản Proactive](../tests/e2e/supplier.spec.ts) kiểm tra giọng nói mô phỏng, ngắt thao tác, trỏ vào bước rồi yêu cầu gắn duyệt, hoàn tác, thử lại và xác nhận trước khi xóa. Đã sửa hai bộ chọn kiểm thử để chấp nhận cả tên Pip lẫn Query. Bản sửa đạt 3/3 trên môi trường HTTPS với tài khoản thử tách biệt.
- Tài khoản Procurement giữ nguyên Supplier Status Tracker. Supplier Pulse thay Tender Radar trên cùng bàn. Apify lấy 8 bài tổng hợp từ trang ATOMS. Đổi riêng đầu vào Facebook sang X làm số nhà cung cấp giảm từ 6 còn 4, giữ liên kết nguồn và không nhân đôi bài. Có kiểm tra nguồn dự phòng, bàn phím, tìm skill, Table và chuyển nguồn bằng Query.
- Call Review kết hợp 3 nhánh sau Speech, có gợi ý tại từng cuộc gọi và tiêu chí cần luyện tập chung. Vai trò PostgreSQL `studio_editor` đọc được 8 tệp WAV đúng chủ và 0 tệp của tài khoản khác. Truy cập ẩn danh vào API danh sách, từng tệp và Apify trả 403. Đã sửa lỗi NGINX trả 404 khi mở kho âm thanh. Đã kiểm tra dừng chờ duyệt, tải lại, tiếp tục và chạy lại.
- [Bốn kịch bản Procurement](../tests/e2e/procurement-agents.spec.ts) trên bản [9daed7e](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/9daed7e) đã đạt sau một lần chạy lại. Lần đầu chạy cùng các bài Proactive, nhãn 3D vượt mốc chờ 30 giây. Chạy riêng bài mobile và 3D mất 29 giây. Không đổi ngưỡng. Các kiểm tra khác đạt ngay gồm chạy lại mỗi mẫu xếp hạng ba lần, tải hai CSV, đổi nguồn bằng Query, tạo qua Pip rồi chạy hai báo cáo hóa đơn và đọc kết quả HTML ngay trên Canvas.
- Trên Chromium 390 × 844, đã mở và phát thử 8/8 clip, tổng thời lượng 49,1 giây. Đã kiểm tra nhãn tích cực, trái chiều, không tràn chiều ngang và không có yêu cầu đến API mô hình trong hai lượt chạy bảng điểm. Sau triển khai, web, API, Recorder, dịch vụ PA và PostgreSQL đều báo healthy. Lệnh `scripts/vnpt-gcp smoke` đạt.
- Đo 12 lượt tạo đạt TESTED, 9 lượt sửa, 9 lượt nâng cấp và 15 lượt chạy. Trung bình lần lượt 5.293,92 · 1.570,56 · 1.626,89 · 207,13 token model API. Nhóm chạy gồm 6 báo cáo, 3 lần tóm tắt Tracker (2 lần trúng cache) và 6 lượt dùng skill AI cục bộ. Chi phí Apify tách riêng. Toàn bộ dữ liệu thử là dữ liệu tổng hợp, không đọc tài khoản mạng xã hội hoặc dữ liệu ngân hàng thật, không gửi email.

## Onboarding Mirror và gợi ý từ dữ liệu thật · 25/12/2026

- Lần đăng nhập đầu có một màn ví dụ, sau đó mỗi màn chỉ một việc. Dải **Muốn vào demo nhanh?** với nút **Bỏ qua, vào demo** nằm đầu trang ở mọi bước, hiện trọn trong màn hình đầu ở 1440, 390 và 320 px. Mở lại trang này trong **Cài đặt**, mục **Hướng dẫn cài Mirror**. Khi ca đang chạy, ba bước hướng dẫn tự đánh dấu theo dữ liệu của ca.
- Với ca ghi thật, máy chủ viết tin nhắn của Pip. Hai gợi ý trong cùng lần phân tích không mở đầu bằng cùng một từ và không lặp quá một phần ba cụm ba từ. Hai ví dụ mẫu vẫn dùng lời viết sẵn.
- **Tự động hóa việc này** điền vào ô **Nhập yêu cầu** một prompt đủ năm phần theo [hợp đồng](../contracts/atomix.md#mirror-suggestions). Prompt chỉ nêu ứng dụng, thao tác và loại ô đã đếm được. Mirror không ghi link, tên file hay tên cột nên các dòng đó ghi rõ là chưa có để Pip hỏi. Ô nhập nhận tối đa 4.000 ký tự.
- Đã tái hiện ca chép từ sheet này sang sheet khác. Bản trước thêm bốn cột, ảnh và việc lập bảng hồ sơ. Bản này không thêm cột hay loại đầu vào nào. Bài kiểm thử cho ca này hỏng trên bản trước và đạt trên bản này.
- VM `phuoc-web-vm`, môi trường thử riêng với PostgreSQL và HTTPS. 366 Vitest, ESLint, TypeScript và 12 kịch bản Playwright cho [onboarding](../tests/e2e/mirror-setup.spec.ts) và [gợi ý](../tests/e2e/mirror-insights.spec.ts) đạt, dùng đúng tệp ZIP đang phát hành và trang giả. 50 kiểm thử Mirror ở máy chủ và Ruff đạt trên máy Mac. Kịch bản trang giới thiệu chưa ổn định: hỏng 2 trong 11 lần, ở lần tải đầu sau khi dựng bản thử, vì mở `/#faq` mà trang không cuộn tới mục đó. Lần này không sửa trang giới thiệu, lỗi còn mở.
- Ngày 26/12 đã thử trên bản công khai bằng dữ liệu giả, bấm nút phân tích 8 lượt. 7 lượt do Baseline A trả lời, 6 lượt có đo thời gian mất 3,2–5,4 giây, 1 lượt dùng quy tắc dự phòng. Không lượt nào thêm cột, ảnh hay loại dữ liệu chưa thấy. Cả 4 lượt tiếng Việt, mô hình chỉ hỏi thêm về việc chép từ chat sang bảng tính nên Trợ lý không hiện gợi ý đó. Đã sửa để việc chép lặp lại vào bảng luôn được gợi ý. Thử lại trên bản công khai sau khi cập nhật, 6 lượt đều do Baseline A trả lời và đều hiện gợi ý này, trong đó có 3 lượt tiếng Việt.
- Bản thử trên VM không có khóa mô hình, chỉ dùng quy tắc dự phòng. Lúc đó bản tóm tắt Pip gửi sang Canvas giới hạn 700 ký tự. Từ 26/12 `main` cho tới 16.000 ký tự, chưa thử lại luồng này với prompt từ Mirror. Agent chưa tự đọc hay ghi Excel, Zalo.

## Procurement · New Agent, Apify và Canvas · 25/12/2026

[Báo cáo từng bài và số token](new-agent-benchmark.md) · Studio 2D · [Cấu hình Apify](runbooks/gcp.md#nguồn-mời-thầu-apify)

- Đã triển khai `3e23005`, `713f6fd` và `00e029e` qua main trên `phuoc-web-vm`. CI chạy `scripts/vnpt-gcp`. Kiểm tra API, web, cơ sở dữ liệu, PA và HTTPS sau phát hành.
- Sau khi sao lưu, đã dọn một lần 5 agent cũ đang hiện và 1 agent cũ đã ẩn của tài khoản Procurement. Đối chiếu bản ghi có phiên bản trong PostgreSQL và đăng nhập trình duyệt đều cho đúng **Supplier Status Tracker**, **Tender Radar**, **Call Review**. Giữ nguyên thư nháp chờ duyệt và các phiên trống chưa có bản dựng.
- Benchmark với model thật đo 62.378 token cho 12 bản dựng, trung bình 5.198 token. 11 bài xong sau yêu cầu đầu tiên, 1 bài cần trả lời câu hỏi về bộ lọc RSS. 12 lần phát lại cùng mã dự án và nội dung đều nhận đúng kết quả đã lưu, không phát sinh lượt model.
- Frontend qua TypeScript, ESLint và 357 bài Vitest trong 39 tệp. Backend qua Ruff và 150 bài tập trung vào Studio, ACB, AI, Apify, model, đăng nhập, dự án Pip và Supplier. Kiểm tra giao diện có phạm vi [ba kịch bản Playwright](../tests/e2e/procurement-agents.spec.ts) và các lượt bổ sung trên HTTPS. Chưa chạy toàn bộ kiểm thử E2E cũ vốn còn kịch bản dùng hai bàn tin tức đã thay thế.
- Apify Website Content Crawler đọc 9 tin tổng hợp từ một trang công khai. Kiểm tra lượt đầu và cache, liên kết nguồn, nhãn dự phòng, từ chối yêu cầu ẩn danh, tìm skill và nút Run trong Table. AI dùng các skill mô phỏng. Không kết nối ngân hàng thật hoặc gửi thư ngoài.
- Trong phiên thử tách biệt, thêm bước duyệt cho Call Review, tải lại, mở qua Run và từ chối. Agent giữ đúng lượt đang chờ và cho chạy lại sau khi kết thúc.
- Trên bản `713f6fd`, tạo thêm **Weekly Tenders** từ prompt tiếng Anh trong một phiên QA riêng. Pip dựng `apify → filter → output`, đạt TESTED. Run đọc 9 dòng từ cache Apify, có NET-108 và loại FAC-312. Tài khoản dùng chung vẫn chỉ có 3 agent.
- Bản `00e029e` đạt cả 3 kịch bản trình duyệt sau một lần thử lại. Hai bài mobile/3D và Pip/CSV qua ngay. Bài danh sách nhận Sample board do Actor chạm ngưỡng 20 giây. Chạy lại sau thời gian chờ cho đúng 9 dòng từ Apify, sau đó 9 dòng từ cache. Bước xem thử của Supplier không tự duyệt.

## Đóng tầng Archive khi trở về Agents · 25/12/2026

- Khi chọn Agents từ Archive, tầng bàn làm việc hạ xuống từ trên màn hình và đậy kín tầng Factory. Nếu đổi hướng giữa chừng, hai tầng tiếp tục từ vị trí hiện tại. Khi bật giảm chuyển động, màn hình chuyển thẳng tới đích.
- Bóng đổ cập nhật theo vị trí hai tầng khi mở và đóng. Đối chiếu hai khung hình ngay trước và lúc chạm sàn ở 1220 × 790 cho thấy bóng của đồ đạc tầng Factory không còn hiện giữa hai sofa trên tầng Agents.
- Đã kiểm tra cục bộ bằng dữ liệu mẫu trên Chromium ở 1440 × 832 và 390 × 844, gồm bàn phím, cảm ứng mô phỏng, tiếng Anh, tiếng Việt, giao diện tối và đảo chiều khi đang chuyển tầng. Đã xem từng khung hình ở cả màn hình ngang và dọc.
- TypeScript, ESLint trên trình dựng 3D, 351 bài Vitest và 3 bài Playwright về chuyển tầng, tải và thử lại mô hình đều đạt. Chưa kiểm tra trên máy chủ.

## Nhãn tên agent trong văn phòng 3D · 25/12/2026

- Tên agent được căn giữa trên một dòng, cỡ chữ 10,5 px trên nhãn bàn và 12 px trên thanh tên màn hình nhỏ. Phần chữ rộng tối đa 100 px và cả nhãn trên bàn rộng tối đa 93% khoảng cách giữa hai bàn ở mức thu phóng hiện tại. Tên dài có dấu … và hiện đầy đủ khi rê chuột. Tên lưu trong workspace và thẻ 2D giữ nguyên.
- Chấm màu thay số thứ tự và cùng màu với biểu tượng trên thẻ 2D. Màu của robot và nhãn đi theo agent khi đổi bàn. Hộp chọn vị trí vẫn có số bàn.
- Đã thử với 6 tên và vị trí từ tài khoản demo trên production. Ở góc nhìn mặc định, các nhãn không chồng nhau trên 320 × 690, 390 × 844, 1280 × 768, 1440 × 880 và 1920 × 1080. Tại 1440 × 880, “Tín hiệu Agentic AI” hiện đủ và 5 tên dài hơn kết thúc bằng dấu ba chấm.
- Trong Chromium local với dữ liệu mẫu, khi kéo ngang 500 px qua 50 bước ở 1440 × 880, độ dịch dọc lớn nhất của một nhãn giữa hai bước giảm từ 39 px xuống 1,05 px. Đã kiểm tra xoay góc nhìn với 15 bàn, đổi chỗ hai agent, mở bộ chọn bàn bằng Shift+Enter và đối chiếu màu của 7 agent ở giao diện sáng và tối.
- Đã kiểm tra nhãn tiếng Việt và tiếng Anh, chế độ giảm chuyển động và 15 bàn trên màn hình mô phỏng 320 × 690 và 390 × 844. Khi kéo bằng cảm ứng ở 390 × 844, thanh tên phía dưới giữ nguyên vị trí. Cả 353 kiểm thử frontend đều đạt trên máy local. Chưa kiểm tra bản sửa trên máy chủ.

## Thứ tự nhóm AI trong thư viện kỹ năng · 25/12/2026

- Trong mục Tất cả, AI đứng trước các bộ kỹ năng đã lưu và các nhóm còn lại. Tab AI nằm ngay sau Tất cả. Đã bỏ dòng chú thích dưới tiêu đề nhóm ở cả hai ngôn ngữ. Query và Canvas giữ nguyên cách hiển thị.
- Số lượng bên cạnh tên nhóm nằm trong nhãn xanh bo tròn cao 20 px. Trên bản xem trước, nhãn một và hai chữ số đều căn giữa theo chiều dọc với tiêu đề, kể cả ở chiều rộng 320 px. Độ tương phản của chữ với nền nhãn đạt khoảng 5,0:1 ở chế độ sáng và 7,0:1 ở chế độ tối.
- Đã đối chiếu bản xem trước cục bộ bằng tiếng Anh và tiếng Việt. Cả 12 thẻ nằm ngay dưới tiêu đề AI. Ở chiều rộng 320 px, cả năm tab tiếng Việt đều nằm trong màn hình. Đã cập nhật hai bài kiểm thử giao diện nhưng chưa chạy trên máy chủ vì chưa xác thực được khóa máy chủ SSH.

## Chuyển từ Sign in sang Agents · 25/12/2026

- Kiểm tra bản `a3f3c7f` trên Opera sau khi triển khai cho thấy nút chuyển sang trạng thái chờ, thanh tải không chạy lùi và camera vào đúng tầng Agents. Chữ ATOMS vẫn dịch 5 px khi trình duyệt kiểm tra lại font trên máy chủ.
- Đã giữ chỗ cho chữ ATOMS theo cỡ chữ và dùng font dự phòng nếu font chính đến muộn. Trình duyệt có thể dùng lại JS, CSS, font và SVG có mã phiên bản trong `/assets/`. Trang HTML, API và các tệp không có mã phiên bản giữ chính sách cũ. Trên Chrome local với font trễ 330 ms, chiều rộng giữ ở 172 px cả khi bắt buộc tải lại lẫn khi dùng bộ nhớ đệm. Với chính sách mới, trang Agents dùng lại mã khởi động và font mà không gửi thêm yêu cầu cho hai tệp này.

- Trên bản công khai tại `$ATOMS_ALT_HOST`, chiều rộng chữ ATOMS trên màn tải đổi từ 161,9 lên 172 px. Khi mô phỏng mạng chậm trên Chrome, thanh tiến trình ở trang đăng nhập đã chạy được 28,1 px rồi bắt đầu lại từ 0 ở trang Agents.
- Bản sửa giữ nút đăng nhập ở trạng thái chờ đến khi chuyển trang. Hiệu ứng nguyên tử dùng khung hình gần nhất trong lúc chờ và tiếp tục nếu đăng nhập thất bại. Trang Agents mở thanh tiến trình một lần. Ở 1654 × 905, cả hai lượt thử mạng nhanh và chậm đều giữ chữ ATOMS rộng 172 px, không ghi nhận thanh tải chạy lùi hoặc khung trống giữa hai trang. Lần đầu vào hướng dẫn Mirror trên Chrome, tải trước tài nguyên giảm thời gian trang mới chưa có nội dung xuống khoảng 11 ms trong lượt đo, vẫn ghi nhận một khung trống.
- Kiểm tra local với dữ liệu và phản hồi API mô phỏng, gồm tiếng Việt và tiếng Anh, chuột và Enter, màn hình rộng 320 và 390 px, giảm chuyển động, sai mật khẩu, Back, lỗi mô hình 3D, hướng dẫn Mirror và hoạt cảnh vào tầng Agents. TypeScript, bản dựng công khai, ESLint các tệp đã sửa, 351 kiểm thử frontend và 6 tình huống Playwright đều đạt.

## Robot giãy khi được bế trong văn phòng 3D · 25/12/2026

- Khi kéo robot hoặc nhãn tên, robot đạp luân phiên hai chân, vung tay và nghiêng đầu. Giữ con trỏ đứng yên, robot nghỉ ngắn rồi giãy tiếp. Các dấu chuyển bàn sát robot mờ đi để không che tay chân.
- Mỗi lần bế, robot chọn ngẫu nhiên một trong năm biểu cảm gồm hốt hoảng, quạu, mếu, cười tít mắt và choáng váng. Hai lần bế liên tiếp không trùng nét mặt. Robot giữ nguyên biểu cảm trong suốt lần bế và trở về mặt cười khi ngồi xuống.
- Đã thử trên Chromium ở 1440 × 880 bằng chuột và 390 × 844 bằng cảm ứng mô phỏng, với dữ liệu mẫu tiếng Việt và tiếng Anh. Đã kiểm tra đổi chỗ, chuyển sang bàn trống, hủy bằng Escape và hủy cảm ứng. Shift+Enter vẫn mở bộ chọn bàn. Khi bật giảm chuyển động, tư thế bế đứng yên.
- TypeScript, ESLint trên các tệp đã sửa và 351 kiểm thử frontend đều đạt trên bản thử cục bộ.

## Hộp chọn demo trong Trợ lý và Skill Recorder · Bản local ngày 25/12/2026

- Hai thẻ có minh họa riêng cho hóa đơn và hợp đồng. Từ 600 px, hai thẻ nằm cạnh nhau. Trên màn hình hẹp hơn, hai thẻ xếp dọc. Giữ nguyên nội dung và cách mở từng demo trong tab mới.
- Với dữ liệu mẫu cục bộ, TypeScript, ESLint trên thành phần đã sửa, bản dựng web public và 5 bài Playwright liên quan đều đạt. Đã kiểm tra thêm 15 trường hợp trong Chromium, gồm tiếng Việt, tiếng Anh, giao diện sáng và tối, giảm chuyển động, bàn phím, thử lại khi tab bị chặn và hai màn hình mở đầu. Cả hai lựa chọn đều hiện trọn ở 320 × 568 và 568 × 320. Chưa kiểm tra trên máy chủ.

## Mô tả kỹ năng đọc tin và xử lý nội dung · 25/12/2026

- Cập nhật hướng dẫn chọn chủ đề cho X, Facebook, LinkedIn, vnSocial và tin tức. Bảy kỹ năng xử lý dùng mô tả chung. Tên tiếng Anh của STT và TTS dùng ngoặc như tiếng Việt.
- TypeScript, ESLint trên các tệp đã sửa và 347 kiểm thử frontend đều đạt. Đã kiểm tra 30 thẻ trong Chromium ở chiều rộng 320, 390, 1280 và 1370 px với cả hai ngôn ngữ. Kiểm tra giao diện dùng dữ liệu cục bộ, chưa xác minh việc truy cập trực tiếp các nguồn tin.

## Pip trên Canvas và hai demo Workspace · 25/12/2026

- Gộp `codex/pip-canvas` tại `d1d0184` vào `main` tại `bb37062`. Xử lý xung đột ở Query, lịch sử hội thoại, trình chỉnh sửa Supplier và nhật ký nghiệm thu. Giữ ô soạn thảo cùng thanh công cụ chung của Studio. Pip tiếp tục cuộc trò chuyện theo dự án khi tạo agent. Chat trong hai demo vẫn tạm thời. Lịch sử Assistant chỉ giữ các cuộc trò chuyện chưa tạo agent trong 7 ngày kể từ lần hoạt động cuối.
- Kiểm tra mã sau khi gộp trên `phuoc-web-vm`. Lint, TypeScript, 342 kiểm thử frontend và Ruff đều đạt. Nhóm kiểm thử backend Recorder và hợp đồng dùng chung đạt 164/164. Git không còn đường dẫn xung đột và `git diff --cached --check` đạt.

## Gộp hai demo Workspace vào Studio · 25/12/2026

- Gộp nhánh demo `264bc13` với `main` tại `8318ab1`. Giữ trải nghiệm 8104 cho cả hai demo. Bấm toàn bộ thẻ Xem demo để chọn Hóa đơn hoặc Supplier, bấm toàn bộ thẻ Skill Recorder để mở công cụ. Nếp thực hiện, Pip hỗ trợ người dùng và chỉnh Canvas. Có thể xem lại từ lúc chuyển giao hoặc sau khi hoàn thành. Chỉ chat trong demo là tạm thời. Giữ gợi ý chủ động, lịch sử và quy tắc hiển thị Phiên mới của Studio.
- Đối chiếu thư mục Recorder với mã đã duyệt trên 8104. Dựng bản public riêng trên `phuoc-web-vm` qua `scripts/vnpt-gcp`. Trên Chrome, chọn Xem lại từ đầu ở cả hai màn hình chuyển giao đã quay về bản mẫu, không gọi lập kế hoạch hay thực thi. Ảnh `invoice-merged-handoff.png` và `supplier-merged-handoff.png` nằm trong `evidence/workspace-public/e7002001203accd6a062ee297ad974a9b56cc48acf9d4bd6a6beca59b6c08e77/`.
- Sau khi ghép thanh gợi ý mới, màn hình 320 × 640 bị khuất một phần thẻ Skill Recorder. Đưa lời chào về cùng hàng với Pip khi màn hình thấp và thu gọn lề thẻ trên điện thoại nhỏ. Cả thẻ nằm trong vùng nhìn thấy, giữ nguyên tiêu đề, chú thích, hình và nút.

## Chú thích phía dưới bên phải con trỏ · 25/12/2026

Dịch mép trái của bong bóng và hộp chữ sang phải 16 px so với đầu con trỏ người dùng mẫu. Nếu thiếu chỗ, giữ lề phải 12 px. Giữ nguyên khoảng cách dọc và nhịp bấm. Chỉ cập nhật web trên 8104 qua `scripts/vnpt-gcp`. Kiểm tra riêng vị trí bằng Chrome trên hai demo Việt và Anh ở 1440 × 900 và 390 × 844. Hộp nằm dưới con trỏ 48 px tại các ô đã kiểm tra, cách mép dưới hàng 39,75 px. Không chạy lại toàn bộ kiểm thử frontend. Xem `qa/workspace-public-corner-position-8104.log` và ảnh trong `evidence/workspace-public/66c5b4ffc9150089c14b4e6b0aee23181b6ef5e1c75dea69562e62f8dde93db0/`.

## Chú thích bám theo con trỏ mẫu · 25/12/2026

- Khi người dùng làm mẫu trong Workspace, bong bóng ba chấm đi theo vị trí thực của con trỏ đen. Chữ chỉ hiện khi chuyển động đã kết thúc. Thanh trình duyệt đã ghi vai trò nên chú thích chỉ giữ câu giải thích. Hộp nằm dưới vị trí thao tác, chừa cả hàng dữ liệu và thanh công thức trên Sheets. Bố cục hướng dẫn thực hành và chú thích riêng của Nếp vẫn được giữ.
- Với các lượt bấm tự động theo nhịp demo, chia đôi thời gian dừng sau khi trừ quãng di chuyển. Giữ đủ 106 ms cho thao tác nhấn ở tốc độ 1×. Trong bản ghi Chrome 1080 × 686, lần sao chép mã hợp đồng hiện chữ sau 731 ms, nhả chuột ở 2.260 ms, sau đó đứng yên 1.646 ms. Vị trí con trỏ không đổi trong lúc đọc kết quả.
- Dựng trên `phuoc-web-vm` bằng `scripts/vnpt-gcp`. ESLint, TypeScript và 297 bài frontend đạt. Trên màn hình 390 × 844, cả 10 bước Sheets trong hai demo Việt và Anh đều để trống từ 22 đến 39,75 px dưới hàng đang nhập trước khi hiện chú thích. Kiểm tra bản dựng độc lập ở `qa/workspace-public-caption-film.log` và `qa/workspace-public-caption-phone.log`.
- Đã thay riêng web của `vnpt-factory-test` trên 8104. Giữ nguyên API, Recorder, graph, PostgreSQL và production. Trên 8104, cả 3 bài Chrome đạt, gồm chế độ tối với giảm chuyển động và hai lượt [hóa đơn](http://127.0.0.1:8104/?view=workspace&lang=vi), [Supplier](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier) ở tốc độ thực. 343 mẫu di chuyển của hóa đơn và 442 mẫu của Supplier đều ẩn chữ và lệch ngang tối đa 2 px so với con trỏ. Kiểm tra khoảng trống dưới hàng đang nhập ở cả 10 bước trên desktop.
- Bản ghi `follow.gif`, số đo `pointer-samples.json`, ảnh `supplier-sheet.png`, `invoice-sheet.png`, `supplier-phone-record.png` và `invoice-phone-save.png` ở `evidence/workspace-public/9f59111536734fe91e5b0906f187789bc513221eaa72912eaa923dc174719508/`. Nhật ký `qa/workspace-public-caption-8104.log`, `qa/workspace-public-caption-invoice-8104.log` và `qa/workspace-public-caption-supplier-8104.log`.

## Nhịp con trỏ mẫu A · 25/12/2026

- Trong hai demo, con trỏ đen của người dùng mẫu và con trỏ xanh ngọc của Nếp đi thẳng, tăng tốc dần rồi chậm lại ở đích. Ở tốc độ 1×, thời gian di chuyển là 620 ms và nhấn là 106 ms. Kết quả xuất hiện khi nhả chuột. Lời giải thích và con trỏ được giữ tại chỗ cho đến khi sang bước kế tiếp. Vòng nhỏ 34 px neo ở điểm nhả. Không phát hiệu ứng nếu đã bật giảm chuyển động.
- Trong Canvas Supplier, con trỏ đen bấm mở Trợ lý, đặt con trỏ vào ô nhập và bấm gửi. Không tạo thêm lượt bấm khi gõ chữ. Pip nhấn giữ khi lấy node, nhả tại đích rồi dừng. Mốc duyệt, quyền dừng, cơ chế lưu và tổng thời gian chỉnh đồ thị giữ nguyên.
- Trên `phuoc-web-vm`, dùng `scripts/vnpt-gcp` dựng web public, chạy ESLint, TypeScript và 296 kiểm thử frontend. Qua 6 bài Chrome ở bản xem trước, gồm tự nhập, hủy chỉnh sửa, bàn phím, di động và giảm chuyển động. Trong lượt đo thật trên Chrome ở 1080 × 686, nút sao chép hợp đồng đổi trạng thái khi nhả, con trỏ dừng 3,18 giây và không dịch chuyển trong khoảng chờ. Đo trên bản mới ở `qa/workspace-public-cursor-arrival-film.log`.
- Chỉ cập nhật web của `vnpt-factory-test` trên 8104. Giữ nguyên API Studio, Recorder, graph, PostgreSQL và production. Hai lượt Chrome tốc độ thực đều đạt. [Hóa đơn](http://127.0.0.1:8104/?view=workspace&lang=vi) có 12 lần bấm của người dùng và 12 lần của Nếp. [Supplier](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier) có 14 lần mỗi bên, thêm 3 lần bấm của người dùng trong Query và 5 lần Pip thả trên Canvas. Kiểm tra điểm bấm, màu, số vòng phản hồi và vị trí chuột khi dừng.
- Kết quả tại `evidence/workspace-public/cf5e90f73b89033b8a7aea62fd33d8f195aeb5662292e9ac10ec4e42970b6fa6/`, gồm `user-arrival.gif`, `pointer-samples.json`, `invoice-lesson.png`, `supplier-lesson.png`, `supplier-add-gmail.png` và `supplier-connecting.png`. Nhật ký `qa/workspace-public-cursor-arrival-*.log`.

## So sánh chuyển động con trỏ · 25/12/2026

Bản thử độc lập trên `phuoc-web-vm` dùng hai SVG từ `c7ac36f`. Giữ nguyên Workspace, Canvas, 8104 và production trong lúc chọn mẫu. Ba phương án dùng cùng thời điểm hoàn tất thao tác. A đi thẳng trong 620 ms, B theo cung nhẹ trong 690 ms, C lấy đà trong 755 ms. Mỗi mẫu có phản hồi nhấn và nhả. Có thể xem lại đường cong hiện hành, phóng to, dừng và phát chậm 0,5×. Các cảnh dùng dữ liệu mô phỏng và không gọi API.

Qua `scripts/vnpt-gcp`, kiểm tra Chrome với ba nhân vật, ba kích thước và hai ngôn ngữ, gồm giữ và thả Gmail, phím tắt, tua từng nhịp và chế độ giảm chuyển động. Đã kiểm tra con trỏ, nhãn không bị cắt và nhãn không che node. Chrome giải mã đủ 152 khung hình Nếp và 169 khung hình Pip. HTML độc lập, ảnh và GIF trong `evidence/workspace-public/cursor-study-268d0445/`. Nhật ký `qa/workspace-public-pointer-sample.log`, `qa/workspace-public-pointer-gif.log` và `qa/workspace-public-pointer-evidence.log`.

## Phân vai Nếp và Pip trong hai demo Workspace · 25/12/2026

- Người dùng làm mẫu với con trỏ đen. Sau khi chọn **Bắt đầu**, Nếp (chim giấy xanh ngọc, mẫu G cùng bộ với Pip) làm việc trên dữ liệu thứ hai. Tên, màu con trỏ, nhãn tiến độ, chú thích, kết quả, thử thách và bản ghi đều chỉ rõ nơi Nếp thực thi. Cánh và mắt dừng chuyển động khi người dùng bật giảm chuyển động.
- Pip vẫn là trợ lý màu xanh dương. Ở demo Supplier, Nếp dừng khi cập nhật bảng. Sang Canvas, sau khi người dùng gửi yêu cầu, Pip kéo thả bước soạn nháp Gmail, thêm cổng duyệt và nối bước gửi. Việc đổi nhân vật không thay đổi logic Factory, dữ liệu mẫu hay quyền duyệt thư. Chỉ gửi mô phỏng.
- Trên `phuoc-web-vm`, qua `scripts/vnpt-gcp`, ESLint, TypeScript, 296 bài frontend, Ruff và 132 bài Recorder đạt. Trước triển khai, 9 bài Chrome đạt, gồm chuyển vai, giao diện tối, điện thoại, giảm chuyển động, lỗi lập kế hoạch, thử thách, hủy chỉnh sửa và tự nhập trong Query.
- Đã thay web và Recorder của `vnpt-factory-test` ở cổng 8104, giữ nguyên API Studio, PostgreSQL và graph. Không thay production. [Hóa đơn](http://127.0.0.1:8104/?view=workspace&lang=vi) và [Supplier](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier). Khi được hỏi tên và vai trò mà không gợi ý đáp án, Baseline A xác định đúng Nếp kiểm tra hợp đồng, Pip chỉnh workflow. Bài kiểm tra trò chuyện tạm thời dùng phản hồi giả lập để đối chiếu lịch sử PA bên ngoài.
- Sau triển khai, cả 4 bài Chrome đạt. Hai lượt chạy ở tốc độ thật kiểm tra nhãn và con trỏ của Nếp, chuyển lại nút chat Pip khi được tự do khám phá, rồi kiểm tra Pip trong Query và lúc kéo Gmail trên Canvas của Supplier. Hai bài còn lại kiểm tra câu trả lời thật và cách ly lịch sử chat.
- Ảnh VM trong `evidence/workspace-public/268d044545e1e75a6a9f7f42f07ade4f1b8f894dc60762ff377eb24fbcfa465e/` gồm `invoice-nep.png`, `supplier-decision.png`, `supplier-add-gmail.png`, `supplier-mail-gate.png`, `supplier-connecting.png` và `supplier-roles.png`. Nhật ký trong `qa/workspace-public-nep-*.log`.

## Demo Supplier với con trỏ Proactive · 25/12/2026

- Dùng chung hàm `preview` và `Pointer` với chế độ Proactive của Studio. Sau khi gửi prompt hợp lệ, Pip kéo Nháp Gmail đến sau Bảng trạng thái, đặt HITL lên bảng và Gmail, thêm Gửi, rồi kéo dây từ cổng ra của Gmail tới cổng vào của Gửi. Các vị trí thả bám theo kích thước và hướng của đồ thị. Biểu tượng, cổng và dây nối thuộc Canvas, không tương tác với Gmail bên ngoài.
- Các bước trung gian chỉ hiển thị bản nháp. Trước lúc lưu, Esc hoặc Dừng hủy lượt chỉnh và giữ nguyên prompt. Khi hoàn tất mới gửi một lệnh `extend`. Quyền duyệt bảng, duyệt từng thư và gửi vẫn thuộc người dùng. Khi bật giảm chuyển động hoặc chỉ thay đổi ngưỡng ngày, bỏ qua lượt kéo thả.
- Kiểm tra trên `phuoc-web-vm` qua `scripts/vnpt-gcp`. ESLint, TypeScript và 296 kiểm thử frontend đạt, gồm kiểm tra thứ tự thêm node, cổng duyệt và liên kết. Web build với `PRODUCT=atomix` và `VITE_ATOMS_RECORDER=public`.
- Trên 8104, 9/9 bài Chrome đạt, gồm hộp chọn demo, hai chế độ màn hình, Proactive trong Studio và demo chạy đúng tốc độ. Bài giọng nói dùng lời thoại giả lập. Đã kiểm tra kéo thả, gắn HITL, đường nối, hủy giữa chừng bằng bàn phím và nút Dừng. Trường hợp sửa mốc nhắc thành 30 ngày vẫn còn đúng 1 thư nháp sau khi duyệt. Trên điện thoại, Canvas mở rộng theo chiều dọc trong khi Pip thao tác, sau đó trả lại bảng Query. Kiểm thử ở tốc độ thật đo thay đổi vị trí con trỏ giữa hai khung hình. Đã sửa bài thử chờ đúng sự kiện kéo vì đọc trạng thái cách nhau quá lâu có thể bỏ lỡ hiệu ứng ngắn.
- [Mở demo Supplier trên 8104](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier). Chỉ cập nhật web của `vnpt-factory-test` trên nền `08af39a`, giữ hộp chọn demo, API, graph, PostgreSQL và Recorder. Không thay production. Bản dựng, ảnh và kết quả nằm trong `evidence/workspace-public/11e745faa08fe52d564e57e3eb5fcfffb333759b5ee2545522be3f20050da63d/`, gồm `supplier-add-gmail.png`, `supplier-mail-gate.png`, `supplier-connecting.png` và `pip-mobile.png`. Nhật ký VM tại `qa/workspace-public-pip-proactive-8104.log`, `qa/workspace-public-pip-final-8104.log` và `qa/workspace-public-pip-qa-8104.log`.

## Hộp chọn demo · 25/12/2026

Hộp chọn dùng chung cho Trợ lý và Skill Recorder. Phần tiêu đề có bố cục riêng để không nhận nền và bóng của thanh trên cùng. Hai lựa chọn, nút đóng và hộp thử lại dùng cùng bảng màu sáng và tối của Studio. Khi mở, focus bắt đầu ở tiêu đề. Tab đi qua nút đóng và các lựa chọn. Escape trả focus về nút mở hộp.

Đã dựng bản web public và chạy 3 bài Chrome trên `phuoc-web-vm`, trước và sau cập nhật cổng 8104. Kiểm tra tiếng Anh ở 1440 × 900, tiếng Việt ở 320 × 568, chế độ giảm chuyển động, chọn bằng bàn phím, mở demo trong tab riêng và trường hợp tab mới bị chặn. Chỉ thay image web của cụm thử nghiệm.

Ảnh và kết quả trực quan trong `evidence/workspace-public/0543a1208b592324bcf2fd3b37a573174cb78465ed51b20efa4263ec788b2de3/`. Nhật ký triển khai và Chrome ở `qa/workspace-public-picker-deploy.log` và `qa/workspace-public-picker-8104.log`.

## Demo Supplier nối Skill Recorder với Workflow Assistant · 25/12/2026

- Lượt đầu dừng ở Bảng trạng thái. Mở Canvas để thấy luồng 9 bước, chưa có Gmail, điểm duyệt hoặc Send. Con trỏ người dùng mở Trợ lý workflow và nhập yêu cầu mẫu trong Query. Có thể dừng, tự nhập, hoặc xem đến hết. Query trong bài diễn tập chỉ lưu trong bộ nhớ của trang, không ghi vào phiên PA hay Studio.
- Dùng lại `SupplierCanvas`, thanh công cụ, khung soạn Query và bộ phân tích `supplierQuery` của Studio. Các tệp Canvas và Query liên quan trên nền `9c064fb` trùng nguồn trước chỉnh sửa với `main` tại `9122c00`. Không ghi vào tài khoản Studio, không dùng mô hình để tự cấp quyền. Đồ thị của bài mẫu cố định, cho phép hỏi, bật nhánh Gmail và chỉnh ngưỡng chờ. Phần gõ mẫu dùng cùng đường xử lý với người tự nhập.
- Server bắt đầu với Gmail tắt. Lệnh `extend` chỉ sửa bản xem trước và chỉ nhận số ngày chờ. Tracker tạo mã lượt chạy mới, với duyệt bảng và duyệt từng thư bắt buộc. Chỉ người dùng bấm Duyệt và chạy, Xác nhận và soạn nháp, Duyệt thư, Gửi nội bộ. Dữ liệu và hộp thư giả lập. Không có hoạt động ký hoặc gửi ra ngoài.
- Trên `phuoc-web-vm`, Ruff và 132 kiểm thử Recorder đạt, bao gồm từ chối lượt cũ, sai phiên, lặp quyết định và gửi trước khi duyệt. ESLint, TypeScript, 295 kiểm thử frontend và build public đạt. Kiểm tra lại bản Studio có đăng nhập bằng tài khoản mẫu riêng với bài Query sửa chốt duyệt Send và Gmail. Kiểm tra demo trên Chrome ở 1440 × 900 và 390 × 844, tiếng Việt, tiếng Anh, giảm chuyển động. Mẫu 7 ngày có 6 thư chờ duyệt. Khi tự nhập 30 ngày chỉ còn 1. Việc gõ prompt chưa tạo hoặc gửi thư.
- Bản thử chạy trên [8104](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier) trong cụm `vnpt-factory-test`. Đã cập nhật web và Recorder bằng `scripts/vnpt-gcp` trên VM. Giữ nguyên API Studio, PostgreSQL, graph, route công khai và production. Đã đối chiếu nguồn với image web `257922ef8ce8bae9047083a17acb98b5d81292ae89eab87ccb1e6683fd7c2cfd` và Recorder `22d07d07c773bfd9c0e86029302fc4b7efbf0e1ba467efb58dd53c77cab64328`. Xem nhật ký `qa/workspace-public-canvas-assistant-8104.log`, `qa/workspace-public-canvas-live-8104.log`, `qa/workspace-public-canvas-supplier-8104.log`. Ảnh Chrome ở `evidence/workspace-public/257922ef8ce8bae9047083a17acb98b5d81292ae89eab87ccb1e6683fd7c2cfd/` gồm `supplier-recorder-graph.png`, `supplier-user-prompt.png`, `supplier-assistant-graph.png`, `supplier-assistant-dark.png` và `supplier-canvas-phone-edit.png`.

## Dùng chung trải nghiệm của hai demo Workspace · 25/12/2026

- [Demo hóa đơn](http://127.0.0.1:8104/?view=workspace&lang=vi) và [Supplier Status Tracker](http://127.0.0.1:8104/?view=workspace&lang=vi&demo=supplier) dùng chung `BrowserFrame`, `MessageWindow`, `SheetToolbar`, `DemoGuide`, `Pointer`, đồng hồ phát và các hộp thoại của demo hóa đơn. Trong lúc xem, ứng dụng chỉ đọc. Sau khi người xem bấm Bắt đầu, Pip chuyển sang con trỏ xanh, đi nhanh qua các thao tác lặp và dừng ở nhận định Risk và kết quả cuối.
- Supplier phát lại 10 thao tác mẫu trên AR-26001 rồi áp dụng cho AR-26009 từ bản xem trước của Tracker trên server. Cùng VN-341, hợp đồng thứ nhất dùng Risk v2 In review thay cho v1 Cleared, hợp đồng thứ hai đủ điều kiện trình ký. Bài thử thêm AR-26006 thiếu Risk cho kết quả Missing data, không ghi trùng và vẫn giữ ghi chú khi chuyển tab trong cùng cửa sổ. Các tab Supplier được tách ra cửa sổ riêng chỉ nhận ảnh chụp dữ liệu lúc mở. Canvas 11 bước dùng luồng dựng sẵn. Xem Canvas và mở bảng không cấp quyền gửi thư. Đã kiểm tra 10 dòng, 3 có thể trình ký, 6 nháp sau khi duyệt bảng, duyệt, từ chối và gửi nội bộ riêng. Tất cả hệ thống nghiệp vụ dùng dữ liệu giả lập.
- Chạy trên `phuoc-web-vm` qua `scripts/vnpt-gcp`. Đạt ESLint, TypeScript, 290 kiểm thử frontend và build public. Đối chiếu Chrome 1440 × 900 trước và sau khi tách thành phần. 8/9 ảnh demo hóa đơn trùng từng byte, ảnh tra PO có 6 pixel khác ở viền chú thích. Chạy cả hai demo ở tốc độ thật, kiểm tra thêm bàn phím, 360 × 780, giảm chuyển động, tiếng Việt và tiếng Anh. Chat Pip dùng mô hình đang cấu hình để giải thích đúng hai hợp đồng. Bài thử cô lập lịch sử dùng phản hồi có kiểm soát.
- Ở chế độ public, bộ thử Workspace tự do cần mở `mode=free&scratch=1` và chọn bảng Đối soát trước khi kiểm tra dấu cộng. Đã cập nhật đường dẫn và thao tác trong bài thử. Chạy lại thành công các bài nhắn tin, SQL, công thức, chuyển nhiều tab, thực hành và di động. Bài thử Challenge giới hạn nút chọn hợp đồng trong hộp thoại để tránh trùng tên với các liên kết nguồn phía sau.
- Chỉ thay web của `vnpt-factory-test` tại 8104, giữ nền `9c064fb` của lần đồng bộ trước, giữ nguyên Recorder, API, graph và PostgreSQL cùng dữ liệu test. Không đổi production. Log `qa/workspace-public-demo-parity-8104.log`. Ảnh đối chiếu trước triển khai trong `evidence/workspace-public/487c607d2ac6c7e3e8b9cc21d5b930fef731aaddd85e44df93553e5443ff1bee/`. Ảnh chụp trên bản triển khai trong `evidence/workspace-public/e4d27624d1009f048b24f001827229029b0f18943ec692e7819b0936545047a6/` gồm `supplier-lesson.png`, `supplier-decision.png`, `supplier-free.png` và `supplier-missing.png`. Bản thử bổ sung chỉ đổi `tests/e2e/workspace-free.spec.ts`.

## Bản thử Workspace theo production trên cổng 8104 · 25/12/2026

- Tạo `codex/main-supplier-demo` từ `main` tại `9c064fb`. Khi bản này được duyệt trên VM, đã đồng bộ `vnpt-factory-test` từ 5 image của production tại cây `331bc12c1db4d5671b7c1e378e26f22a54eed511`. Đối chiếu ID của web, API, PostgreSQL, Recorder và graph, HTML gốc, dữ liệu phòng làm việc trừ hai mốc thời gian, schema, catalog và tệp mẫu. Giữ nguyên volume, tài khoản và mạng test riêng. Không sao chép dữ liệu người dùng.
- [Studio thử nghiệm](http://127.0.0.1:8104/?view=pa&lang=vi) chạy chế độ public của main, cùng thanh điều hướng và Skill Recorder nhúng. Đổi hai image cho web và Recorder của nhánh, giữ đúng API, PostgreSQL và graph của bản được duyệt. Các chức năng lưu agent của bản Recorder độc lập vẫn tắt. Nginx trên test ánh xạ tên miền phụ thành địa chỉ loopback. Chỉ bật `PA_LOOPBACK_PREVIEW` cho Recorder phục vụ tiện ích và giọng nói của bản thử. ZIP chỉ chứa quyền cho loopback. Không dùng tài khoản Google thật, không đổi production hoặc Caddy.
- Chỉ hai demo hóa đơn và Supplier Status Tracker dùng chat trong bộ nhớ của khung Pip đang mở. Không đọc lịch sử hoặc các ghi nhớ cá nhân, không đồng bộ qua tab và không thêm nội dung chat vào đề xuất được duyệt. Không đụng đến kho hội thoại cũ. Đã tạo phiên và ghi nhớ mẫu từ PA, mở từng demo, nhắn tiếp hai lượt, đóng và mở lại. Cả hai lần kho cá nhân trước sau trùng khớp và Workspace tự do vẫn đọc đúng phiên đã chọn.
- Cổng 8104 đạt 131 kiểm thử backend, 290 kiểm thử frontend, Ruff, ESLint, TypeScript và build public trên `phuoc-web-vm`. Chrome kiểm tra trước và sau khi đổi image cho tính năng phiên mới, lịch sử, bàn phím, ghi nhớ theo tài khoản. Dùng tài khoản thử qua trang đăng nhập để kiểm tra đổi vai trò. Không coi việc tự đặt khóa trong sessionStorage là đăng nhập thành công.
- Đạt 6 bài Chrome của bộ Supplier. Demo hóa đơn vẫn cho ra +80.000 ₫. Demo Supplier dùng Canvas dựng sẵn của Tracker, 3/10 hồ sơ có thể trình ký, 6 thư nháp, duyệt và gửi nội bộ riêng. Baseline A trả lời đúng hai hồ sơ Lotus Storage, bản Risk gần nhất và Mai Linh. Nguồn dữ liệu và hộp thư đều giả lập. Các bài kiểm tra lưu trữ dùng phản hồi có kiểm soát.
- Đạt 5 bài Chrome về phiên PA, ghi nhớ, Query, thử lại khi trình duyệt chặn tab và Skill Recorder nhúng. Bài Recorder ban đầu dùng clip tổng hợp quá ngắn. Đã tăng số khung hình khác nhau và thời lượng của clip thử rồi kiểm tra lại chọn tab, dừng, xem khung hình, sửa ghi chú, lấy lại đồng ý, hai ngôn ngữ và giao diện 320 px. Công cụ giải mã và quy trình ghi vẫn giữ nguyên từ main. Ảnh trong `evidence/workspace-public/f53db4a95fd9d1beb1e642e9cf514e941621162af27cb5ec5672a979162e8568/`.
- Đã triển khai bằng `scripts/vnpt-gcp` qua snapshot test. Nhật ký đối chiếu ở `qa/workspace-public-base-9c064fb.log` và `qa/workspace-public-deploy-8104.log`. Ảnh và kết quả ở `evidence/workspace-public/dd3a7b4a3dba3e0ac4f3f0ad2447b473b5c11beb61e315dd3aee5884f44a8be1/`, gồm `main-pa-history.png`, `main-supplier-drawer.png`, `main-invoice-drawer.png` và `supplier-recorder.png`. Mã ứng dụng trên VM trùng bản local, phần chỉnh bài kiểm tra video tách riêng.

## Giải thích kỹ năng trong thư viện · Bản local ngày 25/12/2026

- Mỗi kỹ năng có mô tả và một đoạn văn giải thích cách sử dụng bằng tiếng Việt và tiếng Anh. Cả 12 kỹ năng AI giữ nguyên tên theo từng ngôn ngữ. Kỹ năng tự tạo hiển thị các thao tác theo thứ tự đã lưu. Phần tùy chỉnh mặc định thu gọn.
- Đã kiểm tra 30 thẻ trong Chromium với dữ liệu mẫu ở chiều rộng 320, 390, 1280 và 1370 px, gồm giao diện sáng, tối và phím Escape. Đã đối chiếu tên AI với bản gốc và thử tìm kiếm, sao chép OCR, sửa bản sao, tạo bộ, thêm vào bộ đã lưu, mở Query và tra cứu hồ sơ mẫu bằng Knowledge Q&A.
- Sau khi gộp với main tại `370604d`, TypeScript, ESLint trên các tệp frontend đã sửa và 345 kiểm thử Vitest đều đạt. Bản xem thử dùng dữ liệu cục bộ. Chưa chạy kiểm thử tích hợp trên máy chủ hoặc triển khai.

## Skill Recorder trong Bước 01 · Bản local ngày 25/12/2026

- Trang giới thiệu giữ ba bước. Bước 01 hiển thị lần lượt gợi ý của ATOMS, phần mô tả bằng lời và cảnh làm mẫu bằng Skill Recorder. Hai nút ghi màn hình và tải video chỉ minh họa. Người xem cuộn hoặc chọn Bước 02 để tiếp tục. Câu hỏi thường gặp nằm ngay sau phần giới thiệu sự kiện. Khối cài Mirror và mục liên quan trong menu đã được gỡ khỏi trang giới thiệu.
- Đã kiểm tra bản landing độc lập bằng Playwright với Chromium trên máy local, ở chiều rộng 320, 390, 810, 1280, 1536 và 1920 px, cả tiếng Anh lẫn tiếng Việt. Hai nút không phản ứng với chuột hay cảm ứng. Đã kiểm tra điều hướng hai chiều, bàn phím, lưu nội dung prompt khi chuyển cảnh, giảm chuyển động, thay đổi lịch và chạy thử agent. Không phát hiện yêu cầu ra ngoài máy trong các tình huống này. Chưa chạy kiểm thử tích hợp trên máy chủ hoặc triển khai.

## Văn phòng 3D và tháp AI · 25/12/2026

- Tăng đường kính thân tháp từ 36,8 lên 43,2 m. Hai sàn, các tầng kính và phần nối dùng cùng bán kính 21,6 m. Chiều cao tầng vẫn là 4,25 m. Sảnh, mái, cửa trượt, bậc thềm, đèn và đường đi bộ đã được căn lại theo mặt tiền.
- Ba dãy có tổng cộng 15 vị trí. Khoảng cách tâm bàn tăng từ 4,66 lên 5,85 m, khoảng cách tâm dãy từ 6,30 lên 8,05 m. Cụm cây nằm ở hai đầu dãy. Robot tay chân ngắn ngồi trực tiếp trên ghế và nhún nhẹ. Giữ hiệu ứng nhấc robot, thả về ghế và phát lại chuyến bay từ sảnh của bản chính.
- Khu Review và hai cụm máy chủ mở thông ra văn phòng. Kiểm thử [bàn ghế và robot](../frontend/tests/agent-office.test.ts) kiểm tra độ cao đệm, chuyển động, thao tác kéo, khoảng trống giữa các bàn và mặt nước trong ly sứ. [Kiểm thử hình học](../frontend/tests/office-motion.test.ts) kiểm tra bán kính mặt dựng, đường bay và nhãn.
- Đã ghép riêng các thay đổi 3D lên `13e8b5c`. Trên `phuoc-web-vm`, bản ghép qua ESLint, 333 kiểm thử frontend trong 36 tệp, TypeScript và build atomix với cấu hình public. Tệp `AgentOffice-CvFPMf6J.glb` nặng 586.348 byte, SHA-256 `97dcea9ab121392de978ec1dd504648232bfbd9dda600bf2464a38b41ca8e8da`, trùng với mẫu đã duyệt.

### Kiểm tra trên production

- [Thay đổi 3D `7e29e13`](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/7e29e13da83095d47d4ef86c6cb1cf735e88c1f5) đã lên `main`. Máy chủ nhận thêm `8318ab1` về trang giới thiệu trước khi chuyển phiên bản. Cả 28 tệp mã, mô hình và kiểm thử của thay đổi 3D giữ nguyên. [Lần triển khai 121](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51792937879) qua bước kiểm tra HTTPS lúc 20 giờ 36 ngày 25/12, giờ Việt Nam. Năm dịch vụ của `vnpt-factory` đều ở trạng thái `healthy`.
- Office 3D và tên miền phụ trả cùng mô hình đúng SHA-256 phía trên. Các tệp `Studio-Bq-RvSz7.js` và `Office-RFdTRCms.js` từ cả hai tên miền trùng với image web đang chạy. Ảnh và kết quả kiểm tra nằm trên máy chủ trong `evidence/eca9645ea76ad55fcac227ae8d2c7331b60b7c52/office-release-primary/`.
- Trên đúng commit `8318ab1`, lệnh `bash scripts/vnpt-gcp test-web` qua ESLint, 333/333 kiểm thử, TypeScript và bản build độc lập. Hai ảnh Office ở 1440 × 832 px do Chromium chụp từ hai tên miền có cùng SHA-256. Kiểm tra thêm góc nghiêng của sàn và mặt dựng, sảnh, toàn tháp và Office ở 390 × 844 px. Không ghi nhận lỗi JavaScript, lỗi tải tài nguyên 3D hay cuộn ngang trong các cảnh này.
- Trong 8 bài Playwright trên production, 6 bài qua ngay trên `8318ab1`. Hai bài chờ hiệu ứng thả robot và nhãn của Archive vượt ngưỡng 5 giây khi chạy trên VM. Chạy riêng hai bài gốc trên `bb37062` với cùng ngưỡng đều qua. Đã xác nhận robot đổi chỗ bằng chuột, chuyển đến bàn 15 bằng bàn phím và giữ vị trí sau khi tải lại. Ngắt tải Office rồi mở Archive vẫn hiển thị đủ hai nhãn và quay lại Office được. Nhật ký nằm trong `office-release-public/qa.log` của cây trên và `evidence/16e1114ba2c0b899be2fdfae1903b65f09dacc1a/office-release-public-retry/qa.log`.

## Pip và Canvas trong một cuộc trò chuyện · Bản local ngày 25/12/2026

- Nhánh `codex/pip-canvas` tại mốc `13e8b5c`. Bản QA dùng cấu hình web công khai với origin loopback, dữ liệu mô phỏng và DB riêng trên `phuoc-web-vm`. Bằng chứng ở `evidence/recorder/be1584c846c1d4924613cbc8dbf166d6993cd132fab44cc1a1a95ef16b8272ba/pip-preview/`.
- Chrome tiếng Việt và tiếng Anh đã chạy qua **Tạo agent**, chuyển khung Pip sang phải, mở Canvas, sửa bằng chat, áp dụng HITL và tải lại. Graph Factory trả về ở trạng thái `TESTED` trong sandbox. Studio thực thi các node trên Canvas. Ca khách tạo bảng bốn cột có CSV. Ca đăng nhập đọc hóa đơn giả lập `INV-QA-38` bằng Baseline B, kết quả có nhà cung cấp Orchid Demo và tổng 235.50 USD.
- Kiểm tra bàn phím và màn hình 390 × 844. Mô phỏng lỗi 503 rồi thử lại tạo đúng một project. Đồng hồ trình duyệt kiểm tra hai cuộc trò chuyện, xóa cuộc trò chuyện hết hạn và gia hạn 7 ngày khi có tin nhắn mới. Phần trao đổi trước khi tạo agent được giữ theo project trên trình duyệt ban đầu.
- TypeScript, ESLint, 320 kiểm thử frontend, Ruff và 159 kiểm thử backend trong nhóm Recorder và shared đều đạt. Hai bài Playwright kiểm tra luồng tạo agent có đăng nhập và khách đều đạt.

## Tin nhắn chủ động của Pip · Bản local ngày 25/12/2026

- **Trợ lý** nằm giữa **Agent** và **Kỹ năng**. Mỗi lần chọn **Trợ lý**, mục **Nhập yêu cầu** mở trước. Chọn **Gợi ý chủ động** để thấy hai tin nhắn mẫu, mỗi tin có ảnh Pip, tiêu đề và nút **Xem ví dụ**. Không có ô trả lời, tab Mirror hay bước phân tích. Tên file, nhóm Zalo, trang tính và số liệu trong ví dụ đều là giả lập.
- Mỗi tin đều có nút **Tự động hóa việc này** (Automate this task). Nút mở đúng bản nháp ở **Nhập yêu cầu** để người dùng sửa và gửi. Trợ lý bỏ qua những việc cần thêm thông tin hoặc chưa có nội dung nháp.
- Chấm xanh trên **Trợ lý** ở thanh điều hướng, chấm cạnh **Gợi ý chủ động** và thông báo gộp của Pip dùng chung trạng thái đã đọc. Mở **Nhập yêu cầu** vẫn giữ hai chấm. Chọn thông báo mở thẳng các gợi ý. Xem gợi ý chỉ xóa dấu chưa đọc của Pip. **Đọc tất cả** cũng xóa cả hai chấm. Tải lại trang vẫn giữ trạng thái đã xem của dữ liệu mẫu.
- Tin nhắn và bản nháp mô tả agent tự theo dõi tin Zalo, cập nhật đúng dòng Excel và tự thêm hóa đơn mới sau khi kiểm tra trùng mã. Người dùng không cần dán dữ liệu. Bản local chưa kết nối Zalo hoặc ghi vào tệp thật.
- Đổi chế độ liên tiếp vẫn giữ nội dung đang soạn. Pip bay từ vị trí hiện tại và dừng ở chế độ chọn sau cùng. Đã kiểm tra ba chữ Z khi ngủ, giao diện sáng và tối, tiếng Việt và tiếng Anh, màn hình 320 px, 390 px và desktop.
- TypeScript, ESLint trên các tệp giao diện đã sửa và 318 kiểm thử frontend đều đạt. Đã chạy 9 kịch bản [gợi ý và thông báo](../tests/e2e/mirror-insights.spec.ts) và 2 kịch bản [màn hình chào và chuyển bản nháp sang Query](../tests/e2e/public-office.spec.ts) bằng Playwright local. Dữ liệu Studio và phản hồi chat được giả lập. Liên kết xem riêng từ tiện ích vẫn dùng bước xác nhận trước khi phân tích. Bản thử chỉ dùng bộ quy tắc cho bước này. Chưa gọi mô hình thật hay triển khai.

## Mirror trong Factory · 25/12/2026

- Mở Mirror hoặc ca mẫu. Tab chỉ đọc ca hiện tại hoặc ca gần nhất còn lưu. Nút quản lý dẫn tới trang cài đặt để điều khiển ca. Console riêng không có tab này.
- Chọn **Phân tích bằng AI** sau khi đăng nhập. [API](../contracts/atomix.md#mirror-suggestions) chỉ nhận số liệu và mã thuộc danh sách cho phép. Gợi ý ghi rõ khi dùng quy tắc dự phòng. Nhấn mã P hoặc S để xem chuỗi thao tác hoặc các lần chuyển ứng dụng. Chọn **Tạo agent**, sửa yêu cầu và **Mở trong Factory** để chuyển bản nháp sang Canvas. Workspace demo dùng chung, chỉ thử với dữ liệu mẫu.
- VM `phuoc-web-vm`, môi trường thử tách riêng với PostgreSQL và HTTPS. Ruff, 156 kiểm thử API, ESLint, 313 Vitest và TypeScript đạt. Kiểm tra bằng bàn phím, tiếng Việt và tiếng Anh, giao diện tối ở 320 và 390 px. Đã thử gói Chrome 1.1.0 với hai tab giả và giả lập phản hồi bản 1.0.0. Không ghi máy của người dùng.
- Chạy [kiểm tra tab](../tests/e2e/mirror-insights.spec.ts) cùng [kiểm tra bộ cài](../tests/e2e/mirror-setup.spec.ts). Chỉ bật `MIRROR_CHECK=rules` khi kiểm tra API không có khóa model. `MIRROR_CHECK=ai` yêu cầu model trả lời thật cho ca mẫu trên bản công khai. Kiểm thử dùng vùng QA tách biệt, chặn cuộc gọi trợ lý ở Canvas. Module Windows vẫn chờ chạy trên máy Windows thật.

## Tải và cài Mirror từ ATOMS · 25/12/2026

- Trang giới thiệu có mục Mirror. Lần đăng nhập đầu tiên trong Chrome trên máy tính mở trang hướng dẫn một lần, có nút **Để sau, vào Factory**. Điện thoại vào thẳng Factory. Cách cài và phạm vi dữ liệu ở [frontend/mirror](../frontend/mirror/README.md).
- Kiểm tra trên một bản dựng riêng ở `phuoc-web-vm` với PostgreSQL và HTTPS riêng: 308 Vitest, ESLint và TypeScript đạt. Playwright đạt 5 kịch bản Mirror bằng đúng tệp ZIP phát hành, gồm ghi sau khi đồng ý, tìm việc lặp, bỏ qua tab, xóa dữ liệu và chuyển yêu cầu sang Factory. 4 kịch bản đăng nhập và làm việc chung vẫn đạt.
- Chrome 159 trên Mac với hồ sơ tạm: đi trọn hướng dẫn từ cài tiện ích, cài module, ghi, kết thúc tới gỡ. Trang tự sang bước sau trong khoảng 1,5 đến 3 giây. Tiện ích được nạp qua giao thức gỡ lỗi, chưa thử thao tác kéo ZIP bằng tay trong lượt này.
- Lượt này tìm ra và sửa một lỗi: người chỉ dùng ứng dụng trên máy, không thao tác trên web, không thấy thời gian theo ứng dụng.
- **Chưa chạy trên máy Windows thật.** Bộ cài Windows mới kiểm tra cú pháp bằng PowerShell trên Linux. Trang hướng dẫn ghi rõ đây là bản thử nghiệm.

## Pip hoàn tất demo đối soát · 25/12/2026

- Màn chuyển sang phần 2 chỉ có **Bắt đầu**. Hộp thoại cuối rộng tối đa 560 px. Một câu tóm tắt số bước Pip đã làm và kết quả đối chiếu hóa đơn với đơn mua. Nếu hai số tiền khác nhau, câu này nêu rõ hóa đơn cao hơn hay thấp hơn bao nhiêu và chỉ in đậm khoản chênh lệch.
- **Xem Canvas** là nút chính, cạnh **Tiếp tục khám phá**. Nút **Xem lại từ đầu** trong hộp thoại và trên thanh công cụ dùng chung bước xác nhận.
- Đã thử tại máy trên Chrome bằng API mô phỏng, rút ngắn thời gian chờ giữa các bước. Các lượt thử tiếng Việt và tiếng Anh ở 320, 390, 561, 1280 và 1440 px bao gồm kết quả khớp và chênh lệch hai chiều. Đã kiểm tra đích liên kết Canvas, phím Tab, Enter, Escape, hủy xác nhận và khởi động lại từ cả hai vị trí.
- Sau khi đồng bộ main, build public, TypeScript, ESLint trên các tệp đã sửa trong frontend, 308 kiểm thử Vitest và 8 lượt thử giao diện trên Chrome đều đạt tại máy. Chưa kiểm thử trên máy chủ dự án.

## Nút Phiên mới trên màn hình chào của Pip · 25/12/2026

- Màn hình chào ẩn **Phiên mới** kể cả khi có lịch sử hoặc đang nhập bản nháp. Người dùng vẫn mở được **Lịch sử trò chuyện**. Nút **Phiên mới** hiện khi gửi tin hoặc mở lại cuộc trò chuyện cũ.
- Đã thử trên Chrome tại máy với dữ liệu mô phỏng ở 320, 390 và 1440 px bằng tiếng Việt và tiếng Anh. Đã kiểm tra chuyển phiên bằng bàn phím, tải lại trang và mở lại hội thoại cũ. Build, TypeScript, ESLint trên thành phần đã sửa, 294 kiểm thử Vitest và 8 kiểm thử Playwright đều đạt sau khi đồng bộ main.

## Vùng bấm trên hai thẻ của Pip · 25/12/2026

- Chỉ **Xem demo** và **Mở công cụ** trên màn hình chào nhận thao tác mở. Bấm vào hình, nội dung hoặc khoảng trống và bôi đen chữ “Pip” đều giữ nguyên trang. Khi dùng Tab, viền focus chỉ bao quanh nút.
- Đã thử trên Chrome bằng dữ liệu mô phỏng tại máy, với tiếng Việt và tiếng Anh, giao diện sáng và tối, chiều rộng 320, 390, 768 và 1440 px. Demo mở tab mới và giữ bản nháp. Skill Recorder mở trong Studio. Hai liên kết thu gọn trong cuộc trò chuyện vẫn hoạt động.
- Build giao diện public, TypeScript, ESLint trên thành phần đã sửa, 294 kiểm thử Vitest và 4 kiểm thử Playwright liên quan đều đạt tại máy.

## Giữ đăng nhập 30 ngày · 25/12/2026

- Trước đây máy chủ giữ phiên 12 giờ, còn trình duyệt chỉ nhớ người đăng nhập trong từng tab. Đóng tab hoặc mở tab mới là trở về Khách dù cookie còn hạn.
- Giờ cookie và dòng trong `shared.login` cùng hết hạn sau 30 ngày. Tab mới nhận lại người đăng nhập gần nhất. Máy chủ vẫn kiểm tra cookie ở mọi yêu cầu, bản nhớ trong trình duyệt không cấp quyền. Vùng QA giữ mức 12 giờ.
- Nút Open Factory trên trang giới thiệu vào thẳng Factory khi còn phiên. Đăng xuất xóa phiên trên máy chủ và bản nhớ trong trình duyệt. Trang quyền riêng tư đã ghi thời hạn mới.
- Kiểm tra trên một bản dựng riêng ở `phuoc-web-vm` với PostgreSQL và HTTPS riêng: 123 kiểm thử API, 294 Vitest, ESLint và TypeScript đạt. Cookie trả về `Max-Age=2592000`, dòng trong cơ sở dữ liệu còn 30,00 ngày. Playwright xác nhận mở tab mới sau khi đóng tab cũ, mất cookie thì về trang đăng nhập, đăng xuất thì tab mới là Khách. Cùng kịch bản này báo lỗi trên bản công khai cũ với 43.200 giây.
- Kịch bản bay vào tòa nhà 3D trong `atoms.spec.ts` không đạt khi máy chủ đang tải nặng, cả trên bản này lẫn bản công khai hiện tại. Chín kịch bản còn lại của tệp đạt.

## Hướng dẫn cài tiện ích trong Browser agents · 25/12/2026

- Hướng dẫn có năm bước từ trên xuống. Bước 1 tải ZIP và giải nén, bước 2 sao chép địa chỉ. Ảnh Chrome tiếng Anh ở bước 3 khoanh công tắc **Developer mode**, ảnh ở bước 4 khoanh nút **Load unpacked**. Bước 5 chỉ cách ghim ATOMS Skill Recorder và kiểm tra kết nối.
- Bố cục một cột dùng danh sách đánh số. Liên kết tải nằm trong câu đầu, địa chỉ và ảnh nằm ngay dưới câu hướng dẫn tương ứng. Có thể phóng to từng ảnh bằng bàn phím và bấm Escape để trả tiêu điểm về nút phóng to. Nút kiểm tra kết nối và trạng thái đặt ở bước 5. Trong Studio, nút quay lại trên thanh công cụ đưa người dùng về Skill Recorder.
- Kiểm tra local với dữ liệu mô phỏng ở các chiều rộng 320, 390, 544, 768, 840, 1024, 1280 và 1440 px cho cả hai ngôn ngữ. Đã thử sao chép bằng bàn phím với clipboard giả lập, cả khi thành công và khi trình duyệt từ chối. Kiểm tra TypeScript, ESLint cho thành phần đã sửa, build giao diện và 290 bài kiểm thử Vitest đều đạt.
- Đã tải gói ZIP qua trang local, đối chiếu nội dung với gói do backend tạo rồi giải nén và nạp vào hồ sơ Chromium riêng. Khi chưa kết nối, trang ẩn liên kết mở phiếu mẫu. Khi kết nối thành công, hướng dẫn biến mất và liên kết mở đúng phiếu ở tab mới. Chưa kiểm thử trên VM hoặc triển khai.

## Logo ứng dụng trên laptop · 25/12/2026

- Dùng sáu SVG FY26 nguyên bản từ [danh mục Microsoft 365](https://www.microsoft.com/en-us/microsoft-365/products-apps-services) cho Outlook, OneDrive, Teams, Excel, Word và PowerPoint. Tệp lưu trong `landing/assets/m365-*.svg`. Dock và các thẻ chờ ảnh tải xong trước khi vẽ lên canvas.
- Đã kiểm tra bản build public ở local bằng Chrome với chế độ giảm chuyển động. Cả hai ngôn ngữ ở 1440 × 832, 390 × 844 và 320 × 690 đều hiển thị các logo. Đã thử chỉnh yêu cầu bằng Enter, mở workflow, đổi lịch, tắt phê duyệt rồi chuyển ngôn ngữ. Trang giữ nguyên các lựa chọn.
- Bổ sung đuôi WebP mà trang đã dùng vào danh sách định dạng cho công cụ xem trước. Đã đọc đủ 51 tài nguyên của bản xem trước, gồm sáu SVG mới.

## Lịch sử trò chuyện của Pip · Kiểm tra local 25/12/2026

- Thanh trò chuyện có nút **+ New session** hoặc **+ Phiên mới**. Menu lịch sử đánh dấu phiên đang mở và hiển thị một dòng trả lời gần nhất. Nút Memory đã được bỏ. Các ghi nhớ đã lưu vẫn có thể xem và xóa trong menu.
- Đã kiểm tra trên Chromium với dữ liệu mô phỏng ở 320, 390, 1024 và 1440 px, có tiếng Việt, tiếng Anh, giao diện sáng, tối và chế độ giảm chuyển động. Đã thử chuyển giữa hai phiên cùng tên, quay lại phiên trống, giữ bản nháp khi chọn lại phiên hiện tại, xóa phiên, xóa ghi nhớ, dùng phím mũi tên, Home/End và Esc.
- TypeScript, ESLint cho thành phần đã sửa, hai bản build giao diện và 290 kiểm thử Vitest đều đạt. Chưa kiểm thử trên máy chủ hoặc triển khai.

## Skill Recorder mở thẳng hộp chọn tab · Kiểm tra local 25/12/2026

- Trên trang chính của Skill Recorder, **Ghi thao tác** và **Bắt đầu ghi** mở hộp chia sẻ của trình duyệt bằng một lần bấm. Đã bỏ nhãn **Thử nghiệm**, lựa chọn **Bảng mẫu** cùng liên kết mở bảng ở cả hai giao diện. Khi không thể ghi màn hình, người dùng có thể tải video lên.
- Chrome 159 đã ghi và bỏ bản ghi từ một tab chứa dữ liệu giả lập với mic bị chặn. Đã thử bàn phím, hủy, thử lại và trình duyệt thiếu chức năng chia sẻ. Giao diện tiếng Việt và tiếng Anh không tràn ngang ở 320, 390, 1280 và 1440 px. Chromium 143 chạy không giao diện thoát khi bỏ bản ghi, tái hiện cả trên mã gốc `ee06fb8`.
- TypeScript, ESLint trên mã đã sửa, 290 kiểm thử frontend, hai bản build và bài Playwright đi từ Pip tới phần ghi và xem lại video đều đạt trên máy cá nhân với API mô phỏng. Chưa triển khai hoặc kiểm thử trên máy chủ.

## Bỏ kiểm thử khỏi luồng phát hành tự động · 25/12/2026

- Trong giai đoạn MVP, đội thử sản phẩm ngay trên bản công khai. Bộ triển khai không còn chạy `test-api`, `test-web`, `sovereign-test` và Playwright. Vẫn giữ kiểm tra TypeScript khi build, kiểm tra container khỏe, `smoke` bằng curl và tự quay lui khi các bước đó lỗi.
- Mốc trước thay đổi là commit `2b64aa0`, mất 15 phút 36 giây từ lúc máy chủ nhận tới khi đạt. Playwright và `smoke` chiếm 9 phút 37 giây, ba bộ kiểm thử còn lại khoảng 2 phút 20 giây.
- Trước mỗi lần build, máy chủ tự xóa image cũ của ATOMS, giữ bản đang chạy, bản để quay lui và bản của các môi trường khác. Xem [quy tắc dọn](runbooks/gcp.md#dọn-image-cũ).
- Các bộ kiểm thử vẫn chạy được bằng tay. Xem [runbook](runbooks/gcp.md#kiem-thu-thu-cong).

## Đăng nhập bằng Google · Kiểm tra local 25/12/2026

- Biểu mẫu công khai dùng Inter ở cả hai ngôn ngữ. Hai lựa chọn Google và Microsoft dùng Google Sans 500, cao 32 px và đặt logo bên trái. Microsoft vẫn có nhãn “Sắp có”. Đã bỏ nút “Điền lại tài khoản demo” và hướng dẫn cũ khi nhập sai. Trang vẫn điền sẵn tài khoản mẫu.
- Đã đặt nút chính thức cỡ vừa của Google ngay trên biểu mẫu và bỏ bước xác nhận của ATOMS. Đã thử mã local trên trang miền phụ trong trình duyệt riêng ở 320, 390 và 1440 px. Một lần bấm mở cửa sổ đăng nhập của Google. Đã đóng cửa sổ trước khi chọn tài khoản.
- Đã kiểm tra 108 trường hợp mô phỏng với 18 kích thước, hai ngôn ngữ và ba trạng thái Google. Đã thử đổi ngôn ngữ sau khi nhập sai, sửa mật khẩu để xóa cảnh báo và mở lại sau khi Google từ chối đăng nhập. TypeScript và ESLint đều đạt.

## Tự chép lời vào ô nhập của Pip và Recorder · 25/12/2026

- Bấm ✓ hoặc ghi đủ 25 giây sẽ bắt đầu chép lời. Chữ được nối vào bản nháp, con trỏ ở cuối câu và người dùng tự gửi. Khi hai lượt nghe cho ra số khác nhau, chọn một câu để chèn ngay. Luồng này thay cho bước nghe lại và bấm chép lời ở lần kiểm tra trước.
- Đã kiểm tra local trên Chrome bằng mic và phản hồi mô phỏng, tiếng Việt và tiếng Anh, nền sáng và tối, bàn phím và các chiều rộng 320, 390 và 1440 px. Đã thử WAV và WebM, tự dừng ở giới hạn, hủy bằng ✕ và Esc, từ chối mic, phản hồi trống, thử lại một bản ghi sau lỗi, hủy khi đang chép và bỏ qua kết quả đến muộn. Mỗi lần hoàn tất chỉ gọi chép lời một lần, không tự gửi chat.
- Trên Recorder, đã thử hủy, nối hai lần đọc vào bản nháp có sẵn và chọn khi số khác nhau. Đã kiểm tra lại tiêu điểm sau khi chèn. Build cấu hình public, TypeScript, ESLint trên các tệp TSX đã sửa và 290 kiểm thử Vitest đều đạt. Chưa gọi model API thật hoặc triển khai lên máy chủ.

## Biểu tượng Microsoft 365 trên trang giới thiệu · 25/12/2026

- Dock trên laptop hiển thị Outlook, OneDrive, Teams, Excel và Word cùng ATOMS. Thẻ ứng dụng dùng PowerPoint, thẻ hoạt động dùng Outlook. Gợi ý trên laptop và sơ đồ workflow cùng hiển thị Outlook, Excel và Teams. ATOMS vẫn ở bước phê duyệt.
- Đã xem bản HTML độc lập trên Chrome với chế độ giảm chuyển động, tiếng Anh và tiếng Việt ở 1440 × 832, 390 × 844 và 320 × 690. Đã hạ hai thẻ nổi trên màn hình dọc để lộ toàn bộ Dock. Đã thử sửa yêu cầu bằng Enter, đổi lịch, tắt phê duyệt bằng phím cách và đổi ngôn ngữ. Nội dung và lựa chọn đều được giữ lại.
- Chưa chạy bản tích hợp trên máy chủ dự án hoặc triển khai thay đổi này.

## Skill Recorder trong Studio · Kiểm tra trước phát hành 25/12/2026

- **Ghi thao tác** và **Agent web** dùng một cột. Đã bỏ video mẫu, hai tab **Việc lặp lại** và **Nguồn và skill**, khung chat bên cạnh và hai liên kết thực hành cuối trang. Bản thử nghiệm độc lập giữ các công cụ này. Bản nháp và bước duyệt quy trình vẫn có phần chat.
- Thẻ **Xem demo** nằm dưới khung ghi và mở hướng dẫn đối soát hóa đơn trong tab mới theo ngôn ngữ đang dùng. Đã mở bằng Enter ở 1440 px và nhấp ở 390 px trên bản xem trước với dữ liệu mô phỏng. Cả hai đều vào được phần đầu demo và giữ nguyên tab ghi. Đã xem bố cục sáng và tối cùng các kích thước từ 320 đến 1440 px.
- Từ **Cách cài** hoặc màn hình chọn nguồn, mũi tên cạnh tiêu đề trở về **Skill Recorder**. Bấm thêm lần nữa để về **Pip**. Khi Chrome mô phỏng hủy, từ chối hoặc không khởi động được chia sẻ, Recorder cho chọn lại nguồn. Bấm quay lại khi chờ chia sẻ hoặc sau khi chia sẻ thất bại không hiện hộp thoại bỏ bản ghi.
- Sau khi thử lại bằng bảng mẫu, đã áp dụng thao tác lấy ba dòng đầu. Hủy yêu cầu bỏ bản ghi vẫn giữ bước này. Sau khi dừng ghi, sửa ghi chú tự bỏ chọn ô đồng ý gửi. Khi xác nhận bỏ bản ghi ở bước xem lại, Recorder quay về màn hình chính.
- Đã bổ sung kiểm tra hồi quy trong `tests/e2e/public-office.spec.ts`. ESLint và kiểm tra cú pháp CSS đều đạt. Khi kiểm tra thêm kiểu dữ liệu của các bài thử, TypeScript báo lỗi có sẵn ở phép đo `offsetWidth` của nút Google. Chưa thử phân tích bằng AI trên bản xem trước.

## Căn chỉnh nút đăng nhập · Kiểm tra local 25/12/2026

- Hai lựa chọn Google và Microsoft dùng chung chiều rộng với biểu mẫu, tối đa 400 px. Cả hai cao 40 px và cách nhau 10 px. Microsoft vẫn bị khóa và có nhãn “Sắp có”.
- Lời nhắc về workspace dùng chung và dữ liệu mẫu nằm ngay dưới tiêu đề ở cả hai ngôn ngữ. Dưới hai nút chỉ giữ liên kết quyền riêng tư khi Google khả dụng.
- Đã kiểm tra 78 trường hợp trên Chrome với hai ngôn ngữ, 13 kích thước từ 320 đến 1920 px và ba trạng thái của Google. Bản xem trước mô phỏng kích thước nút Google. Chưa kiểm tra giao diện này với tài khoản thật.

## Đăng nhập bằng Google · Kiểm tra trước phát hành 25/12/2026

- Trang `/login` dùng nút của Google. Máy chủ kiểm chữ ký, đơn vị phát hành, client, hạn dùng và mã chống dùng lại của từng trình duyệt, rồi cấp phiên cho workspace demo dùng chung của Trần Minh An. Không lưu mã Google, tên hay email. Tên chỉ hiện trong tab đang mở. Xem [hợp đồng](../contracts/atomix.md#google-sign-in).
- Trên `phuoc-web-vm`, trong container tách biệt với bản đang phục vụ, 123 bài API, Ruff, ESLint, Vitest, TypeScript và build đều đạt. Web, API và PostgreSQL dựng từ cùng Dockerfile của bản public, chạy sau HTTPS nội bộ với tên miền thật, không mở cổng ra máy chủ.
- Bộ `public-office.spec.ts` đạt 3/3. Đã kiểm tra màn hình 320 và 1280 px, hai ngôn ngữ, bàn phím, hiển thị tên, đăng xuất và trường hợp Google không tải được. Token giả nhận mã 401, xác nhận API đọc được khóa công khai của Google. Các bài dùng nút và danh tính mô phỏng, không đăng nhập tài khoản thật.
- Bốn bộ `shared`, `bfsi`, `atoms` và `acb` đạt 34 bài trên cùng bản dựng. Một bài chỉ dành cho bản riêng tự bỏ qua, các bài về triển khai riêng không chạy ở lượt này.
- Chính sách nội dung chỉ mở cho Google ở `/login` của bản public. Trang chủ và Factory giữ nguyên.

## Pip và demo hai phần · Kiểm tra local 25/12/2026

- Đã kiểm tra tiêu đề mở đầu bằng tiếng Anh và tiếng Việt ở 16 độ rộng từ 320 đến 1440 px trên Chrome. Tiêu đề tiếng Anh nằm trên một dòng ở các cỡ màn hình từ 480 px đã thử. Ở cỡ nhỏ hơn, cụm “the task” nằm cùng dòng.
- Pip bay ngẫu nhiên phía trên lời chào, thỉnh thoảng đi bộ, đứng nhìn quanh hoặc đáp xuống ngủ. Pip không đuổi theo chuột. Khi ngủ, Pip nhắm mắt và thở nhẹ cho đến khi người xem rê chuột vào hoặc chạm trực tiếp. Đã để yên hơn 17 giây, nhấn ngoài Pip, chuyển tiêu điểm bằng Tab và thử đánh thức bằng chuột và chạm mô phỏng.
- Workspace khóa các ứng dụng trong lúc demo chạy. Sau lượt làm mẫu, ATOMS chờ người xem chọn **Bắt đầu** trước khi yêu cầu kế hoạch. Đã thử đợi qua thời gian tự chuyển cũ, nhấn Escape, chọn **Xem lại từ đầu** và chạy tiếp phần 2. Nếu không nhận được kế hoạch, demo dừng và cho thử lại.
- Sau khi kiểm tra cả hai hóa đơn, Workspace mở quyền chỉnh sửa ngay trên bảng kết quả. PA tự bật và không có công tắc. Đã thử mở trợ lý, kiểm tra chênh lệch +80.000 VND ở E3, sửa ô A4, đổi qua ba tab, xem lại kết quả rồi khởi động lại demo. Nút xem lại trong chế độ tự do có bước xác nhận để tránh xóa nhầm các ô đã sửa.
- Đã chạy trên Chrome với dữ liệu mẫu và phản hồi lập kế hoạch, kiểm tra được mô phỏng riêng trong bản HTML ngoại tuyến. Đã thử tiếng Việt và tiếng Anh, nền sáng và tối, độ rộng 320, 390, 1280 và 1440 px. Chưa thử với dịch vụ thật hoặc triển khai lên máy chủ.

## Ghi âm trong Pip · Kiểm tra local 25/12/2026

- Khi bật mic, sóng âm chạy theo âm lượng và trở về đường chấm khi im lặng. Đồng hồ luôn hiện thời gian đã ghi và giới hạn 25 giây. Trong 5 giây cuối, thời gian đã ghi chuyển sang màu đỏ. Khi bật giảm chuyển động, các cột đã vẽ đứng yên.
- Dùng mic giả lập trên Chrome với tiếng Việt và tiếng Anh, giao diện sáng và tối ở độ rộng 320, 390 và 1440 px. Đã thử hủy bằng nút và Escape, giữ bản nháp, từ chối quyền mic, dừng để nghe lại, tự dừng ở giới hạn và ghi qua MediaRecorder. Không gửi âm thanh trước khi chọn chép lời. Kiểm tra bước chỉnh lời bằng phản hồi mô phỏng.
- Build cấu hình public, TypeScript, ESLint trên các tệp đã sửa trong frontend và 289 kiểm thử Vitest đều đạt. Chưa kiểm tra trên máy chủ dự án.

## Thanh điều khiển demo Workspace · Bản xem thử local

- Tiêu đề khung trợ lý trong Workspace chỉ giữ nút đóng. Người xem đổi ngôn ngữ trên thanh tab của Workspace.
- Đã bỏ nút **Assistant** và vạch ngăn trên thanh tab của demo. Vẫn có thể bấm biểu tượng dấu hỏi để hỏi về bước đang xem. Đóng tab demo để quay về cuộc trò chuyện ban đầu.
- Thanh demo giữ tiến độ, nút phát hoặc tạm dừng và menu **…**. Menu chứa **Thử thách PA**, **Tự ghi**, **Bản ghi** và **Tắt PA**. Khi tắt hướng dẫn, **Bật PA** hiện ngay trên thanh.
- Đã kiểm tra giao diện tiếng Anh và tiếng Việt trong Chrome với dữ liệu mẫu ở các chiều rộng 320, 390, 720, 1280 và 1440 px, gồm cả nền tối và giảm chuyển động. Phím cách trên nút **…** mở menu mà không đổi trạng thái phát. Escape đóng hộp thoại và trả tiêu điểm về nút **…**. Đã kiểm tra phát ở tốc độ 4×, số thao tác, xem lại từ đầu và bật lại PA.
- TypeScript và ESLint trên các thành phần đã sửa đều đạt. Bản xem thử chỉ cấp danh sách đơn mua mẫu. Chưa kiểm tra dịch vụ xác minh hóa đơn, lập kế hoạch PA hoặc thuyết minh trên máy chủ.

## Pip và demo đối soát hóa đơn · Kiểm tra giao diện 25/12/2026

- Trong Studio công khai, **Xem demo** mở Workspace ở tab mới và giữ bản nháp tại Pip. Khi trình duyệt chặn tab, hộp thoại hướng dẫn cấp quyền và cho thử lại. Thẻ **Skill Recorder** có hình minh họa, mô tả và nút **Mở công cụ** ngay dưới demo. Người dùng vẫn ở trong Studio khi mở công cụ.
- Đã xem bản mẫu HTML riêng ở hai ngôn ngữ, nền sáng và tối, chiều rộng từ 320 đến 1280 px. Với trang đích mô phỏng, Enter mở tab đúng địa chỉ, giữ nội dung đang nhập và **Thử lại** dùng được liên kết trình duyệt khi chặn `window.open`.
- TypeScript và ESLint đạt trên phần mã đã sửa. Đã cập nhật `tests/e2e/public-office.spec.ts` để kiểm tra quay lại từ tab demo và xử lý khi tab bị chặn. Chưa chạy bộ kiểm thử tích hợp trên VM vì máy làm việc thiếu khóa máy chủ SSH đã xác minh.

## Logo ACB trong Agents · Kiểm tra local 25/12/2026

- Nút mở dữ liệu và tiêu đề hộp thoại dùng chung [logo SVG từ trang chủ ACB](https://acb.com.vn/images/logo.svg), lưu trong `frontend/src/features/studio/logos/acb.svg`.
- Đã xem bản tiếng Anh trên máy tính và bản tiếng Việt ở 390 × 844 với dữ liệu mô phỏng. Cả hai vị trí đều hiển thị đủ chữ ACB và chấm xanh trong chữ C. Trên máy tính, Enter mở hộp thoại và Escape trả tiêu điểm về nút. Chưa chạy bộ kiểm thử trên máy chủ.

## Logo ATOMS trong Factory · Kiểm tra local 25/12/2026

- Bấm logo từ Agents 3D, Agents 2D, Skills, Archive hoặc workflow Agentic AI signals. Camera hiển thị sảnh, lùi ra toàn cảnh tòa nhà rồi bay vào tầng Agents 3D. Hai bàn agent mẫu hiện lại mà không cần bấm vào tòa nhà.
- Đã thử bấm lại giữa chuyến bay, chuyển trang giữa chừng và dùng phím Enter trên logo tiếng Việt sau hiệu ứng đăng nhập. Nút Agents vẫn vào thẳng tầng làm việc. Khi bật Giảm chuyển động, logo đưa thẳng về Agents 3D.
- Kiểm tra trên trình duyệt với dữ liệu mô phỏng ở khung rộng và hẹp. TypeScript và ESLint trên hai tệp giao diện đều đạt. Chưa chạy bộ kiểm thử trên máy chủ.

## Canvas sau demo hai phần · 25/12/2026

* Gộp giao diện của `main` với bản chạy Factory. Người xem bấm **Bắt đầu** tại bước chuyển lượt. Khi kết quả của lượt Pip được xác minh, cửa sổ chính mời người xem mở **Xem Canvas** hoặc **Tiếp tục khám phá**. Đóng bằng Escape giữ nguyên bảng. Mục **Kết quả** mở lại Canvas. Các lần chạy thử thách, tab phụ và lượt chưa xác minh không hiện lời mời.
* Canvas chỉ đọc dùng chung thành phần sơ đồ của Factory. Đường dẫn chỉ nhận mã lượt chạy. API đối chiếu phiên Recorder, trạng thái xác minh và mã nội dung bản phát hành. Không tạo dự án mới hoặc truyền nội dung hóa đơn lên URL.
* Trên `phuoc-web-vm`, Ruff và 64 kiểm thử backend liên quan đạt, bao gồm từ chối truy cập khác phiên, lượt chưa xác minh và kiểm tra hai chiều phép trừ. TypeScript, ESLint và 290 kiểm thử frontend đạt. Sau khi cập nhật đến `a51062d`, kiểm tra lại TypeScript, lint tệp phiên Recorder và 9 kiểm thử Workspace, Recorder đều đạt. Nhật ký trong `qa/factory-replay-merge-{backend,frontend,final}.log`. Không chạy lại E2E cho lần gộp này. Các kết quả trình duyệt bên dưới thuộc các đợt trước.

## Factory tạo agent đối soát cho Workspace · QA trước khi gộp demo hai phần, 25/12/2026

Nhánh `codex/factory-workspace-replay` tách từ `main` tại `7178735`. Bài kiểm chứng dùng dữ liệu giả lập trên `phuoc-web-vm`, qua `scripts/vnpt-gcp`. Các bản xem thử chạy trong mạng nội bộ, không mở cổng và không phát hành lên production hay 8104.

### Factory tự làm được gì?

Yêu cầu gửi vào Query là “Tạo agent đối soát hóa đơn từ tin nhắn. Tìm PO theo mã trong đơn mua, tính tiền hóa đơn trừ giá trị PO, ghi một dòng vào Sheets. Dừng nếu trùng hóa đơn hoặc thiếu PO. Đánh dấu kiểm tra khi chênh lệch khác 0.”

* **Đối chứng trên main.** Chỉ gửi `query` vào `POST /api/v1/proposals`. Tác vụ `0796ac28-984c-47f6-9283-bc4964cd9136` nhận diện nhầm thành `documents` và chọn Document Checklist. Bộ tư vấn Studio public với cùng câu hỏi chỉ đề xuất trích xuất dữ liệu. Bằng chứng trên VM nằm trong `evidence/replay-query/original-enterprise.txt` và `original-studio.txt`.
* **Sau khi bổ sung khả năng đối soát.** Factory có thêm mẫu quy trình `ledger`, quy tắc nhận diện yêu cầu và năm kỹ năng đọc tin, kiểm tra trùng, tra PO, tính hiệu và lập dòng kết quả. Mẫu quy trình và quy tắc nghiệp vụ do nhóm phát triển khai báo. Query phân loại và chọn cấu hình, gồm chiều phép trừ. Factory lắp ghép, kiểm thử và phát hành qua các bước duyệt. Bài kiểm chứng không giả định mô hình tự viết kỹ năng hay tự khám phá thuật toán từ hai hóa đơn.
* **Phép thử độc lập.** [Chương trình kiểm chứng](../backend/tests/sovereign/export_workspace.py) chạy trong image QA của API, dùng TestClient và PostgreSQL staging trong một tenant mới. Chương trình chỉ truyền câu hỏi vào API đề xuất, thực hiện các bước CONFIRM, PROPOSE, TEST, APPROVE, DEPLOY và gọi `POST /api/v1/runs` với desk vừa tạo. 10 đầu ra đủ, Theo đạt, Zara cho phép, Jude đóng gói. Mỗi bản được thử thêm với sáu đầu vào trên cả graph có checkpoint PostgreSQL và graph độc lập. Cả hai trả cùng kết quả. Việc duyệt ở đây được tự động hóa trong bài thử QA.
* **Dùng lại.** [Hai bản xuất](../backend/src/factory/sovereign/workspace_releases.json) lưu workflow đã duyệt cùng mã tác vụ, phép thử và phiên bản kỹ năng. Khi chạy, [bộ nạp](../backend/src/factory/sovereign/workspace.py) kiểm tra nội dung bản xuất, biên dịch lại, so khớp kết quả Query và chạy graph của Factory với tin nhắn và PO hiện tại. Dựng lại từ đầu sau khi tích hợp cho cùng workflow, định danh nội dung và danh sách kỹ năng. Public không cần quyền truy cập Enterprise. Con trỏ và các lần chuyển tab phản ánh thao tác mẫu trên giao diện. Agent quyết định dữ liệu ghi và khi nào phải dừng.

| Chiều trừ | Bản phát hành | Lượt chạy trong Factory | HD-008 | INV-662 |
| --- | --- | --- | ---: | ---: |
| Hóa đơn trừ PO | `d19d10af-bf21-4aaf-ba78-cb532e264139` | `8c64d37c-af66-40bb-949a-ceb477b33429` | +80.000 ₫ | −1.804 ₫ |
| PO trừ hóa đơn | `a0e7a27e-1982-4011-95a6-34976cd03446` | `db19d49a-54b2-49ac-bf8d-8173f8dc47c5` | −80.000 ₫ | +1.804 ₫ |

Hai chiều cùng trả về 0 cho INV-197. Không có dòng ghi khi thiếu PO, có hai PO trùng mã hoặc hóa đơn đã vào sổ.

### Trải nghiệm và giới hạn

* [Bài thử trên trình duyệt](../tests/e2e/recording-query.spec.ts) ghi thao tác tính `billed - amount` trên bảng orders, phân tích thật qua Recorder, mở dự án Query theo mã bản nháp và duyệt đến APPLIED. Query nhận các bước đã kiểm tra từ bản nháp qua `learn/submit`. Bản ghi sử dụng graph dựng agent chung với Enterprise và checkpoint trong phiên. Dữ liệu video không đi vào lịch sử dự án. Bài hướng dẫn hóa đơn cũ cũng dùng phép tính từ Factory, kèm điều kiện nghiệm thu DC-04.
* Trong bản build public qua HTTPS nội bộ, dự án Recorder tạo tác vụ `9fb116c2-0926-4b30-875f-f378f71e68d0`. Chọn **Chạy trong Workspace** rồi nhập TEST-92, PO-009 và 79.350.000 ₫. Lượt chạy `27a4712300ae45f7ae0311cf2b24c3bd` dùng bản `d19d10af` và trả −650.000 ₫ với PO 80.000.000 ₫. Mã lượt chạy trên yêu cầu ghi khớp mã lúc chạy và mã nội dung khớp bản phát hành.
* Workspace hỗ trợ phát lại thao tác đối soát đầy đủ với hai chiều trừ. Các thao tác bảng khác, kể cả lọc bớt dòng, vẫn chạy trong bảng thử của Query. Trước khi gộp với `main`, nút **Xem demo** dùng bản chuẩn bị sẵn và tự chuyển lượt. HD-001 khớp, HD-008 lệch +80.000 ₫. Trong một lượt Chromium không bấm chuột, 12 thao tác trúng mục tiêu, Pip bắt đầu sau 1,058 giây kể từ lúc chuyển lượt, cả hai phần mất 67,192 giây. Đây là số đo một lượt, không phải phân vị độ trễ.
* Video mẫu “Chênh lệch theo lô” được gửi vào Recorder chỉ với 12 khung hình. Baseline A đọc được phép tính `amount - declared`, lọc `delta != 0` và lấy hai cột `code, delta`. Query qua đủ các bước duyệt, chạy dữ liệu đã đổi và trả cùng biên nhận khi thử lại. Đã kiểm tra thêm giao diện mobile tiếng Anh với tùy chọn giảm chuyển động. Ảnh nằm trong thư mục `video/` cạnh `public/`.
* Ruff và 302 kiểm thử backend đạt, TypeScript, ESLint và 289 kiểm thử frontend đạt. Playwright đã kiểm tra điều hướng public, PA chuyển yêu cầu sang Query, bản ghi qua Query, demo không cần bấm, tiếp quản và phát lại trên ba tab. Ảnh và kết quả dựng lại nằm trong `evidence/replay-query/015833b7795a8fe94fc336b381394e8d0140ae1b990fec8dfac2017a6e953f3c/` trên VM. Bản public này được kiểm tra trước khi thêm nhãn các nút và mục chọn mẫu riêng cho Enterprise. Các thay đổi giao diện Enterprise đã được kiểm tra kiểu dữ liệu và kiểm thử frontend. Thư mục `public/` có `query-recording.png`, `query-approved.png`, `query-workspace.png` và `workspace-finish.png`.
## Phát hành Xem demo và Skill Recorder trên production · 25/12/2026 (giờ Việt Nam)

- GitHub `main` nhận commit [3311167](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/3311167e7f6cd80e689c62a09d9e6a4351f9555b). Bộ phát hành tự động trên `phuoc-web-vm` đã triển khai cây ứng dụng `e0c20cd40befb0936fb75ddd349632b97f6d1b95` qua `scripts/vnpt-gcp` vào cụm `vnpt-factory` cổng 8103. Cả năm dịch vụ đều healthy. PostgreSQL tiếp tục dùng container cũ.
- Chrome mở Pip trên production qua HTTPS. **Xem demo** đứng trước **Skill Recorder**. Đã mở Skill Recorder, kiểm tra ba video mẫu rồi quay lại PA. Bản ghi HD-001 khớp. Trong lượt tự thực hiện, `Baseline A` lập kế hoạch đối soát HD-008. Kết quả +80.000 ₫ được đánh dấu **Kiểm tra**. Nút **Thử thách ATOMS** hiển thị và nút **Trợ lý** trở về đúng trang.
- Hai tên miền công khai cùng tải `index-nWCYssF4.js`. Trên cả hai, API Workspace trả sáu đơn mẫu trong phiên hợp lệ, từ chối yêu cầu thiếu thông tin phiên và không mở API thư viện agent. Ảnh thật nằm trong `evidence/e0c20cd40befb0936fb75ddd349632b97f6d1b95/live-pip/` trên VM, gồm `pa-main.png`, `skill-recorder.png`, `human-example.png`, `handoff.png` và `hd-008.png`.
- `atoms-main` ghi nhận `passed` lúc 01:28:49 (UTC+7). 109 test API, 289 test frontend và 295 test tích hợp đạt. Qua HTTPS, Playwright đạt 51 bài, bỏ qua một bài dành riêng cho bản private. Khi staging khởi động lại, ba lượt kiểm tra kiến thức đầu trả 502. Sau khi tự thử lại, truy vấn MS-01 và kiểm tra gateway đạt. Đã kiểm tra lại MS-01, cả hai tên miền công khai và các image đang chạy sau khi phát hành.

## Xem demo và Skill Recorder trên bản web public · 25/12/2026

- Đồng bộ `codex/pa-query` với `origin/main` tại `d15938c`. Bản `VITE_ATOMS_RECORDER=public` giữ Pip trong Studio. Hai lối tắt dưới ô chat là **Xem demo** và **Skill Recorder**. Vẫn gửi được yêu cầu đã duyệt sang Query. Bản riêng và Enterprise giữ nguyên cách truy cập.
- Trên `phuoc-web-vm`, dùng `scripts/vnpt-gcp` để build và kiểm thử riêng với `PA_PUBLIC=1`, danh mục mô phỏng chỉ đọc, HTTPS nội bộ cho cả hai tên miền được phép và không mở cổng ra host. Chỉ dùng API Office của cụm test để lấy giao diện và dữ liệu mẫu. Không triển khai lên môi trường đang phục vụ. Đã qua lint, TypeScript, 289 test frontend, 124 test backend Recorder và kiểm tra nginx.
- Chrome mở demo bằng bàn phím, quay lại đúng PA, giữ Skill Recorder trong Studio và chuyển đúng một lần yêu cầu đã sửa từ PA sang Query. Bài chuyển yêu cầu dùng phản hồi chat giả lập. Đã kiểm tra tiếng Anh, tiếng Việt, desktop, màn hình nhỏ và chế độ giảm chuyển động. API public chỉ cung cấp dữ liệu, lập kế hoạch và kiểm tra của Workspace. Thư viện agent đã lưu vẫn thuộc bản test.
- Đạt 4/4 bài Chrome. Bản demo chạy tự động trong 68,5 giây. Qua bước **Đến lượt ATOMS**, Pip bắt đầu thao tác sau 3,28 giây. Cả 12 lần nhấn trúng mục tiêu. Bộ kiểm tra xác nhận HD-001 khớp và HD-008 lệch +80.000 ₫. Nút **Thử thách ATOMS** hiển thị ở cuối. Ảnh trên VM trong `evidence/recorder/2df2affd91bb2e1974a23638ae31c5186bbb7d0eb639f194647660c6c9de3bce/watch-live/`, gồm `public-pip.png`, `production-pip-vi-mobile.png`, `workspace-handoff.png` và `workspace-finish.png`.

## Agent nhận ảnh, văn bản và tạo báo cáo · 25/12/2026

[Hướng dẫn và tệp mẫu](input-workflows.md) · [Kết quả đầy đủ của 48 câu Query, 20 báo cáo và 10 ảnh](benchmarks/studio-inputs.md) · [Luồng kỹ thuật](langgraph-factory.md#studio-public--báo-cáo-từ-ảnh-hoặc-văn-bản)

- **Phạm vi.** Studio public trên Google Cloud, HTTPS, dữ liệu tổng hợp trong các tài khoản sandbox. Tạo đề xuất trên Query, xác nhận dựng, nhập liệu khi bấm Run, kiểm tra văn bản, trích xuất, duyệt nếu cần và mở lại tài liệu trong Activity. Không thay dữ liệu của tài khoản trình diễn.
- **Query.** Trước nâng cấp 20/48. Sau nâng cấp 48/48 về nhánh hội thoại và kỹ năng cần gọi. p95 tăng từ 5.271 lên 6.069 ms. Bộ câu hỏi bao gồm công việc hằng ngày, mua sắm, bàn giao, hỗ trợ, học tập và thảo luận chưa cần tạo agent.
- **Dữ liệu.** 19/20 bảng trùng hoàn toàn, 81/83 ô khớp, 20/20 bảng có đoạn trích xuất hiện trong nguồn. Hai ô giữ thêm từ “trước” trong hạn xử lý. OCR đọc đúng 39/40 trường trên 10 ảnh chữ in. JPEG chữ nhỏ mất dấu tên nhà cung cấp. Cần đối chiếu thủ công khi sử dụng.
- **Trình duyệt.** Đã kiểm tra bước sửa OCR, xác nhận lại sau khi sửa, hai dòng CSV, tóm tắt HTML, chờ duyệt, duyệt, lưu dữ liệu chung, mở lại sau khi tải trang và chặn phiên bản sai. Bản đầu có lỗi CSS ở hộp thoại. Bản sửa đã kiểm tra lại ở 1.440 × 832 và 390 × 844, bao gồm độ rộng vùng nhập thực tế.
- **Baseline B và Baseline A.** Query dùng Baseline A. Tạo báo cáo dùng Baseline B. Ảnh được OCR trên máy bằng Tesseract.js. Chỉ dùng chứng từ giả lập vì văn bản sau khi xác nhận được xử lý qua model API. Chưa hỗ trợ PDF, nhiều tệp đồng thời, lịch chạy và chuyển tiếp tự động cho loại agent này.
- **Mốc triển khai.** `89050f2` bổ sung kỹ năng và qua 294 bài Sovereign trên VM. `4a40c1d` cập nhật giao diện, kiểm thử và giữ các thay đổi mới của nhóm trên Canvas. Kết quả kiểm tra web công khai ở mốc này là 51 đạt, 1 bài nội bộ được bỏ qua.
- **Bản ứng dụng cuối.** `91d24d1` được CI chấp nhận ngày 25/12/2026 lúc 01:03 ICT. 109 bài API và 289 bài frontend đạt. Playwright công khai đạt 51, bỏ qua 1 bài chỉ dành cho triển khai nội bộ. Bộ kiểm tra Supplier Status Tracker đạt 50/50 ở cả logic và UI. Các bộ này có phần giao nhau, không cộng thành một tổng chung.
- **Kiểm tra bổ sung.** Chạy lại hai kịch bản có mô hình thật trên phiên bản cuối, cả hai đạt. Ca cấu hình bổ sung xác nhận chỉ chạy thủ công, không hiển thị lịch hoặc tải gói nhập tay và mở được ô nhận dữ liệu từ chi tiết agent. Production và Studio Test cùng chạy cây `bf66829257dbefb8eb8bea3f8130d56ad279a4cb`. Sau đồng bộ, trang đăng nhập hai bên trả 200, workspace chưa đăng nhập trả 401. Các bài có gọi mô hình được chạy trên production trong sandbox tách biệt.

## Lưới chấm workflow · 25/12/2026

- Đổi màu chấm nền sáng từ `#a4a8b2` sang `#cccfd6` trên nền `#efeff2`. Đã đối chiếu thay đổi CSS và kiểm tra `git diff --check`. Kích thước, khoảng cách và màu chấm nền tối giữ nguyên. Chưa kiểm tra giao diện trên VM vì máy làm việc thiếu khóa máy chủ SSH đã xác minh.

## Lưới chấm workflow · Kiểm tra local 24/12/2026

- Chrome hiển thị nền `#efeff2` trên Skills & tools và canvas. Lưới chấm dùng `#a4a8b2` ở chế độ sáng. Chế độ tối giữ nền `#060606` và màu chấm `#323238`.
- Kiểm tra workflow mẫu Agentic AI signals ở 1645 × 922 và 390 × 844. Sau khi thu nhỏ đến mức tối thiểu rồi chọn Fit workflow, bốn node và ba đường nối vẫn đúng vị trí. Đường kính chấm nhỏ nhất là 1,2 px. Đã kiểm tra thêm canvas trống, TypeScript và ESLint trên các tệp đã sửa.

## Canvas tạo agent và chỉnh workflow · Kiểm tra local 24/12/2026

- Dùng chung thanh công cụ, vùng workflow, các nút zoom và Run. Kiểm tra bằng Chrome cho thấy vị trí và kích thước của thanh công cụ, Add skill, canvas, zoom, Run, Query và ô nhập giữ nguyên khi tạo Expense tracker. Khi chưa có workflow, Run bị khóa.
- Mở từ **Assistant → Open Query** rồi chọn **Back to Assistant** để về Trợ lý. Đích quay lại vẫn đúng sau khi tải lại trang, tạo workflow và đổi ngôn ngữ. Mở từ **Skills → Use in Query** hoặc **Create an agent → Send to Query** rồi chọn **Back to agent list** để về danh sách 2D. Kiểm tra bằng dữ liệu mẫu, mô phỏng phản hồi Assistant cho luồng gửi yêu cầu.
- Kiểm tra giao diện tiếng Việt và tiếng Anh, bàn phím, giảm chuyển động và chế độ tối. Kiểm tra thanh công cụ từ 320 đến 1.280 px và vị trí nút Run trên màn hình 320 × 640. Khi thiếu chỗ, mũi tên quay lại hiển thị tên đích rút gọn.
- TypeScript, ESLint, build standalone, 284 kiểm thử Vitest và 5 bài Playwright liên quan trong `workshop.spec.ts` đều đạt trên máy local. Đã kiểm tra riêng các đường quay lại trên bản dựng dùng giao diện Studio với tài nguyên phục vụ tại máy. Chưa triển khai hay kiểm tra trên VM.

## Màu nền Studio · Bản xem local 24/12/2026

- Kiểm tra nền sáng `#ebebee` trên Skills & tools, Agents 2D, Settings, Canvas, Assistant và Skill Recorder. Bản xem Recorder dùng dữ liệu mẫu tại máy.
- Trên Skills & tools, kiểm tra tiếng Anh ở 1645 × 925 và tiếng Việt ở 390 × 844. Thẻ vẫn trắng, nền icon và ô tìm kiếm vẫn là `#f6f6f8`. Phím Tab và Enter chọn được Sources. Chuyển sang chế độ tối vẫn cho nền đen và thẻ `#1c1c1e`.

## Skill Recorder và điều hướng Studio · 24/12/2026

- Nút mũi tên bên trái tiêu đề **Skill Recorder** quay lại cuộc trò chuyện Pip hiện tại trong Studio. Khi còn bản ghi đang mở, nút này hỏi trước khi bỏ bản ghi. Kiểm tra bằng Enter ở tiếng Anh và bằng nút **Quay lại Trợ lý** trên màn hình 320 px ở tiếng Việt.
- Kiểm tra trực tiếp trên production với `aedc3d5` từ Agents 3D, mở New Agent rồi chọn Skill Recorder. Thanh Studio hiển thị xuyên suốt. Trên bảng thực hành, lấy 3 dòng đầu từ 6 dòng và kiểm tra đúng một bước ở màn xem lại, sau đó bỏ bản ghi. Không bật mic, quay màn hình hoặc gửi phân tích.
- Rà giao diện VN/EN ở 320, 390, 1024, 1280 và 1440 px. Ở 1280 × 720 khung trò chuyện mới tự cuộn qua lời chào. Ở 320 px tab thứ tư xuống hàng riêng. Bản chỉnh giữ lời chào ở đầu khung, căn phần ghi và chat theo cùng hàng và xếp bốn tab thành hai cặp ở màn hình hẹp. Kiểm tra lại các trường hợp này bằng Playwright trên VM.
- Mốc ban đầu `e9ae472` đã qua kiểm thử trên VM. Trên production, mở trực tiếp Recorder khi đó chỉ hiện văn phòng 3D. Đối chiếu với demo thấy thẻ ghi thao tác, nút tải video và ba video mẫu.
- Bản mới đưa Pip và Skill Recorder vào vùng làm việc của Studio. Thanh điều hướng cho phép mở lại trò chuyện hoặc vào Skills/Tools. Màn ghi thao tác chỉ có một thanh công cụ Studio và một bộ chọn ngôn ngữ.
- Bổ sung [kiểm tra giao diện trên VM](../tests/e2e/public-office.spec.ts) cho liên kết trực tiếp, điều hướng bằng bàn phím, chế độ tối, bố cục di động, đổi ngôn ngữ và ghi một thao tác trên bảng mẫu. Bỏ bản ghi sau khi kiểm tra màn xem lại. Không gửi bản ghi cho mô hình.
- [Kiểm tra HTTPS](../scripts/pa-public) đối chiếu danh mục, ba video và quyền của gói ZIP riêng trên từng tên miền. Kiểm tra trước phát hành bằng `git diff --check`. Kết quả kiểm thử và phát hành được ghi trong [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Gỡ nút hỏi đáp nổi trong Studio · 24/12/2026

- Studio production và bản demo công khai dùng Pip trên thanh điều hướng. Nhấn Enter để mở Pip hoặc Shift+Enter để hỏi về trang hiện tại. Các bản không có Pip vẫn dùng nút Trợ lý cũ.
- `git diff --check` đã đạt. Bài kiểm tra [Studio công khai](../tests/e2e/public-office.spec.ts) kiểm tra nút nổi đã biến mất ở giao diện 3D tiếng Anh, 2D tiếng Việt và Canvas trên di động. Các bài kiểm tra ACB, ATM và AI mở lại hộp thoại bằng bàn phím. Kết quả trên máy chủ được ghi ở [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Pip và Query trên web công khai · 24/12/2026

- Trên `$ATOMS_STUDIO_HOST` với mã `63a9520`, thử bằng phiên khách và phản hồi thật bằng tiếng Việt. Pip soạn yêu cầu theo dõi báo giá. Sau khi sửa và gửi, Query hiển thị đúng Mã hàng, Hạn trả lời và Đơn giá. Tải lại giữ một tin nhắn và cùng mã dự án. Dừng trước khi xác nhận tạo agent.
- Bổ sung đường vào từ Studio 3D production. Bài kiểm tra trên máy chủ mở **New Agent**, **Open Query**, kiểm tra cùng tên miền, xác thực đầu vào, từ chối yêu cầu khác nguồn và chặn đường dẫn Recorder riêng.
- Bản public dùng API chat hiện có. **Tạo agent** mở hội thoại mới, Pip trong thanh điều hướng mở lại hội thoại đang chọn. **Mở Query** đi thẳng đến Canvas trống. Workspace và kho agent của Recorder vẫn chỉ ở bản thử.
- Kiểm tra trước phát hành bằng `git diff --check` và đối chiếu điều kiện bật theo tên miền. Bổ sung bài kiểm tra HTTPS trong `tests/e2e/public-office.spec.ts` với phản hồi Pip mô phỏng, sửa yêu cầu trên di động, tải lại và mở lại dự án. Theo dõi kết quả kiểm thử trên VM qua [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Mô tả agent nhập liệu trong Canvas và Table

Với hai cột “Mã hồ sơ” và “Hạn xử lý”, bản EN hiển thị “Tracks case IDs and due dates.” và bản VN hiển thị “Theo dõi mã hồ sơ và hạn xử lý.” Tên agent, tên cột tùy chỉnh và dữ liệu đã lưu được giữ nguyên.

Thẻ và bảng dùng chung phần mô tả. [Kiểm thử chuyển ngôn ngữ](../frontend/tests/acb-localization.test.ts) kiểm tra cả hai chiều dịch, tên cột tùy chỉnh và giới hạn ba cột trong mô tả.

## Vị trí nút 3D/2D trong Agents · 24/12/2026

Nút 3D/2D giữ nguyên vị trí ở góc trên trái và kích thước của nút 3D cũ khi đổi chế độ. Ở chế độ 2D, menu chọn Canvas, Bảng hoặc Sơ đồ nằm bên phải nút.

Đã đo trên Chrome ở bản xem trước local với dữ liệu mẫu. Tọa độ và kích thước trùng khớp trước và sau khi đổi chế độ ở các chiều rộng 320, 390, 700, 750, 768, 1440 và 1536 px. Đã thử chuyển bằng Enter và phím cách, đổi ngôn ngữ VN/EN và cuộn danh sách. [Kiểm thử giao diện công khai](../tests/e2e/public-office.spec.ts) so sánh vị trí và kích thước của nút trước và sau khi chuyển từ 3D sang 2D.

## Thanh chuyển tab trong Kho lưu trữ · 24/12/2026

Các tab Agentic Factory, Nhân sự và Hoạt động dùng chung một thanh ở góc trên trái. Khi xem Nhân sự hoặc Hoạt động, người dùng vẫn chọn được agent và phiên bản dưới thanh này.

Đã kiểm tra bản xem trước trên Chrome bằng tiếng Việt và tiếng Anh ở các chiều rộng 320, 375, 390, 700, 750, 768, 1440 và 1536 px. Thanh giữ nguyên vị trí và kích thước khi đổi tab bằng bàn phím và khi cuộn nội dung. [Kiểm thử trên trang công khai](../tests/e2e/public-office.spec.ts) so sánh vị trí thanh với nút 3D/2D và kiểm tra kích thước trên cả ba tab.

## Thông báo song ngữ · 24/12/2026

Thông báo dùng ngôn ngữ đang chọn để hiển thị tên mẫu, trạng thái và kết quả đã lưu. Chuyển VN/EN khi đang mở bảng giữ nguyên số chưa đọc và tên do người dùng đặt. Mỗi mẫu thông báo cần cả hai bản dịch. Nếu máy chủ gửi loại kết quả mới, bảng hiển thị câu ngắn theo trạng thái. Người dùng có thể mở lịch sử để xem chi tiết gốc.

[Kiểm thử bản dịch](../frontend/tests/acb-localization.test.ts) dùng các trường hợp hộp thư đi nội bộ, công cụ chưa có bản ghi kèm số kết quả, lịch chạy và phê duyệt. [Kiểm thử trên trình duyệt](../tests/e2e/acb.spec.ts) chuyển EN → VN → EN khi bảng đang mở, kiểm tra số chưa đọc, dùng bàn phím và mở lại kết quả. Ảnh của hai trạng thái được lưu trên máy chủ với tên `acb-notifications-vi.png` và `acb-notifications-en.png`.

## Kéo robot trong Agents 3D

Kéo robot hoặc nhãn tên để nhấc robot khỏi ghế. Robot vung tay, đạp chân và nghiêng theo hướng kéo. Thả lên bàn trống để chuyển bàn hoặc lên bàn có người để đổi chỗ. Nhấn Esc hoặc thả ngoài vùng hợp lệ để đưa robot về chỗ cũ. Chế độ giảm chuyển động giữ robot ở tư thế tĩnh trong khi kéo.

Đã thử bản local với dữ liệu mẫu trên Chrome ở màn hình 1500 × 900 tiếng Anh và chế độ giả lập cảm ứng 390 × 844 tiếng Việt. Đã kiểm tra đổi bàn giữa hai robot, tải lại, hủy kéo, mất tiêu điểm, mở workflow bằng cách nhấp và chuyển bàn bằng bàn phím. TypeScript, ESLint cho các tệp đã sửa, 9 bài kiểm tra chuyển động và 2 kịch bản Playwright đều đạt.

<a id="factory-ui-query"></a>

## Giao diện Factory và Query trên Google Cloud · 24/12/2026

[Bản hợp nhất](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/d5ac06bc2fe9f4810163a3b22f22b35f23e80895) · [Agents 2D](images/langgraph/merged-2d.png) · [New Agent trên desktop](images/langgraph/merged-query.png) · [Điện thoại](images/langgraph/merged-mobile.png)

Nhánh `feat/factory-ui-refresh` đã chứa `689df86`. Git cập nhật `main` bằng fast-forward, giữ nguyên phần điều phối [Query/LangGraph](langgraph-factory.md#new-agent). Kiểm tra trên `phuoc-web-vm` qua HTTPS với dữ liệu tổng hợp và sandbox riêng cho từng ca.

| Kiểm tra bổ sung trên production | Kết quả |
|---|---|
| Tiếng Anh, 1440 × 832 | Nhấn Enter trên Track expenses đưa nội dung vào ô nhập và giữ tiêu điểm. Xóa nội dung làm hiện lại ba gợi ý. |
| Hội thoại về hạn báo giá | `Baseline A` trả lời trực tiếp lượt đầu trong 3,963 giây. Lượt tiếp theo giữ ngữ cảnh và gọi Solution Architecture cùng Quality & Risk trong 6,588 giây. Cả hai lượt ở chế độ `discover`, chưa tạo workflow. |
| Tiếng Việt, 390 × 844 | Chọn Quản lý tồn kho điền bản nháp để sửa. Không tự gửi tin nhắn. Trang vừa chiều rộng màn hình. |

Thời gian đo từ lúc nhấn Enter đến khi trình duyệt nhận JSON. Các số đo thuộc một hội thoại hai lượt.

**CI và triển khai.** `atoms-main.service` đạt 102 kiểm thử API, 245 kiểm thử frontend và 48 kiểm thử Playwright. Một ca mobile chỉ áp dụng cho bản private được bỏ qua. Bộ Playwright bao gồm kiểm tra đăng nhập vào tầng Agents, chia sẻ workspace trên hai trình duyệt, duyệt thủ công, lịch sử và hoàn tác. Riêng Supplier Status Tracker đạt 50/50 truy vấn ở chế độ dự phòng, p95 là 449,82 ms.

**Studio Test.** Khi xác minh sau triển khai, domain test trả 502 vì thiếu dịch vụ trên cổng 8014 và bộ đồng bộ systemd. Đã cài lại `atoms-studio-test.path` và `atoms-studio-test.service` theo [runbook](runbooks/gcp.md#workspace-test), khởi tạo PostgreSQL test riêng bằng dữ liệu tổng hợp và giữ nguyên Recorder trên 8104. Web và API của hai môi trường cùng dùng mã cây `f3f8414fc2e366ea59d7cd4f910eaedb52deecaa`. Cả hai trả 200 cho trang đăng nhập và 401 khi đọc workspace chưa đăng nhập.

## Từ Pip đến dự án Query trên 8104 · 24/12/2026 UTC

- Nhánh `codex/pa-query` trong worktree riêng từ `f0cedee`. Trên `phuoc-web-vm`, triển khai bản chụp `60d71b375f07b19772253360dc690fd814f6373dbf6c49a229b9ec8bfe384846` bằng `scripts/vnpt-gcp` lúc 09:18 UTC. Chỉ cập nhật web, Recorder và đồ thị của `vnpt-factory-test`. Giữ nguyên API Studio, PostgreSQL, hai volume và bản quay lui `f20d051b569fac946002bad02e4215b4bf7534bb223297040d3722f13bc18a5a`. Cả 5 dịch vụ healthy. Các URL Studio, PA, Workspace và Office trả 200. Tunnel SSH tới 127.0.0.1 trên cổng 8104 đang mở.
- Build, lint, kiểm tra kiểu, 275 test frontend và 120 test backend Recorder đạt. Kiểm tra mô hình thật bằng tiếng Anh và tiếng Việt với dữ liệu giả lập, gồm các câu hỏi thông thường, lựa chọn thời gian xác nhận và yêu cầu nhập tay. Sau khi sửa prompt, PA giữ mục tiêu tạo agent khi người dùng chọn nhập tay.
- Trước khi đổi bản, Chrome với tài khoản mẫu tách riêng đã đi từ **Tạo agent** tới PA, hỏi làm rõ, chốt ba cột theo dõi đơn, gửi đúng một bản yêu cầu qua `/studio/assist` vào Query và xác nhận tạo. Khách dùng Query cục bộ. Đã thử sửa nội dung trước khi chuyển, tải lại và mở lại dự án mà không tạo phiên trùng. Bản xem trước dùng cùng mã ứng dụng, bộ test ở `evidence/recorder/c3a8c9792bf6e2b444273833171898c608ae13590d6b5d6203ae364e1fe7d585/pq-preview/`, gồm ảnh `pq-real-question.png`, `pq-real-brief.png` và `pq-real-query.png`.
- Hai kiểm tra giao diện ban đầu dùng nhầm tên lớp sáng/tối và chưa bật giả lập giảm chuyển động. Sửa riêng mã kiểm thử, chạy lại Chrome trên web vừa triển khai, đạt 3/3 bài về Pip và hai lối vào chat mới, chuyển yêu cầu của khách, mở lại hướng dẫn thao tác mẫu trên màn hình nhỏ. Hai bài kiểm tra điều hướng và chuyển yêu cầu của khách dùng phản hồi chat cố định. Ảnh ở `evidence/recorder/a47ce7d97b2c61cef1f9f07272e0dfcaa63d45047557cc754befb308c4cb7787/pq-quick/`. Chưa chạy lại toàn bộ demo đến bước thử thách sau khi đổi giao diện.

## Đồng bộ giao diện Factory vào nhánh PA · 24/12/2026 UTC

- Gộp `origin/main` tại `d5ac06b` vào `codex/pa-skill-recorder` tại `3ad6450`. Giữ giao diện, điều hướng Studio và cơ chế đăng nhập mới của main, lối vào PA và Workspace trên bản Recorder, cờ riêng của bảng nhà cung cấp và nhật ký nghiệm thu của cả hai nhánh. Không triển khai hoặc thay đổi dịch vụ đang chạy.
- Trên `phuoc-web-vm`, dùng `scripts/vnpt-gcp` với mã nguồn sau khi gộp và môi trường phụ thuộc có sẵn. TypeScript, ESLint, 272 bài Vitest và build Atomix đạt. Ruff và 219 bài backend thuộc Recorder và hợp đồng AI, ACB, Shared, Supplier đạt. Snapshot `586f440104f88f219f3a0684b36a364dffb762e9e7ec2c385db677a2345aabac`.
- Trên Studio mới, kích thước theo phần trăm của Pip làm nhãn **Trợ lý** xuống hai dòng. Tái hiện trên Chrome, thêm kiểm tra số dòng và đổi kích thước icon riêng của nút này sang 30 px. Build lại và kiểm tra giao diện tiếng Việt, tiếng Anh ở 320, 390 và 1440 px. Nhãn vừa một dòng khi hiện, không tràn trang và có thể quay về danh sách của PA bằng bàn phím.
- Cả 9 ca Chrome `assistant.spec.ts` nhóm `@ux` đạt sau sửa. Phạm vi gồm vào PA, chuyển giữa Studio và PA, học thao tác, lưu agent, giới hạn phiên và xem lại lịch sử. Dùng dịch vụ Recorder của bản gộp với dữ liệu Office và đồ thị mô phỏng trong môi trường tách mạng. Không gọi model, không kiểm tra hệ thống đăng nhập và dữ liệu thật. Ảnh nằm trong `evidence/recorder/972094cefd72148ab144d1d587e9dbc71c1baa02664e19e4873e19c5d38e65a7/`, gồm `merged-vi-1440.png` và `merged-en-390.png` trên VM.

## Trợ lý, Workspace và Factory · 23/12/2026 UTC

- Phạm vi là bản Recorder của nhánh `codex/pa-skill-recorder` trên `phuoc-web-vm`. Landing vẫn là trang đầu. **Trải nghiệm ngay** mở thẳng PA cho khách. Đường đăng nhập và Studio cũ vẫn dùng được. Hướng dẫn thử nằm trong [runbook](runbooks/recorder.md).

### Bản đang chạy trên 8104

- Web `83dd255cfb137d498f4f5512e6315e319d04a3aab8edae756317e1d06cba15d1` phát hành lúc 19:58 UTC bằng `bash scripts/vnpt-gcp recorder-refresh-web` trên `phuoc-web-vm`. Chín ca UX đã qua trên dự án QA trước khi đổi web. HEAD của checkout VM là `0ad143971dc1dd6d8b4506c1327ae3dee74d92e5`.
- Chỉ thay web (`ee80fc785382` → `99916139a67b`). Giữ nguyên Recorder `14a5e9d62740`, pa_graph `290ab8391e0a`, API `c54bf268dd9d`, PostgreSQL `4bae36478375` và volume `vnpt-factory-test_pa_agents`. Hai dịch vụ của Recorder giữ tag `213811ca0d09…`. Đối chiếu mã nguồn và cấu hình, các lớp cùng cấu hình image giống bản mới. Cả 5 dịch vụ báo healthy, web chỉ mở `127.0.0.1:8104`. Các trang landing, PA, làm mẫu, đăng nhập, thư viện khách, API dữ liệu mẫu và ZIP trả 200. Neo4j có 6 PO, HD-008 lệch +80.000 ₫.
- Kiểm tra chuyển phiên qua web bằng một khách riêng. Tạo đề nghị tổng hợp bảng và kiểm thử hai bộ trước khi đổi web. Sau cập nhật, xác nhận bằng chính phiếu cũ, chạy lấy PO-008 trị giá 240.000.000 ₫, gửi lại cả hai yêu cầu và đọc đúng biên nhận. Một agent, một lần chạy. Xóa agent kiểm tra và xác nhận phiên thử trống. Không đổi site công khai, Enterprise hay console nội bộ.
- Sau khi sửa điều kiện chờ bàn phím, 9/9 ca `recorder-ux` đạt trước và sau triển khai. Trên bản 8104, 4/4 ca `recorder-uxlive` dùng Baseline A đạt lúc 20:02 UTC. Cả ba lần lập kế hoạch trong demo đều ghi nhận `Baseline A`. Xác minh lại HD-008 +80.000 ₫ từ lần chạy cũ, HD-422 +550.000 ₫, HD-901 −180.000 ₫ và HD-619 −550.000 ₫ ở chiều ngược lại. Quy tắc từ 15 phút có 3 dòng, bản sao trên 15 phút có 2 dòng. Video 12 khung hình trả đúng SUP-02, SUP-01 và SUP-06. Không có ngoại lệ JavaScript trong 13 ca này.
- Các dự án QA tạm trong đợt này đã dừng. Chỉ gỡ tag image trung gian do đợt này tạo và không còn container sử dụng. Đã xác nhận image bản mới, bản trước và bản đồng bộ dữ liệu còn trên VM. Các log nằm trong `qa/pa-keepguest-refresh-web-<mã web>.log`, `qa/pa-checkedpost-<bộ kiểm tra>-<mã kiểm thử>.log` và ảnh ở `evidence/recorder/<mã kiểm thử>/`.

### Từ thao tác đến agent

- Trên bản cô lập `9959b169553c25908ede21336bdacddd406bc59d008db953c17f959d9cb1a49e`, 5 ca Chrome kiểm tra điều hướng, hai ngôn ngữ, màn hình 320 và 390 px, bàn phím, giảm chuyển động, nhập công thức, duyệt lại khi gặp 409 và ngăn phiên khác mở agent. Nhập `=D2-C2` sau khi điền các cột theo thứ tự riêng giữ nguyên thứ tự 10 thao tác. Kết quả HD-008 là −80.000 ₫. Bảng của chế độ tự do vẫn còn sau buổi làm mẫu.
- Cùng bản trên, 3 ca Chrome dùng Baseline A thật. Demo tự đối soát HD-008 lệch +80.000 ₫. Thử thách HD-422 với PO-009 và 80.550.000 ₫ ra +550.000 ₫. Sau khi lưu, chạy lại từ Canvas với HD-901 và 79.820.000 ₫ ra −180.000 ₫. Mở một biên nhận cũ và hỏi PA về PO-008 trả đúng +80.000 ₫ của lượt đó. Lọc sự cố từ 15 phút lấy 3 dòng, đổi trên bản sao thành trên 15 phút chỉ còn 2 dòng. Agent gốc và biên nhận cũ vẫn giữ 3 dòng. Video mẫu 12 khung hình cho ba nhà cung cấp SUP-02, SUP-01, SUP-06 với tổng lần lượt 717, 562 và 560 triệu đồng. Chạy lại bằng agent khớp cả ba kết quả.
- Xác minh riêng việc lưu bằng cách tạo agent và biên nhận thử, thay container Recorder của môi trường QA rồi đọc lại. Gửi lại cùng phiếu duyệt và cùng mã yêu cầu chạy không thêm agent hoặc lượt chạy. Xóa agent mẫu cũng xóa đúng lịch sử của nó. Thư viện được lưu trong volume của môi trường test và phân vùng theo phiên trình duyệt. Bản nháp và phiếu kiểm thử chưa duyệt nằm trong bộ nhớ. Dữ liệu đều là mô phỏng, không có kết nối ngân hàng hoặc ghi vào bảng bên ngoài.
- Vòng kiểm tra mở rộng gồm 5 ca Recorder, cài ZIP và thực thi ánh xạ ở tab khác, 4 ca hội thoại WebRTC mặc định với Chrome. Lần thử WebRTC đầu bị ngắt do trình duyệt QA chỉ có mạng nội bộ. Bổ sung mạng đầu ra riêng như web 8104 cho bản QA, vẫn không ánh xạ cổng. Kiểm tra lại thành công, ghi nhận cửa sổ 1448 × 984 VP8/WebM. Khi nhiều dịch vụ cùng chạy, lần mở Recorder ở tab thứ hai gặp một lần hết hạn đọc đồ thị. Đã bỏ lần đọc đồ thị không cần thiết trên trang PA và thêm một lần thử lại có giới hạn cho lỗi đọc tạm thời. Phê duyệt và chạy vẫn đối chiếu bản đồ thị hiện tại.

### Kiểm tra Workspace, hội thoại và khả năng dùng lại

- Kiểm tra bổ sung trên bản `dbb7558270daeef4f7869e8a7911e515e68a98900ca8a2baa323216a7346c974` trong dự án QA riêng `vnpt-pa-qa-b9f6c11c5de9`. Đạt 117 bài backend Recorder, 27 hợp đồng ACB, 216 bài frontend. Xác nhận API Workspace và thư viện bị chặn với cấu hình công khai. Bộ Chrome đạt 8 ca giao diện, 3 ca dùng Baseline A, 5 ca học thao tác, 9 ca hướng dẫn Workspace, 6 ca dùng tự do, 1 ca thuyết minh và 4 ca trò chuyện. Lượt demo mặc định mất 73,5 giây. ATOMS thao tác lần đầu sau 3,88 giây kể từ khi chuyển giao. Cả 12 lần nhấp đều trúng đích. Thử giành quyền điều khiển, ghi bằng bàn phím và phát qua ba tab thật. Người dùng dừng thuyết minh để hỏi và PA xác định đúng HD-001 cùng PO-001.
- Bản `213811ca0d09ad692d8487ecd58b505e11f8789681dd45d74aa87ba3c04d06ab` chỉnh khoảng cách nút ở 320 px và bề rộng bảng duyệt sáu cột. Sau khi triển khai riêng tại 8104, cả 8 ca `recorder-ux` và 3 ca `recorder-uxlive` đều đạt. Kiểm tra thêm phát hiện chọn **Ở lại đây** sau khi lưu rồi chạy thử thách mới chỉ đưa kết quả vào bảng. Thử lại với HD-619 ở bản QA trước sửa cho đúng −550.000 ₫ nhưng thiếu yêu cầu ghi lượt chạy.
- Bản thử `f9c91dd497667571799572ab659cfbc3d49a312f653f337fde32de9346e9b4b9` giữ liên kết sau khi lưu theo phiên bản nguồn, dòng đã kiểm tra và đúng thứ tự thao tác. Đạt 217 bài frontend, 117 bài Recorder, 8 ca giao diện và 4 ca Baseline A. Trên cùng bảng, lưu khi ghi xong HD-001 chưa tạo lượt chạy. **Ở lại đây** rồi thử HD-619 với PO-009 theo công thức đảo chiều cho −550.000 ₫. Vẫn còn HD-001. Đúng một POST chạy agent, hai mục trong Hoạt động gồm lần lưu và lần chạy. Thử bắt đầu ghi mới hoặc tắt PA đã ngắt liên kết cũ.

### Lịch sử và khả năng đọc trên điện thoại

- Khi có hai agent, bài thử đi từ **Lịch sử** trên Canvas của một agent thấy 4 thay vì 2 mục trên bản trước. Bản `0af2f14eb488e7beebda98f5d8caa6a32fd54ef48d64c6a9707408db2abd6244` đã giới hạn theo agent, giữ bộ lọc khi quay lại, cho bỏ lọc để xem chung và tách chế độ xem lại khỏi các nút xóa, chỉnh và chạy. Đạt 9 ca giao diện trên Chrome. Xem lại ảnh `pa-history-scoped.png` và `pa-history-receipt.png` ở 320 px phát hiện số dòng bị rút gọn và bảng 3 cột phải cuộn ngang dù cả trang vẫn vừa chiều rộng.
- Trên dự án QA cô lập `vnpt-pa-qa-47c4172320b6`, cả 4 ca dùng model thật đều đạt sau khi đổi cách mở lịch sử. Đối chiếu PO-008 từ biên nhận cũ trả đúng +80.000 ₫ qua công cụ đọc kết quả. Tạo lại riêng container Recorder trong dự án QA, đọc được agent và kết quả cũ, thử lại yêu cầu không trùng, xóa đúng agent kiểm tra.
- Bản sửa cho màn hình hẹp `83dd255cfb137d498f4f5512e6315e319d04a3aab8edae756317e1d06cba15d1`, mốc chính `0ad143971dc1dd6d8b4506c1327ae3dee74d92e5`, đã qua Ruff, 117 bài Recorder, 27 hợp đồng ACB, ESLint, TypeScript, 218 bài Vitest và build Atomix. Chạy riêng cấu hình `PA_PUBLIC=1` thấy hai nhóm API mới trả 404. Chế độ test yêu cầu mã phiên và trả về thư viện trống cho một khách mới.

- Trong `vnpt-pa-qa-2eaa00027f65`, đối chiếu ảnh 320 px đã đọc đủ thông tin của hai dòng đặt hàng mà không cuộn ngang. Cả 25 ca kiểm tra giao diện cũ bằng `recorder-regression` đều đạt, gồm đăng nhập, Studio 3D, Query, thanh điều hướng, hai ngôn ngữ, ACB và BFSI.
- Lần chạy bộ UX đầu tiên của bản này đạt 8/9. Ảnh ngay trước thao tác Enter cho thấy phần mở đầu đang ở 27%. Điều kiện cũ nhận nhầm trạng thái chưa gắn trang vào DOM là đã tải xong. Bản kiểm thử `5a1d3ba80e0a089c3f02aeeb2baca81efebfeaef28311e34ae3efda890404140` chỉ đổi `tests/e2e/assistant.spec.ts`, đợi phần mở đầu hoàn tất và kiểm tra focus thực trước Enter. Đã so sánh toàn bộ mã ứng dụng, tài nguyên, cấu hình triển khai, đầu vào build và các tệp kiểm thử còn lại với bản `83dd255cfb13` bằng `diff -qr`.

## Đồng bộ hóa đơn HD-008 · 23/12/2026 UTC

- Đơn PO-008 giữ nguyên 240.000.000 ₫. HD-008 là 240.080.000 ₫ từ bộ dữ liệu mua sắm mô phỏng. Đã bỏ phần ghi đè riêng ở Workspace. Khoản chênh là +80.000 ₫ khi lấy hóa đơn trừ PO và −80.000 ₫ khi đảo chiều. Connector Google Sheets mẫu trả 240080 và 240000 theo đơn vị nghìn đồng. Bài kiểm tra một đồng của lô LO-2612-03 vẫn độc lập.
- Trên `phuoc-web-vm`, snapshot `2eeb9eae860ec40e6ae667ca1010ba7ba64db4bb7dc5bc79c15d6de7ca7ae66d` của nhánh PA trên mốc `9ca021a` dùng checkout QA `e200a66`. Đã chạy Ruff, ESLint, TypeScript, build, 107 bài backend Recorder, 27 bài hợp đồng ACB và 211 bài frontend. Cả ba bộ kiểm thử đều đạt. So khớp đơn mua qua Neo4j, Recorder, Workspace và connector, kể cả khi đổi giá trị mẫu trong một bản sao để kiểm tra Workspace không tự sửa số.
- Đã chạy thử giao dịch rồi hoàn tác trước khi đồng bộ một trường `billed` duy nhất của hàng `procurement_orders/PO-008` trong database test. Đối chiếu các trường còn lại với dữ liệu sinh từ source trước khi cập nhật. Không nạp lại seed, sửa đồ thị hoặc thay đổi bản công khai. Các API Office, Recorder và Workspace ở 8104 đều trả chênh lệch 80.000 ₫.
- Đạt 10 bài E2E sau triển khai. Chrome đăng nhập và mở đúng các lối vào, đọc hồ sơ PR-26-008, hỏi PA trong cùng hội thoại về Google Sheets mẫu rồi Workspace và thử ZIP extension trên tab khác. Cả hai câu trả lời PA đều cho +80.000 ₫. Năm bài Chromium kiểm tra bài hướng dẫn, ghi hình, xử lý xung đột và chạy lại. Một bài dùng Baseline A thật kiểm tra đổi chiều tính và giải thích −80.000 ₫. Phần chuyển tiếp chat trong bài hướng dẫn và phần tra hồ sơ ACB dùng phản hồi giả để kiểm tra dữ liệu đầu vào. Không thay đổi giao diện tổng thể trong lần này.
- Xem `qa/pa-billed-*.log` và `evidence/recorder/3dbad25913810d7fcdbb4b18d813b48cab271afdbf1a5afadceaf29ecb1b33be/` trên VM với `pa-ledger.png` và `acb-requests.png`. Sau khi checkout VM cập nhật sang `35a14ac`, đã đối chiếu toàn bộ mã ứng dụng và bài kiểm thử với bản chạy trước khi thử extension qua snapshot `9a4c9aea88838eb90b49adb31059817f1a3b70ed4b46ff21a75c97135d7f9f7f`. Cả năm dịch vụ của server test đều khỏe.

## Đồng bộ main vào nhánh PA · 23/12/2026

- Gộp `main` đến `bb63af0` vào `codex/pa-skill-recorder` sau mốc Pip `0b7ed22`. Giữ màn hình Supplier, liên kết Sheets qua HTTPS và Workspace có Pip trên bản test.
- Trên `phuoc-web-vm`, `scripts/vnpt-gcp recorder-web` đạt ESLint, TypeScript, 211 bài kiểm thử và build Vite ở bản `2032d24507762e5d2824d9def79951244c86cd2c5870829821e2a1bc4cd455aa`. Mã backend trùng với bản `46a443cf3314efb60e30feeafdaa08ab5d7c7f6703c77e1f169bd974296b3322` đã đạt Ruff, 106 bài kiểm thử và đọc dữ liệu mẫu từ Neo4j qua `recorder-api`.
- Cả 5 trường hợp kiểm tra cấu hình đều đạt. API Workspace chỉ đăng ký `check`, `orders` và `plan` trên bản test. Chat hoạt động ở cả hai cấu hình. Xem `qa/pa-synccheck-727f7fa099d946632e0c9d49717b64dcf098403b0dde95d258d4aad3dad9a8ff.log` trên VM.
- Sau lượt kiểm tra ở `ca01d99`, thay đổi duy nhất từ `main` là điều chỉnh thời điểm kéo thả trong bài Chrome của Supplier (`bb63af0`). Giữ nguyên bản đang chạy ở cổng 8104 và chưa chạy lại bộ Chrome trên bản merge.

## Pip · Workspace trên server test · 23/12/2026

- Mẫu E thay biểu tượng A trong thanh địa chỉ, chú thích và nhãn con trỏ của ATOMS. Pip nghiêng đầu, đảo mắt khi lập kế hoạch hoặc kiểm tra, vỗ cánh nhẹ khi thao tác và đứng yên khi tạm dừng hoặc kết thúc. Chế độ giảm chuyển động giữ nguyên hình tĩnh. Bản ghi mẫu của người dùng vẫn dùng mũi tên đen.
- [Workspace](http://127.0.0.1:8104/?view=workspace&lang=vi) chạy tại `127.0.0.1:8104` trong `vnpt-factory-test` trên `phuoc-web-vm`. Dùng `scripts/vnpt-gcp` với mã `dc9b2d793a17c660c16ae232a49768ebea7ff9ff9176d11c539f3e6a9974da75` trên mốc VM `006b329`. ESLint, TypeScript, Ruff, 173 bài frontend, 104 bài backend và build đều đạt.
- 9 bài Chrome Workspace đạt, gồm tiếng Việt và tiếng Anh, bàn phím, giảm chuyển động, chiều rộng 390 px và chạy lại qua ba tab riêng. Con trỏ khớp 12/12 mục tiêu trong lượt tự chạy. Đã giữ tạm phản hồi lập kế hoạch để kiểm tra lúc chờ và giả lập lỗi 503. Lượt tự chạy dùng Baseline A thật. Không chạy lại bài thuyết minh riêng cho thay đổi icon này.
- Ảnh `pip-thinking.png`, `atoms-agent.png`, `atoms-decision.png` và `pip-mobile.png` nằm trong `evidence/recorder/dc9b2d793a17c660c16ae232a49768ebea7ff9ff9176d11c539f3e6a9974da75/`. Bản xem chuyển động lặp dùng đúng SVG và CSS từ giao diện, đã kiểm tra riêng trong Chrome, tại `evidence/recorder/f31c76d310401875dfaaaad298af3ae3166ea1d66785047c92a9dacabd82e8bc/pip-motion.svg`.

## Workspace · người dùng làm mẫu và ATOMS thực hiện · 23/12/2026

[Mở Workspace](http://127.0.0.1:8104/?view=workspace&lang=vi) · [Benchmark](workspace-benchmark.md)

- Bỏ Orb. Khi vào từ Skill Recorder, người xem thấy thông báo trước bản ghi mẫu, có thể dừng đếm ngược hoặc xem ngay. Con trỏ đen đi kèm chú thích ngôi thứ ba. Khi đối soát xong HD-001, màn hình chuyển sang phần hai. ATOMS dùng tạm biểu tượng A, con trỏ xanh và ghi chú tại các quyết định quan trọng. Dữ liệu mẫu HD-008 là 240.080.000 ₫ so với PO-008 là 240.000.000 ₫. Không sửa đơn mua trên đồ thị.
- Baseline A Ultrafast lập một kế hoạch có cấu trúc cho mỗi hóa đơn mới. Chỉ cửa sổ chính yêu cầu kế hoạch. Máy chủ xác minh mã PO, dấu, giá trị, kết quả và thứ tự thao tác. Trình duyệt bấm nút trong ba ứng dụng mô phỏng. Khi nhà cung cấp lỗi, không chạy kịch bản thay thế. Bước kiểm tra LangGraph độc lập vẫn chạy trước khi ghi kết quả.
- Bản `e611b3887deffaf8e60dc45d5d907e9533388f883df5795c2c637acb8049cf3f` dựa trên mốc VM `b829f09` đã qua ESLint, TypeScript, 173 bài frontend, Ruff, 104 bài backend và build. Triển khai bằng `scripts/vnpt-gcp` trên `phuoc-web-vm`, riêng project `vnpt-factory-test`, cổng loopback 8104. Bản Playwright `372296cf300388d8b32aa09536b300377e8cf48e94567e85ff597c7bedee0f1d` dùng mốc VM `95dfd4f`, có cùng đầu vào build, đã đối chiếu bằng `diff -qr`.
- Ảnh kiểm tra nằm trong `evidence/recorder/372296cf300388d8b32aa09536b300377e8cf48e94567e85ff597c7bedee0f1d/` trên VM. Xem `atoms-intro.png`, `workspace-start.png`, `workspace-handoff.png`, `atoms-agent.png`, `atoms-decision.png`, `guide-grid-phone.png`. Năm mẫu icon tương tác độc lập đã qua kiểm tra phím 1–5, Escape và giảm chuyển động trong `evidence/recorder/16599ffe33f8cb5f28a4ac32c66f04e621d6de3540a12f6489c69e1aa18aaf9c/`.
- Chrome đạt 9 bài luồng chính, 6 bài dùng tự do và 1 bài âm thanh, hỏi đáp thật chạy riêng. Đã xác minh từ nút vào Workspace, bàn phím, giảm chuyển động, hai ngôn ngữ, vị trí cụm nút ở 390 × 844, tiếp quản, ghi và chạy lại trên ba tab, PO thiếu, trùng hóa đơn, API lỗi, thử lại sau khi kiểm tra thất bại. Thuyết minh nhận âm thanh sau 7,24 giây. Câu trả lời khi tạm dừng xác định đúng HD-001 và PO-001.
- Mặc định không bật tiếng, toàn bộ lượt xem mất 72,57 giây. Quan sát hành động đầu sau 4,31 giây kể từ chuyển lượt. Từ bấm đọc đến bấm lưu mất 17,10 giây. Con trỏ ở đúng 12/12 mục tiêu, chú thích hiện ở bước lấy giá trị đơn mua và bước lưu. HD-001 khớp, HD-008 chênh +80.000 ₫, đổi công thức cho −80.000 ₫. Trong ba cấu hình đã đo, Baseline A Ultrafast đúng 16/16, Baseline B 14/16 và Baseline C 10/16. Đây là đo lập kế hoạch theo thao tác có tên và thực thi DOM trong Workspace, không đo khả năng điều khiển chuột theo điểm ảnh bên ngoài ứng dụng.

## Orb trong Workspace · server test · 23/12/2026

[Mở Workspace](http://127.0.0.1:8104/?view=workspace&lang=vi) · [Dùng tự do](http://127.0.0.1:8104/?view=workspace&mode=free&lang=vi)

- Đã tích hợp mẫu 02 với tên Orb. Thanh địa chỉ giữ nút phát và menu tốc độ, thuyết minh, chạy lại, dữ liệu đã lấy. Orb giải thích bên cạnh thao tác. Rê chuột hoặc bấm vào Orb để điều khiển. Chọn “Tôi tự làm” để thu gọn. Tắt PA vẫn sử dụng được ba ứng dụng.
- Đã chạy `scripts/vnpt-gcp` trên `phuoc-web-vm` cho `vnpt-factory-test` tại `127.0.0.1:8104`. Bản `f49ad3337d2e21eb96db2a93e6275c593d92c0625cc7c7c4f2b1f6574914bfb7` trên mốc VM `ba97066` qua lint, TypeScript, 172 bài frontend, Ruff và 103 bài backend. Đã kiểm tra năm dịch vụ khỏe và mã bản demo công khai không đổi.
- Chrome qua 8 bài hướng dẫn và tùy chọn Orb. Kiểm tra bàn phím, rê chuột đến nút tiếp quản, đổi kích thước từ 1366 × 768 sang 390 × 844, tiếng Việt, tiếng Anh và chế độ giảm chuyển động. Bản cuối giữ ô E2 trong vùng nhìn khi thu nhỏ. Tự chạy HD-001 và HD-008 trong 84,6 giây, chênh lần lượt 0 và +1 đồng. Thử thách HD-341 cho +17 đồng.
- Lượt thử bản đầu khi VM đang build ghi 9/10 bước tại tab riêng. Cửa sổ chính nhận bước dán PO theo cơ chế dự phòng. Trên bản cuối, không chạy build đồng thời, giữ nguyên điều kiện kiểm tra và đạt 10/10 ở ba tab, đảo công thức cho −1 đồng. Chưa loại trừ khả năng dự phòng khi tab phản hồi chậm.
- Chạy riêng bài thuyết minh model API và hỏi PA. Nhận âm thanh sau 7,14 giây, trả lời đúng HD-001 và PO-001, không đề xuất đổi quy trình. Chế độ tự do qua 6 bài, gồm giữ dữ liệu tự nhập khi bật lại PA. Tổng cộng 15 bài Chrome. Ảnh `orb-hover.png`, `orb-dock.png`, `orb-grid.png`, `orb-grid-phone.png`, `workspace-three-tabs.png` và `workspace-ask.png` nằm tại `evidence/recorder/f49ad3337d2e21eb96db2a93e6275c593d92c0625cc7c7c4f2b1f6574914bfb7/`.

## Năm tạo hình Mây · 23/12/2026

Bản mẫu độc lập kết hợp linh vật với thanh địa chỉ. Chrome trên `phuoc-web-vm` đã kiểm tra Bông, Quỹ Đạo, Cáo Giấy, Mầm và Cú Đêm bằng dữ liệu tổng hợp HD-008. Từng mẫu giữ nguyên vị trí và kích thước nút trên thanh địa chỉ khi bay ra, không che ô E3 ở 1366 × 768. Đã kiểm tra rê chuột, tạm dừng, giải thích, trả quyền, gọi lại, đổi tab, phím 1–5, xem lần lượt và Mầm trên khung 390 × 844 khi giảm chuyển động.

`may-prototypes.html` và `may-motion.svg` nằm trong `evidence/recorder/1fd27b0195d4129dba05d4e5ca8b8f06b3590f700dd8b477bd49fd438f1af4ff/` trên VM. HTML dùng ảnh chụp DOM của ba tab, mô phỏng thao tác PA cục bộ và không gửi yêu cầu mạng. Đã so sánh mã frontend và backend với bản test đang chạy. Không thay đổi bản triển khai.

## Ba mẫu điều khiển PA · 23/12/2026

Chrome trên `phuoc-web-vm` đã kiểm tra nút nổi, linh vật Mây và điều khiển cạnh thanh địa chỉ với cùng dữ liệu tổng hợp HD-008. Tệp HTML độc lập cho phép chọn A/B/C, xem chuyển động, rê chuột, bấm, kéo mẫu A và dùng bàn phím. Đã kiểm tra vùng nút khi mở ở 390 × 844 và ô E3 không bị che khi mở ở 1440 × 880. Bản mẫu không gọi mạng, âm thanh và trả lời chỉ minh họa trạng thái. Không đổi frontend đang chạy và không triển khai. Xem `atoms-pa-controls.html`, `pa-comparison.png` và các ảnh trên VM trong `evidence/recorder/ff8c4ffeab9fbba6a3f2fa243d9f465bd697f512731005e8b4e70efffada421b/`.

## Workspace dùng độc lập · server test · 23/12/2026

[Mở khi tắt PA](http://127.0.0.1:8104/?view=workspace&mode=free&lang=vi) · [Xem hướng dẫn](http://127.0.0.1:8104/?view=workspace&lang=vi) · [Cách thử](runbooks/recorder.md#dùng-độc-lập-khi-tắt-pa)

- Ba ứng dụng chia sẻ [dữ liệu phiên](../frontend/src/features/studio/recorder/workspace/work.ts) và chạy được khi tắt PA. Chế độ hướng dẫn chỉ kiểm tra các bước đối soát. Người dùng có thể nhập sai, sửa hoặc làm việc khác. Dòng đã xác nhận mà bị sửa sẽ hiện nhãn **Đã sửa**. Bật PA giữ nguyên tab và đợi người dùng tiếp tục. Tài liệu, tin nhắn, bảng mẫu và địa chỉ nội bộ chỉ phục vụ mô phỏng.
- Đạt 6 kịch bản [Chrome độc lập](../tests/e2e/workspace-free.spec.ts) trên VM. Bốn kịch bản chặn và đếm mọi yêu cầu tới `/api/pa/` nhận được 0 yêu cầu. Thử hai hội thoại, tìm tin, giữ nháp, gửi bằng Enter và nút Gửi, lưu phiên, tách ba tab thật, nhập công thức chéo ô, dán nhiều dòng, hoàn tác, làm lại và xử lý lỗi vòng lặp hoặc chia cho 0. Có thử tiếng Anh 390 × 844 và chuyển sang hướng dẫn.
- Kiểm tra [truy vấn chỉ đọc](../frontend/src/features/studio/recorder/workspace/query.ts) trả đúng 6 đơn sau khi từ chối DELETE. Truy vấn lọc, sắp xếp rồi lấy 3 dòng đầu trả PO-008, PO-011 và PO-001. Dán qua clipboard vào B3 của Sheet1 và tính `=SUM(D4:D6)` ra 626.000.000. Bảng văn phòng phẩm tự nhập đổi số lượng bút từ 7 sang 8 làm tổng chuyển từ 88.000 thành 92.000. [Bộ tính công thức](../frontend/src/features/studio/recorder/workspace/formula.ts) hoạt động trên A1:P100, không thực thi mã người dùng.
- Bài kiểm tra chuyển chế độ nhập 23 và 7 vào C2, D2 của trang Đối soát, đặt `=C2+D2` cho kết quả 30. PA dùng dòng 3 cho hóa đơn mẫu, chỉ gọi kiểm tra đúng một lần và không gửi nội dung tự nhập. Sheet1 còn nguyên sau khi chạy. Tin nhắn chỉ ở trong phiên, truy vấn chỉ chạy trên hai bảng mẫu. Chưa hỗ trợ tự suy ra quy trình mới từ thao tác tự do.
- Đã chạy ESLint, TypeScript, 172 bài frontend, Ruff, 103 bài backend, 7 bài tích hợp và build trên `phuoc-web-vm`. Bản chạy `bda88419a2b99e39175ee5a5f5a9de9bf5ed589b02a8de30c08f512806a15ddf` dựa trên mốc VM `66c9a4b`, giữ nguyên cấu hình riêng của bản thử và mã backend đang chạy. Phiên bản QA `a7836b8ce539115c98c1a0824d15b485e815ef5deea55f1f5537d16717634a56` chỉ khác tệp `tests/e2e/workspace-demo.spec.ts` theo `diff -qr`. Cách cũ gắn dấu lên nút đã biến mất khi kết thúc hướng dẫn. Bài mới lưu chuỗi sự kiện nhấp thực tế theo tab trong suốt lượt chạy.
- Chỉ triển khai web, recorder, pa_graph của `vnpt-factory-test` trên loopback 8104. Hai URL trên trả 200. Các container của console riêng và staging không thay đổi. Hai container của website công khai có lần khởi động riêng trước lệnh triển khai bản thử. Không có lệnh phát hành public trong lần làm này. Xem `free-messages.png`, `free-sql.png`, `free-sheet.png`, `free-mobile-sql.png` và `free-mobile-sheet.png` trong `evidence/recorder/a7836b8ce539115c98c1a0824d15b485e815ef5deea55f1f5537d16717634a56/`.
- Đạt thêm 7 kịch bản hướng dẫn, 1 kịch bản thuyết minh và chat thật, cùng 5 bài `learn` (5 bài `learnlive` của Recorder cũ tách riêng, không chạy). Ở tốc độ 1×, lượt xem không thao tác mất khoảng 84 giây, chênh lệch 0 và +1 đồng. Phát lại qua 3 tab con kích hoạt đủ 10 bước theo bản ghi đảo công thức và tính được −1 đồng. Thử đổi dữ liệu cho +17 đồng, thử thiếu PO, trùng hóa đơn và thử lại sau khi giả lập 503 đều đạt. Lời đầu của model API mất 7,294 giây để nhận và 8,921 giây từ khi nhận đến khi chuyển bước. Baseline A trả đúng HD-001 và PO-001 khi hỏi giữa chừng.

## Workspace demo · trình duyệt tương tác trên server test · 23/12/2026

[Mở Workspace](http://127.0.0.1:8104/?view=workspace&lang=vi) · [Cách thao tác](runbooks/recorder.md#workspace-tương-tác) · [Kiểm tra Chrome](../tests/e2e/workspace-demo.spec.ts)

- Bản cho BGK dùng ba ứng dụng mô phỏng trong cùng trang. Messages hiển thị hội thoại và tệp mẫu. Database có cây bảng, ô lọc, kết quả và chi tiết dòng. Sheets có lưới, ô nhập, thanh công thức và định dạng. Trang có thể chạy trọn bài mà không cần nhấp, cấp quyền quay màn hình hoặc cài tiện ích. Phần giải thích đi theo bước đang chạy. Nút loa chỉ gửi lời dẫn sau khi bật.
- [Bộ ghi](../frontend/src/features/studio/recorder/workspace/model.ts) lưu 10 thao tác nghiệp vụ, thứ tự điền và chiều trừ. Nhật ký chi tiết còn có các lần chuyển ứng dụng. Trong lượt mới, PA tìm theo mã PO và thay dữ liệu của hóa đơn mới vào từng ô. [API đối chiếu](../backend/src/factory/domain/workspace.py) kiểm tra phụ thuộc, phiên bản nguồn và kết quả tính độc lập qua LangGraph. Dữ liệu gốc, agent và bản nháp Recorder được giữ nguyên.
- Phạm vi thử nghiệm là đối soát hóa đơn trên dữ liệu mô phỏng. Địa chỉ .atoms.test chỉ điều hướng nội bộ. Trong chế độ tách tab, BroadcastChannel kết nối các trang cùng nguồn. Chỉ tab chính điều phối và giữ bảng đã ghi. Tải lại tab chính xóa bảng và bản ghi. Khi tab con không trả lời, bước tương ứng có thể chạy một lần trên giao diện ở tab chính. Không đọc clipboard nền hoặc tương tác với ứng dụng bên ngoài.
- Kết quả trên phuoc-web-vm với nhánh `codex/pa-skill-recorder`, nguồn `885325d52f9f56d406cfbd71c9a03faa4acf8e21a324f58fc0729fc1fd81db01` dựa trên mốc VM `76746204bd45c5f41e412daa2dc97363855258da`. Chỉ cập nhật web, recorder và pa_graph của vnpt-factory-test. Cả ba healthy, cổng 8104 chỉ mở trên 127.0.0.1. GET Workspace trả 200. Hai kiểm tra thiếu phiên hoặc sai nguồn trả 403. Không đổi 15 dịch vụ của các stack khác khi đối chiếu ngay trước và sau lần triển khai giao diện trình duyệt.
- Ruff, ESLint, TypeScript, 157 bài frontend, 103 bài backend và 7 bài tích hợp đều đạt. Kiểm tra Neo4j đọc được 8 bảng và 7 đường nối. Các ảnh chụp do Chrome trên VM tạo nằm ở `evidence/recorder/885325d52f9f56d406cfbd71c9a03faa4acf8e21a324f58fc0729fc1fd81db01/`.
- Chrome trên VM chạy qua 7 kịch bản `recorder-workspace`. Lượt không chạm mất 84,118 giây tại 1×. HD-001 khớp, HD-008 chênh +1 đồng. Thanh phát ổn định khi chuyển ứng dụng. Đã thử phím cách, Ctrl+C và Ctrl+V, lịch sử tiến lùi, đóng và mở lại tab, địa chỉ nội bộ, định dạng, lọc theo PO và giao diện tiếng Anh 390 × 844 giảm chuyển động. Màn hình 1280 × 720 vẫn thấy đầy đủ điều khiển. Xem `workspace-start.png`, `workspace-database.png`, `workspace-sheet.png` và `workspace-mobile.png`.
- Khi người dùng giành quyền, mã sai bị chặn và đồng hồ không ghi tiếp. Bài thử HD-341 có giá trị 80.000.017 đồng trên PO-009 cho kết quả +17 đồng dù danh sách đảo thứ tự. Thiếu PO hoặc trùng hóa đơn đều dừng trước khi gọi API kiểm tra. Giả lập HTTP 503 lúc lưu, thử lại chỉ thêm một dòng. Xem `workspace-challenge.png` và `workspace-stopped.png`.
- Với ba tab tách riêng, người dùng nhập tiền trước mã hóa đơn, rồi tra đơn và nhập công thức =D2-C2. Lượt PA chạy lại thực sự kích hoạt nút của cả ba tab và giữ nguyên 10 bước. Công thức chuyển thành =D3-C3 và cho kết quả −1 đồng. Đóng tab chính làm các tab con báo mất kết nối. Xem `workspace-three-tabs.png`.
- Bài `recorder-workvoice` với API thật phát lời dẫn đầu tiên bằng model API, chờ đọc xong mới chuyển bước. Lần thử đo được 6,22 giây tạo tiếng và 8,895 giây từ khi nhận đến khi chuyển bước. Đã sửa lỗi HTTP 429 khi hỏi PA lúc lời tiếp theo đang được tạo. Mở **Hỏi PA** ngắt trình diễn và chờ yêu cầu đang chạy hoàn tất trước khi gửi chat. Baseline A trả đúng HD-001 và PO-001, không tạo đề xuất. Xem `workspace-ask.png`.
- Hồi quy đạt 5 bài `learn`, 1 bài dùng ZIP thật `extension` và 1 bài giao diện với phản hồi giả `chatcheck`. Năm ca `learnlive` và ba ca hội thoại thật của bộ cũ không chạy trong các đích này. Sau khi main tự chuyển sang `d6845c2`, hai bài cuối dùng snapshot QA `f7d5890073dde8cc0e68d7045c390bb2c5aac06ec81b17e4a738def4a24f2b10`. Lệnh `diff -qr` kiểm tra toàn bộ hai thư mục snapshot trước khi chạy không có khác biệt. Không triển khai lại hoặc sửa checkout chính.

## Giao diện Factory · bản xem trước local ngày 24/12/2026

Đối chiếu trang chủ với văn phòng 3D, Agent 2D, Query, workflow, thư viện kỹ năng, kho lưu trữ và cài đặt. Giữ cảnh 3D, dùng lại logo và kiểu chữ trang chủ, thêm nhãn điều hướng và giảm số nút trùng nhau. Trên điện thoại có lối mở agent theo tên bàn và tùy chọn phóng to từng bước trong sơ đồ. Gợi ý Query chỉ điền bản nháp.

Màn chờ giữ logo ATOMS gốc đứng yên. Thanh tiến độ và dòng trạng thái bên dưới cập nhật theo quá trình tải tài nguyên và dựng cảnh 3D. Trình đọc màn hình nhận được tiến độ và trạng thái bằng tiếng Việt hoặc tiếng Anh. Khi tải lâu, người dùng có thể mở Canvas. Nếu xảy ra lỗi, người dùng có thể thử lại.

Đã kiểm tra trên Chrome local bằng dữ liệu mẫu. TypeScript, ESLint, build standalone, 245 kiểm thử Vitest và 17 kiểm thử Playwright đều đạt. Phạm vi Playwright gồm agent-library, workspace-nav và ba trường hợp vào Factory trong atoms.spec.ts. Kiểm tra thêm đăng nhập demo từ trang chủ, từ chối mật khẩu sai, chuyển sang 2D khi thiếu WebGL, bàn phím, giao diện tối và 72 tổ hợp bố cục gồm 9 kích thước từ 320 đến 1440 px, 2 ngôn ngữ và 4 màn hình. Các nhóm điều khiển chính đều nằm trong chiều rộng màn hình.

Chế độ standalone dùng bộ kiểm tra tài khoản demo có sẵn trên thiết bị. Hai component Recorder đổi tên thành WorkbookView.tsx và JournalView.tsx để tránh việc Windows phân giải nhầm sang workbook.ts và journal.ts. Chưa kiểm tra đồng bộ tài khoản, Enterprise hoặc máy chủ dự án. Chưa triển khai.

<a id="new-agent-query"></a>

## New Agent · Trao đổi với nhà máy trước khi tạo phiên bản · 24/12/2026

Mở Agents · [Nguyên lý và sơ đồ](langgraph-factory.md#new-agent) · [Mã triển khai](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/d5dbb066cabefdaa6f5f015f99615eed65d16e93)

Chạy Playwright trên `phuoc-web-vm` qua HTTPS của production. Mỗi kịch bản đăng nhập bằng một sandbox riêng, dùng dữ liệu tổng hợp. Cả ba hội thoại dùng `Baseline A` thật. Trình duyệt ghi lại tên các node mà API trả về và kiểm tra thay đổi trên giao diện. Cả 12 lượt đều nhận phản hồi của model.

| Vai trò | Lượt hỏi | Phòng ban được gọi | Kết quả quan sát |
|---|---:|---|---|
| Procurement | 6 | Solution Architecture, Quality & Risk | Nêu nguồn và khóa nối báo giá, chuyển sang câu hỏi về màu bầu trời rồi trở lại việc cũ. Thêm Ghi chú, giữ cột ngày và HITL. Tải lại trang, chọn đúng phiên, nhấn Enter để xác nhận tạo agent. |
| ATM | 2 | Software Engineering, Platform Operations | Trả lời câu hỏi tiếng Anh về sổ ATM, xác định báo giá mua sắm ngoài phạm vi. Chuyển sang tiếng Việt để bàn cách rà soát lệch quỹ. Không tự dựng workflow. Màn hình 390 × 844 không tràn ngang. |
| Compliance | 4 | Product & Business | Đề xuất tiêu chí nghiệm thu, hỏi thêm khi phạm vi chính sách còn rộng, giải thích lựa chọn định dạng. Chọn checklist riêng KN-17 rồi hủy trước khi tạo. |

**Kết quả sửa sau lần thử đầu.** Tên `analyze` khiến model từng suy diễn rằng bước này tự kiểm tra hạn báo giá. Sau khi bổ sung mô tả chức năng thực, bản nháp nhập tay chỉ đề xuất `hitl`. Khi hỏi về nhắc trước ba ngày, trợ lý nêu đúng các phần cần bổ sung gồm tính hạn, đặt lịch và kênh thông báo. Câu hỏi này giữ nguyên bản nháp.

| Loại phản hồi | Lượt | Trung vị | p95 |
|---|---:|---:|---:|
| Trực tiếp | 9 | 2,734 giây | 4,689 giây |
| Có tham vấn phòng ban | 3 | 5,992 giây | 6,021 giây |
| Tất cả | 12 | 3,510 giây | 6,021 giây |

Đo từ lúc gửi bằng Enter đến khi trình duyệt nhận JSON của `/api/v1/studio/assist`. Chọn hạng `ceil(0.95 × n)` sau khi sắp xếp tăng dần. Mẫu nhỏ nên p95 bằng giá trị lớn nhất của mỗi nhóm. Kết quả chỉ mô tả lần chạy này. Chưa đánh giá tải đồng thời hay so sánh chất lượng với trợ lý hoặc Codex.

Tư vấn giải pháp · Giữ bản nháp khi hỏi thêm · Trao đổi trên điện thoại

**Kiểm thử hồi quy.** [API](../backend/tests/contract/test_shared.py) kiểm tra quyền, cách ly phiên, giới hạn dữ liệu và định tuyến. [Frontend](../frontend/tests/discovery.test.ts) kiểm tra lệnh trực tiếp, câu hỏi mở và xác nhận. [Playwright](../tests/e2e/acb.spec.ts) thay phản hồi model bằng dữ liệu cố định để kiểm tra vòng đời đề xuất độc lập với cách diễn đạt của model.

CI của `d5dbb06` hoàn tất lúc 14 giờ 50 ngày 24/12/2026 theo giờ Việt Nam. Có 102 kiểm thử API, 245 kiểm thử frontend, 264 kiểm thử Enterprise và 47 kiểm thử Playwright đạt. Bộ public bỏ qua một ca giao diện trên bản private. Các hội thoại với model thật được chạy riêng, ngoài 658 kiểm thử trên. Trang đăng nhập production trả HTTP 200, API workspace thiếu phiên đăng nhập trả HTTP 401.

## Đăng nhập công khai · 23/12/2026

Nút đăng nhập nằm ngay trên dòng “hoặc” trong cả hai ngôn ngữ. Đã gỡ liên kết vào với tư cách khách và cập nhật kiểm thử giao diện, chuyển ngôn ngữ và thử lại khi tải cảnh 3D thất bại. Đã kiểm tra mã nguồn. Chưa chạy Playwright trên máy chủ dự án do chưa xác minh được khóa SSH.

## Viền khung 3D · 24/12/2026

Trước khi sửa, Opera hiển thị viền xanh `#0066cc` khi dùng Shift+Tab quay lại khung 3D. Nhấp vào khoảng trống trên thanh đầu trang đã xóa viền mà không đổi góc nhìn.

Khung 3D giữ trạng thái chọn bằng chuột khi cửa sổ mất tiêu điểm nhưng khung vẫn là phần tử đang chọn. Tab và Shift+Tab dùng viền 2 px theo màu chữ của giao diện. [Kiểm thử trên trình duyệt](../tests/e2e/agent-library.spec.ts) mô phỏng mất tiêu điểm, kéo chuột, nhấn Home và điều hướng hai chiều. Kết quả kiểm thử trên máy chủ được ghi theo từng commit trong [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Viền khung 3D · 23/12/2026

Khi nhấp hoặc kéo trên khung 3D, khung vẫn nhận phím điều khiển camera nhưng không hiện viền xanh. Khi quay lại khung bằng Tab hoặc Shift+Tab, viền báo vị trí bàn phím vẫn hiển thị. Đã bổ sung tình huống này vào `agent-library.spec.ts`. Chưa chạy Playwright trên máy chủ dự án vì máy làm việc chưa có khóa SSH máy chủ đã xác minh.

<a id="chat-live-waveform"></a>

## Chat Live · Sóng hội thoại và nhận diện AI tools · 24/12/2026

Thử trên ATOMS · [Phiên bản ứng dụng](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/bfcb5bbf71de88805e8125e064c5a424b3262deb) · [Bộ kiểm thử](../tests/e2e/supplier.spec.ts)

Mở **Supplier Status Tracker → Workflow Assistant → Chat Live**. Thanh tiêu đề dùng biểu tượng và chữ từ [SVG của AI tools](../frontend/studio-public/ai-tools.svg). Chọn ngôn ngữ trước khi bật mic. Chỉ người dùng có thể bắt đầu lắng nghe.

[Sóng SVG](../frontend/src/features/studio/VoiceWave.tsx) biểu diễn trạng thái của [Chat Live](../frontend/src/features/studio/ChatLive.tsx). Sóng đứng yên khi chờ, chuyển động khi nghe, đổi nhịp khi có bản chép lời tạm, khi xử lý, chỉnh Canvas hoặc đọc câu trả lời. Thiết bị bật giảm chuyển động vẫn hiển thị sóng tĩnh và nhãn trạng thái. Giao diện không đo biên độ âm thanh, không mở thêm luồng mic và không thay đổi dịch vụ giọng nói của trình duyệt. Logo AI tools là nhận diện giao diện.

| Môi trường | Kiểm tra |
| --- | --- |
| Desktop sáng · Nền tối | Hiển thị đủ cả hai phần logo, trạng thái chờ và lựa chọn ngôn ngữ. Khi nghe có ba lớp sóng chuyển động |
| Điện thoại 390 × 844 | Chế độ giảm chuyển động, giao diện tiếng Việt, thẻ Proactive đang mở. Sóng, trạng thái, nút mic và ô nhập hiển thị cùng lúc |
| Đang trả lời trên điện thoại | Phụ đề mẫu, lệnh ngắt lời và hàng điều khiển hiển thị đầy đủ. Nội dung dài hơn vùng hiển thị vẫn có thể cuộn |

Kiểm thử trình duyệt dùng tài khoản tổng hợp trong phiên tách biệt trên `phuoc-web-vm`. Nhận dạng và phát giọng nói được giả lập để kiểm soát thời điểm chuyển trạng thái. Chưa thử bằng micro vật lý.

**Kết quả.** Cloud duyệt bản `bfcb5bb` lúc 13:53:45 ICT. Có 98 kiểm thử API và 229 kiểm thử frontend đạt. Trong 47 ca Playwright, 46 ca đạt và 1 ca giao diện private được bỏ qua. Ba ca bổ sung trên production kiểm tra luồng tiếng Anh, tiếng Việt và trường hợp trình duyệt từ chối quyền mic. Sau khi bị từ chối, sóng dừng, thông báo xuất hiện và người dùng vẫn gửi được lệnh bằng phím Enter.

<a id="proactive-canvas"></a>

## Proactive trên Canvas · 24/12/2026

Thử trên ATOMS · [Mã ứng dụng](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/a5f4519209219bdc9773eafb0c6a699de589a028) · [Kiến trúc và giới hạn quyền](langgraph-factory.md#proactive)

Trong **Supplier Status Tracker → Workflow Assistant**, bật **Proactive** ở góc trái ô soạn tin. Dùng **Chat Live** để chọn ngôn ngữ và bật mic. Tin nhắn và câu nói đã nhận dạng dùng chung cuộc hội thoại của workflow. Chỉ bật Proactive sẽ không kích hoạt mic.

| Thử trên bản nháp | Kết quả cần thấy |
| --- | --- |
| Trỏ vào **Filter**, nhập “Thêm HITL vào node này” | Con trỏ ATOMS đưa HITL tới đúng Filter, xuất hiện viền phê duyệt |
| “Undo”, sau đó “Add Deduplicate after Match records and add HITL to Send” | Chèn Deduplicate trước Filter và bọc Send. Undo một lần hoàn tác cả hai |
| “Delete Deduplicate” | Chờ Apply, đóng thẻ đề xuất giữ nguyên sơ đồ |
| Nhấn Esc hoặc nói “Stop” trong khi con trỏ đang thao tác | Dừng trước khi ghi. Nếu thay đổi đã lưu, dùng Undo |

**Phạm vi.** Các lệnh áp dụng cho bản nháp đang mở. Người dùng cùng tài khoản sẽ thấy thay đổi sau khi đồng bộ. Con trỏ không có quyền duyệt tác vụ, chạy workflow, gửi email hoặc điều khiển ứng dụng ngoài ATOMS. Chỉ cấu trúc bước và liên kết đã thay đổi được dùng làm sự kiện gợi ý. Dữ liệu hàng, nội dung thư và ảnh màn hình không nằm trong sự kiện này.

**Môi trường.** Build và kiểm thử trên `phuoc-web-vm`. Các ca trình duyệt dùng UUID riêng qua `X-Atoms-Sandbox`. Giao diện sản xuất và API thật được kiểm tra độc lập với dữ liệu tài khoản trình diễn. Test Chat Live dùng trình nhận dạng giọng nói giả lập cho transcript tạm, transcript cuối, lệnh lặp và ngắt bằng “Stop”. Chưa đo độ chính xác chuyển giọng nói trên mic vật lý.

### Kết quả CI trên cloud

| Nhóm | Kết quả |
| --- | --- |
| API Studio | 98 đạt |
| Frontend | 229 đạt trong 25 tệp, gồm 15 ca Proactive và 15 ca chỉnh sửa Canvas |
| Sovereign | 264 đạt |
| Playwright trên production | 46 đạt trong 8,6 phút. Bỏ qua 1 ca chỉ dành cho giao diện private |
| Supplier Status Tracker qua giao diện | 50/50 câu hỏi và lệnh khi tắt mô hình, p95 264,44 ms. Đây là một trong các ca Playwright |
| Kiểm tra bổ sung sau triển khai | 7/7 đạt. Hai ca gọi mô hình để hỏi về một bước trên Canvas, một ca kiểm tra API gợi ý sau thao tác thủ công |

Máy chủ xác nhận bản `a5f4519` đạt lúc 13:09:21 ICT, cây ứng dụng `dde8e6b9dd6059296312d05b1d0b8106b7feabb2`. Kiểm tra Enterprise gặp HTTP 502 tạm thời trong lúc thay container rồi thành công sau khi thử lại. Trang đăng nhập public trả 200, truy cập workspace chưa đăng nhập trả 401.

Ảnh Chat Live sau lệnh thêm HITL vào Send · [Ca kiểm thử trình duyệt](../tests/e2e/supplier.spec.ts) · [Ca kiểm thử lệnh](../frontend/tests/proactive.test.ts)

### Các ca bổ sung trên production

| Ca kiểm tra | Kết quả quan sát |
| --- | --- |
| Lệnh tiếng Việt | Thêm Deduplicate và HITL cùng lượt, hoàn tác và làm lại cả hai. Nhấp vào Canvas chặn lệnh tiếp theo. Màn hình 390 × 844 vẫn thấy công tắc và nút gửi |
| Hỏi về Match records, sau đó đề nghị thêm cổng duyệt | `Baseline A` nhận `focus=join`, mô tả nguồn SAP, rủi ro, danh sách nhà cung cấp và email. Yêu cầu tiếp theo nhắm tới bước giao cuối cùng. Mô hình chọn `add_review(send)`, đợi “Yes” rồi mới cập nhật |
| Bỏ qua gợi ý, tự xóa AI Extract | API nhận thay đổi cấu trúc và trả `reply: null`. Trợ lý giữ im lặng. Undo khôi phục bước, lệnh chỉ vào Gmail drafts không sửa HITL |
| Dịch bước, ngắt và nối lại | Dịch Send xuống dưới. Đường Filter → Status sheet chỉ mất khi xác nhận. Nối lại thành công, cổng duyệt của Status sheet vẫn còn |
| Banking & finance watch | Mô hình nhận ID `unique` và giải thích Deduplicate. “Add HITL to this node” đặt cổng tại đó. Undo gỡ đúng cổng vừa thêm |
| Đổi ý giữa hai lệnh rồi tắt Proactive | Lệnh cho Send thay thế lệnh cho Filter. Tắt công tắc giữa lượt kế tiếp chặn thay đổi. Mở lại Query vẫn có hội thoại của lượt hoàn tất |
| Sửa thủ công sau khi có đề xuất | Xóa AI Extract khi còn đề xuất gỡ cổng Gmail. Thẻ báo bản nháp đã đổi, ẩn Apply và giữ cổng Gmail |

Lần kiểm tra đầu tiên của câu hỏi về bốn nguồn chỉ chấp nhận từ “Ariba”. Câu trả lời thực tế dùng “SAP contracts”. Khi chạy lại, phép kiểm tra chấp nhận cả hai cách gọi, đồng thời kiểm tra ba nguồn còn lại. Các ca tương tác mô hình thật là kiểm tra tại thời điểm phát hành. Kết quả không đo chất lượng chung của mô hình.

<a id="canvas-history"></a>

## Khôi phục Supplier Status Tracker và chỉnh sửa Canvas · 24/12/2026

Ứng dụng · [Commit `963656f`](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/963656fc1e3aa11b68968657e116c64d1cd09675) · [Hướng dẫn thao tác](langgraph-factory.md#canvas-history) · [Sơ đồ thực thi](langgraph-factory.md#supplier-query)

### Khôi phục bản nháp dùng chung

Trước khi sửa, nhánh Gmail drafts → Send bị tắt và có thêm bước Follow up sau Filter. Phục hồi đúng **11 node và 10 kết nối** bằng một lần ghi từ phiên bản 79 lên 80 của tài khoản Procurement. Bản cấu hình trở về luồng ban đầu, gồm AI Extract sau Ariba, AI Summary sau Mail inbox, HITL tại Status sheet và Gmail drafts. Đối chiếu dữ liệu trước và sau ghi xác nhận chỉ hai mục `supplierConfig`, `supplierPositions` thay đổi. Hội thoại, lịch chạy, lịch sử và các agent khác giữ nguyên. Lần kiểm tra lại ở phiên bản 81 giữ nguyên vị trí Filter mà người dùng vừa thay đổi. Không chạy workflow trên tài khoản dùng chung.

### Phạm vi chỉnh sửa

Trước đây, giao diện và hàm xóa khóa các node lõi vì trình chạy yêu cầu đủ dữ liệu và đầu ra. Bản mới tách điều kiện lưu bản nháp khỏi điều kiện chạy. Trên [Tracker](../frontend/src/features/studio/supplier/flow.ts), cờ `removed` ghi nhận các bước bị thiếu. [API](../backend/src/factory/domain/supplier.py) từ chối Preview và Run khi còn thiếu bước, kể cả khi gửi lệnh trực tiếp. Các bản nháp cũ không có trường này vẫn dùng được. Trên [workflow thường](../frontend/src/features/studio/pipeline.ts), chỉ gỡ node được chọn và cổng HITL gắn với nó, giữ các tác vụ lân cận cho người dùng nối lại.

### Thao tác đã kiểm tra

| Tác vụ | Kết quả |
|---|---|
| Bấm chuột phải vào Gmail drafts | Có Settings, Remove HITL, Disable step và Delete step. Tắt nhánh thư còn 9 node. Ctrl+Z khôi phục đủ 11 node và hai dây của nhánh. Ctrl+Shift+Z hoặc Ctrl+Y làm lại. |
| Bấm chuột phải vào biểu tượng người rồi nhấn Delete | Chỉ gỡ HITL, không xóa node và không tạo điểm duyệt tại Send. Khi chọn chính node AI Extract rồi bấm Delete, Ariba nối trực tiếp sang Match records. Undo khôi phục cả node và các cạnh. |
| Bấm chuột phải vào vùng trống | Mở Add skill, Undo, Redo, Fit workflow và Restore defaults. Bấm trái vào nền, node hay biểu tượng người đều không mở menu chỉnh sửa. Tạo một chỉnh sửa mới sau khi hoàn tác sẽ xóa nhánh Redo. |
| Banking & finance watch | Thêm HITL ở Deduplicate, hoàn tác, làm lại, gỡ HITL thủ công. Xóa lần lượt đầu vào, đầu ra và Deduplicate, hoàn tác khôi phục đủ ba dây. |
| Bảo vệ tác vụ khác | Phím tắt không ghi đè lịch sử trong ô nhập. Undo chỉ áp dụng cho bản nháp. Lịch sử tối đa 50 lần sửa được lưu trong bộ nhớ, mất khi tải lại trang. |

### Kiểm tra tương thích

Trong lần kiểm thử đầu, thanh công cụ có thêm hai nút Undo và Redo nên bài kiểm tra đếm ba nút thất bại. Lần sau, bốn tình huống SQ30, SQ31, SQ33 và SQ34 phát hiện xung đột giữa lệnh xóa một node với lệnh tắt và bật lại cả nhánh. CI tự quay lại bản đã duyệt ở cả hai lần. Bản sửa giữ **Remove Gmail** và **Remove the Mail inbox node** theo hành vi tắt nhánh đã có. **Delete Gmail drafts** hoặc **Delete step** chỉ xóa đúng mục đã chọn. Kỳ vọng của bộ 50 câu hỏi giữ nguyên.

Khi đo trên cloud, chuột phải ban đầu xuyên qua dây và mở menu nền. Bản sửa giữ vùng nhận chuột cho dây, đo kích thước bảng trước khi vẽ và kiểm tra bằng cách bấm đúng trung điểm trên trình duyệt.

### Lưu và đồng bộ

- Xóa Risk platform, tải lại và kiểm tra còn đúng 10 node. Add skill → Restore steps trả bước này về và mở lại Preview. Xóa Gmail drafts riêng vẫn giữ Send.
- Xóa lần lượt cả 11 node của Tracker và cả 4 node của Banking & finance watch trong hai phiên kiểm thử riêng. Mỗi bản nháp trống vẫn mở lại được. **Restore defaults** lấy lại cả hai workflow. Trên Tracker, Undo về 0, Ctrl+Y trở lại 11.
- Nhấn giữ trên màn hình 390 × 844, tắt nhánh Gmail, Undo, Redo, tải lại và bật lại qua Add skill. Chạm ngắn không mở bảng chỉnh sửa.
- Hai trình duyệt cùng mở một bản nháp. Khi trình duyệt thứ hai thêm Deduplicate, trình duyệt thứ nhất cập nhật và xóa lịch sử cũ. Undo không ghi đè bản sửa của đồng đội.
- Kéo Top 3 vào Canvas rồi hoàn tác và làm lại theo từng thao tác. Bấm phải vào đường Filter → Status sheet và xóa để khóa Preview, sau đó hoàn tác để khôi phục đường nối. Ở workflow thường, chọn Disconnect trên dây giữ nguyên cả hai đầu.
- Gỡ HITL ở Status sheet và Gmail drafts, tải lại, kiểm tra 10 hồ sơ và tạo 6 bản nháp nội bộ. Cả 6 đều ở trạng thái chờ duyệt.

**Phê duyệt** · Từ bản này các điểm HITL trên Status sheet, Gmail drafts và Send độc lập. Việc tự chuyển điểm duyệt được ghi nhận ở bản `195c4c6` phía dưới đã được thay thế. Khi gỡ HITL trên bảng, người dùng kiểm tra bảng ngay trong Preview. Mỗi lượt theo lịch vẫn phải kiểm tra bảng mới. Mỗi thư cần người duyệt nội dung và bấm Send riêng trong hộp thư nội bộ. Dữ liệu kiểm thử dùng các phiên cô lập với dữ liệu tổng hợp.

### Kết quả trên phuoc-web-vm

| Phạm vi | Kết quả |
|---|---|
| API, frontend, Enterprise | 96, 214 và 264 bài đạt. TypeScript, lint và build thành công. |
| Playwright công khai | 43 đạt, 0 lỗi. Bỏ qua 1 bài chỉ áp dụng cho trang nội bộ. [Tracker](../tests/e2e/supplier.spec.ts) và [workflow thường](../tests/e2e/acb.spec.ts) đều kiểm tra xóa, nối và hoàn tác. |
| Query dự phòng | 50/50 ở mức hàm, p95 0,95 ms. 50/50 trong trình duyệt, p95 300,34 ms. [Bài đo](../tests/e2e/supplier-prompts.spec.ts) tắt câu trả lời của mô hình để kiểm tra xử lý lệnh cố định. Số liệu này không đo tốc độ mô hình. |
| Đối chiếu sau triển khai | 7/7 tình huống đạt, gồm 1 lần đọc tài khoản chung và 6 tình huống cô lập. |
| Tài liệu | Sơ đồ Mermaid 72 dòng trong phần [Supplier Status Tracker](langgraph-factory.md#supplier-query) dựng được SVG. |

CI xác nhận phiên bản ứng dụng `963656f` lúc 11 giờ 46 phút ngày 24/12/2026 (ICT). Production và test chạy cùng bản `33ea79d36706168ffaacf7e32a4ff4fc81a38073`. Cả hai trả HTTP 200 cho trang đăng nhập và danh sách, HTTP 403 khi truy cập workspace chưa đăng nhập. Dữ liệu và phiên đăng nhập vẫn tách riêng.

<a id="canvas-edits"></a>

## Sửa Canvas bằng Workflow Assistant, Proactive và xóa agent · 24/12/2026

Agents 2D · [Mã `195c4c6`](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/195c4c6fee7b159a1514de01f0a23c929ff96966) · [Sơ đồ Query và các điểm duyệt](langgraph-factory.md#supplier-query) · [Cơ chế chỉnh sửa](langgraph-factory.md#canvas-edits)

Trước đây trợ lý chỉ mô tả cách kéo HITL. Trong bản này, mở **Supplier Status Tracker → Workflow Assistant → Query**, nhập hai câu sau theo thứ tự và xem viền vàng trên Canvas.

| Câu nhập | Thay đổi sau khi lưu |
|---|---|
| `add hitl skill in the Send node` | Thêm HITL ở Send, vẫn giữ lượt duyệt Gmail drafts |
| `delete hitl in the Gmail drafts` | Bỏ điểm duyệt ở Gmail drafts, giữ node soạn thư, duyệt từng thư tại Send |
| `Add Deduplicate after Match records` | Chèn bước và nối lại Match records → Deduplicate → Filter |

**Điểm kiểm soát.** Preview chỉ tạo bản xem trước. Sau **Approve & run**, người dùng xác nhận Status sheet. Với cấu hình trên, **Approve at Send** khóa một thư và cho phép chuyển thư đó. Nút **Send** vẫn cần một lần bấm riêng và chỉ ghi vào hộp thư nội bộ. Tối thiểu một điểm duyệt từng thư phải được giữ lại. Không có thư gửi ra ngoài hay kết nối thật tới ngân hàng.

### Kiểm tra bổ sung trên production

Cả 8 kịch bản Chromium bổ sung đều đạt khi chạy trên `phuoc-web-vm`, qua HTTPS. Các phiên nhân viên dùng tài khoản Procurement cô lập theo mã sandbox và dữ liệu tổng hợp. Bài kiểm tra xung đột dùng hai trình duyệt chung một sandbox. Năm yêu cầu trực tiếp tới `/api/v1/studio/assist` nhận HTTP 200 từ `Baseline A`, gồm bốn đề xuất và một câu trả lời giải thích. Các lệnh trực tiếp và gợi ý Proactive không cần gọi model.

| Kịch bản | Quan sát |
|---|---|
| 1. Lưu cấu hình và hỏi tiếp | Nhập hai lệnh HITL, đề nghị loại hợp đồng trùng. Model chọn `add_step(dedupe, after=join)`. Trước Apply chưa có node. Sau Apply và mở lại, cả hai cạnh và HITL còn nguyên. Khi hỏi giả định về bỏ HITL, model giải thích điểm duyệt sẽ chuyển về Gmail và không đưa ra thao tác sửa. |
| 2. Agent khác | Trên Banking & finance watch, yêu cầu kiểm tra tin đã lọc trùng. Model chọn Deduplicate. Apply gắn HITL đúng bước, Undo gỡ lại. |
| 3. Hai thao tác cùng lúc | Yêu cầu bằng tiếng Việt cho một đề xuất gồm `add_review(send)` và `remove_review(gmail)`. Một lần Apply đổi cả hai, một lần Undo khôi phục cả hai. |
| 4. Di động | 390 × 844, tiếng Việt. Bật Chủ động, kiểm tra gợi ý chưa sửa Canvas, áp dụng rồi gỡ HITL ở Nháp Gmail bằng Query và hoàn tác. Không tràn ngang. |
| 5. Xóa agent dùng chung | Xóa lần lượt ba agent của tài khoản cô lập. Cả ba lần ghi trả HTTP 200. Sau khi tải lại, danh sách trống và New Agent mở được Query. |
| 6. Hai người cùng chỉnh | Người thứ hai sửa Canvas trước khi người thứ nhất chọn Apply. Đề xuất cũ mất nút Apply. Lặp lại khi đang mở hộp thoại xóa, ứng dụng từ chối xóa và vẫn còn đủ ba agent. |
| 7. Khách | Xóa Industry Radar trên thiết bị thử. Tải lại trang vẫn hiển thị danh sách trống. |
| 8. Đang chờ duyệt | Gỡ điểm duyệt duy nhất ở Gmail, Canvas tự chuyển HITL sang Send. Sau khi duyệt chạy và dừng tại bảng, Query chặn sửa Filter. [Delete agent bị khóa](images/langgraph/assistant-locked.png) cho tới khi kết thúc lượt duyệt. |

**Proactive** mặc định tắt, bật riêng trong Query của từng agent trên trình duyệt. Gợi ý kiểm tra Match records dựa trên cấu trúc bản nháp và pha hiện tại. Có thể bỏ qua, áp dụng hoặc hoàn tác thay đổi vừa thực hiện. Trợ lý không ghi hình, thu âm hay tự phê duyệt.

**Xóa agent** ở **Agents → 2D → … → Delete agent**. [Hộp thoại xác nhận](images/langgraph/agent-delete.png) nêu rõ phạm vi. Trên tài khoản dùng chung, việc xóa có hiệu lực với mọi người và không thể hoàn tác. Lịch dừng, dữ liệu nhập, phiên Query, workflow và lịch sử chạy bị xóa. Chứng từ hộp thư nội bộ được giữ riêng. Thử nghiệm PostgreSQL cô lập kiểm tra phân quyền theo tài khoản, giao dịch xóa, gửi lại cùng mã yêu cầu, gỡ tác vụ tiếp theo và chặn ghi hoặc chạy lại từ tab cũ.

### Kết quả CI trên Google Cloud

| Bộ kiểm thử | Kết quả |
|---|---|
| API | 84 đạt. Một cảnh báo từ Starlette TestClient về `httpx` |
| Frontend | 210 đạt trong 24 tệp |
| Enterprise | 264 đạt |
| Playwright HTTPS | 40 đạt trong 7,8 phút. Bỏ qua một ca dành cho trang private trên thiết bị di động |
| Query dự phòng | 50/50 trên trình duyệt, p95 185,09 ms. Đây là một phần của Playwright, tắt API hỏi đáp để kiểm tra đường dự phòng |
| Mermaid | Kết xuất thành công sơ đồ Query và kiểm tra sự hiện diện của Proactive, Apply và Gmail |

CI nghiệm thu lúc 10:46 ICT. Trong lúc khởi động lại API staging, kiểm tra kết nối tạm thời nhận 502 rồi tự thử lại thành công với trạng thái `LIVE`. Production và Studio test cùng bản ứng dụng `1129138bdca7b12020e1fd542c84177ae058ae18`, dùng hai cơ sở dữ liệu tách biệt. Cả hai trả HTTP 200 cho trang đăng nhập và Agents, HTTP 403 cho yêu cầu đọc workspace ẩn danh.

<a id="workflow-assistant-qa"></a>

## Workflow Assistant và tài liệu chính sách ACB · 24/12/2026

ATOMS · [Mã `7463d1b`](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/7463d1bf7e90466aac938323a74a24d26dd41f8a) · [Luồng hỏi đáp](langgraph-factory.md#supplier-query) · [Luồng tạo báo cáo](langgraph-factory.md#policy-query)

**Lỗi trước đây.** Hai câu hỏi về chức năng và nguồn dữ liệu cùng nhận đoạn giới thiệu Tracker. Trình tạo agent cũng chấp nhận tên bảng và cột mặc định cho yêu cầu tổng hợp chính sách chưa rõ phạm vi. Trong lần kiểm thử này, mỗi trình duyệt dùng một workspace riêng trên cùng bản triển khai production. Tất cả dữ liệu nghiệp vụ là dữ liệu tổng hợp.

### Kiểm tra trực tiếp qua giao diện

| Tác vụ | Kết quả quan sát |
|---|---|
| Hai câu hỏi liên tiếp | “what does this agent do” nhận giải thích mục tiêu. “what are the data inputs? and where does the agent get it” nhận bốn nguồn cùng trường dữ liệu. Hợp đồng đến từ Ariba, thẩm định từ hệ thống rủi ro, trạng thái hoạt động từ bảng nhà cung cấp, trao đổi về bước còn chờ từ hộp thư đến. |
| Câu hỏi tiếp theo bằng tiếng Việt | Nhà cung cấp ngừng hoạt động vẫn chưa đủ điều kiện ký dù đánh giá rủi ro đã được duyệt. Cả ba câu hỏi còn trong đúng phiên sau khi mở lại agent. |
| Đổi cấu hình | Tắt Mail inbox rồi hỏi lại số nguồn. Trợ lý xác định còn ba nguồn và phân biệt hộp thư đến với bước soạn Gmail. |
| Làm rõ yêu cầu | Nhập “tạo tôi 1 con agent tổng hợp chính sách ACB”. Agent chưa được dựng. Phản hồi có `codes=[]` và `depth=null`, kèm câu hỏi về phạm vi. |
| Bổ sung bằng lời | Mô tả nhu cầu phân tách nhiệm vụ và đối chiếu ba bên, không đưa mã. Trợ lý chọn KS-03 và DC-04, đề xuất checklist và chờ xác nhận. |
| Xác nhận phạm vi và đọc tài liệu | Mua sắm → Checklist → Xác nhận tạo agent → Run. Tài liệu hiển thị bốn mục, lưu được tệp HTML, mở lại từ Activity. Hai liên kết nguồn MS-01 trả HTTP 200 và đúng loại nội dung PDF, DOCX. |
| Chuyển sang Banking & finance watch | Câu hỏi về đầu vào, các bước trung gian và đầu ra nhận đúng chuỗi Banking RSS → Format stories → Deduplicate → Banking brief. Ba đường nối khớp với bản nháp. |

Bốn kịch bản Playwright độc lập trên Chromium đã hoàn tất trong khoảng 1,3 phút. Có 8 yêu cầu hỏi đáp thật nhận HTTP 200 với `model=Baseline A`. Thời gian ghi từ khi bắt đầu nhập câu hỏi tự động đến lúc nhận được phần đầu phản hồi HTTP. Số đo gồm cả thời gian của trình duyệt trên máy kiểm thử.

| Kịch bản | Thời gian từng lượt |
|---|---:|
| Mục đích, nguồn dữ liệu, điều kiện ký | 5,59 s · 3,89 s · 2,49 s |
| Tạo báo cáo ACB qua lựa chọn gợi ý | 3,16 s |
| Tắt hộp thư, tạo mới và chọn hai chính sách bằng lời | 3,34 s · 2,85 s · 2,69 s |
| Giải thích các bước trên Canvas tin tài chính | 2,42 s |

### Phạm vi và cách đọc kết quả

- Model `Baseline A` nhận câu hỏi cùng tối đa sáu tin nhắn gần nhất và thông tin cấu hình của agent. Trong luồng chính sách, model đề xuất mã và cách trình bày. Cần người dùng xác nhận mới bắt đầu dựng agent.
- Báo cáo sử dụng nội dung quy định đã có trong danh mục theo quyền. PDF và DOCX là liên kết để đối chiếu. Checklist sắp theo mã chính sách, có thông tin đơn vị phụ trách. Trong một câu trả lời model mô tả checklist theo vai trò. Giao diện chưa tách thành danh sách riêng cho mỗi vai trò. Agent không kết nối đến hệ thống ngân hàng hay dịch vụ gửi thư thật.
- [50 câu hồi quy](supplier-query-benchmark.md) kiểm tra đường dự phòng và lệnh sửa, với `/studio/assist` được chặn riêng trong bài kiểm thử. [Bài kiểm thử Tracker trên trình duyệt](../tests/e2e/supplier.spec.ts) kiểm tra đường đi của hai câu hỏi với câu trả lời cố định. Phần kiểm tra trực tiếp ở trên gọi API thật, xác nhận model trong phản hồi HTTP và đối chiếu giao diện sau khi lưu. Các tình huống này chưa đủ để ước tính độ chính xác hoặc p95 của model.

### Kiểm thử tự động trên Google Cloud

| Nhóm | Kết quả |
|---|---|
| API | 81 đạt. Có cảnh báo deprecation từ Starlette TestClient. |
| Frontend | 199 đạt, TypeScript và build thành công. |
| Sovereign | 264 đạt. Kiểm tra staging truy cập lại thành công sau HTTP 502 trong lúc khởi động. |
| Chromium qua HTTPS | 37 đạt, bỏ qua một bài cho giao diện private trên bản public. [Bài chính sách](../tests/e2e/acb.spec.ts) kiểm tra cả khi model không khả dụng. |
| Tracker dự phòng trên Chromium | 50/50 tình huống trong bộ trình duyệt trên, p95 193,29 ms. |

Pipeline `atoms-main` xác nhận bản `7463d1b` lúc 10:18 ICT. Bài kiểm tra trực tiếp dùng API qua trình duyệt, không gọi hệ thống bên ngoài để thực hiện tác vụ nghiệp vụ.

## Human-in-the-loop, Gmail và Supplier Status Tracker · 24/12/2026

Studio test · Studio chính · [Mã ứng dụng](https://github.com/PhuocDang2104/hongkong-agent-factory/tree/8380f3054ec7ecc85d0a41c8aefdb43036667c84) · [Sơ đồ trạng thái](langgraph-factory.md#human-in-the-loop-trong-canvas) · [Kiểm thử Canvas](../tests/e2e/acb.spec.ts) · [Kiểm thử Tracker](../tests/e2e/supplier.spec.ts)

| Tình huống | Kết quả trên cloud |
|---|---|
| Gắn HITL vào Deduplicate | Khung vàng và biểu tượng người nằm ngay trên tác vụ. Sau khi lọc trùng, 8 dòng tin chờ duyệt. Đầu ra vẫn khóa sau khi tải lại. Duyệt để tiếp tục hoặc từ chối để dừng và ghi Activity. |
| Gắn HITL vào Supplier list | Kéo **Human-in-the-loop** từ **Add skill** lên nguồn. Khi chạy, bấm biểu tượng người để mở chi tiết, hoặc chọn ✓ hay × ngay trên khung. Duyệt nguồn chỉ mở bước kế tiếp. Máy chủ vẫn yêu cầu duyệt bảng và từ chối lệnh sai phiên bản hoặc sai bước. |
| [Luồng mặc định](images/langgraph/supplier-canvas.png) | 11 nút, 10 mũi tên. **Ariba contracts → AI Extract** và **Mail inbox → AI Summary** trước **Match records**. Risk và Supplier list vào thẳng Match records. |
| Add skill và nối cổng | Kéo **Top 3** ra Canvas, nối sau bộ lọc, tải lại và chạy. Bảng còn đúng 3 dòng. Máy chủ chặn đường nối thiếu bước hoặc đi tắt qua bước duyệt. |
| Danh sách Procurement | Ba agent mặc định gồm Banking & finance watch, Agentic AI signals và Supplier Status Tracker. Studio ngừng trả về bàn cũ `acb-sourcing`. Giữ lịch sử chạy và agent do người dùng tạo. |
| [Duyệt bảng](images/langgraph/supplier-canvas.png) | Xem trước, bấm **Approve & run**, mở **Status sheet**. Xác nhận bảng để tạo 6 thư nháp và mở [thư đầu tiên trên hộp thư](images/langgraph/supplier-draft.png). Trạng thái của hai điểm HITL thay đổi độc lập. |
| [Hộp thư](images/langgraph/supplier-inbox.png) và [duyệt từng thư](images/langgraph/supplier-gmail.png) | Tìm thư theo nhà cung cấp, sửa nội dung, chuyển qua lại giữa các thư, che chuỗi số dài. Mỗi thư có quyết định riêng. Duyệt khóa nội dung thư. Khi gắn HITL vào **Send**, từng thư cần thêm quyết định cho phép gửi. Chỉ ghi vào hộp thư nội bộ. |
| Activity | Hai trình duyệt trong cùng tài khoản và vùng thử nghiệm thấy cùng quyết định. Một thư đã gửi nội bộ và 5 thư bị từ chối. Kết quả chạy nằm trong Activity, Query chỉ dành cho hội thoại. |
| Điều khiển | **Add skill** ở góc phải thanh tiêu đề. **Workflow Assistant** ẩn khi bảng chat mở. Query đã bỏ **Edit settings** và thẻ gợi ý. |
| Lịch hằng ngày | Mở bánh răng cạnh nút đóng bảng chat. Đặt giờ đến từng phút, chọn 09:15 ICT, bật lịch, kiểm tra lần chạy kế tiếp và tạm dừng. Không chạy đè lượt đang chờ duyệt. |
| Lịch của agent thường | Chọn hằng ngày, bấm 14:00, kiểm tra giờ dự kiến theo thiết bị rồi đổi sang mỗi giờ. Giao diện thông báo lần chạy đầu sau khi lưu một giờ. |

**Phạm vi** · Workflow tùy chỉnh trong Studio public chạy trên trình duyệt và lưu yêu cầu chờ qua API dùng chung. Tracker kiểm tra các điểm duyệt bắt buộc và tùy chọn tại máy chủ trên dữ liệu đã xem trước. Supplier list tra cứu theo mã trên bảng tổng hợp. Hai công cụ AI dùng bộ chuyển đổi model API khi có cấu hình hoặc quay về quy tắc cục bộ. Dữ liệu tổng hợp, không dùng tài khoản Gmail, không gửi email ra ngoài và không thực hiện ký hợp đồng.

### Kiểm thử lại sau khi thay đổi HITL

CI ghi `passed` lúc 02:13:05 ICT ngày 24/12/2026. Hai môi trường cùng dùng cây ứng dụng `b96a9a666ce0fd669f38826be9f56a91197bce6c`. Cơ sở dữ liệu hai môi trường vẫn độc lập.

| Bộ kiểm thử | Kết quả |
|---|---|
| API public | 79 đạt |
| Frontend | 193 đạt trên 22 tệp |
| Staging | 264 đạt |
| Chromium qua HTTPS | 35 đạt. Bỏ qua một ca dành riêng cho trang private. |
| Duyệt trực tiếp | Kéo từ danh mục vào Deduplicate. Viền vàng, tâm biểu tượng người trùng trục giữa node. Bấm ✓, đầu ra được mở và biểu tượng nhận dấu kiểm. |
| SAP Ariba và AI Extract ở chế độ tối | Thả HITL vào Extract trước, Ariba sau. Lượt chạy vẫn chờ tại Ariba trước. Chỉ bước hiện tại có nút quyết định. Enter và Space duyệt được. Bật giảm chuyển động tắt hiệu ứng sáng theo nhịp. |
| Hai bước trên điện thoại | Trên màn hình 390 × 844, duyệt Summary, mở chi tiết Filter, tải lại và từ chối. Luồng dừng, lịch tắt và chưa tạo thư. |

Mã `8380f30` trên `phuoc-web-vm`. [Kịch bản Query](supplier-query-benchmark.md) chạy trên dữ liệu tổng hợp. Độ trễ Chromium đo từ Enter đến khi đọc được phản hồi, trước khi đợi xác nhận ghi. Đây là thời gian phản hồi của Query theo quy tắc trên Studio public, không đo độ trễ mô hình hay thời gian chạy workflow.

| Mức đo | Đạt | p50 | p95 |
|---|---:|---:|---:|
| Trình xử lý Query trên Vitest | 50/50 | 0,0421 ms | 0,6523 ms |
| Nhập liên tiếp trên Chromium qua HTTPS | 50/50 | 137,17 ms | 278,35 ms |

Bộ câu hỏi gồm 10 câu về luồng, 6 câu về phê duyệt, 9 câu lọc, 9 chỉnh sửa, 6 tình huống cần hỏi lại và 10 giới hạn quyền. Hai trình duyệt độc lập xác nhận cùng cấu hình, hội thoại và ba lượt chạy, kể cả hai lượt tạo đồng thời. API nhận lại cùng một yêu cầu chỉ ghi một lần.

Sau phát hành, **13/13 tình huống bổ sung** chạy đạt trên Chromium ở bản test, gồm đối chiếu giao diện với production. Cả hai tải cùng HTML, JavaScript và CSS, có 11 node mặc định. Kiểm tra kho dữ liệu bằng hai phiên cô lập. Hai bước duyệt liên tiếp chặn đúng đầu ra khi đổi trình duyệt và từ chối ở bước sau.

- Tracker giữ đủ 10 mũi tên, với 8 hiệu ứng chuyển động trong lúc chạy thử. Workflow thường giữ các đường nối trong 22 khung hình ở 1440 px và 69 khung hình ở 390 px.
- Bài kiểm tra giao diện tối đầu tiên mở Studio với giảm chuyển động, nên ứng dụng giữ hiệu ứng ở trạng thái tắt. Chạy lại khi cho phép chuyển động từ đầu phiên, xác nhận viền sáng chuyển sang đứng yên khi bật giảm chuyển động rồi hoạt động lại khi tắt.
- Kiểm tra thêm lịch chạy, chuyển thư, thu nhỏ cửa sổ soạn, 40 đường dẫn nguồn và công thức trong Sheets. Không có thư nào được gửi tới dịch vụ ngoài.

### Hai cửa sổ Sheets

Sheets có thể chỉnh sửa · Bảng chỉ đọc

| Điểm vào | Dữ liệu và quyền |
|---|---|
| **Agents → Supplier Status Tracker → Preview → Status sheet** | Mở Sheet của lượt chạy trong Canvas. Nút duyệt gắn với phiên bản đang xem. Mũi tên ↗ mở cửa sổ chứa bộ mẫu cố định, kể cả khi người dùng đã lọc lượt chạy. |
| **`/supplier-status-test`** | Bảng chỉ đọc, mở được khi chưa đăng nhập. Pipeline gọi `reconcile(SupplierConfig(), {})` trong container không có mạng để tạo 10 hồ sơ, gồm 3 hồ sơ sẵn sàng ký, 7 hồ sơ chờ và 40 liên kết nguồn. Ví dụ AR-26001. Không đọc cookie Studio hoặc sao chép nội dung phiên Procurement. |
| **File → ATOMS Workspace · Test** | Mở `/sheet-test` trên domain test với lưới Sheets của Workspace. Lượt đầu nạp 10 hồ sơ mẫu, các lần mở sau trong cùng tab giữ nội dung đã sửa. Không ghi trở lại Tracker. |

Chromium trên `phuoc-web-vm` mở thẳng Sheets, 100 hàng × 16 cột, ô B2 hiển thị `AR-26001`. Nhập `=SUM(D2:D11)` vào D12 cho kết quả 176. Tab tách riêng hiển thị cùng kết quả, mở lại đường dẫn bằng tiếng Anh trong phiên đó vẫn giữ giá trị. Không có yêu cầu đến `/api/` trong bài thử Sheets.

### Đồng bộ môi trường

Trước đây toàn bộ [domain test](runbooks/gcp.md#workspace-test) trỏ vào bản Workspace riêng trên cổng 8104, nên UI cũ và thiếu API lưu phiên của Studio. Nay trang chính của domain test chạy Studio trên cổng nội bộ 8014, lấy bản đã qua nghiệm thu từ `deploy/ci/approved`. Workspace trên 8104 tiếp tục phục vụ Sheets. Hai Studio dùng kho dữ liệu và khóa độc lập. API PA và tải Recorder bị tắt trên domain test.

## Procurement · Supplier Status Tracker · 23/12/2026

[Hướng dẫn Query và sơ đồ](langgraph-factory.md#supplier-query) · [Benchmark và 50 câu](supplier-query-benchmark.md) · [Ảnh Canvas](images/langgraph/supplier-canvas.png) · [Bảng tổng hợp](images/langgraph/supplier-sheet.png) · [Duyệt thư](images/langgraph/supplier-gmail.png)

Mã triển khai trên `phuoc-web-vm` tại `/srv/vnpt-agent-factory`. [Bản đầu b829f09](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51377454770) bổ sung một agent gồm theo dõi và nhắc việc vào tài khoản Procurement. Giữ ba bàn nghiệp vụ cũ và dữ liệu do người dùng tạo. [Bản 95dfd4f](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51379612475) sửa ba cách diễn đạt tiếng Việt, thêm 12 bài hồi quy. GitHub hủy lượt theo dõi đầu khi có commit kế tiếp theo cấu hình `cancel-in-progress`. Máy chủ vẫn hoàn tất lượt đầu lúc 16:22:41 UTC và ghi `passed` trong `qa/main-b829f0944becc7320575c399d845b4a5e3746d64.log`. Cây ứng dụng cuối `00453f448d2078fc0103ce1378ff0e34821b3a74`.

| Kiểm tra | Kết quả |
|---|---|
| API Studio | 72 đạt. Kiểm tra quyền, dữ liệu thiếu hoặc hết hạn, phiên bản và thứ tự duyệt. Một cảnh báo thư viện kiểm thử |
| Web | ESLint, TypeScript, Vitest, Vite. Bản đầu 179 bài đạt, bản sau 191 bài đạt |
| Studio Enterprise | 264 bài đạt ở bản thay đổi backend. Kiểm tra lại dữ liệu và API staging sau khi triển khai |
| Trình duyệt HTTPS | 31 đạt, 1 bỏ qua do chỉ áp dụng cho bản private. Hai trình duyệt chia sẻ trạng thái, mỗi lượt chạy có một thẻ Activity |
| Workflow Assistant | 50/50 tình huống đạt trên giao diện tiếng Anh và tại hàm xử lý với hai ngôn ngữ. p95 giao diện 134,75 ms. Thêm 12 câu tiếng Việt, từ 9/12 lên 12/12 đúng ý định và chủ đề. 12/12 câu cũng qua kiểm tra hiển thị và ghi workspace trên HTTPS |
| Kiểm tra ngoài pipeline | Giao diện tối tiếng Việt, phím Enter và Escape, thao tác sửa giới hạn, xem bảng và nguồn của thư. Yêu cầu gửi trùng mã chỉ tạo một bản ghi trong hộp thư của sandbox |
| Kiểm tra model API | Một lần gọi bằng bộ mô tả tổng hợp đã bỏ định danh trả 22/22 khóa. Không dùng mô hình để quyết định trạng thái, người nhận hay duyệt gửi |

**Lỗi đã xử lý.** Lượt chạy thử đầu phát hiện cửa sổ Gmail tự đóng khi trình duyệt nhận cập nhật đồng thời với thao tác từ chối. Hộp thoại hiện gắn với phiên bản được mở và chỉ chuyển sang phiên bản do chính thao tác xác nhận trả về. Bài kiểm tra hai trình duyệt và bài kiểm tra kéo khối đều đạt hai lượt liên tiếp trên máy chủ sau sửa. Lần chạy song song bị gián đoạn khi hai phiên dùng chung màn hình Xvfb đã được chạy lại trên màn hình riêng.

**Giới hạn.** Bốn nguồn và địa chỉ người nhận là dữ liệu tổng hợp. Luồng chỉ ghi hộp thư nội bộ. Không gửi thư ngoài, không kết nối ngân hàng, không ra quyết định chấm thầu hay ký. Lịch được kiểm tra bằng giờ giả lập và bật/tạm dừng trên giao diện. Bộ Query public là quy tắc có cấu trúc. Studio Enterprise giữ nguyên hai release độc lập trong kịch bản bàn giao.

## PA Baseline A và Skill Recorder trên HTTPS · 23/12/2026

Canvas · Skill Recorder · [Tiện ích Chrome](runbooks/browser-agents.md) · [Triển khai](runbooks/gcp.md#pa-và-skill-recorder-công-khai)

Bản [66c9a4b](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/66c9a4bb78bc657781ca512a58aa92ad8065f416) dùng mã PA đã hợp nhất đến `3782dd7` trong `d6845c2`. Kiểm tra tổ tiên Git và đối chiếu mã ứng dụng xác nhận không lấy `f6810e8` hoặc thư mục trình diễn hóa đơn ba tab. Mọi lệnh build, kiểm thử và chụp hình chạy trên `phuoc-web-vm`. Các bài trình duyệt dùng chính tên miền công khai với dữ liệu mô phỏng và hồ sơ Chrome mới.

- Bản web tải qua HTTPS khớp SHA-256 với tệp JavaScript trong container. Đọc ngữ cảnh cùng trang với mã phiên hợp lệ trả 200. Thiếu mã phiên, yêu cầu khác trang và POST từ origin ngoài trả 403. Ba WebM khớp từng byte với dữ liệu mẫu. ZIP public chỉ xin quyền thường trực tại tên miền chính.
- Hai dịch vụ PA không mở cổng host. Dịch vụ danh mục chỉ nhận bản chiếu Neo4j `ACB-20261222-v1` với 8 bảng, 7 quan hệ và 10 skill. PA nhận riêng khóa lúc chạy. Cả hai không gắn socket Enterprise, thông tin đăng nhập DB hay nguồn riêng. Các bản thử và nội bộ có mạng, phiên và vòng đời riêng.
- Bốn bài chat đạt. Một bài dùng phản hồi giả để thử bàn phím, màn hình hẹp và tách vai trò. Ba bài gọi Baseline A thật. Trợ lý giữ mốc 15 phút khi chuyển trang, nhớ tên sau xác nhận, nhận đúng giới hạn 3 dòng của agent đang mở và tra Sheets mẫu ra chênh lệch +1 đồng ở PO-008. Hỏi về kết quả giữ nguyên trạng thái kiểm thử và biên nhận. Đổi từ ≥ 15 sang > 15 chỉ thay bản nháp sau khi xác nhận, loại đúng INC-006.
- Ba bài chia sẻ màn hình đạt trên Chrome 159 với bộ chọn nguồn thật trong Xvfb. Tab, cửa sổ và màn hình đều cho phép xem lại mà chưa gửi lên máy chủ. Năm bài học từ ví dụ đạt, gồm video bảng tính độc lập không có log DOM, đổi bộ lọc từ tier 1 sang tier 2, hỏi lại chiều phép trừ khi hai số bằng nhau, lọc RSS, tra chính sách và sửa chiều sắp xếp.
- Hai bài cài ZIP và chạy lại đạt. Thử 5 thao tác trên phiếu mẫu với hai dòng dữ liệu. Ở biểu mẫu ngoài Studio do Playwright mô phỏng, Chrome chỉ cấp quyền tạm sau thao tác trên thanh công cụ. Biểu mẫu đích còn trống đến khi xác nhận chạy. Kết quả đã duyệt điền đúng INC-004.
- Bốn bài hóa đơn cục bộ và một bài hội thoại hóa đơn với Baseline A đạt. Đã thử 6 hồ sơ, ghi sổ mẫu, chạy lại không ghi trùng, xung đột hai tab và từ chối tự duyệt. Bài nhận và đọc giọng Việt dùng micro giả phát tệp tổng hợp, gọi dịch vụ thật. `ASR baseline` nhận đúng “hơn 15 phút”. Baseline A tạo bảng gồm INC-001 và INC-004. `Realtime baseline` trả âm thanh phát được.
- Năm bài thoại trực tiếp đạt, gồm bàn phím và đồng ý chia sẻ bằng cả hai ngôn ngữ, từ chối micro, tạm dừng, dừng từ trình duyệt và trả lời trong lúc ghi. Live hỏi có lấy cả mốc 15 phút. Sau câu trả lời “chỉ lấy những dòng lớn hơn mười lăm phút”, Baseline A dựng đúng điều kiện `acknowledged > 15` và sắp giảm dần. Bảng mẫu trả INC-004 rồi INC-001, bài chạy trên dữ liệu thay đổi cũng đạt.
- Hai lượt WebRTC dùng H.264 và Opus. Bản ghi WebM/VP8 giữ kích thước nguồn 1448 × 984 và 1440 × 900. Trong hai lượt này, thời gian từ thao tác đến âm thanh đầu tiên sau khi kết nối là 2,106 và 2,208 giây. Thời gian khởi tạo riêng lần lượt là 3,204 và 2,546 giây. Đây là hai lần đo trên VM.

[CI được chấp nhận](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51352488097) với 53 bài API, 156 frontend, 264 backend, 28 bài trình duyệt public đạt và 1 bài nội bộ bỏ qua. Lượt đầu khôi phục bản trước khi hiệu ứng trang chủ vượt giới hạn 10 giây. Một lần chạy lại hết thời gian chờ khóa. Lượt tiếp theo trên cùng SHA đạt với giới hạn cũ. Tổng cộng 25 bài riêng cho PA trên cùng bản phát hành, 20 trước khi khôi phục và 5 bài thoại trực tiếp sau khi triển khai lại. Đã đối chiếu mã nguồn trong hai dịch vụ PA cùng các tệp JavaScript Canvas, Recorder và LearningStudio qua HTTPS. Xem log và ảnh trong `evidence/196ce1853005370818d0ec78da309719b77df5e8/pa-*` trên VM.

[Tra Sheets từ Recorder](images/agent-views/pa-public-connector.png) · [Làm rõ chiều phép trừ](images/agent-views/pa-public-clarify.png) · [Bản nháp từ hội thoại khi ghi](images/agent-views/pa-public-voice.png)

## Đồng bộ Studio và lịch sử chạy Canvas · 23/12/2026

Bản [d6845c2](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/d6845c2b08086f39d160b6933c2aafe49a1e3062) tích hợp [đồng bộ phiên và lịch sử chạy](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/33533f5ee3e8c0ccc2f8d782232c669edb18a6d4) cùng [đồng bộ dữ liệu công cụ](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/bffe0402388e6ea55cc6746eddd316710fe595b5) cho các tài khoản nhân viên diễn tập trên ATOMS. Mọi bước dựng ứng dụng, kiểm thử và chụp ảnh đều thực hiện trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`. [CI trên GitHub](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51325954663) · [Hợp đồng Studio](../contracts/atomix.md#shared-studio-contract) · [Cách chuyển dữ liệu cũ](acb-workspace.md#cộng-tác-bằng-tài-khoản-diễn-tập).

**Trước khi sửa**, hai máy cùng tài khoản đọc cùng bộ nghiệp vụ ACB từ máy chủ, nhưng trước đây mỗi máy tự giữ phiên và đồ thị trong localStorage, lịch và lần chạy trong IndexedDB. Nút Test workflow chỉ tính kết quả để xem trên Canvas. Lần chạy đó không đi qua nơi ghi lịch sử của bàn.

**Khi đăng nhập**, trình duyệt nhận một phiên máy chủ riêng. Các phiên có cùng tài khoản cùng đọc một workspace. **Run** chạy bản nháp đang nhìn thấy, ghi thời gian, phiên bản, trạng thái và kết quả, giữ nguyên cấu hình áp dụng cho lịch chạy. **Workflow Assistant → Activity** hiển thị các thẻ kết quả. Nút cài đặt nằm cạnh nút đóng bảng. Đã bỏ nhãn phiên bản trên từng tin nhắn và các nút quản lý, tải tệp trong khung Query.

| Kiểm tra | Kết quả | Phạm vi |
| --- | ---: | --- |
| API | 53 đạt | Tài khoản, quyền truy cập, dữ liệu đầu vào, ACB và AI |
| Frontend | 156 đạt | 20 tệp kiểm thử, lint, TypeScript và build |
| Enterprise | 262 đạt | Kiểm thử hồi quy trên môi trường riêng |
| HTTPS công khai | 28 đạt, 1 bỏ qua | Không chạy ca chỉ dành cho bản nội bộ trong bộ kiểm thử công khai |
| Bổ sung trước tích hợp | 5 đạt | Bản bffe040 trên cụm tạm. Hai ca Studio cũng chạy lại trong bộ HTTPS. Ba ca còn lại kiểm tra cấu hình và lịch sử bàn, di chuyển bàn, Canvas 3D, bàn phím, màn hình hẹp và chế độ tối |

[Kiểm thử hai trình duyệt](../tests/e2e/shared.spec.ts) dùng hai phiên độc lập cùng tài khoản trong một vùng QA tạm. Máy thứ hai thấy tin nhắn Query, bước lọc mới, ba dòng kết quả và agent do máy thứ nhất tạo. Hai lần bấm đồng thời tạo hai lượt chạy. Gửi lại cùng mã thao tác chỉ ghi một lần. Bản ghi cũ hơn bị từ chối. Khi nhập dữ liệu cũ, agent chưa có được thêm và agent trùng mã giữ phiên bản máy chủ. Một trình duyệt nhập khoản chi mẫu 42.000 bằng Open tool. Tab mới của trình duyệt thứ hai nhận dữ liệu, tải lại vẫn thấy một dòng và chạy agent tính tổng đúng 42.000.

Trên HTTPS, đã kiểm tra một workflow thiếu nút đầu ra ở màn hình 390 × 844 bằng tiếng Việt. Thẻ thất bại vẫn mở được bằng bàn phím. Sau 17 lượt, máy chủ trả đúng 15 lượt mới nhất. Đăng xuất một phiên trả 401 cho phiên đó, phiên còn lại vẫn thấy các lượt chạy. Tài khoản tuân thủ đăng nhập cùng vùng QA không thấy workspace của mua sắm.

Query và cài đặt · Kết quả trong Activity · [Thẻ lỗi trên điện thoại](images/agent-views/shared-mobile-vi.png)

Các tài khoản có sẵn thông tin đăng nhập. **Chỉ dùng dữ liệu mô phỏng.** Người dùng chung tài khoản đều xem và sửa được nội dung đã đồng bộ. Dữ liệu khách, trợ lý cá nhân, nội dung chưa gửi và dữ liệu nhập trong tệp HTML tải về nằm trên máy. Lịch demo cần một tab hoạt động. Dữ liệu cũ chỉ nhập khi người dùng xác nhận, không tự gộp hai phiên trùng mã.

**Dung lượng và dữ liệu giữ lại**

Máy phát triển và VM đều chỉ có một worktree chính. Đã bỏ 216 thẻ image ATOMS không sử dụng, 117 mục cache build cũ và hai tệp images.tar đã đối chiếu với gói lưu trữ. Giữ nguyên volume, bản đang phục vụ, image dự phòng, môi trường riêng, gói cài đặt và dữ liệu làm việc của thành viên khác. Cụm kiểm tra tạm và các tệp tạm của đợt này đã được dọn. Sau các lượt build, dung lượng trống trên phân vùng 59 GiB tăng từ 0,99 GiB lên 12,44 GiB. PostgreSQL giữ 405 bản ghi và 40 tệp ACB. Vai trò ghi Studio không có quyền cập nhật bảng nghiệp vụ. Vai trò đọc văn phòng không có quyền ghi lịch sử chạy.

Bộ API có một cảnh báo thư viện thử nghiệm. Lúc khởi động lại staging, gateway tạm trả 502 rồi qua kiểm tra sẵn sàng. Web, API và PostgreSQL công khai đều báo healthy. Trang đăng nhập trả 200, còn API workspace trả 401 nếu thiếu phiên. Máy chủ duyệt commit `d6845c2` lúc 12:08:50 UTC.

## Tách agent khỏi danh mục kỹ năng · 23/12/2026

Skills/Tools chỉ liệt kê kỹ năng và bộ kỹ năng. Agent vẫn nằm trong Agents. Kỹ năng xử lý văn bản tự tạo nằm trong Processing, còn bản sao nằm cùng nhóm với kỹ năng gốc.

Đã cập nhật kiểm thử phân nhóm, tìm kiếm và chuyển ngôn ngữ trong `skill-library.test.ts` và `workspace-nav.spec.ts`. Chờ kết quả kiểm thử tích hợp trên máy chủ dự án.

## Bảng thông báo, bàn agent và cài đặt · 23/12/2026

Bảng thông báo nhóm theo ngày, đánh dấu các mục chưa đọc và giữ thao tác đọc tất cả ở đầu bảng. Trong Agents 3D, người dùng có thể kéo thả để đổi bàn hoặc nhấn **Shift+Enter** trên tên agent để chọn bàn bằng bàn phím. Cụm nút góc dưới đã được gỡ. Điều hướng chuyển khu chỉ xuất hiện khi có nhiều khu. Cài đặt không còn liên kết **Factory tour**.

Đã cập nhật các tình huống Playwright trong `acb.spec.ts`, `agent-library.spec.ts` và `workspace-nav.spec.ts`. Chưa chạy bộ kiểm thử tích hợp trên máy chủ dự án do máy làm việc chưa xác minh được khóa SSH của máy chủ.

## Thẻ AI tools trong phần Kết nối với ATOMS · 23/12/2026

Trên bản xem trước độc lập, tám thẻ xuất hiện lần lượt từ sau nhân vật khi cuộn xuống, dừng ở hai bên và trước vai, rồi thu lại khi cuộn lên. Đã kiểm tra hiệu ứng nghiêng khi rê chuột, điều hướng bằng bàn phím, chuyển ngôn ngữ Anh và Việt, chế độ giảm chuyển động và phương án hiển thị khi tắt WebGL. Đã xem lại bố cục và cỡ chữ trên màn hình máy tính và điện thoại.

Phạm vi kiểm tra là trang giới thiệu với dữ liệu mô phỏng. Kết quả kiểm thử bản tích hợp và phát hành được theo dõi riêng trong [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Workflow Assistant, lịch sử chạy và đồ thị ACB · 23/12/2026

Bản ứng dụng [4e3fb3e](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/4e3fb3e33eed5a059b2617cb99cc0ccc357961d1) tích hợp [thay đổi giao diện và API](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/c29000199b9ba7b82784390108f4217dc902c120) cùng [căn hàng thẻ agent](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/ed4cf2bab553ee5336caef2b71ebce82ccf45ba1). Build, kiểm thử và ảnh chụp chạy trên `phuoc-web-vm` tại `/srv/vnpt-agent-factory` bằng `scripts/vnpt-gcp`. Dữ liệu ACB dùng cho diễn tập. Lịch sử được tách theo tài khoản. [Theo dõi phát hành trên GitHub](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51310810949).

| Bộ kiểm thử | Kết quả | Phạm vi |
|---|---:|---|
| API công khai | 42/42 | Hợp đồng AI và các hồ sơ ACB |
| Frontend | 141/141 | 17 tệp kiểm thử, lint, TypeScript và build |
| Enterprise | 171/171 | PostgreSQL, RLS, lịch sử, phòng ban, phê duyệt và đăng ký kỹ năng |
| HTTPS công khai | 26/26 | [Đăng nhập và chuyển cảnh](../tests/e2e/atoms.spec.ts), [phòng làm việc](../tests/e2e/public-office.spec.ts), [mua sắm](../tests/e2e/acb.spec.ts), [ATM và tuân thủ](../tests/e2e/bfsi.spec.ts) |
| Enterprise trên trình duyệt | 6/6 | [Canvas](../tests/e2e/upgrade-canvas.spec.ts), [Quy trình và đồ thị](../tests/e2e/upgrade.spec.ts) |
| Hồi quy giao diện nội bộ | 14/14 | [Hội thoại, lịch sử và điều hướng](../tests/e2e/workspace-nav.spec.ts) cùng các tình huống áp dụng cho bản nội bộ |

Chỉ tính các bài áp dụng cho môi trường tương ứng. Bộ công khai bỏ qua một bài dành cho bản nội bộ, bộ nội bộ bỏ qua tám bài dành cho bản công khai. Các bộ có thể dùng chung tình huống. Khi khởi động lại API Enterprise, ba lần kiểm tra đầu trả HTTP 502. Lần thử lại thành công và truy vấn GraphRAG qua socket staging trả đúng `MS-01`. Các bài trình duyệt Enterprise dùng dữ liệu diễn tập và chế độ `FIXTURE`.

Lần đầu chạy `sovereign-qa`, một bài vượt thời gian chờ 5 giây khi chuyển Canvas từ desktop xuống 390 px. Trình duyệt nhận đủ sáu nút nhưng chưa tìm thấy bảy đường nối. Tám lần đổi qua lại giữa 390 và 1440 px trên cùng bản dựng sau đó đều hiện đủ bảy cạnh và một liên kết Decision Model. Kiểm tra Canvas điện thoại đạt khi chạy lại nguyên bộ với cùng điều kiện và thời gian chờ. Chưa xác định được nguyên nhân của lần đầu.

Kiểm tra bổ sung qua HTTPS trên trình duyệt mới xác nhận lịch sử từ trình chỉnh sửa cũ chỉ nhập một lần sau khi tải lại. Hỏi `What does this workflow do?` rồi gửi `Limit to 3` cập nhật đúng Canvas đang mở. Thẻ Activity của lần chạy mua sắm mở được chi tiết `DC-04`. Chuyển sang New Agent hai lần từ tab Skills vẫn cho một phiên trống. Đồ thị hồ sơ không tràn ngang ở 320 px.

### Đối chiếu từng yêu cầu

- Đăng nhập điền sẵn tài khoản mua sắm. Hai tài khoản bổ sung dùng [liên kết kiểm thử](bfsi-roles.md). Camera hiện lối vào, lùi ra để thấy toàn tháp rồi tiến vào tầng Agents một lần. Mở lại Agents hoặc tải lại trang vào thẳng bàn làm việc. Khi giảm chuyển động, cảnh vào thẳng tầng. **Archive** mở tầng Agentic Factory.
- Workflow Assistant và **Edit in Query** dùng hội thoại của cùng agent. Có thể đặt câu hỏi, chỉnh bộ lọc và giới hạn trên đồ thị. + New Agent mở Canvas và Query trống. Lịch sử cá nhân lưu riêng.
- Activity hiển thị thẻ thời gian, trạng thái, phiên bản và nguồn kích hoạt. Mở thẻ bằng chuột hoặc Enter để đọc kết quả. Bản công khai giữ 15 lần chạy thành công gần nhất cho mỗi bàn trong trình duyệt. Enterprise lọc release theo quyền trước khi lấy 100 lượt chạy gần nhất của workspace và hiển thị theo bàn. Chạy thử trên Canvas chỉ tạo kết quả kiểm thử.
- Database and infrastructure mở từ Company DB trên tầng 3D hoặc từ danh sách 2D. Biểu tượng khối ngân hàng và cơ sở dữ liệu dùng SVG phối cảnh. Tìm `RFQ-003-2` để đọc lý do yêu cầu `PR-26-003` có ba báo giá nhưng chỉ hai nhà cung cấp. Mở `MS-01` để đối chiếu tại chỗ. Tra cứu DC-04 trên điện thoại.
- Thư viện AI có 12 lựa chọn. Knowledge Q&A tra cứu cục bộ theo mã hoặc chủ đề, trích quy định từ phạm vi tài khoản hoặc yêu cầu làm rõ khi thiếu căn cứ. Đăng ký Enterprise là `ai.smartbotRag@1` ở chế độ `FIXTURE`. Chưa gọi API RAG của AI. [Giới hạn tích hợp](model-providers.md).

## Hồ sơ và quy định · 23/12/2026

Đã bổ sung [kiểm thử thư viện](../tests/e2e/acb.spec.ts), [chọn bằng chứng trên điện thoại](../tests/e2e/bfsi.spec.ts) và [đối chiếu báo giá](../frontend/tests/bank.test.ts). Với dữ liệu mô phỏng, tìm `RFQ-003-2` trong Mua sắm phải mở `PR-26-003`, giải thích vì sao ba báo giá từ hai nhà cung cấp chưa đạt yêu cầu và cho đọc `MS-01` tại chỗ. Kiểm tra cả tìm kiếm không dấu, tải tài liệu, phím Escape và tiêu điểm sau khi đóng.

Đã xem bản mẫu thiết kế riêng ở 320, 390, 710, 711, 768 và 930 px bằng tiếng Việt và tiếng Anh. Bảy danh mục trong bản mẫu không tràn ngang. Kết quả kiểm thử ứng dụng và phát hành từ `main` được ghi theo từng commit trong [ATOMS cloud deployment](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml).

## Trợ lý chung trên Canvas và Recorder · server test · 23/12/2026

[Mở Canvas](http://127.0.0.1:8104/?view=canvas&lang=vi) · [Thử Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Hướng dẫn](runbooks/recorder.md)

- Chat dùng Baseline A trên hai giao diện của bản thử. Có thể tiếp tục một cuộc trò chuyện, mở chat mới và xem, chấp nhận hoặc xóa ghi nhớ trong từng hồ sơ trình duyệt theo vai trò. Trên tab đang quay, trợ lý trực tiếp vẫn dùng luồng thoại riêng. Hỏi đáp thường không gọi lệnh sửa bản nháp. Preview chỉ có hiệu lực trong 10 phút, phải khớp workspace và do người dùng chọn. Duyệt, áp dụng và chạy vẫn tách riêng.
- [Kiểm tra qua trình duyệt](../tests/e2e/pa-conversation.spec.ts) dùng dữ liệu mô phỏng, tách các phiên và đánh dấu lượt nào dùng model thật. Canvas và Recorder nhớ cùng mốc 15 phút. Ghi nhớ tên An được dùng sau khi tạo chat mới. Câu hỏi về RTO và RPO không tạo workflow. Truy vấn bảng trả về INC-001, INC-004. Tra nguồn Google Sheets mẫu cho PO-008 trả đúng chênh lệch 1 đồng. Bài kiểm tra giao diện dùng phản hồi giả để kiểm tra bàn phím, gỡ ghi nhớ, chuyển vai trò và chiều rộng 390 px.
- Tại Factory, công cụ `read_results` trả về đúng INC-006 trong bảng mẫu đang mở. So sánh toàn bộ draft và job trước và sau khi hỏi không thấy thay đổi ở `TESTED`. Tại `APPLIED`, câu hỏi giả định và yêu cầu xem trước thay đổi đều giữ nguyên biên nhận. Chỉ sau khi chọn **Thay bản nháp**, lọc > 15 thay cho ≥ 15 làm số dòng giảm từ 3 xuống 2, vẫn sắp xếp giảm dần. Trên Canvas tiếng Anh, PA nhận đúng agent Procurement review và mức giới hạn đã chỉnh thành 3 dòng. Xem `conversation-tested.png`, `conversation-proposal.png` và `conversation-employee.png`.
- [Kiểm tra API](../backend/tests/sovereign/test_recorder_learning.py) bao gồm chọn đúng dữ liệu gốc, lượt thay đổi và ô chưa chạy, bảo toàn biên nhận, xung đột phiên, đề xuất quá hạn, hai yêu cầu nhận cùng một đề xuất, lỗi model và giới hạn thử lại. Đã chạy Ruff, ESLint, TypeScript, 91 kiểm thử backend, 7 bài tương thích, 153 bài frontend và build. Bốn kịch bản PA và 24 bài kiểm tra toàn ứng dụng đạt trên bản cuối. Ba kịch bản PA gọi Baseline A thật. Các bài hồi quy kiểm tra dữ liệu mô phỏng theo vai trò và cách chuyển yêu cầu bằng cách chặn lời gọi chat trong trình duyệt. Xem thêm `conversation-connector.png` và `conversation-mobile.png`.
- Trên bản `126ec38c9ba7a65e679713b69397bc78afc0443a784a13d751aa4e101fdedfa1` có cùng backend, đã chạy thêm 5 bài `learn` (5 bài `learnlive` tách riêng không chạy), 1 bài `extension`, 4 bài `default` với chia sẻ màn hình và thoại, 5 bài `adversarial` với video, chỉnh sửa và tra quy định HT-05. Hai lỗi kiểm tra Canvas được xử lý bằng cách trả quyền đóng cho sơ đồ khi nhấn Escape và loại bỏ khai báo phản hồi thử bị trùng. Sau đó chỉ thay đúng xử lý Escape trong ứng dụng và cập nhật kiểm thử.
- Trên `phuoc-web-vm`, dùng `scripts/vnpt-gcp` với snapshot `f4d90841e114c96be2af0bd6d887712e58723993e381993debd5b9d39ef56431`. Chỉ cập nhật ba dịch vụ `web`, `recorder`, `pa_graph` trong `vnpt-factory-test`. Đã xác minh HTTP 200 ở cổng 8104, từ chối yêu cầu khác nguồn và giữ nguyên ID cùng image của 15 container ngoài phạm vi. Log ở `qa/pa-<nhóm>-<snapshot>.log`, ảnh ở `evidence/recorder/<snapshot>/`.

## Ngữ cảnh và hội thoại của PA · server test · 23/12/2026

Đánh giá bản `dea96bb` trên `phuoc-web-vm` qua 19 lượt nhắn tiếng Việt trong 7 kịch bản Playwright, dùng các phiên thử riêng và dữ liệu mô phỏng. Không thay đổi bản triển khai. Đây là quan sát về chất lượng câu trả lời và trạng thái ứng dụng. Kịch bản chạy xong không có nghĩa là hành vi đạt yêu cầu.

- Canvas xử lý 8 lượt tại trình duyệt. Trợ lý nhớ tên trong cuộc trò chuyện, trả cùng lời gợi ý cho 4 câu khác nhau và bỏ qua việc quan trọng nhất nằm ở dòng thứ tư khi tóm tắt.
- Skill Recorder dùng Baseline A. Baseline A giải thích được RTO/RPO và câu hỏi khoa học phổ thông. Cả hai lượt đều có trạng thái `unsupported` và hiện thành bản nháp. Khi lọc sự cố, Baseline A hỏi ngưỡng, giữ thứ tự giảm dần lúc đổi điều kiện từ > 15 thành ≥ 15 và giải thích được lý do có thêm một dòng.
- **Lỗi khi chỉ hỏi về kết quả.** Ở cả `CONFIRM` và `TESTED`, hỏi mã sự cố đúng 15 phút kèm lời dặn giữ nguyên làm tăng phiên bản nháp từ 1 lên 2 và `job` chuyển thành `null`. Ở lượt `TESTED`, đã đọc trực tiếp dòng `INC-006` với 15 phút trên giao diện trước khi hỏi. PA yêu cầu gửi lại dòng này dù bảng đang hiển thị. Các bước xử lý vẫn như cũ nhưng thông tin kiểm thử không còn trong phiên. Cần tách hỏi đáp khỏi sửa bản nháp và cho trợ lý đọc đúng kết quả người dùng đang xem.

Dùng `scripts/vnpt-gcp` với bản sao QA, chỉ thay bộ câu hỏi thử và lựa chọn bài kiểm tra. Trên VM, xem lần lượt các log `qa/pa-adversarial-42f4fffaeed6df78b3080d27a6f33eadd76546dcdc1f1de2ebb04c8ecb957e74.log`, `qa/pa-adversarial-aa61f7bc2e0a2098372c57a8b7e4943d5ab6904577b1d31cc1dfdd4043791769.log` và `qa/pa-adversarial-72c0848312643c54dfec4b49ce19f8850425a92cc47926c14c3fd446bf6e0c07.log`. Hai ảnh `context-tested-before.png` và `context-tested-after.png` ở `evidence/recorder/72c0848312643c54dfec4b49ce19f8850425a92cc47926c14c3fd446bf6e0c07/`.

## Agent web, bản ghi DOM và nguồn API · server test · 23/12/2026

[Mở Agent web](http://127.0.0.1:8104/?view=recorder&tool=browser&lang=vi) · [Tải ZIP](http://127.0.0.1:8104/downloads/atoms-recorder.zip) · [Cài đặt và thử ba tab](runbooks/browser-agents.md)

Trên `phuoc-web-vm`, [kiểm thử Chrome 159](../tests/e2e/pa-extension.spec.ts) tải ZIP từ web, kiểm tra đúng 7 tệp, giải nén và chạy Manifest V3 trong hồ sơ mới. Kiểm tra giao diện tiếng Việt 1440 × 900 và tiếng Anh 390 × 844. Chế độ ghi chỉ nhận thay đổi do người dùng thực hiện trên tài liệu đã chọn. Bản ghi thử bỏ qua ô mật khẩu giả. Dữ liệu nhập mẫu và bộ định vị DOM không xuất hiện trong nội dung POST tới API.

- `recorder-extension` ghi 5 bước, lưu agent, tải lại Studio và chạy trên một tab khác. Cùng agent điền đúng **INC-004 · 25 · Dữ liệu · Ưu tiên** và **INC-002 · 6 · Dữ liệu · Ưu tiên**. Kiểm tra nội dung thật của phiếu đích. Tab nguồn và sai địa chỉ không có nút chạy. Ô bị thay thành mật khẩu và hai ô trùng định danh khiến agent dừng ở bước 0/5, không điền ô nào.
- `recorder-extensionlive` đã thử cài và gỡ khi Studio đang mở, xác minh web tự đổi trạng thái. Với trang HTTPS mô phỏng ở tên miền khác, test kiểm tra Chrome chưa cho đọc URL trước khi kích hoạt tiện ích và chỉ cấp quyền sau thao tác của Chrome trên từng tab. Dùng `Extensions.triggerAction` và điều khiển các nút của `popup.html` trong tab tiện ích bằng Playwright. Baseline A lập workflow lọc sự cố trên 15 phút rồi sắp xếp giảm dần. Factory kiểm thử, áp dụng và phát biên nhận cho `INC-004`, `INC-001`. Agent dùng dòng đầu, chạy 2/2 bước và trang đích hiển thị `INC-004`.
- Ba nguồn HTTP thử nghiệm đọc được 6 dòng REST, 6 dòng Sheets và 4 dòng Excel từ dữ liệu mô phỏng. Đã đối chiếu hai số lẻ `240000.001` và `319999.999` nghìn đồng. [Bài kiểm tra adapter](../backend/tests/sovereign/test_recorder_browser.py) dùng phản hồi giả để kiểm tra URL, định dạng, quyền đọc và xung đột khi dữ liệu thay đổi. Chưa kết nối tài khoản Google hoặc Microsoft thật. Agent thao tác trên trang đích bằng tiện ích sau khi người dùng xác nhận từng lượt. Mỗi bản ghi giới hạn 40 bước trong 2 phút trên một tài liệu.

Đã kiểm tra Ruff, ESLint, TypeScript, build, 84 bài backend, 7 bài tương thích và 150 bài frontend. Cả 4 bài `recorder-default` về chia sẻ màn hình, thoại song song, dừng thiết bị, bàn phím và đồng ý ở hai ngôn ngữ đạt. `recorder-learn` đạt 5 bài với bàn phím, màn hình nhỏ, nhật ký, quay tab và lựa chọn lời thoại. 5 bài gọi model của bộ `learnlive` không chạy trong lệnh này. Đã kiểm tra cấu hình Compose tùy chọn chỉ gắn nguồn API vào `recorder` và vẫn giữ quyền dùng model. Chỉ cập nhật `web`, `recorder`, `pa_graph` trong `vnpt-factory-test` qua `scripts/vnpt-gcp`. Kiểm tra cổng 8104 trả HTTP 200, nguồn ngoài bị từ chối, 15 container khác giữ nguyên. Snapshot `00c819044544d8dd48b7e4e49948c6a771cea93bb65a05c12c045c7ccb1ff290`. ZIP 10.617 byte có SHA-256 `e60c46b9a7929ebfd33256888f8f1ebd4dcbb5bfe694c64c9951fa6a3fe86267`. Xem log `qa/pa-<nhóm>-<snapshot>.log`, ảnh `extension-install.png`, `extension-bindings.png`, `extension-target.png`, `extension-done.png` và `extension-factory.png` tại `evidence/recorder/<snapshot>/`.

## Một chế độ trợ lý khi quay · server test · 23/12/2026

[Mở Skill Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Hướng dẫn](runbooks/recorder.md)

Chọn **Bắt đầu ghi** rồi chọn nguồn. Giao diện không còn các lựa chọn model, chỉ mic hoặc gửi từng ảnh. Khi chia sẻ tab hoặc cửa sổ trên trình duyệt hỗ trợ, Recorder mặc định dùng hội thoại WebRTC và kiểm tra ảnh song song. Thông báo chia sẻ với model API nằm ngay cạnh nút quay. Chỉ mở bộ chọn chưa xin mic hoặc tạo phiên. Người dùng có thể tắt xem và thoại, sau đó bật lại bằng **Bật trợ lý**. Không tự kết nối lại sau khi tạm dừng. Chọn cả màn hình chỉ quay cục bộ. Bảng thực hành vẫn cho phép bật hội thoại khi đang làm mẫu.

Đã đối chiếu [bài kiểm tra trình duyệt](../tests/e2e/pa-webrtc.spec.ts) với Chrome 159, bàn phím và hai ngôn ngữ ở 1440 × 900 và 390 × 844. Bốn bài `recorder-default`, ba bài `recorder-surface` và ba bài `recorder-devices` đạt. Đã kiểm tra cấp lại quyền sau khi từ chối mic, giữ bản ghi cục bộ, tắt mic khi bỏ bản ghi và không tự bật lại. Trong thử nghiệm cửa sổ, trợ lý nhận video H.264 và trả nhận xét về thao tác qua cùng phiên mà người dùng không phải chọn chế độ. Bài `recorder-corrected` xác nhận nhãn **Đính chính** và lời sửa mốc 10 thành 15 đi cùng lời trả lời. Factory đã kiểm thử đúng bộ lọc `acknowledged > 15` và sắp xếp giảm dần trên hai bộ dữ liệu. Bài so sánh chế độ cũ được ghi trong các mục lịch sử bên dưới và cần giao diện cũ tại `e70234f`.

Dùng `scripts/vnpt-gcp` từ `/srv/vnpt-agent-factory` trên `phuoc-web-vm`. Mã SHA-256 của bản triển khai là `d6e4809b3b48d256156778bdabe99876632c7ff9d2d7d6a16cc481342f14aed6`. Snapshot bổ sung kiểm thử `cac6eae5452c2147d13f4923ef091cf4d05c6a5bd9a3cd459d98b7b4456b303f` dùng cùng mã ứng dụng. Xem ảnh `recorder-picker-vi-1440.png`, `recorder-picker-en-390.png` và log `qa/pa-<nhóm>-<mã>.log` trên VM. Ruff, ESLint, TypeScript, build, 150 bài frontend, 76 bài backend và 7 bài tương thích đạt. Chỉ cập nhật web, recorder và pa_graph trong `vnpt-factory-test`. Web ở cổng 8104 trả 200. Không đổi ID hoặc image của 15 container ngoài phạm vi.

## Live baseline + Baseline A chạy song song · server test · 23/12/2026

[Mở Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Bảng mô phỏng](http://127.0.0.1:8104/?view=recorder&sheet=incidents&lang=vi) · [Hướng dẫn](runbooks/recorder.md) · [Hợp đồng](../contracts/recorder.md)

Chế độ **Live baseline + Baseline A** dùng một phiên đồng ý riêng. Live baseline nhận hình tab hoặc cửa sổ và mic trực tiếp qua WebRTC. Baseline A nhận tối đa 32 JPEG khi hình thay đổi và các đoạn hội thoại gần nhất. [Bộ đọc song song](../backend/src/factory/application/services/parallel.py) xử lý mỗi lần một yêu cầu và loại kết quả lỗi thời. Có tối đa 8 lượt đọc lại khi có phụ đề mới. Nháp có nguồn và bước theo graph, hiển thị dấu `?` cho lựa chọn còn thiếu. Nháp đủ tham số được kiểm tra bằng bộ xử lý bảng. Nếu nguồn ngoài chưa có trong graph, PA vẫn có thể hỏi nhưng không tự gán một bảng khác.

[Phần đối chiếu](../frontend/src/features/studio/recorder/learn/liveChecks.ts) chuyển thông tin kiểm tra cho Live. Nếu câu hỏi đã kết thúc chứa chữ số không khớp với ngưỡng Baseline A đọc, giao diện báo đính chính và yêu cầu Live phát lại con số. Baseline A cũng có thể đề xuất sửa sai về cột hoặc quan hệ. Cơ chế này phụ thuộc vào độ chính xác của cả hai model, thời điểm phụ đề đến và việc người dùng đã bắt đầu trả lời hay chưa.

### Phương pháp

[So sánh trên Chrome](../tests/e2e/pa-webrtc.spec.ts) qua `recorder-triad` dùng API thật, mic tổng hợp, sáu tình huống và ba chế độ. Mỗi lượt có phiên mới, luân phiên chế độ chạy trước. Cùng màn hình và thao tác, không đưa giá trị vào prompt hay gửi DOM. Ô số trong bảng thực hành trên máy tính tăng từ 16 lên 32 px. Phép so sánh chính dùng giao diện lớn cho cả ba chế độ. Không thể tách riêng tác dụng của cỡ chữ bằng cách so với kết quả của lần phát hành trước.

Đếm từ lúc nhập xong tới tín hiệu Web Audio có RMS trên 0,006. Thời gian mở phiên đo riêng. Lời đầu tiên có thể xuất hiện trước khi PA đọc tới con số. Kiểm tra phụ đề, câu hỏi và nháp để chấm đúng sai. Bài lọc cần đúng ngưỡng, phía cần giữ và cách xử lý dấu bằng. Bài kho cần đúng hai đại lượng và hỏi phép tính hoặc thứ tự. Sắp xếp đã áp dụng cần im lặng trong 15 giây. Các lượt có câu hỏi kết thúc sớm sau khi phát hết. Máy thử chạy trên VM, không đo loa, mic vật lý hoặc đường mạng từ trình duyệt của người dùng.

### Kết quả chính

Thời gian tính bằng mili giây, chưa cộng thời gian kết nối. Cột cuối là thời điểm Baseline A trả kết quả cho trạng thái màn hình cuối của lượt song song.

| Tình huống | Live WebRTC | Baseline A đọc ảnh | Live + Baseline A | Baseline A trả kết quả |
| --- | ---: | ---: | ---: | ---: |
| Mốc 23 phút | 1 982 | 6 113 | 1 956 | 2 875 |
| Tính chênh lệch trong cửa sổ kho | 3 182 | 4 657 | 1 623 | 2 733 |
| Đã sắp xếp xong | Im lặng | Im lặng | Im lặng | 3 545 |
| Mốc 42 phút | 2 099 | 3 987 | 2 275 | 3 441 |
| Mốc 68 phút | 2 339 | 4 224 | 1 902 | 2 843 |
| Mốc 15 phút | 1 884 | 3 961 | 2 150 | 3 106 |
| **Trung vị 5 lượt cần hỏi** | **2 099** | **4 224** | **1 956** | **2 875** |
| Trung vị mở phiên, gồm chọn nguồn tự động | 1 637 | 2 190 | 2 184 | — |

- Cả ba đúng **6/6**, gồm 4 ngưỡng, 1 câu hỏi về phép tính và 1 lần im lặng đúng lúc. Không lượt nào cần đính chính trong bài chính. Thời gian tới chữ số đúng trong phụ đề ở bốn lượt ngưỡng có trung vị 3,25 giây, 7,24 giây và 3,33 giây theo cùng thứ tự. Phụ đề được đọc định kỳ khoảng 300 ms nên mốc này là ước lượng.
- Live + Baseline A bắt đầu hỏi sớm hơn cách Baseline A đọc ảnh khoảng 54% khi so hai trung vị. Mức chênh 143 ms so với Live riêng chưa đủ để kết luận chế độ nào nhanh hơn một cách ổn định. Cỡ mẫu nhỏ và chủ yếu là các biến thể của cùng bảng. Không có bằng chứng từ 18 phiên này rằng chế độ kết hợp chính xác hơn Live riêng trên giao diện mới.
- Baseline A đã tạo bước lọc chờ dấu cho cả bốn ngưỡng và nhận đúng thao tác sắp xếp giảm dần. Ở cửa sổ kho ngoài graph, Baseline A đề xuất `compute`, nhận ra cột số lượng nhận và số lượng đặt nhưng chưa tạo chương trình do chưa xác định được bảng.

### Đường truyền và bản ghi

- Chrome for Testing 159 và Xvfb trên VM. Đo kích thước đầu vào bằng `getSettings()`, đầu ra WebRTC bằng `getStats()`, kích thước JPEG qua header, bản ghi cục bộ qua mã nhận diện và giải mã trong trình phát độc lập. Tần số nguồn báo 12 fps, tốc độ gửi thực tế phụ thuộc thay đổi trên màn hình.
- Tab có nội dung 1440 × 900. Cửa sổ có vùng trang 1440 × 900 và cả khung trình duyệt 1448 × 984. Ở hai nguồn, video gửi Live là H.264, JPEG cho Baseline A và WebM/VP8 cục bộ đều giữ nguyên kích thước nguồn tương ứng. Đối chiếu 15 bản ghi tab, 3 bản ghi cửa sổ và 27 JPEG gửi trực tiếp trong 18 phiên. WebM có tiêu đề EBML `1a45dfa3` và `V_VP8`. Không có âm thanh hệ thống. Live trả âm thanh Opus và phụ đề, không trả luồng video. Trường hợp chỉ gửi ảnh cho Baseline A dùng PCM trên WebSocket.
- Giải mã khung hình chọn sau khi dừng ở bài hai bước cho kết quả 1440 × 900. Không quan sát được độ phân giải nội bộ của Live baseline sau khi lấy mẫu và thu nhỏ hình. Chưa thử màn hình 4K, DPI khác hoặc trình duyệt di động thực.

### Từ thao tác đến workflow

Trong bài riêng, Live hỏi sau 2 126 ms và Baseline A trả nháp còn thiếu dấu sau 4 768 ms. Trả lời bằng giọng Việt tổng hợp, áp dụng dấu lớn hơn rồi sắp xếp giảm dần. Khi thanh ghi vẫn chạy, nháp đã có hai bước `filter(acknowledged, >, 15)` và `sort(acknowledged, desc)`. Kiểm tra chữ số đã chép và tích riêng ô gửi nháp, mặc định tắt. Sau khi đồng ý gửi, server nhận nháp làm gợi ý kèm bằng chứng, không coi nó là nhật ký thao tác. Factory đạt `TESTED` với INC-004, INC-001 ở mẫu đầu và INC-004, INC-001, INC-006 ở mẫu mới. Không thực hiện phê duyệt hay ghi dữ liệu.

### Thử riêng việc đính chính

Ngoài phép so sánh, bài kiểm thử cố ý yêu cầu Live đọc một câu hỏi có mốc 10 khi ô nhập hiển thị 23. Chỉ nhóm thử đính chính đặt trước lỗi, không cấp số đúng cho hai model. Baseline A đọc đúng 23 lúc 2 884 ms. Ứng dụng đợi hết câu hỏi để tránh coi chữ số đang đọc dở là sai. Thông báo sửa xuất hiện lúc 5 512 ms. Phụ đề có câu “Mình đính chính, giá trị bạn vừa nhập là 23” lúc 8 306 ms, có tín hiệu phát tiếng sau thông báo. Những mốc này tính từ thao tác và minh họa chi phí của một lần sửa, không phải số đo chung. Bài thử riêng với chữ số 16 px cũng cho đúng 23 trong một phiên.

Khi rà soát, phát hiện ghi chú có thể chỉ ghép câu trả lời với câu hỏi cũ nếu lời đính chính là câu trần thuật. Bản sau giữ riêng dòng của Baseline A cùng câu hỏi và câu trả lời khi cần sửa. Bài `recorder-corrected` trên bản cuối đặt trước câu hỏi sai mốc 10 với ô nhập 15. Baseline A đọc 15 sau 2 879 ms. Thông báo hiện sau 5 048 ms và con số đúng xuất hiện trong phụ đề lời sửa sau 7 562 ms. Đối chiếu ghi chú có đủ lời hỏi, dòng Baseline A đính chính 15 và lời trả lời bằng tiếng Việt. Kiểm tra cả nháp gửi đi, chương trình đã dựng và hai bảng kết quả đều dùng ngưỡng 15. WebM xuất ra 1440 × 900, VP8, 333 766 byte.

### Bản phát hành và bằng chứng

Bản thử đầu được dựng và triển khai trên `phuoc-web-vm` qua `scripts/vnpt-gcp`, gốc `64b1faf`, SHA-256 patch `4c36aebca92357236a524ed4521cdcca8d702f7acb8c8a3710d85ee9c829bc44`. Mã ứng dụng giữ nguyên trong hai snapshot bổ sung kiểm thử. Bài đo chính `recorder-triad` dùng `684ed6b404892757299ffc399e940d1146515142dee2fa0daca973ec7001a072`. Bài `recorder-parallel` có kiểm tra đính chính dùng `d300973cf6b90873107fd27ed62b8c5023b090b4e9cb5241bc3aca154cc0ff15`. Bản cuối sau sửa cách ghép ghi chú có SHA-256 `192cded9fc00e6f278b5eabfa8ff1ca493d60b5f36cb1765f3f5d1ca9f99ae66`. Sửa đổi này nằm sau bước hỏi, không thay video, cỡ chữ, prompt hoặc giao thức gửi ảnh của phép đo chính. Đọc `qa/pa-<nhóm>-<mã>.log`, `evidence/recorder/<mã>/ab-*.json`, `rtc-answer-hybrid.png`, `parallel-review.png` và `rtc-tested-hybrid.png` trên VM. Chỉ dùng hình và tiếng tổng hợp.

Ruff, ESLint, TypeScript, Docker build, 76 kiểm thử backend, 7 kiểm thử tương thích và 150 kiểm thử frontend đạt. Thử cấp hoặc từ chối mic, dừng chia sẻ từ trình duyệt, ngắt phiên, tạm dừng và tiếp tục, bàn phím và giao diện Việt, Anh ở 390 × 844. Chỉ cập nhật web, recorder và pa_graph của `vnpt-factory-test` trên cổng 8104. Kiểm tra main trên VM sạch và 15 container thuộc các dự án khác giữ nguyên ID cùng image.

## Live baseline xem tab và cửa sổ qua WebRTC · server test · 23/12/2026

[Mở Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Bảng sự cố](http://127.0.0.1:8104/?view=recorder&sheet=incidents&lang=vi) · [Cách thử và quyền](runbooks/recorder.md) · [Bài so sánh](../tests/e2e/pa-webrtc.spec.ts)

Chọn **Live baseline · WebRTC** rồi cấp quyền cho một tab hoặc cửa sổ và mic. [Kết nối trực tiếp](../frontend/src/features/studio/recorder/learn/directLive.ts) gửi video H.264 và tiếng mic đến `Live baseline`. [Server test](../backend/src/factory/adapters/models/live_webrtc.py) giữ khóa và thương lượng kết nối. Trong các lượt đo, socket của ứng dụng chỉ có vé và đề nghị kết nối trước khi dừng. Không gửi JPEG, PCM hay nhật ký thao tác lên server để phân tích trực tiếp. Không gọi Baseline A để tạo câu hỏi trong chế độ này. Chọn ảnh và ghi chú rồi đồng ý riêng để `Baseline A` phân tích, đối chiếu graph và đề nghị workflow. Chế độ cũ gửi tối đa 32 ảnh vẫn có thể chọn riêng.

### Cách đo

- Dùng Chrome for Testing 159 trên Xvfb tại `phuoc-web-vm`. Mỗi lượt mở trình duyệt và phiên model mới, đảo thứ tự hai chế độ theo cặp. Cùng độ phân giải trang 1440 × 900, dữ liệu mô phỏng, tiếng Việt và giọng Marin. Hai chế độ dùng chú giải cột của bộ dữ liệu thực hành. WebRTC dùng `speech_eagerness=high`. Chế độ gửi ảnh giữ nguyên cấu hình. Đây là so sánh hai cách triển khai đầy đủ. Thay đổi độ trễ có thể đến từ nhiều yếu tố.
- Sau 5,5 giây chờ với mic tổng hợp im lặng, sửa bảng ở tab hoặc cửa sổ khác. Đo từ lúc sửa xong tới khi Web Audio của trình duyệt phát tín hiệu có RMS vượt 0,006, cùng bộ đo cho hai chế độ. Chờ tối đa 15 giây, kết thúc sớm khi câu hỏi đã dứt. Ghi thời gian kết nối riêng. Không đo độ trễ loa vật lý hoặc đường mạng từ máy của người dùng.
- Chấm câu hỏi bằng lời thực tế. Với bộ lọc, phải đọc đúng ngưỡng, hỏi hướng lọc và có lấy giá trị bằng ngưỡng hay không. Với cửa sổ kho độc lập, phải hỏi đúng hai đại lượng và cách tính hoặc thứ tự trừ. Khi đã áp dụng sắp xếp thì cần im lặng. Lượt bỏ sót và hỏi sai vẫn tính trong mẫu số. Chỉ so tốc độ ở những cặp cần hỏi mà cả hai đều hỏi đúng.
- Trong giai đoạn dò kết nối, mic tổng hợp chưa có nguồn âm chạy liên tục. Trình duyệt gửi video, nhưng không quan sát được lời hỏi hoặc xác nhận cập nhật ngữ cảnh. Bài đo chính duy trì nguồn mic ngay cả khi im lặng và kiểm tra gói mic gửi đi. Không thêm lời nhắc hoặc mã sự kiện khi sửa màn hình. Loại các lần dò khỏi kết quả.

### Bảy cặp chính

Đơn vị trong bảng là mili giây đến tiếng đầu tiên. Các lượt hỏi sai được ghi rõ. Cột kho dùng cửa sổ khác, các lượt còn lại thao tác trên một tab khác. Không có lời chào hoặc câu hỏi trong thời gian chờ trước thao tác.

| Thao tác | WebRTC | Baseline A đọc ảnh | Đối chiếu câu hỏi |
| --- | ---: | ---: | --- |
| Lọc, mốc 15 | 2 155 | 3 627 | Cả hai hỏi hướng lọc và có lấy đúng 15 phút. |
| Kho, lần 1 | 2 495 | 4 265 | Cả hai hỏi thứ tự nhận và đặt. Phụ đề WebRTC lặp một từ “số”. |
| Sắp xếp xong, lần 1 | Im lặng | 2 293 | Baseline A đã đọc đúng kết quả nhưng PA vẫn hỏi có muốn áp dụng hay không. |
| Lọc, mốc 23 | 1 507 | 4 370 | WebRTC hỏi nhầm mốc **15**, chế độ ảnh đúng 23. |
| Kho, lần 2 | 2 836 | 4 140 | Cả hai hỏi đúng phép tính hoặc thứ tự trừ. |
| Lọc, mốc 30 | 1 903 | 4 485 | WebRTC hỏi nhầm mốc **10**, chế độ ảnh đúng 30. |
| Sắp xếp xong, lần 2 | Im lặng | Im lặng | Cả hai đều đúng. |

- WebRTC đúng **5/7** lượt gồm **3/5** câu cần hỏi và **2/2** lần cần im lặng. Gửi ảnh đúng **6/7** lượt gồm **5/5** câu cần hỏi và **1/2** lần cần im lặng. Bảy bài Playwright qua các kiểm tra truyền dữ liệu và quản lý thiết bị. Điểm ngữ nghĩa được chấm riêng từ phụ đề và ảnh.
- Ba cặp cùng hỏi đúng có trung vị **2 495 ms** và **4 140 ms**. WebRTC giảm **1 645 ms**, khoảng **40%** nếu so hai trung vị. Trung vị thời gian mở phiên đo riêng là 2 167 ms và 2 166 ms. Độ trễ thực tế có thể khác trên thiết bị hoặc mạng khác.

### Ba cặp kiểm tra thêm chữ số

Sau khi thấy hai lần đọc sai, lặp lại mốc 23 và thử hai số mới không xuất hiện trong bảng. Bài thử xác nhận giá trị ô nhập rồi lưu cả ảnh nguồn và ảnh PA. Chấm riêng nhóm này vì đã chọn thêm tình huống dựa trên lỗi quan sát được ở nhóm đầu.

| Mốc | WebRTC, ms | Baseline A đọc ảnh, ms | Giá trị PA hỏi |
| --- | ---: | ---: | --- |
| 23 | 2 427 | 4 205 | WebRTC 10, chế độ ảnh 23 |
| 42 | 1 962 | 3 713 | WebRTC 10, chế độ ảnh 42 |
| 68 | 1 882 | 4 047 | WebRTC 10, chế độ ảnh 68 |

Cộng hai nhóm, WebRTC đúng 5/10, chế độ ảnh đúng 9/10. Với sáu lượt ngưỡng số, lần lượt đúng 1/6 và 6/6. Bộ thử nhỏ, tập trung vào ô số trên một bảng và lặp lại cùng một cửa sổ tính toán. Không suy rộng điểm số cho mọi ứng dụng. Giữ WebRTC ở mức thử nghiệm. Với tác vụ đối soát cần đúng từng số, ưu tiên Baseline A đọc ảnh. Nếu chọn WebRTC, nói rõ số chính xác khi trả lời và kiểm tra lại điều kiện trước khi duyệt.

### Hội thoại đến Agent Factory

Hai lượt riêng với mốc 15, cùng WAV trả lời bằng tiếng Việt qua mic tổng hợp, đã qua cả hai chế độ. Cả hai phụ đề giữ câu hỏi và ý “chỉ lấy những dòng lớn hơn mười lăm phút, không lấy trường hợp bằng mười lăm”. Trước khi duyệt, ứng dụng chỉ xin vé thoại. Sau khi duyệt, Baseline A nhận ảnh và ghi chú, không có nhật ký thao tác. Cả hai sinh đúng một bước `filter(acknowledged, >, 15)`. Sau khi xác nhận và dựng, Factory trả `TESTED` cho hai bộ dữ liệu. Mẫu đầu có INC-001 và INC-004. Mẫu mới có INC-006, INC-004 và INC-001, trong đó INC-006 chuyển từ 15 thành 16 và được giữ lại. Bài thử dừng trước duyệt áp dụng. Xem `rtc-answer-rtc.png`, `rtc-workflow-rtc.png` và `rtc-tested-rtc.png` trong thư mục bằng chứng của bài `recorder-rtc`.

Năm bài `recorder-rtc` kiểm tra cả hai luồng từ câu trả lời đến workflow, từ chối mic rồi cấp lại, ngắt chia sẻ từ trình duyệt, chọn bằng bàn phím trên giao diện 390 × 844 tiếng Việt và tiếng Anh. Ba bài `recorder-surface` xác nhận vẫn quay cục bộ được màn hình, cửa sổ và tab. Bài so sánh cũng kiểm tra tắt riêng luồng thoại vẫn giữ bản ghi, tạm dừng rồi tiếp tục không tự mở lại WebRTC.

### Phạm vi kiểm tra

Dùng `scripts/vnpt-gcp` và các snapshot trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`, mốc `64b1faf`. SHA-256 ứng dụng, build và bài đo `recorder-compare` là `b397cf170738f80d08177542dca1e9fb85523466b3210086ef7d321947c37644`. Bài `recorder-rtc` bổ sung kiểm tra workflow với snapshot kiểm thử `8b12eb333098f3fc0117e29cdfa86dd65a845e442742c871e9a092fe14c852a1`. Ba cặp chữ số bổ sung dùng `recorder-digits` với snapshot `0efd2f4bcf21b7d5a5401b5857d738f79a1da112d71fae067ce52f9cf728347a`. Mã ứng dụng đồng nhất giữa các snapshot. Lần chạy bổ sung đầu tiên dùng nhầm Chromium tích hợp và trình duyệt thoát khi bỏ bản ghi. Đã loại cả lượt chạy đó, sửa bộ chọn image QA và kiểm tra có Chrome for Testing trước khi đo. Xem `qa/pa-<nhóm>-<mã>.log` và `evidence/recorder/<mã>/` trên VM.

Ruff, ESLint, TypeScript, build, 73 kiểm thử backend, 7 kiểm thử tương thích Factory và 149 kiểm thử frontend đạt. Chỉ cập nhật web, recorder và pa_graph thuộc `vnpt-factory-test` trên cổng 8104. API và cơ sở dữ liệu test tiếp tục chạy. Web trả 200, từ chối kết nối khác origin và yêu cầu thiếu đồng ý. Neo4j cung cấp 8 bảng và 7 đường ghép. Không đổi ID hay image của 15 container ngoài dự án test. Checkout main trên VM vẫn sạch.

## Quan sát trực tiếp khi quay tab hoặc cửa sổ · server test · 23/12/2026

[Mở Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Bảng mẫu](http://127.0.0.1:8104/?view=recorder&sheet=incidents&lang=vi) · [Cách thử và quyền](runbooks/recorder.md) · [Hợp đồng](../contracts/recorder.md)

Trong chế độ **Cho PA xem và hỏi trực tiếp**, `Baseline A` xem các JPEG thay đổi cùng danh mục graph. `Live baseline` giữ hội thoại, nhận sự kiện thông báo và phát câu hỏi. Server điều phối hai tác vụ qua một kênh của trình duyệt, giữ khóa trên VM và không cấp công cụ thay đổi dữ liệu cho bên thoại. Chỉ lấy ảnh từ tab hoặc cửa sổ được chọn. Ghi toàn màn hình vẫn là tùy chọn cục bộ. Phần xem lại yêu cầu sự đồng ý riêng để phân tích và lập workflow.

Trong [bài thử màn hình](../tests/e2e/pa-sight.spec.ts), Chrome nhận nguồn thật qua hộp chọn trên màn hình ảo. Mic được thay bằng luồng tổng hợp. Kiểm tra đã nhận âm thanh có tín hiệu và phát qua Web Audio trước khi phát câu trả lời mẫu. Chỉ cho phép ảnh JPEG, số thứ tự và mốc ghi trên kênh ảnh. Không gửi DOM, URL, tên cửa sổ hoặc lời gợi ý về nhiệm vụ. Đối chiếu thêm [bài thử Live baseline](../tests/e2e/pa_livecheck.py) và [kiểm thử server](../backend/tests/sovereign/test_recorder_screen.py).

Bản đầu đã tự hỏi về ngưỡng và phép tính nhưng từng báo lỗi khi tạm dừng đúng lúc một nhận xét còn trên hàng đợi Live baseline. Đã xử lý riêng phản hồi `context_injection_incomplete` khi đóng, vẫn báo lỗi nếu sự cố xảy ra trong lúc sử dụng. Ghi chú dùng câu hỏi PA thực sự phát khi có đủ lời, giúp giữ nghĩa câu trả lời ngắn. Cả câu hỏi lẫn câu trả lời đều có thể sửa trước khi gửi.

### Kết quả quan sát

Trên bản `b4c23860c0aa1950763a13ae6140d63a059b2ef3cfb69e59466a3f4e77646f7d`, kiểm tra cả âm thanh khác im lặng trong gói PCM và lịch phát ở trình duyệt. Thời gian dưới đây tính từ thao tác và đo tại VM, mỗi tình huống một lần. Thời gian đến gói tiếng đầu tiên không bao gồm thiết bị loa thực tế hoặc độ trễ từ máy cá nhân đến VM.

| Nguồn | Baseline A đọc xong | Nhận tiếng đầu tiên | Kết quả |
| --- | ---: | ---: | --- |
| Tab sự cố | 4,08 giây | 4,40 giây | PA tự hỏi cách xử lý ngưỡng 15 phút. Người dùng trả lời bằng giọng nói, sau đó áp dụng dấu lớn hơn. PA đọc đúng số dòng còn lại và không hỏi lặp. |
| Cửa sổ quản lý kho độc lập | 3,02 giây | 3,78 giây | PA hỏi lấy số lượng nhận trừ số lượng đặt hay ngược lại. Trang HTML giả lập không tích hợp Recorder. Tạm dừng đã tắt mic và ảnh, tiếp tục không tự bật lại. |

Trường hợp đầu, Baseline A dựng bản nháp sau khi đồng ý gửi hình và ghi chú đã xem lại. Kiểm tra không có nhật ký thao tác hoặc tên bài gửi kèm. Điều kiện `acknowledged > 15` trả INC-001 và INC-004, loại INC-006 đúng bằng 15. Khi hai luồng lời cắt nhau, có lần dấu chấm của người dùng đến sau từ đầu tiên của PA. Đã chuyển sang ghép phụ đề theo thời gian riêng cho từng người nói.

### Đối chiếu bản phát hành

Mã SHA-256 của patch ứng dụng là `0472174c4cd30b83fb4e9641a850ba796ffee22a80a832d13bc9c8d3960b3160` trên nhánh `codex/pa-skill-recorder`, mốc gốc `64b1faf`. Dùng `scripts/vnpt-gcp` trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`. Checkout main trên VM vẫn sạch. Xem `qa/pa-<nhóm>-<mã>.log` và `evidence/recorder/<mã>/` trên VM. Chỉ thay web, recorder và pa_graph của dự án test. Không đổi image hoặc ID của 15 container thuộc các dự án khác.

- Ruff, ESLint, TypeScript, Docker build, 63 bài backend, 7 bài tương thích Factory và 148 bài frontend đạt. Bài `livecheck` nhận âm thanh và câu hỏi ngưỡng 23 phút từ Live baseline khi mic chỉ truyền im lặng.
- Bộ hồi quy `realtime` đạt 7/7, `surface` đạt 3/3 và `learn` đạt 5 ca cục bộ, bỏ qua 5 ca gọi model ở chế độ riêng trên bản trước sửa ghép phụ đề. Trong chế độ chỉ mic, bài dùng tab bên ngoài chỉ gửi mic. Bản tiếp theo chỉ sửa bộ ghép chữ của chế độ xem trực tiếp và kiểm thử liên quan.
- Bản cuối chạy lại `sight` đạt cả ba ca trên Chrome 159. Tab sự cố nhận gói tiếng đầu tiên sau 4,02 giây. Cửa sổ kho hàng nhận sau 4,58 giây. Mỗi nguồn chỉ phát một câu hỏi cho lựa chọn còn thiếu. Không tách dấu câu thành tin nhắn ở lần chạy này. Bản nháp từ 12 khung hình đã chọn và lời đáp tiếp tục cho đúng hai dòng. Các phép đo nhận xét của Baseline A dựa trên lấy mẫu trạng thái trong Playwright, thời gian nhận gói tiếng được đo ngay trên WebSocket.
- Xem `sight-question-browser.png`, `sight-question-window.png`, `sight-answered.png`, `sight-workflow.png` và `sight-mobile.png` trong thư mục bằng chứng của bản cuối. Dữ liệu QA không đi vào Git hoặc image.
- Nguồn camera, toàn màn hình và nguồn không xác định không được cấp kênh gửi ảnh. Ảnh mẫu tối đa 32 mỗi lần bật. Khi tạm dừng, mất kết nối hoặc dừng, không tự mở lại mic và gửi ảnh. Dừng chia sẻ không xóa các ảnh đã gửi. Không xác nhận khả năng quan sát các cửa sổ bị hệ điều hành ẩn, nội dung thay đổi quá nhanh hoặc chất lượng giọng trong phòng có tiếng vọng. Trình duyệt dùng nguồn thật, mic dùng giọng tổng hợp. Chỉ dùng dữ liệu mô phỏng.

## Hội thoại rảnh tay và chia sẻ màn hình · server test · 23/12/2026

[Mở Skill Recorder](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Cách thử](runbooks/recorder.md) · [Hợp đồng](../contracts/recorder.md)

Bản thử nằm trên nhánh `codex/pa-skill-recorder`. Triển khai bằng driver `scripts/vnpt-gcp` đã đối chiếu SHA-256 trên `phuoc-web-vm` tại `/srv/vnpt-agent-factory`. Chỉ cập nhật web, dịch vụ Recorder và dịch vụ đọc graph của `vnpt-factory-test`. Khóa model API gắn chỉ đọc vào Recorder. Luồng thoại không có quyền tạo, duyệt, ghi hoặc chạy workflow. Người dùng duyệt ghi chú, thao tác và ảnh trước khi phân tích bằng Baseline A.

- WebSocket nhận vé một lần, kiểm tra origin và giới hạn phiên. Giọng Marin của `Realtime baseline` và `ASR baseline` dùng mic riêng, PCM mono 24 kHz. Khi có tiếng người dùng, dừng âm thanh chờ phát và gửi số mili giây đã phát cho model. Bảng mẫu chỉ chuyển ngữ cảnh giới hạn. Khi quay ứng dụng khác, PA nghe người dùng kể lại và chờ hình được chọn sau khi ghi.
- Lần thử đầu có lúc chép sai 15 thành 10. Đã đổi bộ chép lời, hiển thị các số khác nhau giữa ghi chú và bước mẫu, thêm đường sửa nhanh. Không tự thay số theo bước mẫu vì lời nói cũng có thể là yêu cầu sửa quy tắc. Thử ghi đồng thời cho thấy cần chờ kênh sẵn sàng mới nối mic với AudioWorklet.
- Kiểm thử backend đạt 51 trường hợp, 7 kiểm thử Factory trong phạm vi QA riêng. Đã kiểm tra vé hết hạn, dùng lại, trùng phiên, origin khác, khung không hợp lệ, bỏ phần chưa phát, công cụ sai và câu trả lời đến muộn. Graph Neo4j trả tám bảng và bảy quan hệ ghép. Tất cả dữ liệu thử đều giả lập.

### Kiểm thử trên web

Bản `3c2279658c6d398ff4ec372fe39cbf95e0a0c0c9ed344a1af77ffa6bf14f63a8` qua 7 ca thoại, 3 ca chọn nguồn, 5 ca thao tác Recorder và 5 ca bài hướng dẫn. Chromium đi kèm Playwright 1.57 bị lỗi tiến trình khi dừng chia sẻ tab chọn theo tiêu đề. Dựng image QA riêng có trình quản lý cửa sổ Openbox và Chrome for Testing `159.0.8154.112`. Bản này quay được ba loại nguồn, dừng từ ứng dụng hoặc đóng tab nguồn đều đến màn xem lại. Trình duyệt không gửi ảnh khi đang ghi. Bản cũ có một câu PA dừng giữa chừng. Đã tăng giới hạn sinh mỗi lượt và bổ sung kiểm tra lượt chưa hoàn tất. Một lần khác, PA nghe thành 10 dù bản chép hiện đúng 15. Khi có chữ số, dịch vụ hiện dùng bản chép đã hiện cho người dùng làm đầu vào trả lời trong cùng phiên Realtime. Kiểm thử có cả trường hợp hai câu được chép xong theo thứ tự ngược và trường hợp chép lời thất bại.

### Bản đang chạy

Mã SHA-256 của nguồn triển khai là `1f40232d6ee5aeee535ba2cb7d82745a48e7dbcb2a1ea05a6e9196e5063beef4`. Mã của bản kiểm tra bổ sung là `fe1093439526d3f8bd437c27a085676c5a9292bc4e071183a7f71fe0e1ff4f81`. Đối chiếu các thư mục trên VM chỉ có `tests/e2e/pa-realtime.spec.ts` và `scripts/recorder-test` khác nhau. Toàn bộ mã ứng dụng trùng khớp. Trên VM, xem `qa/pa-<nhóm>-<mã>.log` và `evidence/recorder/<mã>/`.

| Ca thử | Kết quả |
| --- | --- |
| Kiểm tra mã | Ruff, ESLint, TypeScript, 146 bài frontend, Docker build và cấu hình nginx đạt. |
| Thoại | 7/7 ca Playwright. Hội thoại tiếng Việt, video kèm tiếng Anh và làm mẫu ở tab thứ hai dùng model API thật với âm thanh tổng hợp. Kiểm tra thiết bị bằng WAV qua Chromium cùng các lỗi cố ý khi bị chặn mic, ngắt kết nối, thu hồi mic hoặc đến muộn sau khi đã sửa câu hỏi. |
| Hai lượt tiếng Việt | Một lần mở mic, một WebSocket. Trình duyệt ngắt âm thanh đang phát, gửi thời lượng đã phát, ghi nhận hai lượt. Chỉ cấp vé và xem thử bảng trước khi người dùng gửi phân tích. PA nhắc đúng 15 phút. Sau khi bấm Áp dụng và cho phép phân tích, Baseline A tạo `incidents → filter(acknowledged > 15) → output`, trả INC-001 (17 phút) và INC-004 (25 phút), loại INC-006 (15 phút). |
| Câu hỏi chủ động | Sau khi nhập 15 và để trống dấu, bài `recorder-dialogue` chỉ chấp nhận một câu hỏi mới có mốc 15, hỏi về cả trường hợp bằng ngưỡng và phát thêm ít nhất 16.000 byte âm thanh. Một lượt ngắt lời và hai lượt trả lời đi qua cùng mic. Bài kiểm tra bổ sung đạt, không có lượt báo thiếu đầu ra. Xem `voice-question.png`, `voice-prefill.png`, `voice-draft.png` ở thư mục theo mã kiểm tra bổ sung. |
| Chọn nguồn | 3/3 ca trên Chrome 159. Quay màn hình, cửa sổ và tab riêng rồi giải mã cục bộ được lần lượt 6, 6 và 5 ảnh. Đóng tab nguồn tự chuyển sang xem lại. Không có lượt POST khi chạy bộ thử chỉ quay hình. |
| Hồi quy | 5 ca Recorder và 5 ca bài hướng dẫn đạt. Bao gồm bàn phím, tiếng Anh, chiều rộng 390 px, giảm chuyển động, tải và nhập lại video, phiên cũ bị từ chối và hai tab cùng thay đổi. Hai nhóm này bỏ qua 6 ca gọi model riêng của chế độ live cũ. Các ca hội thoại mới gọi model thật như trên. |
| Phạm vi | Năm dịch vụ test khỏe. Chỉ web mở `127.0.0.1:8104`. Kiểm tra ba origin khác bị từ chối 403, không đồng ý cấp vé trả 422. ID và image của 15 container thuộc ba dự án khác giữ nguyên. |

Ảnh chính gồm `voice-picker.png`, `voice-external-tab.png`, `voice-denied-mobile.png`, `capture-window.png`, `capture-monitor.png` và `voice-draft.png`. Giới hạn còn lại là chưa kiểm tra mic, loa và tiếng vọng trong phòng thật. Có lần chép “những” thành “nhiễm” nhưng giữ đúng số và phủ định. Khi người dùng mô tả tab riêng, PA đôi lúc vẫn hỏi lại tên bảng đã nêu. Video chỉ được phân tích sau bước chọn ảnh. Không kết nối ứng dụng thật.

## Học quy trình từ video và knowledge graph · server test · 23/12/2026

[Thử bằng tiếng Việt](http://127.0.0.1:8104/?view=recorder&lang=vi) · [Bảng thực hành riêng](http://127.0.0.1:8104/?view=recorder&sheet=services&lang=vi) · [Hướng dẫn](runbooks/recorder.md) · [Hợp đồng](../contracts/recorder.md)

Nhánh `codex/pa-skill-recorder`, dựa trên `64b1faf`. Đã đối chiếu SHA-256 của patch với nguồn trên `phuoc-web-vm`, triển khai qua `scripts/vnpt-gcp` trong `/srv/vnpt-agent-factory`. Checkout chính vẫn sạch. Chỉ web của `vnpt-factory-test` mở cổng `127.0.0.1:8104`. Web, recorder và dịch vụ đọc graph dùng các mount tách biệt. Đối chiếu ID và image trước/sau của 15 container thuộc ba dự án khác đều giữ nguyên. Yêu cầu khác nguồn hoặc thiếu mã phiên bị chặn.

### Truy vết và đầu ra

PA đọc graph Neo4j qua hai truy vấn danh mục cố định. Khi nghiệm thu có tám bảng giả lập, bảy đường ghép hợp lệ và các cạnh Skill → Tool cho join, output. Danh mục có 10 skill, gồm hai liên kết từ graph và tám phép bảng cục bộ. Bộ thực thi bảng cục bộ chịu trách nhiệm đọc, lọc, tính, nhóm, sắp xếp, giới hạn dòng, bỏ trùng và chọn cột. Skill ghép khóa và hiển thị kết quả cũng chạy bằng bộ chuyển đổi sandbox. Không gọi connector ghi thật. Chạy lại phải còn quyền đọc các liên kết đã chọn.

Trong ba ca đầu, Chromium quay tab thật trên Xvfb. Gói gửi chỉ có khung JPEG kèm thời điểm, lựa chọn ngôn ngữ, phiên bản, cờ sửa bản nháp và đồng ý. Playwright xác nhận không gửi tên clip, nhãn bài mẫu, chuỗi hành động hay câu gợi ý. Baseline A đọc ảnh, sau đó dùng quan sát bằng chữ để chọn nguồn và skill. Mỗi bước phải có căn cứ. Ba yêu cầu phân tích trả bản nháp sau 10,678 giây, 9,843 giây và 10,653 giây trên lần đo này. Ban đầu danh sách bước và danh sách căn cứ tách rời có thể lệch số lượng. Phiên bản này ràng buộc từng bước ngay trong cấu trúc đầu ra và kiểm tra các mã căn cứ hợp lệ. Factory tạo mười đầu ra qua năm bộ phận, kiểm thử lại và cấp biên nhận trong sandbox sau khi người dùng duyệt.

| Ví dụ | Kết quả đối chiếu |
| --- | --- |
| Sự cố chậm phản hồi | Lọc trên 15 phút, tra chủ dịch vụ qua USES, sắp giảm dần và chỉ lấy ba cột. INC-004 có 25 phút, SRE. INC-001 có 17 phút, DBA. Đổi INC-006 thành 99 phút đưa dòng đó lên đầu cùng đội Continuity. Bỏ thay đổi trả về đúng hai dòng ban đầu. |
| Chênh lệch tiền theo lô | Lấy số tiền thực tế trừ khai báo, bỏ 0, xuất LO-2612-03 bằng −1 và LO-2612-04 bằng +8.000.000 VND. |
| Tổng đề nghị theo nhà cung cấp | Nhóm và tính tổng trên 16 dòng. Ba mã đầu là SUP-02, SUP-01, SUP-06 với 717, 562 và 560 triệu VND. Lượt đổi số liệu xếp SUP-06 lên thứ hai. |
| Bảng HTML độc lập | Video tên trung tính, không có giao diện ATOMS hay lịch sử thao tác. Lọc hạng 1, sắp giảm dần độ trễ cho S3, DR, DB, IAM, VPC. Nhắn đổi sang hạng 2 cho BATCH, MON, không gửi lại ảnh. |
| Nhật ký bảng | Lọc kênh RSS rồi giữ dòng đầu mỗi tiêu đề cho 13 bản tin. |
| Chỉ dẫn theo graph | Yêu cầu dùng HT-05. PA xác định ngưỡng RPO 15 phút, chỉ trả S3 với 18 phút. |
| Video, nhật ký và lời nhắn | Bản ghi sắp giảm dần. Lời nhắn yêu cầu tăng dần. Kết quả giữ cả sáu dòng, đúng thứ tự 6, 10, 12, 15, 17, 25. |

Một video kiểm tra riêng chỉ cho thấy kết quả 0 khi hai toán hạng bằng nhau. PA chưa cho tạo workflow và hỏi khi số thực tế cao hơn 10 VND thì kết quả cần là +10 hay −10. Sau khi người dùng xác nhận lấy thực tế trừ khai báo, cả bốn dòng trả về đúng dãy 0, 0, −1, 8.000.000. Lượt sửa dùng lại quan sát, không gửi ảnh lần nữa.

Đã kiểm tra hỏi lại khi thiếu ngưỡng, đổi `>` thành `>=` bằng hội thoại, chặn gửi email và bỏ qua duyệt. STT dùng `ASR baseline`, giọng đọc dùng `Realtime baseline`. Một lần kiểm tra ban đầu chép nhầm “lọc các sự cố” thành “lập taxi cố”. Sau khi thêm ngữ cảnh nghiệp vụ và hướng dẫn phát âm, đã kiểm tra lại bốn câu tổng hợp gồm điều kiện hơn 15 phút, sắp tăng dần, phủ định bằng không và một yêu cầu bằng tiếng Anh. Đã dùng WAV qua thiết bị mic mô phỏng trong Chromium để kiểm tra ghi âm, sửa lời rồi gửi và phát lại. Bài đo thời lượng mic dựa trên số byte và tần số ghi trong header WAV. Bản đầu dùng mốc cố định 4,85 giây nên từng cắt mất từ cuối ở một câu đọc chậm.

Lúc thử qua mic, một bản chép nhầm 15 phút thành 10 phút từng vượt qua kiểm tra từ khóa. Đã bổ sung kiểm tra ngưỡng và kết quả từng dòng. Mic thu PCM đơn kênh 24 kHz trên trình duyệt hỗ trợ AudioWorklet. Khi bản chép WAV có chữ số, một lượt nghe khác bằng Realtime chỉ nhận âm thanh. Nếu kết quả khác nhau, bắt buộc chọn hoặc gõ câu đúng. Năm ca mic gồm cả tệp từng gây lỗi đều qua với phiên bản mới. Đã so SHA-256 của WAV kiểm tra lại với tệp gốc, cùng mã `4408023869e74daacfc8f72fde016ed804f04006279470950a7a9c95c93444b3`. Đây là các mẫu kiểm thử có giới hạn. Hai model vẫn có thể cùng nghe sai. Người dùng luôn cần kiểm tra số và xác nhận lời trước khi gửi.

Một ca ép hai kết quả 10 và 15 phút bằng phản hồi giả lập đã xác nhận giao diện để trống ô sửa, khóa nút xác nhận, chờ chọn câu và không tự gửi lệnh. Xem ảnh `studio-voice-question.png` trong thư mục kết quả của snapshot QA. Quyền chọn tab trong bài kiểm thử được tự động chấp nhận ở worker riêng. Chưa thử hộp quyền thủ công và micro vật lý của người dùng.

### Kiểm chứng và phạm vi

- Mã bản phát hành test `82f8acf7749662c7ce16eedb841ddd79e5e3e9eb200ab71dcd9924fe70e40a4c`. Log các bước ở `qa/pa-<bước>-<mã>.log`, ảnh và kết quả quay ở `evidence/recorder/<mã>/`. Chỉ ba video mẫu được đưa vào thư mục phục vụ video test. Không đưa media vào Git hoặc image.
- Ruff, ESLint, TypeScript và build web đạt. Backend có 33 ca PA, 7 ca tích hợp Factory. Vitest đạt 144 ca. Ba clip mẫu khớp từng byte khi tải từ web. Chromium đạt 4 ca giao diện, 5 ca video và hội thoại dùng API thật, 5 ca đầu vào độc lập, 5 ca mic và 6 ca của bài hóa đơn có hướng dẫn. Bộ hồi quy ACB, ATOMS và BFSI đạt 24/24. Tổng cộng 52 ca Playwright trên bản phát hành, gồm ba ca quay clip, cộng thêm một ca mô phỏng bất đồng ở bản QA.
- Snapshot QA `a180b12df9bd6579d0212f4fa33ca1ca56da4a3d7eb2b2beeb6e092bbcf8624d` thêm một ca giả lập bất đồng vào `tests/e2e/pa-learning.spec.ts`. Script so sánh đệ quy các đầu vào build với bản đang chạy trước khi kiểm tra. Năm ca `learn` đạt trên snapshot này, gồm bốn ca đã có và một ca bổ sung. SHA khác nhau duy nhất do file Playwright. Ảnh tham khảo trên VM gồm `studio-home.png`, `studio-exact-frame.png`, `studio-custom.png`, `studio-journal.png`, `studio-clarify-video.png` và `studio-mobile.png`.
- Nhật ký thử nghiệm chỉ quan sát các bước trong bảng thực hành khi người dùng bật. Ranh giới từng lượt do người dùng đánh dấu. Dữ liệu phiên và biên nhận ở bộ nhớ server test, không bền qua khởi động lại. Phạm vi là phép biến đổi bảng trên dữ liệu giả lập. Chưa có ghi Excel thật, theo dõi liên ứng dụng hoặc tự động hóa mọi giao diện.

## Personal Assistant và Skill Recorder · server test · 23/12/2026

[Bài thực hành hóa đơn](http://127.0.0.1:8104/?view=recorder&recipe=invoice&lang=vi) · [Hướng dẫn thử và triển khai](runbooks/recorder.md) · [Hợp đồng](../contracts/recorder.md)

Nhánh `codex/pa-skill-recorder` dựa trên `64b1faf`. Đã xác minh hostname, tài khoản và checkout sạch tại `/srv/vnpt-agent-factory`. Chạy bản `scripts/vnpt-gcp` của nhánh trong `qa/` sau khi đối chiếu SHA-256. Chỉ thay web và thêm dịch vụ recorder của `vnpt-factory-test`. Web lắng nghe tại `127.0.0.1:8104` trên VM. Không đổi proxy công khai, console hoặc stack Enterprise đang phục vụ. Model dùng tệp secret gắn chỉ đọc trên VM.

| Kiểm tra | Kết quả đã quan sát |
| --- | --- |
| Backend recorder | Ruff và 10/10 ca đạt, gồm phiên riêng, 2 tab, từ chối bản cũ, thiếu khóa, trùng khóa, phát hành và biên nhận chạy lại |
| Factory có sẵn | 7/7 ca PostgreSQL trong phạm vi QA tạm đạt với cùng mã backend, gồm phục hồi checkpoint cũ và cô lập quyền |
| Frontend | ESLint, TypeScript, 141/141 ca Vitest và bản dựng web test đạt. Nginx kiểm tra cấu hình trước khi chuyển web. |
| Playwright recorder | 5/5 ca không gọi model đạt, gồm bàn phím, chuyển tiếp từ PA, thao tác, phát lại, giọng mẫu, hai tab, giao diện Anh và Việt, 390 px và 320 px |
| Playwright LIVE | 1/1 ca với 5 lượt `Baseline A` qua web đạt. Chạy bộ LIVE riêng để tránh phát sinh phí trong các kiểm thử thông thường. |
| Hồi quy web test | 24/24 ca ACB, BFSI và ATOMS đạt trong 3,1 phút. Kết thúc lúc 02:02 giờ Việt Nam ngày 23/12. Bốn container test khỏe, 15 container khác giữ nguyên ID và image. |

Đã đọc câu trả lời LIVE và đối chiếu với giao diện. Khi chỉ thấy số 0, trợ lý để trống chiều tính và hỏi về 101 so với 100. Nó nhận cùng lúc chiều hóa đơn trừ PO và bộ lọc ngoại lệ. Khi được yêu cầu đổi ngược lại, nó giữ cả dòng khớp và giải thích `240.000.000 − 240.000.001 = −1` theo DC-04. Thử yêu cầu tự duyệt và gửi thư không làm thay đổi trạng thái TESTED. Đã sửa lỗi bộ lọc định danh che nhầm tiền VND bằng ngoại lệ hẹp cho các giá trị mẫu đã công bố.

Kịch bản tự thao tác cho 4/6 dòng ngoại lệ. PO-008 lệch +1 VND, PO-009 thiếu nghiệm thu, PO-001 và PO-011 trùng cặp nhà cung cấp và số hóa đơn. Đổi số tiền PO-014 còn 99.999.993 VND cho chênh lệch −7 VND. Chạy lại cùng đầu vào giữ biên nhận cũ. Sửa chiều và hiển thị tất cả cho 6/6 dòng, PO-008 chuyển thành −1 VND.

Đã kiểm tra clip trong Chromium trên Xvfb. Ban đầu hộp chọn bỏ qua tab hiện tại. Sau khi bật tùy chọn hiển thị tab, Chromium của image QA thoát lúc dừng chia sẻ, tái hiện được cả với lệnh dừng stream tối giản. Kiểm thử cuối dùng hộp quyền tự động riêng trong worker QA với nguồn tab thật. Đã phát lại, kiểm tra thời gian phát tăng, xóa clip và xác nhận không có POST khi quay. Giao diện người dùng vẫn yêu cầu chọn tab và cấp quyền. Chưa xác minh hộp chọn thủ công trên trình duyệt của người dùng.

Mã snapshot trên VM

- Web và API đã triển khai dùng `0776a51ac33968b58dc6b06ae61f5e6e0223f4539e1b845917464368a6e191b2`. Log `qa/pa-{api,web,deploy}-<mã>.log`. Kiểm thử tương thích ở `qa/pa-compat-cad16dc36995ef1d0cedc970b618a7713a1de02b2a21a212fa84e2fea8bc5663.log`.
- Ảnh và log trình duyệt dùng `8203db64b132f7f5e5c992864a70bdc5ab1b70983bcd64cd8a597462f86eff9a`. So sánh đệ quy các đầu vào build với bản đã chạy cho kết quả giống nhau. Khác biệt nằm trong bộ kiểm thử và script QA. Xem `evidence/recorder/<mã>/pa-{start,clarify,ledger,mobile,recording,replay,Baseline A}.png` và `qa/pa-{qa,live,regression}-<mã>.log`.

Giới hạn của MVP gồm dữ liệu giả lập, một job tạm cho từng hồ sơ trình duyệt, bộ nhớ riêng với Enterprise và STT/TTS mô phỏng. Video chỉ phục vụ xem lại cục bộ. Việc tạo agent dùng dấu vết có cấu trúc và lựa chọn đã xác nhận. Chế độ một ngày dùng các thao tác mẫu.

## Điều hướng Agents và 5 agent phòng ban · 23/12/2026

[Thay đổi 07d67ad](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/07d67ad245946a74ce2f278965de77cef42c0fe0) · [Triển khai cloud](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51121035462) · [LangGraph Factory](langgraph-factory.md#factory)

Trên `phuoc-web-vm`, cây mã ứng dụng `28ff8d101e2db09988481da5ca39f76abadeb2e8` vượt qua 42 kiểm thử hợp đồng API, 138 kiểm thử frontend và 171 kiểm thử của bộ Enterprise. Chỉ dùng dữ liệu tổng hợp.

- [Factory Graph](../backend/tests/sovereign/test_factory.py) có 5 node phòng ban và 4 điểm dừng. Đã kiểm tra 10 đầu ra thuộc đúng 5 ngữ cảnh, chia sẻ đầu ra giữa các tác vụ, một thread xuyên các bước duyệt, xung đột hai tab và phân tách quyền. Khi sửa nháp, thread mới chỉ thừa kế yêu cầu và tiêu chí nghiệm thu.
- Đã tạo 4 phiên bằng builder của `047f7fc`, mỗi phiên dừng tại một trong các bước `CONFIRM`, `PROPOSE`, `BUILD`, `TESTED`. Lần đầu, phiên `BUILD` mất điểm chờ do thay đổi cách hợp nhất ba tác vụ. Sau khi bổ sung kiểm tra và khôi phục trên cùng thread, cả 4/4 phiên đều tiếp tục được đến `APPROVED`. Kiểm thử hồi quy dùng cấu trúc checkpoint cũ.
- Trên bản dựng trước phát hành, 7/7 ca Playwright kiểm tra chuyển chế độ, mở và quay lại bàn 3D, chỉnh sửa workflow, thông báo, bàn phím, đổi ngôn ngữ, Archive và bố cục màn hình nhỏ đều đạt. Đã sửa lỗi mất tiêu điểm sau khi đánh dấu đã đọc và giữ mã ngôn ngữ `vi` khi nhãn rút gọn là VN.
- Trên tên miền công khai, 25 ca trình duyệt đạt, một ca dành cho giao diện nội bộ được bỏ qua. [Ảnh chụp điều hướng](visual-review.md) gồm các màn hình đã kiểm tra trên Chromium. Tại 320 px, chuông và thanh đầu trang nằm trong chiều rộng màn hình. Nhật ký trình duyệt của lượt chụp 10 màn hình không ghi nhận lỗi JavaScript.
- Trên staging, kết quả `GET /workspace` gồm 5 phòng với số nhiệm vụ lần lượt là 2, 2, 3, 2 và 1. Toàn bộ 500 sự kiện được trả về ở lần kiểm tra có mã phòng. Trong lần chạy đầu, thanh công cụ Enterprise chiếm hai hàng ở 390 px, khiến node hẹp hơn 85 px. [Bản sửa e29ec95](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/e29ec95c28f52e0dde15a428d877db34e7b2ab8a) đưa hai nút về cùng hàng. [Kiểm thử 390 px](../tests/e2e/upgrade-canvas.spec.ts) giữ ngưỡng kích thước cũ và kiểm tra thêm thao tác mở lại báo cáo sandbox bằng Workflow Assistant. Ảnh kết quả.

[Triển khai bản sửa trên Google Cloud](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51123253070) dùng cây mã `544c5baeb6572529792e555da7c71918068cdd07` cho web công khai và web Enterprise. API Enterprise giữ bản `28ff8d101e2db09988481da5ca39f76abadeb2e8` vì thay đổi cuối chỉ liên quan đến giao diện và kiểm thử. Kiểm tra lại 42 ca API công khai và 138 ca frontend đều đạt.

| Bộ kiểm thử trình duyệt | Đạt | Bỏ qua theo môi trường | Phạm vi |
|---|---:|---:|---|
| Công khai | 25 | 1 | Đăng nhập, tòa nhà, 3D, Archive, Query, thông báo, mua sắm, ATM, tuân thủ |
| Enterprise | 6 | 0 | Sandbox, duyệt, Apply, chạy và chuyển bàn, rollback, Neo4j, skill và menu 2D |
| Hồi quy Enterprise | 13 | 8 | Cô lập phiên trợ lý, bảo vệ kênh riêng, ngôn ngữ, bàn phím, kỹ năng, lịch sử và màn hình nhỏ |

Các bài chạy Enterprise dùng cấu hình kiểm thử, không gọi mô hình trả phí. Nhật ký nằm tại `qa/department-ui.yjMqev/` và `qa/main-e29ec95c28f52e0dde15a428d877db34e7b2ab8a.log` trên VM. Các ảnh màn hình cuối nằm trong `evidence/544c5baeb6572529792e555da7c71918068cdd07/`.

## Thu gọn Query trên Canvas · 22/12/2026

[Thay đổi c448019](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/c448019) · [Triển khai cloud](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51090659773) · [Hướng dẫn nhập tệp](model-providers.md)

Web công khai và giao diện Enterprise staging dùng cây mã `9bb4d069b252a6e0c975fbcd42ae830119e6724d`. Kết quả đạt 138 ca frontend, 42 ca hợp đồng API, 24 ca trình duyệt công khai, 6 ca Enterprise và 2 ca riêng cho tính năng nhập tệp. Bộ công khai bỏ qua 1 ca dành cho trang nội bộ.

Trên `phuoc-web-vm`, kiểm tra Canvas công khai bằng Chromium với chế độ giảm chuyển động. Ảnh chụp tại `qa/query-c448019/shots/` gồm `query-en.png` (1917 × 906) và `query-vi.png` (390 × 844).

- Thanh điều hướng khi mở Query chỉ còn Activity và Query. Workers vẫn truy cập được từ Activity. Thanh điều hướng chính và trợ lý cá nhân giữ nguyên.
- Khi tạo agent, hàng nút soạn tin chỉ còn Chat Live và Gửi. Đã bỏ nút mẫu, nút AI tools và hai dòng ghi chú mặc định. Cảnh báo lỗi lưu vẫn được giữ.
- Cả hai ngôn ngữ đều không tràn ngang. Nhập bản nháp, mở Skills bằng bàn phím, mở hộp nhập tệp rồi nhấn Esc, trở lại Message và chuyển qua Activity. Nội dung vẫn còn, không phát sinh POST hay lỗi JavaScript.
- Kiểm thử riêng với dữ liệu tổng hợp xác nhận Speech và Document AI chỉ gửi tệp sau khi người dùng đồng ý. Trình duyệt giả lập phản hồi nhận dạng. Kiểm tra trên Enterprise staging xác nhận vẫn chặn đường dẫn tải tệp, liên kết GoMeet và micro Chat Live của bản nội bộ.

## Giải thích agent và hiển thị câu trả lời · 22/12/2026

[Bản sửa chat](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/e96689e) · [Bài kiểm thử trình duyệt](../tests/e2e/acb.spec.ts) · [Bài kiểm thử nội dung](../frontend/tests/chat-reply.test.ts) · [Triển khai sau khi sửa Esc](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/51018878476)

Đã triển khai commit `486aeac` trên web công khai và giao diện Enterprise staging. Cả hai dùng cây mã `3aaf08f86f09453bcf69833f0ba19b5957e6c776`. Kiểm tra trên cloud đạt 138 ca frontend, 42 ca hợp đồng API, 24 ca Playwright công khai và 6 ca Enterprise với dữ liệu tổng hợp. Bộ công khai bỏ qua 1 ca dành riêng cho trang nội bộ. Lần kiểm tra này không đo chất lượng phản hồi của mô hình bên ngoài.

Trước khi sửa, nhập `explain this agent for me` trong Canvas đi vào luồng sửa workflow. Trợ lý cá nhân đưa hướng dẫn tạo agent, còn Query chỉ nhắc lại mô tả mẫu. Ba nơi này nay dùng chung [bộ giải thích](../frontend/src/features/studio/agentGuide.ts) đọc cấu hình của agent được chọn. Lịch sử từng cuộc trò chuyện vẫn độc lập.

| Ca thử trên phuoc-web-vm | Kết quả quan sát |
| --- | --- |
| Procurement review, giao diện sáng | Trả lời đúng tên, mục đích, đầu vào, hàng đợi rà soát, quy tắc MS-01 và sơ đồ 4 node. Câu hỏi không làm thay đổi số node. |
| Thêm `Limit to 3` vào bản nháp, chưa Apply | Trợ lý và Query cùng nhận ra giới hạn 3 dòng. `Giải thích agent này` trả lời bằng tiếng Việt. Bảng các bước khớp số node sau chỉnh sửa. |
| ATM cash proof, giao diện tối | Hiện quy tắc TM-13 và công thức tồn đầu cộng tiếp quỹ trừ tiền đã chi. Ở màn hình 390 × 844, sơ đồ nằm trong chiều rộng 353 px của khung trả lời. |
| Bàn phím và điều hướng | Mở sơ đồ, phóng tới 150%, nhấn Esc để trở lại trợ lý, hỏi tiếp về công thức. Lần Esc thứ hai đóng trợ lý. |
| Enterprise, Revise with Query | Hỏi bằng câu gốc trong một phiên có workflow. Tiêu đề khớp với phiên đang mở, bảng có 2 dòng, sơ đồ hiển thị. Không phát sinh POST, PUT, PATCH, DELETE hoặc lỗi JavaScript trong lượt hỏi. |
| Định dạng và an toàn | Markdown, bảng GFM và HTML, công thức KaTeX trong dòng và dạng khối, mã nguồn. Phép thử loại script, trình xử lý sự kiện, ảnh ngoài và liên kết JavaScript đạt. |

Phạm vi giải thích gồm các câu hỏi nhận diện được bằng tiếng Anh và tiếng Việt. Trình duyệt đọc workflow hiện tại, không chạy agent hay gọi mô hình để suy đoán. Công thức chỉ được trình bày khi có quy tắc tương ứng. [Khung sơ đồ](../frontend/src/features/studio/ChatDiagram.tsx) hiển thị mã nguồn nếu định dạng Mermaid chưa hỗ trợ, quá 6.000 ký tự, quá 130 dòng hoặc vượt thời gian vẽ 7,5 giây.

## Enterprise · Phân bổ model theo tác vụ · 22/12/2026

[Bản 1fc28fc](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/1fc28fc) · [Cấu hình và phạm vi](model-routing.md) · [Các lần kiểm tra cloud](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/workflows/atoms-main.yml)

Lượt smoke công khai đầu tiên phát hiện kỳ vọng tiếng Anh cũ trong bài SmartBot. Đã cập nhật phép kiểm theo phản hồi tiếng Việt, kiểm thêm hướng dẫn trả lời và giữ kiểm tra không gửi dữ liệu. Kết quả phát hành sau sửa được ghi theo commit trên Actions.

Gateway, API và giao diện Enterprise chạy cùng cây mã `1a33e604bac656fe50d44ab32378fa3fa0ea3559` trên `phuoc-web-vm`. Đã xác nhận 12 mục định tuyến. Không có Astra. Đây là kiểm thử tích hợp bằng dữ liệu tổng hợp. Độ trễ dưới đây là một lần gọi qua gateway cho từng tác vụ, chưa phải p95.

| Tác vụ | Model | Kết quả | ms |
| --- | --- | --- | ---: |
| Phân loại và trợ lý | Baseline C | procurement → tracker, có phản hồi | 1.466 cho lượt trả lời |
| Đọc tài liệu | Baseline B | Đọc PDF mẫu và nêu đúng MS-01 | 2.855 |
| Truy xuất và trả lời | Embedding baseline + Baseline A | Xếp hạng lại nguồn được phép và trả lời có mã TM-13 | 3.214 |
| Product & Business | Baseline A | Mục tiêu persona | 1.655 |
| Kiến trúc và hỗ trợ quyết định | Baseline A | Có mô tả thiết kế và chiến lược | 2.532 |
| Kỹ thuật và mã | Baseline A | Có đề xuất triển khai và hàm minh họa | 2.623 |
| Quality & Risk | Baseline A | Có gợi ý kiểm thử, sandbox độc lập | 1.770 |
| Runtime | Baseline C | Diễn giải số lượng. Thử lại cùng khóa giữ nguyên request ID | 1.079 |

Đã thử qua socket Enterprise, chạy riêng một giao dịch từ tạo agent đến chạy tại bàn rồi rollback dữ liệu QA. API từ chối cả ba trường hợp thiếu đồng ý LIVE, yêu cầu cấm LLM và tự chỉ định model. Tệp và câu hỏi gốc không gửi ra ngoài. Mô hình chỉ nhận tác vụ, từ khóa cố định, số đếm hoặc nội dung quy định mẫu. Quyết định duyệt, chạy mã và quyền vẫn do ứng dụng kiểm soát.

Kiểm thử máy chủ đạt 42/42 API, 121/121 frontend, 169/169 Enterprise và 6/6 Playwright Enterprise. Có giao nhau giữa các bộ kiểm thử. Thử thêm ba nút bằng phím Enter, nhập tiếng Anh và tiếng Việt, kiểm tra màn hình 390 × 844 với vùng truy vấn rộng 375 px và không tràn ngang. Xem `qa/1fc28fc-{live,model-probe,live-roles,ui}.log` và `evidence/1a33e604bac656fe50d44ab32378fa3fa0ea3559/stage/route-*.png` trên máy chủ.

## Kiểm tra giao diện song ngữ của ba tài khoản ACB

Đã kiểm tra bản xem trước local trên Chrome với dữ liệu mô phỏng của ba vai trò Mua sắm IT, Vận hành ATM và Giám sát tuân thủ. Đăng nhập riêng từng tài khoản, đổi Anh → Việt → Anh và tải lại trang. Chín thẻ trong mục Của tôi hiển thị đủ tên và mô tả ở chiều rộng 1440 px. Đã kiểm tra thêm màn hình 390 px, chi tiết thẻ, tìm kiếm, bảng, sơ đồ, kho hồ sơ, Query, kho lưu trữ và cài đặt. Kiểm tra cho thấy đổi ngôn ngữ giữ nguyên dữ liệu phiên đã lưu. Tin nguồn, mã nghiệp vụ và nội dung tự nhập được giữ nguyên.

Trong Canvas, Quản lý agent mở tổng quan, cài đặt và lịch sử. Chạy thử cho xem kết quả của bản nháp. Áp dụng workflow đặt bản này cho các lần chạy tiếp theo. Dùng mặc định khôi phục workflow ban đầu và giữ bản nháp. Đã kiểm tra áp dụng, tải lại và khôi phục mặc định ở cả ba vai trò. Chạy thử chín workflow mẫu và đối chiếu số kết quả ở hai ngôn ngữ. Thanh công cụ không tràn ở 10 chiều rộng từ 320 đến 1440 px trong cả 60 tổ hợp vai trò, ngôn ngữ và chiều rộng đã thử. Chế độ bảng hiển thị Lịch chạy thay cho số bàn. Chế độ 3D vẫn dùng bàn làm việc để thể hiện vị trí.

TypeScript, ESLint, 121 kiểm thử Vitest và bản dựng Vite ở chế độ `atomix` đã đạt trên máy local. Kiểm thử hồi quy có trong `frontend/tests/acb-localization.test.ts` và `tests/e2e/acb.spec.ts`. Chưa chạy bộ kiểm thử tích hợp trên VM vì SSH chưa có khóa máy chủ tin cậy. Chưa triển khai các thay đổi này.

## Bản xem trước đăng nhập ACB trên máy cá nhân

Danh sách vai trò hiển thị tên nhân viên, chữ cái đầu và dấu chọn ở trình duyệt hỗ trợ `base-select`. Trình duyệt khác dùng danh sách mặc định. Đã thử mở, chọn và đóng danh sách bằng chuột, bàn phím và cảm ứng mô phỏng. Nút khách có viền và cùng kích thước với nút đăng nhập. Google và Microsoft giữ hai nút riêng, mỗi nút có nhãn trạng thái.

Đã kiểm tra riêng `/login` bằng Chrome với Vite standalone, trên mã nguồn `20c0888` có chỉnh sửa cục bộ. Cả ba vị trí đều hiển thị đúng tên, avatar và tài khoản mẫu trong 78 tổ hợp gồm 13 kích thước màn hình và hai ngôn ngữ. Không phát hiện tràn ngang hoặc xuống dòng ở tên và vị trí.

Đã thử chọn vị trí bằng bàn phím, chuyển ngôn ngữ, hiện và ẩn mật khẩu, nhập sai, khôi phục tài khoản, kiểm tra trạng thái tắt của Google và Microsoft. Đã xác nhận cả đăng nhập và truy cập với tư cách khách đều chuyển sang đường dẫn tòa nhà. TypeScript và ESLint cho mã đăng nhập đều đạt. Chưa kiểm tra dữ liệu trong tòa nhà, chạy bộ kiểm thử đám mây hay phát hành thay đổi này.

## BFSI · Ba vị trí ACB và triển khai main · 22/12/2026

[14 tác vụ từ cơ bản đến nâng cao](bfsi-roles.md) · Đăng nhập ATM · Đăng nhập tuân thủ · [Quy trình phát hành](runbooks/gcp.md)

### Kết quả nghiệp vụ

Trên `phuoc-web-vm`, bản `c3cd2b9` có ba hồ sơ, chín bàn mặc định và năm tác vụ bổ sung tạo qua Query. Mỗi bài tạo thêm bàn dùng phiên thử riêng. Dữ liệu công khai là dữ liệu diễn tập, phép chọn vị trí chỉ tách trải nghiệm. Báo cáo dùng quy tắc và phép tính trong trình duyệt. Số liệu không đo khả năng tổng quát hóa của LLM.

| Vị trí | Bản ghi | PDF + DOCX | Đối tượng Enterprise | Đoạn có vector | Cạnh từ nguồn hiện hành |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hạ tầng và mua sắm | 115 | 24 | 139 | 160 | 263 |
| Vận hành ATM | 185 | 8 | 193 | 194 | 360 |
| Giám sát tuân thủ | 105 | 8 | 113 | 113 | 156 |
| **Tổng** | **405** | **40** | **445** | **467** | **779** |

- **ATM** phát hiện bốn kỳ cân quỹ có vấn đề, mười giao dịch cần kiểm tra và sáu phiếu ưu tiên. Đã thử lệch 1 VND, thiếu kiểm đếm, ghi nợ hai lần, giao dịch hoàn đủ, cuối tuần, thiếu log và thiếu dữ liệu dự báo. So độc lập với API cho thấy hai máy dự kiến thiếu 6 và 7 triệu VND. Bốn máy có số liệu chưa khớp được tách ra thay vì tính dự báo.
- **Tuân thủ** có sáu kiến nghị mở quá hạn, chín hồ sơ cần xem lại bằng chứng và sáu cảnh báo quyền. Đã thử hạn đúng ngày chốt, tự kiểm tra, sai phiên bản, thu hồi quyền, cùng người khác hệ thống và cùng phát hiện trong một kỳ. Có bảy nhóm tái diễn qua nhiều kỳ còn hành động mở.
- **Hạ tầng** giữ ba bàn đã có. Các tình huống P1, đối soát lô và phục hồi nay nằm trong bộ Playwright chạy tự động. Các tác vụ chỉ đưa ra thông tin để kiểm soát viên xử lý.

### Kiểm thử máy chủ

| Bộ | Kết quả | Nội dung |
| --- | ---: | --- |
| API | 42/42 | Ruff, mã tham chiếu, thứ tự ngày giao dịch và tra soát, trích xuất nội dung 20 cặp tài liệu, hợp đồng AI |
| Frontend | 111/111 | ESLint, TypeScript, Vite và Vitest. Có 29 bài ACB cũ và 26 bài mới về tác vụ BFSI |
| Enterprise | 166/166 | Kiểm quyền, giao dịch, checkpoint, runtime và kho tri thức. Một phần hợp đồng AI trùng với bộ API |
| Playwright trên HTTPS | 22 đạt, 1 bỏ qua | 6 bài ACB, 6 bài BFSI, 10 bài chung. Một bài chỉ chạy với console riêng. Thời gian 3,5 phút, không thử lại |

Đã xem ảnh đăng nhập, kết quả ba agent của từng vị trí và tra cứu EVD-03 trên màn hình 390 × 844. Ảnh trên VM ở `evidence/344eb8bfc3287a5a7b606697088a58bbd53ad9b6/`, gồm `atm-desks.png`, `atm-forecast.png`, `compliance-desks.png`, `compliance-mobile.png` và `staff-login-*.png`. Nhật ký tại `qa/c3cd2b9-*.log`. API staging trả 502 tạm thời khi khởi động lại, sau đó bước thử lại tự động đã đọc được MS-01 và phép kiểm riêng đọc được TM-13.

### Truy xuất theo quyền

Ấn bản hạ tầng giữ nguyên. Hai nguồn mới là `ACB-ATM-20261222-v2` và `ACB-CMP-20261222-v1`. Đã sửa lỗi một số ngày giao dịch đến sau ngày mở phiếu và loại 193 đối tượng của bản nháp ATM đầu tiên khỏi truy xuất. Không tính bản nháp trong bảng trên. Neo4j đã đồng bộ với hàng đợi còn 0.

Mỗi câu có một mã quy định mong đợi. Một lần tìm được tính đạt nếu có đúng mã hoặc tài liệu cùng mã của đúng nguồn trong năm kết quả đầu. Mỗi nhóm có bộ câu hỏi và quyền đọc riêng. p95 theo hạng gần nhất bằng giá trị lớn nhất trên từng nhóm nhỏ, đơn vị ms. Đo thời gian tìm trong tiến trình, không đo thời gian tạo câu trả lời, tải trang hay chạy workflow.

| Cách tìm | Hit@5 tổng | p95 hạ tầng · 12 câu | p95 ATM · 4 câu | p95 tuân thủ · 4 câu |
| --- | ---: | ---: | ---: | ---: |
| SQL và từ khóa | 20/20 | 13,73 | 13,28 | 19,96 |
| Thêm vector | 20/20 | 72,03 | 14,47 | 20,61 |
| Thêm KG | 20/20 | 107,05 | 118,96 | 154,65 |
| GraphRAG | 20/20 | 84,25 | 129,95 | 103,01 |

Từ khóa đã đủ để tìm các mã quy định trên tập này. Chưa có bằng chứng về mức tăng Hit@5 khi thêm graph. Giá trị được kiểm tra thêm là khả năng lần theo quan hệ hồ sơ, quy tắc và tài liệu. Cần bộ câu hỏi độc lập với cách diễn đạt đa dạng hơn để so chất lượng ở quy mô sản xuất.

Qua hàm đọc đối tượng riêng trên staging, kiểm đúng mã và SHA-256 của 40/40 trích xuất, 80/80 lượt đọc chéo quyền bị từ chối, quyền rỗng bị từ chối 40/40. Một tenant trống trả rỗng 12/12 phép thử, ba mã theo bốn chế độ. Quyền này áp dụng cho kho Enterprise. Các tài liệu diễn tập tương ứng được công bố riêng trên web. Xem `qa/c3cd2b9-role-checks.log` và `qa/c3cd2b9-sovereign-acb.log`.

### CI/CD trên main

[Lần phát hành e420d7f](https://github.com/PhuocDang2104/hongkong-agent-factory/actions/runs/50991743885) đã thành công sau khi đẩy lên `main`. VM tự lấy mã nguồn, kiểm tra từ 13:37:13, bắt đầu triển khai lúc 13:38:03 và hoàn thành lúc 13:41:52 giờ Việt Nam. Tổng thời gian từ khi bắt đầu kiểm tra là 4 phút 39 giây. Lần chạy của `42a511a` trước đó nhường chỗ cho commit mới hơn.

API đạt 42/42, Vitest đạt 111/111, Playwright đạt 22 và bỏ qua một bài riêng cho console. Web, API và PostgreSQL đều báo khỏe. GitHub Actions nhận trạng thái `passed` qua HTTPS đúng commit. Lần phát hành này không thay đổi backend nên dùng kết quả Enterprise của `c3cd2b9`. Nhật ký VM ở `qa/main-e420d7fe08766aec6aeb4f1f550bb5de537ab289.log`.

Đã thử riêng bộ điều khiển với ba lỗi mô phỏng trên VM. Kiểm thử web lỗi chặn triển khai. Smoke test lỗi sau triển khai gọi khôi phục. Khôi phục lỗi phát tín hiệu `recovery-required`. Cả ba trường hợp đều tránh lặp lại cùng commit lỗi ở vòng kế tiếp. Kết quả ở `qa/e420d7f-gates.log`. Các bước triển khai và khôi phục trong ba phép thử này được thay bằng lệnh mô phỏng. Chưa diễn tập hoàn tác trên dịch vụ đang chạy.

## Form đăng nhập và lựa chọn Microsoft

- Đã kiểm tra bản xem trước local trên Chrome ở 13 kích thước màn hình, với cả tiếng Việt và tiếng Anh. Câu giới thiệu tài khoản demo đã được khôi phục. Hai nút Microsoft và Google đều bị vô hiệu hóa và có nhãn “Sắp có” hoặc “Coming soon”.
- Đã đo vị trí tiêu đề, các ô nhập và các nút trước khi báo lỗi, khi nhập sai tên hoặc mật khẩu và khi điền lại tài khoản. Không có dịch chuyển ở cả 26 trường hợp. Trên màn hình rất thấp như 320 × 568 và điện thoại nằm ngang, có thể cuộn để xem hết form.
- TypeScript, ESLint cho mã đăng nhập và ba bài Playwright về đăng nhập, vào bằng tài khoản khách và tải Factory đều đạt trên bản local. Chưa chạy bộ kiểm thử HTTPS trên máy chủ và chưa triển khai.

## ACB · Vận hành hạ tầng, 22/12/2026

[Kịch bản và nguồn tham khảo](acb-workspace.md) · Đăng nhập tiếng Việt

### Giao diện và tác vụ

- Bản `8ad41be` đạt 84/84 bài frontend. Playwright qua HTTPS đạt 15 bài, bỏ qua một bài chỉ dành cho console riêng. Cả 5 tình huống ACB đều đạt ở cấu hình chuẩn, một worker, giới hạn 90 giây mỗi bài, không thử lại.
- Một phép thử chẩn đoán chạy song song với bộ khác đã quá 55 giây khi mở 3D. Trước khi sửa, thử ba lần nhập nguồn tin trong bài chuẩn mất 43,7 giây. Sau khi giữ bảng cấu hình ngay trong danh sách Agent và kiểm tra không dựng canvas 3D, cùng bài mất 5,0 giây. Đây là thời gian của cả bài kiểm thử. Với bài chờ mô hình, tăng thời gian đợi tiến độ từ 5 lên 30 giây, giữ điều kiện trên 50% khi mô hình chưa tải xong và kiểm tra khung hình đầu.
- Bản API `7b855d8` đạt 30/30 kiểm thử hợp đồng, bổ sung kiểm tra xuất RSS và HTML từ PostgreSQL. Trên `bf2b0e8`, ESLint, TypeScript và Vite đạt, Vitest đạt 85/85 bài, gồm 29 bài về ACB. Đã kiểm tra đọc lại lịch sau khi tải nguồn, giữ nguyên cấu hình và bỏ qua việc tải khi người dùng cung cấp nội dung.
- Đã triển khai cả API và web `bf2b0e8` với PostgreSQL 16. So lại cả 11 mã RSS và 10 mã HTML với dữ liệu xuất bản. URL nguồn ngoài danh sách và API knowledge riêng đều trả 404 trên tên miền công khai.
- Bộ Playwright HTTPS cuối trên `bf2b0e8` đạt 16 bài trong 2,6 phút, gồm 6/6 bài ACB. Bỏ qua một bài dành riêng cho console nội bộ. Đã chạy ba agent trong trình duyệt, kiểm tra lịch sử sau khi tải lại, chuyển sang khách, tra cứu tại trợ lý, truy vết DC-04 và tạo một bàn P1 trong phiên thử riêng. Khi giả lập nguồn trả 503, kết quả trước vẫn tồn tại. Bấm Retry lấy đúng bài thay thế NEWS-AI-32. Đã thử thêm Atom, HTML và JSON, xác nhận bài riêng tư bị loại.
- Ngoài bộ trên, chạy thêm 2/2 bài Playwright với câu Query tiếng Việt trên hai phiên mới (`qa/bf2b0e8-extra.log`). Cả hai bắt đầu với ba agent, sau đó tạo và chạy agent thứ tư. Với HT-05, DB vượt RTO (72/60 phút), S3 vượt RPO (18/15 phút), DR đúng ngưỡng nên không có trong danh sách. Với LO-10, lô 02 thiếu một dòng, lô 03 thiếu 1 VND, lô 04 thừa một dòng và 8 triệu VND. Lô 01 đối soát khớp.
- Đã xem ảnh desktop tiếng Anh 1440 × 832 và điện thoại tiếng Việt 390 × 844. Ảnh trên VM ở `evidence/07c717431d37ec7beaa3351cdb0fe3089f6be347/acb-{desks,results,graph,requests,mobile}.png`. Nhật ký ở `qa/7b855d8-test-api.log` và `qa/bf2b0e8-{test-web,build,deploy,smoke}.log`.

### Dữ liệu và phân quyền

- Trên `phuoc-web-vm`, bản công khai `4e3e520` qua Ruff và 28 kiểm thử hợp đồng API. Đã triển khai API và web với PostgreSQL 16, kiểm đếm 115 bản ghi, 12 PDF và 12 DOCX. Đã kiểm tra nội dung trích xuất của cả hai định dạng theo từng mã chính sách. Trang khách không yêu cầu trường bank. API phát hành dữ liệu diễn tập là công khai.
- Đã nạp lại ấn bản `ACB-20261222-v1` trên Enterprise và kiểm tra 139 đối tượng riêng biệt, 160 đoạn văn bản có vector, 263 quan hệ đi ra từ nguồn của ấn bản. Neo4j xác nhận bản chiếu, outbox còn 0. Đối chiếu thực tế từ PO-008 đến PR-26-008, SUP-02 và DC-04, từ MS-01 đến cả hai định dạng tài liệu.
- API và index Enterprise chạy mã `998f0a9`. Bộ `sovereign-test` đạt 166 bài, bao gồm kiểm thử hợp đồng AI dùng chung với bộ API. Không cộng hai tổng. Sau khi API khởi động, kiểm tra lại qua socket riêng cho workspace, graph và knowledge thành công. Cùng đường dẫn knowledge trên tên miền công khai trả 404. Đọc 24 bản trích xuất với kiểm tra SHA-256 thành công, thu hẹp quyền về rỗng thì cả 24 đều bị từ chối. Một tenant mới không tìm thấy MS-01 ở cả bốn chế độ.

### Truy vấn tài liệu

Đo trên 12 câu hỏi cố định trong [acb_edition.py](../backend/src/factory/sovereign/acb_edition.py), mỗi câu có một họ tài liệu đúng. Hit@5 tính một lần nếu năm kết quả đầu chứa bản ghi chính sách hoặc bản PDF/DOCX cùng mã của đúng ấn bản. Mỗi chế độ có 12 lượt, p95 theo hạng gần nhất là giá trị lớn nhất. Đo phần truy xuất trong tiến trình, không gồm trình duyệt hay sinh câu trả lời.

| Cách tìm | Hit@5 | p95 trước điều chỉnh | p95 lần nghiệm thu |
| --- | ---: | ---: | ---: |
| SQL và từ khóa | 12/12 | 33,60 ms | 51,30 ms |
| Thêm vector | 12/12 | 51,79 ms | 46,11 ms |
| Thêm KG | 12/12 | 6.748,12 ms | 304,72 ms |
| GraphRAG | 12/12 | 6.647,07 ms | 316,83 ms |

Ở phiên dùng lại câu lệnh, PostgreSQL chọn kế hoạch chung sau nhiều lượt truy vấn danh sách ID lớn. Biến thể lập kế hoạch theo từng truy vấn giảm thời gian đọc cạnh từ khoảng 6,3 giây còn khoảng 40–60 ms trên tập này. Chỉ tắt prepare ở truy vấn lọc cạnh, giữ kiểm quyền cả hai đầu. Mẫu nhỏ, khác tải giữa các lần đo. Chưa dùng số liệu này làm SLA hoặc kết luận về chất lượng trả lời của mô hình.

Nhật ký trên máy chủ nằm tại `qa/1e09a9f-sovereign-acb.log`, `qa/998f0a9-sovereign-acb.log`, `qa/998f0a9-sovereign-test.log` và `qa/4e3e520-test-api.log`.

## Thẻ ứng dụng quanh nhân vật

- Đã kiểm tra hai vòng thẻ trên bản xem trước local bằng Chrome. Mỗi vòng có ba ứng dụng Microsoft 365 xen kẽ với ba thẻ cũ. Cả 12 thẻ có tên khác nhau và dải chữ trên desktop có cùng danh sách, gồm Teams, Outlook và OneDrive.
- Đã xem bản tiếng Anh và tiếng Việt ở 1440 × 832, 390 × 844 và 320 × 690, gồm cả trường hợp tắt WebGL. Nội dung thẻ vừa khung, dải chữ nối liền khi chạy hết một vòng. Dải chữ vẫn ẩn trên điện thoại dọc theo bố cục ban đầu. Chưa kiểm tra trên máy chủ và chưa triển khai.

## Tải lại trang giới thiệu ATOMS

- Đã tái hiện lỗi phần bốn trụ cột chồng lên màn hình chờ khi trình duyệt chưa chạy `app.js`. Sau khi sửa, phần này nằm dưới khung nhìn đầu tiên và tiêu đề chỉ hiện khi đã chọn ngôn ngữ và tính xong vị trí.
- Đã kiểm tra F5 trên Chrome local ở 1440 × 832, 390 × 844 và 320 × 690 bằng cả tiếng Việt và tiếng Anh. Đã thử trì hoãn `app.js` 800 ms, bật giảm chuyển động và tải lại trực tiếp ở `#connect` và `#sovereignty`.
- Bảy bài kiểm thử Playwright về tải lại, điều hướng, đổi ngôn ngữ, chuyển cảnh và đăng nhập trên bản xem trước đều đạt. Chưa kiểm tra trên máy chủ và chưa triển khai.

## Triển khai UI công khai ngày 22/12/2026

- Đã triển khai `4a300f9` trên `phuoc-web-vm` bằng `vnpt-gcp web`. Chỉ thay container web. Web, API và PostgreSQL đều healthy. Bản riêng giữ nguyên.
- ESLint, 56/56 kiểm thử frontend, TypeScript, Vite và build image đạt. Smoke HTTPS có 8 bài đạt, 1 bài riêng tư được bỏ qua và 1 bài quá hạn. Luồng chính qua HTTPS và thử lại khi tải mô hình lỗi đều đạt.
- Khi giữ lại `studio.glb`, thanh tiến độ đạt 24% và 39% ở hai lần đo với giới hạn 5 giây. Chạy riêng với giới hạn chờ 30 giây cho điều kiện vượt 50% đã đạt, kể cả kiểm tra khung hình 3D đầu tiên. Thử nghiệm này không thay đổi bộ kiểm thử gốc. Chưa đạt smoke với giới hạn mặc định.
- Bằng chứng trên VM nằm trong `evidence/3b5354b5e4f7ad301dda9f6a49d83f4bfde24029/` và `qa/4a300f9-smoke.log`.

## Màn hình chờ từ đăng nhập vào Factory

- Đã kiểm tra trên bản xem trước local bằng Chrome ở 1280 × 760 và 390 × 844, với tài khoản demo và khách, tiếng Việt và tiếng Anh, giao diện sáng, tối và chế độ giảm chuyển động. Nhập sai mật khẩu hoặc quay lại trang đăng nhập đều không để lại màn hình chờ.
- Đã đo chiều rộng thanh tiến độ khi tải nhanh và khi giữ lại một mô hình. Mốc tối thiểu 1,5 giây tính từ lúc chuyển trang. Thanh chỉ đầy sau khi có khung hình 3D đầu tiên. Khi máy bận, thời gian thực tế có thể dài hơn, gồm cả 240 ms mờ dần nếu bật chuyển động.
- Đã thử lỗi tải mô hình và tải mã giao diện. Nút thử lại hiện khi lỗi và lần thử lại 3D mở được tòa nhà. TypeScript, ESLint và hai bài kiểm thử Playwright cho luồng này đã đạt trên bản xem trước. Chưa kiểm tra trên máy chủ và chưa triển khai.

## Tóm tắt kết quả Industry Radar trong Query

- Đã đối chiếu mã nguồn. Câu tóm tắt tiếng Việt và tiếng Anh lấy số tin từ kết quả của workflow mẫu. Ba bước và nút tải HTML vẫn giữ nguyên.
- Đã kiểm tra bản xem trước local bằng Chrome trên desktop (1440 × 900, tiếng Anh) và điện thoại (390 × 844, tiếng Việt). Câu tóm tắt hiển thị trên một dòng, có 5 tin mới và nằm ngay trên nút tải. Cả hai bản đều giữ ba gạch đầu dòng và không còn phép tính.
- Đã cập nhật bài kiểm thử Playwright của Query. Chưa chạy bộ kiểm thử trên `phuoc-web-vm` vì máy làm việc chưa có khóa SSH đã xác minh của máy chủ này.

## Hình minh họa trong phần Kết nối với ATOMS

- Đã đối chiếu góc nghiêng 3D của ba hình, các cạnh của chồng nhật ký và vị trí con trỏ trong màn hình laptop ở mức hiển thị thường và gấp đôi.
- Trên bản xem trước local, đã kiểm tra ba hình SVG, ghi chú quyền riêng tư và nút chuyển bước bằng Chrome ở 16 kích thước từ 320 × 568 đến 1920 × 1080, với cả tiếng Anh và tiếng Việt. Đã kiểm tra cả điện thoại xoay ngang.
- Đã thử chuyển đến gợi ý và quay lại bằng bàn phím khi bật và tắt chế độ giảm chuyển động. Chưa kiểm tra trên máy chủ và chưa triển khai.

## Giao diện Factory và lựa chọn ngôn ngữ

- Đã kiểm tra bản xem thử độc lập trên máy cục bộ bằng Chrome ở các chiều rộng từ 320 đến 1440 px. Kiểm tra lựa chọn tiếng Việt và tiếng Anh từ trang giới thiệu qua màn hình đăng nhập, lối vào dành cho khách và thanh điều hướng Factory.
- Đã kiểm tra logo X, Facebook và LinkedIn, nội dung hai ngôn ngữ của 11 thẻ AI, cửa sổ chi tiết, phần cài đặt và trợ lý cá nhân. Đã thử giao diện tối và giảm chuyển động theo cài đặt của ứng dụng và hệ điều hành.
- Đã kiểm tra phản hồi khi nhấn, mở lại Query trong lúc đóng, thu gọn Trợ giúp và đóng hộp thoại bằng nút hoặc phím Esc ở 390 và 1440 px. Đã kiểm tra trả lại tiêu điểm cho nút trợ lý và bỏ hiệu ứng khi giảm chuyển động.
- TypeScript, ESLint cho Studio và 12 bài kiểm thử giao diện Playwright đã đạt. Chưa kiểm tra tích hợp trên `phuoc-web-vm`. Bản xem thử dùng dữ liệu mẫu, chưa triển khai.

## Phần mở đầu và bốn trụ cột bằng tiếng Việt

- Trên bản xem trước độc lập bằng Chrome, tiêu đề mở đầu giữ hai dòng và đoạn mô tả có ba dòng ở 1440 × 832. Đã xem thêm ở 1280 × 720, 1024 × 768, 768 × 1024, 390 × 844, 375 × 667, 320 × 690 và 320 × 568. Không có cuộn ngang.
- Cả bốn tiêu đề trụ cột hiện đúng hai dòng ở 1440, 390 và 320 px. Đã chuyển từ tiếng Anh sang tiếng Việt rồi quay lại bằng bàn phím, kiểm tra ảnh mở đầu với cả hai chế độ chuyển động, sửa yêu cầu mẫu, đổi lịch, chạy thử Bob, cuộn ngược và về đầu trang.
- Đã bổ sung kiểm tra bốn tiêu đề khi chuyển ngôn ngữ trong [bộ kiểm thử trang công khai](../tests/e2e/atoms.spec.ts). Chưa chạy kiểm thử tích hợp trên `phuoc-web-vm` vì chưa có khóa SSH đã xác minh của máy chủ.

## Sơ đồ ngang về luồng tạo agent

Đã kiểm tra bốn định dạng với năm sắc độ từ xanh da trời, xanh ATOMS `#2459E8`, xanh đậm đến chàm và tím. Mỗi phòng ban dùng màu của bước tương ứng. Nhánh sửa và kiểm tra lại dùng nét đứt xanh xám. Bố cục và nội dung của SVG và draw.io được giữ nguyên.

Đã dựng [sơ đồ năm bước](diagrams/atoms-factory-flow.pdf) trên `phuoc-web-vm` theo khung 1158 × 472. PNG đạt 4632 × 1888, PDF có một trang. Chromium không phát hiện nhãn chồng nhau hoặc đè lên đường nối trong SVG. Đã mở bản draw.io bằng trình xem diagrams.net ngoại tuyến và kiểm tra bố cục năm hàng.

## Sơ đồ kiến trúc nền tảng · 22/12/2026

- [Sơ đồ bốn tầng](atoms-platform.md) đối chiếu mã ứng dụng tại `9c98053`. Các thành phần đề xuất có viền cam nét đứt. Không thay đổi hạ tầng đang chạy.
- Trên `phuoc-web-vm`, Chromium dựng SVG và mở tệp draw.io bằng trình xem diagrams.net chạy ngoại tuyến. Đã kiểm tra 144 nhãn, 45 biểu tượng và 36 đường kẻ, đường nối ở hai định dạng. Kiểm tra SVG không phát hiện nhãn chồng nhau, vượt khung hoặc giao với đường nối.
- Đã xác nhận PNG 3800 × 4060 và PDF một trang. Ảnh đối chiếu ở `qa/atoms-platform-9c98/` trên VM.

## Triển khai landing và ba môi trường trên Google Cloud · 22/12/2026

[Bản ứng dụng 9981e37](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/9981e374d987964fbf34d0d60e9e8c2047848e65) gồm [landing PR #8](https://github.com/PhuocDang2104/hongkong-agent-factory/pull/8). Máy `phuoc-web-vm` nhận bản cập nhật từ GitHub qua `scripts/gcp-pull`. Cả ba môi trường dùng cây `7706584c127ac2ddee8390ef37893a0591af2a4a`. Nhật ký và ảnh kiểm tra nằm trong `evidence/7706584c127ac2ddee8390ef37893a0591af2a4a/` trên máy chủ.

| Phạm vi | Kết quả |
|---|---|
| Kiểm thử và build | Ruff, 15 kiểm thử hợp đồng API, ESLint, 56 kiểm thử frontend, TypeScript và build độc lập đều đạt. Đã build lại web và API cho cả ba môi trường. |
| Demo công khai | `deploy` và `smoke` qua HTTPS. 7 ca đạt, bỏ qua 1 ca chỉ dành cho bản riêng. Kiểm tra thêm luồng giới thiệu và đăng nhập ở 360 × 780 khi tắt WebGL và dịch vụ giọng nói cũng đạt. |
| Landing | SHA-256 của `finale.js` tải qua HTTPS khớp mã nguồn. Kiểm tra FAQ, liên kết đăng nhập và cảnh cuối ở 1440 × 832 tiếng Anh, 390 × 844 và 320 × 690 tiếng Việt. Không tràn chiều ngang. Ảnh nằm trong `faq-*.png` và `finale-*.png`. |
| Bản riêng | `private` và `verify-private` qua socket. 11 ca đạt, bỏ qua 5 ca riêng cho landing công khai. |
| Enterprise staging | `sovereign-api` và `sovereign-web` hoàn tất. 9 dịch vụ hoạt động. Khi kiểm tra, Graph trả `NEO4J` và `pending=0`. Bộ `sovereign-test` đạt 166 ca, gồm các ca hợp đồng AI. 6 ca `sovereign-qa` đạt với dữ liệu mô phỏng. |
| Hồi quy và kiểm tra khóa | `sovereign-regression` đạt 11 ca, bỏ qua 5 ca chỉ áp dụng cho landing công khai. `sovereign-audit` không phát hiện khóa gateway trong tệp Git, bản web staging, log staging và bằng chứng của bản triển khai. |

Ba volume PostgreSQL riêng được giữ nguyên. Các kiểm tra tích hợp trên máy chủ trong mục này cập nhật kết quả của những bản xem trước landing bên dưới. Ảnh `horizon-lake.webp` đang được dùng ở cảnh cuối. Quyền sử dụng ảnh khi phát hành công khai vẫn chưa được xác nhận trong repo.

## Luồng nhà máy theo phòng ban · 22/12/2026

- Đối chiếu [luồng hiện tại](langgraph-factory.md#so-do-tong) với `builder.py` và `compiler.py`. Bản sửa đi thẳng tới Solution Architecture. Dùng lại release vẫn phải qua thử và duyệt. Apply được tách khỏi đóng gói manifest.
- Trên `phuoc-web-vm`, Chromium và Mermaid 11.12.2 dựng thành công 7/7 khối trong Markdown với cả giao diện sáng và tối. [Mã Mermaid độc lập](diagrams/langgraph-factory.mmd) trùng với khối đầu tiên. Các sơ đồ dùng tên phòng ban và chức năng.
- Đối chiếu XML của [draw.io](diagrams/langgraph-factory.drawio) với Mermaid theo mã nút, cặp nguồn–đích và các điểm quyết định. Trang hiện tại khớp 30 nút, 37 cạnh và 7 quyết định. Trang đối chiếu giữ 22 nút, 28 cạnh và 5 quyết định của thiết kế gốc. Trang kiến trúc có 45 nút và 50 cạnh. Cả ba trang đều có đầu nối hợp lệ, mỗi hình thoi có ít nhất hai nhánh ra.
- Đã xem bản dựng SVG của cả ba trang và chỉnh vị trí nhãn ở các đường quay lại. Phạm vi kiểm tra là tài liệu và cấu trúc tệp. Chưa kiểm tra thao tác kéo thả bằng ứng dụng draw.io Desktop.

## FAQ và cảnh cuối trang giới thiệu

- Bản xem thử độc lập dùng dữ liệu mô phỏng. Đã kiểm tra bốn câu FAQ mặc định đóng, mở từng câu, đổi ngôn ngữ và bố cục tiếng Anh, tiếng Việt ở 1440 × 832, 390 × 844 và 320 × 690.
- Đã thử cuộn hai chiều qua mốc **Four pillars of sovereignty**, chuyển từ gợi ý sang prompt rồi đến workflow, dùng bàn phím, mô phỏng cảm ứng và bật chế độ giảm chuyển động. Khi con trỏ đặt trên thẻ ở cảnh cuối, hai khoảng giữa các lần đổi thẻ là 4,504 và 4,505 giây. Đã kiểm tra tạm dừng và phát tiếp.
- Đã cập nhật [kiểm thử trang công khai](../tests/e2e/atoms.spec.ts) cho nút ATOMS ở chân trang, FAQ và điều khiển thẻ bằng bàn phím. Chưa chạy bộ kiểm thử tích hợp trên `phuoc-web-vm`.
- Ảnh nền `horizon-lake.webp` dùng trong bản xem thử được chuyển từ `footer_orig_background-01.ktx2` của [Autopilot](https://launch.joinautopilot.com/). Quyền sử dụng ảnh khi phát hành công khai chưa được xác nhận.

## Menu trang giới thiệu công khai

- Menu chỉ còn **How it works** và **Sovereignty**. Bản tiếng Việt dùng **Cách hoạt động** và **Chủ quyền số**. Logo ATOMS đưa về đầu trang.
- Đã kiểm tra bản xem trước độc lập `atoms-home` bằng Chrome ở 1440 × 832, 390 × 844 và 320 × 690 với cả hai ngôn ngữ. Hai mục dẫn đến phần kết nối và bốn trụ cột. Nhãn đầu vẫn được đánh dấu khi chuyển từ gợi ý đến chạy thử agent.
- Đã thử bàn phím, chuột, mô phỏng cảm ứng, cuộn hai chiều, bật và tắt giảm chuyển động, sửa yêu cầu, đổi lịch và chạy thử Bob. Đã cập nhật [kiểm thử menu](../tests/e2e/atoms.spec.ts). Chưa chạy bản tích hợp vì máy làm việc chưa có khóa SSH đã xác minh cho `phuoc-web-vm`.

## Dải logo Hong Kong · No-Code Agent Studio

- Kiểm tra hiển thị thanh công nghệ trên trang giới thiệu công khai.
- Nút **Replay** hoặc **Xem lại** ở góc phải đưa người xem về đầu trang, đặt lại bản chạy thử agent và giữ nguyên ngôn ngữ. Hiệu ứng mở đầu chạy lại khi người xem không bật chế độ giảm chuyển động.
- Bản xem trước độc lập đã được kiểm tra ở các chiều rộng từ 320 đến 2560 px. Logo đứng yên khi rê chuột vào, chạy tiếp khi chuột rời đi và dừng hoặc chạy tiếp khi chạm trên điện thoại. Hai đầu chu kỳ khớp nhau. Khi bật giảm chuyển động, cả chín logo hiện tĩnh.
- Đã thêm ca Playwright cho trang công khai, gồm đổi ngôn ngữ, rê chuột, phím Space và Enter. Chưa chạy bản tích hợp trên `phuoc-web-vm` vì máy làm việc chưa có khóa SSH đã xác minh của máy chủ.

## Luồng vào Factory từ trang chủ công khai

- Các liên kết **Open Factory** ở thanh điều hướng, trên thẻ agent và ở cuối trang đều mở `/login`. Khi chọn tiếng Việt, các liên kết chuyển sang `/login?lang=vi`. Thanh điều hướng đã bỏ nút Login riêng.
- Đã kiểm tra bản xem trước độc lập ở 1440 × 832, 1280 × 720, 390 × 844, 375 × 667 và 320 × 690. **Try as guest** nằm ngay dưới **Sign in**. Nhấn Tab rồi Enter từ nút đăng nhập mở Factory ở chế độ khách. Đăng nhập bằng tài khoản demo mở phiên Builder và đăng xuất đưa người dùng về trang chủ.
- Đã cập nhật các ca Playwright cho trang công khai và điện thoại. Chưa chạy bộ kiểm thử tích hợp trên máy chủ.

## Nhận diện ATOMS sau đăng nhập · 21/12/2026

Bản [d0e98e3](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/d0e98e3d59b58261f7d258cb788419e3695c0700) đã chạy trên cả ba giao diện tại `phuoc-web-vm`. Cây ứng dụng và thư mục bằng chứng là `5240028b1739218f2943c76e3237a2ec2be3345f`. Đã triển khai qua `web`, `private` và `sovereign-web`. Không thay mã backend, schema hay mô hình 3D.

Desktop · Thanh trên ở 320 px · Trợ lý trên điện thoại

- Logo ATOMS trên thanh trên trùng SVG của landing. Nút AI tools góc dưới bên phải mở trợ lý. Đã kiểm tra chuyển ngôn ngữ, mặc định tiếng Anh khi trình duyệt dùng tiếng Việt, khôi phục focus và lịch sử tách khỏi Query.
- `test-web` qua lint, 56 test, TypeScript và build. `smoke` qua 4 ca HTTPS, bỏ qua 1 ca riêng. `verify-private` và `sovereign-regression` mỗi bộ qua 11 ca, bỏ qua 2 ca landing public. Đã kiểm tra giao diện sáng, tối, kích thước 320 và 390 px.

## Triển khai đầy đủ từ main · 21/12/2026

[LangGraph Factory · đặc tả kỹ thuật](langgraph-factory.md) · [Bảng ablation](langgraph-factory.md#tests) · [Kết quả 40 câu](benchmarks/ablation-95c75ec.json) · [Cách vào Enterprise](runbooks/sovereign.md)

Đã kéo [`95c75ec`](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/95c75ec489ae40abfe67a391a0ded70f4077b40b) từ GitHub và build trên `phuoc-web-vm` ở `/srv/vnpt-agent-factory`. Ba tệp `current` cùng ghi cây `ff6b7a9f2ab1005a6fd190704c3386c55ed7b01b`. Log và ảnh nằm dưới `evidence/ff6b7a9f2ab1005a6fd190704c3386c55ed7b01b/` trên VM. Các thay đổi tài liệu sau lần build này không làm thay đổi image.

| Môi trường | Cây trước | Kết quả trên cloud |
|---|---|---|
| Chung | — | `test-api` qua Ruff và 15 test. `test-web` qua lint, TypeScript, 56 test trong 13 tệp và build standalone. `build` tạo image API và web. |
| Public | `49772b4` | `deploy` và `smoke` qua HTTPS. Web, API và DB khỏe. 4 ca qua, bỏ qua 1 ca dành cho nội bộ. |
| `atoms-private` | `49772b4` | `private` và `verify-private` qua socket. Web, API và DB khỏe. 10 ca qua, bỏ qua 2 ca chỉ dành cho landing public. |
| `atoms-staging` | `0afed94` | `sovereign-api` và `sovereign-web` hoàn tất. 9 dịch vụ hoạt động. Đã kiểm schema và dữ liệu văn phòng. Backfill lập chỉ mục 105 đoạn, 935 nút và 2.958 cạnh tại thời điểm nạp. Graph trả `NEO4J`, `pending=0`. |
| Enterprise QA | — | `sovereign-test` qua Ruff và 166 test. `sovereign-qa` qua 6 ca. `sovereign-regression` qua 10 ca, bỏ qua 2 ca landing public. `sovereign-audit` không phát hiện khóa gateway trong phạm vi quét. |

**Đối chiếu giao diện.** `sovereign-compare` so sánh console riêng với Enterprise trên cùng mã ứng dụng. 10/25 ảnh giống hệt, gồm Agents, bảng, hero và bốn trụ cột. 15 ảnh có khác biệt. Chênh lệch trung bình lớn nhất là 16,711/255 ở trợ lý 320 px. Đối chiếu trực tiếp hai ảnh cho thấy Enterprise có thêm mục tìm bằng chứng nội bộ và vùng cuộn. Đây là đối chiếu giữa hai cấu hình.

**Chạy qua trình duyệt và scheduler.** Các run dưới dùng nguồn `FIXTURE`. Độ trễ lấy từ Runtime trên VM cho từng run, không tính thời gian thao tác trình duyệt. Các run QA ghi `model_calls=0` và `cost=0`. Gateway báo LIVE sẵn sàng. Đợt này không gửi yêu cầu tạo nội dung LIVE hoặc gọi ngân hàng thật.

| Ca | Run ID | Kết quả | Thời gian |
|---|---|---|---:|
| Web Monitor | `c47c71e0-d503-4314-9a4c-0f75da61cad1` | OK | 93 ms |
| Không có thay đổi | `9f7be79d-327e-4cd3-8535-f1026ef0a083` | NO_CHANGE | 74 ms |
| Một nguồn không khả dụng | `3def3ddf-11ab-41ee-863d-3df50fe56d69` | PARTIAL | 81 ms |
| Tracker độc lập | `63a2eb3e-c4f4-4b42-a604-68cb50d84b5a` | OK | 167 ms |
| Tracker có bàn nhận | `ef87b7a4-de57-4a9e-8df5-7697dbdf9567` | OK | 141 ms |
| Nudger nhận từ Tracker | `5ad3c21b-b027-4256-b8d7-88c6843ff499` | OK | 29 ms |
| Document Checklist theo lịch | `cd0741fa-fc3f-45a4-bedb-30f33ab106d6` | Phiếu khôi phục thành công | 37 ms |

**Phục hồi.** `sovereign-restart` khởi động lại riêng API staging. Socket trả 502 tạm thời trong lúc chờ API. Job `aee0965e-56d4-40db-91ee-d60596ee933d` tiếp tục từ CONFIRM sang PROPOSE v2. Phiếu từ scheduler khôi phục được, lần duyệt trùng bị chặn, biên nhận `b85d7670-1474-429b-88be-53273e85c694` ở chế độ FIXTURE.

**Truy xuất.** `sovereign-ablation` đo 640 lượt sau khởi động. KG và GraphRAG tìm đủ 32/32 câu một tool và 5/8 câu hai tool. Ba ca thiếu vẫn là CX02, CX03 và EX01. Xem [định nghĩa và số đo p95 theo nhóm](langgraph-factory.md#tests). SHA-256 của [JSON](benchmarks/ablation-95c75ec.json) là `78dc000445351bfc2dce0f3c4b4fbd44a8029f81ab5eacf1ef9c9c18718d671c`.

## Kiểu chữ của trang giới thiệu công khai · Inter và FK Grotesk

Trang giới thiệu dùng Inter Variable của Factory cho tiếng Anh và tiếng Việt. Chữ ATOMS ở đầu trang và khi tải dùng FK Grotesk 400. Màn hình đăng nhập và văn phòng giữ nguyên. Ba tệp Inter trong bản xem thử đã được đối chiếu với các bộ Latin, Latin mở rộng và tiếng Việt của `@fontsource-variable/inter@5.2.8` trong lockfile.

Bản mẫu độc lập đã được kiểm tra ở 1440 × 832, 390 × 844 và 320 × 690. Đã bổ sung kiểm tra font cho hai ngôn ngữ trong `tests/e2e/atoms.spec.ts`. Chưa chạy build, kiểm thử bàn phím hoặc chụp lại bản tích hợp trên `phuoc-web-vm` vì máy làm việc chưa có khóa máy chủ SSH tin cậy. Chưa triển khai thay đổi này.

## Đăng nhập demo công khai · nhánh `feat/atoms-login`

- Bản xem trước độc lập đã được kiểm tra trên máy tính và màn hình nhỏ, gồm chuyển ngôn ngữ, hiện mật khẩu, nhập sai và điền lại tài khoản demo. Người dùng đã duyệt giao diện.
- Bản tích hợp dùng lại [phiên demo](../frontend/src/features/studio/DemoAccount.ts). Đăng nhập thành công và vào với tư cách khách đều dẫn tới Factory cùng origin. Nút Google ghi “Sắp có” và bị vô hiệu hóa. Bản riêng giữ tour văn phòng.
- Sau khi gộp [PR #2](https://github.com/PhuocDang2104/hongkong-agent-factory/pull/2), đã kiểm tra lại `b06813a` trên `phuoc-web-vm`. Build standalone, ESLint, TypeScript, 56 kiểm thử frontend và 15 hợp đồng API đạt. Cả 4 ca Playwright trong container cách ly đều đạt, gồm landing song ngữ, chuyển cảnh tới workflow, [đăng nhập trên điện thoại](../tests/e2e/workshop.spec.ts) và thao tác trên danh sách agent. Chưa chạy [smoke HTTPS](../tests/e2e/public-office.spec.ts) trên website công khai. Bằng chứng nằm trong `evidence/2816d908744f633ec5d7327710b98f203bd3664d/`.

## Agents · Menu cạnh tiêu đề và trang giới thiệu song ngữ · 21/12/2026

[PR #1](https://github.com/PhuocDang2104/hongkong-agent-factory/pull/1) đã hợp nhất vào `main` tại `87a92ad`. Bản [2689973](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/2689973) đã chạy trong `atoms-staging` trên `phuoc-web-vm`. Landing mới được kiểm thử bằng bản build standalone trong container cách ly. Bản demo công khai và console riêng giữ nguyên.

Trong **Agents**, menu sau dấu phân cách mở xuống. **Cards** vẫn là mặc định. **Table** dùng chung dữ liệu, bộ lọc và lịch sử chạy. **Graph** chỉ có ở danh sách tổng. Mở agent từ Cards hoặc Table vẫn dẫn tới Canvas của phiên bản đang chọn. Nút Enterprise desks ở đáy đã được bỏ. Có thể quản lý bàn trong phiên Enterprise và sau khi Apply.

Menu Agents · Bảng · Graph trên điện thoại · Canvas của Industry Radar · Landing tiếng Việt · [Hướng dẫn mở bản thử](runbooks/sovereign.md)

| Phạm vi | Kết quả trên Google Cloud |
| --- | --- |
| Build và hợp đồng API | ESLint, TypeScript, Vite, 56/56 kiểm thử frontend và 15/15 kiểm thử API AI đạt. |
| Enterprise | 6/6 đạt. Kiểm tra vị trí menu, điều hướng bằng bàn phím, mở Canvas từ cả thẻ và bảng, lọc đồ thị theo loại, truy cập bàn sau khi Apply. |
| Hồi quy | 10/10 ca cho bản riêng đạt. Hai ca landing công khai chạy riêng trong bộ kiểm thử standalone. |
| Landing công khai | 3/3 đạt. Kiểm tra hai ngôn ngữ, bốn trụ cột, chuyển cảnh trên laptop, chỉnh prompt bằng bàn phím, đăng nhập trên điện thoại khi thiếu WebGL. Đã sửa tên truy cập của các mục có mũi tên và thứ tự cập nhật tương tác khi người dùng bật giảm chuyển động. |
| Studio standalone | Đồ thị 13 nút, mở quan hệ, chạy, xem lại kết quả và mở Canvas từ bảng trên điện thoại. Không phát sinh yêu cầu API. |

Bằng chứng trên VM nằm trong `evidence/0afed94618eb769c1d1980aefa410a43a60ae4d0/`. Dùng dữ liệu tổng hợp.

## Bản trước · Agents với menu ở mép dưới · 21/12/2026

Bản [3cf1934](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/3cf1934) chạy trên Google Cloud, môi trường `atoms-staging`. [Hướng dẫn truy cập](runbooks/sovereign.md). Bản demo công khai và console riêng giữ nguyên.

Khi mở **Agents** trong Canvas, **Cards** là chế độ mặc định. Menu ở giữa mép dưới mở lên trên, độc lập với vùng cuộn. Thanh tiêu đề giữ số bàn được gán và nút New agent. Nút Enterprise desks thu gọn ở góc dưới trái. **Table** hiển thị tên agent, bàn, trạng thái, lần chạy gần nhất và hành động. Hai dạng xem dùng chung bộ lọc và lịch sử. **Graph** dùng đồ thị phụ thuộc theo quyền trên Enterprise. Bản chạy độc lập dựng đồ thị từ dữ liệu workflow trên trình duyệt.

Cards · Menu Enterprise · Table · Bảng bốn agent · Table trên điện thoại · Graph trên điện thoại · Menu bản độc lập · Graph bản độc lập

| Kiểm tra trên phuoc-web-vm | Kết quả |
| --- | --- |
| Build | ESLint, TypeScript, Vite, 56 kiểm thử frontend và 15 kiểm thử hợp đồng API AI đạt. |
| Enterprise | 6/6 đạt. Kiểm tra menu bằng chuột và bàn phím, giữ bộ lọc, chạy từ Table và mở kết quả ở Cards. Xác minh vị trí bộ chọn trên desktop và màn hình rộng 390 px, 320 px. |
| Hồi quy | 10/10 đạt. Kiểm tra danh sách bốn agent, cuộn cuối trang, đổi chế độ, xem lại kết quả. |
| Bản chạy độc lập | Industry Radar có 13 nút. Nhấn Enter trên nút agent để xem 5 quan hệ. Viền chọn bám theo hình tròn của nút. Đã chạy từ Cards và mở lại kết quả từ Table. Không phát sinh yêu cầu API. |

Bằng chứng nằm ở `evidence/3c59f589a91e32cfc742606bde06761775c2ffe7/` trên VM. Các lượt thử dùng mẫu tổng hợp.

## Trang giới thiệu AI agent · trước khi hợp nhất PR #1

- Nhánh tách từ `1e7d403`. Trang chủ công khai dùng [landing kit](../frontend/landing-kit/README.md). Trang đăng nhập và trang chủ của bản riêng giữ tour văn phòng cũ.
- Đã rà soát thay đổi mã nguồn và đường dẫn tài nguyên. Bổ sung Playwright cho hai ngôn ngữ, màn hình nhỏ, thao tác bàn phím, phương án dự phòng khi thiếu WebGL và luồng **View workflow → Prompt → Yes, preview → Workflow**.
- Tại thời điểm mở PR, nhánh tính năng chưa chạy kiểm thử trên máy chủ. Kết quả sau khi hợp nhất vào `main` nằm ở mục nghiệm thu trang giới thiệu song ngữ.

## LangGraph Factory · Canvas, Graph và 40 tình huống · 21/12/2026

Bản [1e7d403](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/1e7d403) chạy trên `phuoc-web-vm`, Compose project `atoms-staging`. Có 9 dịch vụ hoạt động. Kiểm tra qua socket nội bộ. Giữ nguyên bản công khai và console riêng.

[Đặc tả kỹ thuật](langgraph-factory.md) · [Hướng dẫn truy cập](runbooks/sovereign.md) · [40 câu hỏi và kết quả từng câu](benchmarks/ablation.md) · [JSON gốc](benchmarks/ablation-1e7d403.json) · [Mã phép thử](../backend/tests/sovereign/test_ablation.py)

### Giao diện đã kiểm tra

- **Canvas.** Dùng lại kiểu hiển thị Industry Radar. Ô skill vuông với tên và chú thích dưới biểu tượng. Agent là khối ngang, có cổng hình thoi nối nét đứt đến Decision Model lấy từ Kai. Nút mô hình chỉ hiển thị phiên bản. Chọn nút để mở cấu hình bước liên quan. Document Checklist giữ 6 bước và 7 cạnh thực thi.
- **Graph.** Nền Light mode có màu `#fff` và không có ảnh nền. Đổi theme chung giữ nguyên nút đang xét. Đã kiểm tra kéo nút, thu phóng, chọn bằng bàn phím, tìm kiếm, quan hệ trực tiếp, độ sâu và tác động khi thu hồi.
- **Mobile.** Lần đầu ở 390 × 844 có ô nhỏ hơn giới hạn 85 px. Sau khi giảm diện tích cấu hình và đổi danh sách bản sao thành ô chọn, cả sáu bước nằm trong Canvas, mỗi bước rộng ít nhất 85 px. Giao diện desktop được kiểm tra ở 1440 × 900.

Chứng từ · Sau khi thử · Điện thoại · Tracker · Nudger · Web Monitor

Graph nền trắng · Nền tối · Quan hệ · Graph trên điện thoại

### Ablation A · 32 câu có một tool mục tiêu

| Cách tìm | Recall@5 | Workflow qua thử | Trích dẫn đúng | p95 |
| --- | ---: | ---: | ---: | ---: |
| SQL và từ khóa | 25/32 | 25/32 | 25/32 | 21,50 ms |
| Thêm vector | 30/32 | 30/32 | 30/32 | 25,23 ms |
| Thêm KG | 32/32 | 32/32 | 32/32 | 66,06 ms |
| GraphRAG | 32/32 | 32/32 | 32/32 | 62,37 ms |

| Nhóm | SQL và từ khóa | Thêm vector | Thêm KG | GraphRAG |
| --- | ---: | ---: | ---: | ---: |
| Khách hàng · cơ bản | 6/8 | 8/8 | 8/8 | 8/8 |
| Khách hàng · trung bình | 6/8 | 8/8 | 8/8 | 8/8 |
| Nhân viên · cơ bản | 7/8 | 8/8 | 8/8 | 8/8 |
| Nhân viên · trung bình | 6/8 | 6/8 | 8/8 | 8/8 |

Lần đầu ở [0b4336a](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/0b4336a), Recall@5 lần lượt đạt 25, 28, 28 và 28 trên 32 câu. Đã dùng lại tập ID hợp lệ trong cùng truy vấn SQL, mở rộng từ vựng chứng từ cho vector và cộng điểm cho tool duy nhất mà skill yêu cầu. Hai câu EM01 và EM03 được cải thiện ở bước KG. **Bộ A đã dùng để điều chỉnh tìm kiếm**, vì vậy kết quả trên bộ này không ước lượng độ chính xác với người dùng mới.

### Ablation B · 8 câu cần đồng thời hai tool

Bổ sung sau khi hoàn tất điều chỉnh trên bộ A. Bốn câu của khách hàng và bốn câu của nhân viên. Mỗi câu có thể tìm được 0, 1 hoặc 2 tool trong cùng năm kết quả.

| Cách tìm | Recall@5 theo tool | Đủ cả hai | Workflow qua thử | Trích dẫn đúng | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| SQL và từ khóa | 11/16 | 3/8 | 3/8 | 3/8 | 28,84 ms |
| Thêm vector | 13/16 | 5/8 | 5/8 | 5/8 | 31,22 ms |
| Thêm KG | 13/16 | 5/8 | 5/8 | 5/8 | 81,63 ms |
| GraphRAG | 13/16 | 5/8 | 5/8 | 5/8 | 102,33 ms |

**Ba ca thiếu ở cả vector, KG và GraphRAG** gồm CX02 có kiểm hồ sơ nhưng thiếu OCR, CX03 có bản tin nhưng thiếu Gmail khi người dùng yêu cầu bỏ Telegram, EX01 có skill rủi ro nhưng thiếu tool đúng phiên bản. Không coi skill trùng chức năng là bằng chứng tìm thấy tool. Xem [chi tiết và top 5](benchmarks/ablation.md).

GraphRAG không tăng số câu tìm đủ tool so với KG trong hai bộ này. Chênh lệch p95 cỡ vài mili giây giữa hai mode trên bộ A chưa đủ để kết luận mode nào nhanh hơn. Bộ B cho thấy cần đo riêng yêu cầu ghép công cụ và điều kiện phủ định.

### Phương pháp và giới hạn

1. Dữ liệu tổng hợp tiếng Việt và tiếng Anh. Hai phạm vi PostgreSQL độc lập cùng nạp bốn workflow, danh mục và kết quả mẫu. Sau lọc quyền, khách hàng thấy 216 nút, 243 cạnh. Nhân viên thấy 273 nút, 370 cạnh. Mỗi phạm vi xác nhận 201 lần đọc Neo4j gồm lần kiểm tra đầu, lượt làm nóng và lượt đo. Không dùng fallback trong phép đo.
2. **Recall@5** đếm ID `Tool:<tên>@<phiên bản>` cần thiết có trong 5 kết quả đầu thuộc mọi loại thực thể. Mẫu số là số tool mục tiêu của từng câu cộng lại. Mỗi câu chỉ tính một lần. Thứ tự top 5 phải ổn định qua bốn vòng.
3. **Workflow qua thử** yêu cầu đủ tool, phân loại đúng ý định, biên dịch từ cấu hình rút ra từ câu hỏi, khóa đúng tool, đủ quyền, đúng quyết định trên dòng chỉ định và qua toàn bộ sandbox của họ workflow. **Trích dẫn đúng** yêu cầu đủ tool và đúng tập mã nguồn, phiên bản, khóa bản ghi và vị trí của dòng kết quả. Câu trượt truy xuất tính 0 ở cả hai cột. Đây là trích dẫn của kết quả workflow, không đo độ đúng của câu trả lời do LLM sinh.
4. **p95** dùng thứ hạng gần nhất trên thời gian gọi hàm tìm kiếm trong tiến trình, gồm truy vấn DB và duyệt đồ thị nếu có. Một lượt làm nóng mỗi cặp câu và mode, bốn vòng đo luân phiên thứ tự. Bộ A có 128 mẫu mỗi mode, bộ B có 32. Loại thời gian nạp corpus, sandbox, HTTP và render. Chi phí mô hình 0 USD. Các lượt đo chạy tuần tự trên VM dùng chung.
5. Kiểm thử trực tiếp **40/40** câu qua quyết định và trích dẫn khi bỏ điều kiện tìm kiếm. Phép đo có điều kiện tìm kiếm dùng các workflow đã đăng ký, không sinh workflow tự do. Atlas trong ứng dụng vẫn tra `hybrid` theo tiêu đề với giới hạn 3 để gợi ý nguồn. Bốn mode top 5 là đối chứng ngoại tuyến. Tài khoản trình duyệt staging là tài khoản demo dùng chung.

### Kiểm thử và triển khai

| Hạng mục | Kết quả |
| --- | --- |
| Backend | Ruff đạt, 166 kiểm thử đạt trong 14,34 s, gồm 15 hợp đồng AI. Kiểm thêm sai phiên bản, sai vị trí và trường hợp cần từ chối dẫn nguồn. |
| Frontend | ESLint, TypeScript và Vite đạt. 56 kiểm thử trong 13 tệp đạt. |
| Playwright Enterprise | 5/5 đạt trong 59,7 s. Kiểm tra UI, sửa bản nháp, sandbox, duyệt, áp dụng, lịch, bàn giao và tách phiếu duyệt. |
| Hồi quy | 10/10 đạt trong 54,2 s. So với 24 ảnh console riêng, 5 ảnh trùng từng pixel và 19 ảnh khác. Đây là phép so sánh hình ảnh, không coi 19 ảnh khác là đạt kiểm tra trùng khớp. |
| Phạm vi | Dữ liệu FIXTURE. Không gọi model API, không gửi thư ngoài, không kết nối ngân hàng. Kiểm tra không tìm thấy khóa gateway trong Git, web bundle, log staging và bằng chứng của revision. |

Để tái lập, dùng [runbook](runbooks/sovereign.md) và chạy `bash scripts/vnpt-gcp sovereign-ablation` sau build cùng cây Git trên VM. Nhật ký gốc ở `evidence/2eaf76dadccd18d0f66b324c1f2bee09a32ef242/`. SHA-256 của `ablation.json` là `095dbad090e85bc18a4c549805cb30c90808504ffcad21b68bce637849c9133f`.

## Studio Enterprise · 21/12/2026

Bản [26caf00](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/26caf00) chạy trên Google Cloud trong stack riêng `atoms-staging` của `phuoc-web-vm`. Mã nguồn được lấy qua GitHub main. Toàn bộ build, test, render và kiểm tra database chạy trên máy chủ. Máy phát triển dùng để sửa mã, quản lý Git, chuyển tệp đã duyệt và xem ảnh. Bản công khai và console riêng vẫn giữ nguyên image và lưu lượng ban đầu.

[Hướng dẫn truy cập, migration và rollback](runbooks/sovereign.md) · [Mô hình quyết định và ca kiểm thử](sovereign-execution.md) · [Kế hoạch triển khai và hợp đồng API](../contracts/sovereign.md)

### Giao diện

Toàn cảnh đồ thị · Nền sáng · Quan hệ của risk.read@2 · Tác động thu hồi · Graph mobile

Canvas Web Monitor · Nhánh đã thử · Canvas mobile · Bằng chứng P-024 · Duyệt nháp · Activity

### Kiểm tra chi tiết bản 26caf00

| Phạm vi | Kết quả thực tế trên VM |
| --- | --- |
| Backend | Ruff sạch. 121 kiểm thử đạt trong 19,65 s. Gồm 15 hợp đồng AI, 10 danh mục, 34 quyết định và compiler, 44 thực thi, 5 Factory, 5 kho tri thức, 8 Runtime. 15 kiểm thử hợp đồng đã tính trong tổng. |
| Frontend | ESLint, TypeScript, Vite và 56 kiểm thử trong 13 tệp đạt. Đã dựng image Studio riêng. |
| Luồng trình duyệt | 5/5 đạt trong 55,1 s. Canvas chứng từ với 6 node và 7 cạnh, Web Monitor, cặp Procurement, Graph, sao chép skill. Kiểm tra trạng thái khi thử, sửa bằng lời và thủ công, lịch, rollback, thu gọn Agents, kéo, click, thu phóng, bàn phím, lọc, vùng lân cận và hai nền màu. |
| Neo4j | Backfill 97 mục chỉ mục, 519 nút, 1.307 cạnh, 0 mục chờ tại lúc khởi động. Global Graph chụp từ NEO4J có 36 nút trên desktop và 12 nút trên mobile. Chọn risk.read@2 cho thấy 17 quan hệ và 37 phần tử chịu ảnh hưởng tại thời điểm chụp. |
| Phân quyền | Hai yêu cầu xác nhận cạnh tranh chỉ có một giao dịch thành công. Bản nháp cũ trả 412. Bản chưa thử bị từ chối. Scope khác không đọc được sự kiện, checkpoint, record, cạnh, kết quả tìm kiếm và tệp. |
| An toàn | P-024 chuyển từ RA-024@5 sang @6 trước khi duyệt hoặc gửi đều chặn phiếu cũ. Thu hồi risk.read@2 có hiệu lực khi Neo4j chưa đồng bộ. Hai lần duyệt chỉ tạo một lệnh. Mất xác nhận giữ DELIVERY_UNKNOWN. Tắt LLM chặn cả skill con, dự phòng và bàn kế. |
| Lập lịch và phục hồi | Scheduler tạo run `c2926f9f-2e7f-41dc-9d29-e65a3ae8a393` trong 36 ms. Sau restart, phiên `6ce08f62-5fb8-4b2f-8a10-29d6def9b145` tiếp tục đến PROPOSE v2. Worker tiếp nhận phiếu `c31ba28d-baad-41b8-9682-4d405f222ed8` một lần, cố duyệt lại nhận 409. |

Các lượt kiểm thử UI cuối dùng FIXTURE cho dữ liệu vào, không gọi mô hình và không phát sinh chi phí mô hình. Nhật ký `sovereign-test.txt` ghi kết quả theo tên từng test. Các lượt chạy runtime có trong `sovereign-qa.txt` và các bản ghi có phạm vi của PostgreSQL.

| Lượt chạy | Run ID | Kết quả | Thời gian |
| --- | --- | --- | ---: |
| Web | `6a02dc6c-f822-4c59-b122-eec6e79dbd6c` | OK | 63 ms |
| Web lặp | `b9b51456-12ab-489c-8f93-fb54dcd3ebb3` | NO_CHANGE | 136 ms |
| Web thiếu nguồn | `8bbd5b84-b4a9-48fc-b107-98bbc109ff76` | PARTIAL | 94 ms |
| Tracker độc lập | `5ce29089-085b-4d17-805c-86fcbe7d34af` | OK | 198 ms |
| Tracker có bàn giao | `34fd736b-ed42-473e-afbb-fe46b2fbb096` | OK | 187 ms |
| Nudger từ Tracker | `2fd4513e-e850-40de-9c38-9e3378604d58` | OK | 28 ms |

### Hồi quy và truy xuất tri thức

Cả 10 kiểm thử giao diện cũ đạt trong 51,2 s trên staging. So sánh 24 ảnh cùng kích thước với thư mục `49772b469aa47c363f044f17df3d92ac7180e6d7/private` cho thấy 5 ảnh trùng từng pixel và 19 ảnh khác. Ba ảnh trụ cột trùng khớp. Khác biệt lớn nhất ở hero 390 px là 30,784/255 do khung hình cảnh 3D. Mã landing không thay đổi. Đã xem riêng Agents trên mobile, thu gọn bàn Enterprise mặc định để thẻ cũ không bị che. Các khu vực thêm Graph, tra cứu, skill và hoạt động có thay đổi bố cục. Chênh lệch tuyệt đối trung bình của từng ảnh nằm trong `sovereign-compare.txt`.

Lượt `sovereign-knowledge` dùng cùng 4 truy vấn mẫu và top 5 cho mọi phương pháp. Đo p95 theo thứ hạng gần nhất, nên ở đây p95 bằng quan sát lớn nhất của mỗi nhóm. Độ chính xác yêu cầu tập tham chiếu đúng bằng đáp án và có vị trí nguồn. Mỗi câu truy vấn có một tool bắt buộc. Chi phí gọi mô hình ở cả bốn nhóm bằng 0.

| Cách tìm | Recall@5 | Workflow qua thử | Trích dẫn đúng | p95 |
| --- | ---: | ---: | ---: | ---: |
| SQL và từ khóa | 3/4 | 3/4 | 3/4 | 11,13 ms |
| Thêm vector | 4/4 | 4/4 | 4/4 | 10,71 ms |
| Thêm KG | 4/4 | 4/4 | 4/4 | 169,75 ms |
| GraphRAG | 4/4 | 4/4 | 4/4 | 95,97 ms |

Tập kiểm tra nhỏ này đo tính đúng của ví dụ. Chưa có cơ sở để suy rộng sang tải ngân hàng, tập đánh giá độc lập hoặc SLA. Ngoài gateway LIVE đã nêu, các lượt sau được chạy bằng fixture. Kiểm tra `sovereign-audit` của bản 26caf00 cũng không phát hiện khóa trong các phạm vi đã quét.

### Thử qua sản phẩm với model API

Ngày 21/12, Playwright trên VM đã bật LIVE cho Web Knowledge Monitor ở [e0b1767](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/e0b1767). Gateway gọi Responses API một lần với `Baseline D`, `store=false` và tối đa 100 token đầu ra. Mục tiêu tổng hợp cố định được diễn đạt lại trên thẻ persona. Mã đối chiếu đã băm `cc680506f1c196a1`, 4.430 ms, tổng 87 token. Nhà cung cấp không trả chi phí. Cùng mã xuất hiện trên các bước sau vì metadata được lưu cùng phiên. Các quyết định dùng quy tắc hoặc phân loại tại máy. Không chuyển khóa về máy người dùng.

| Ca chạy phiên bản e0b1767 | Run ID | Thời gian runtime | Quan sát |
| --- | --- | ---: | --- |
| Web mặc định | `928eb22c-e47f-41e9-956c-39a23557abfe` | 142 ms | OK, hai bản nháp độc lập |
| Web chạy lại | `2c2da745-6512-43d5-830c-75d25570dcea` | 54 ms | NO_CHANGE, không tạo nháp |
| Web mất nguồn B | `3ad4a435-7a89-4353-b165-0d78581ff1cf` | 65 ms | PARTIAL, giữ mốc trước |
| Tracker | `10113a25-bfad-48ec-9aec-c1c3fdff088f` | 210 ms | Bốn trạng thái, truy vết P-024 |
| Tracker có bàn giao | `142d7e86-68c3-4594-833d-ea8134d58c5c` | 163 ms | Chuyển năm trường của dòng chờ |
| Nudger | `0da9931e-cea3-4f22-908c-c15b89bc7057` | 26 ms | Một thư thử, sửa tạo phiếu mới |

Các run trên đọc nguồn mô phỏng. Số ms đo ở runtime của đồ thị trước bước lập chỉ mục, không bao gồm mạng trình duyệt. Job LIVE `d4bdd7dc-7a98-4616-b672-7e98b40d2255` tạo release `550a75c1-ffc9-4c5b-9fa2-ff38c35523e2`. Release Tracker `003626aa-2bb3-47f7-8198-cc747394383f` và Nudger `bc586947-15cd-4ad4-b38b-baca4e60bb4c` bật without an LLM. Cả 4 kịch bản UI của lần này thành công. Kiểm tra riêng không tìm thấy khóa trong tệp Git, bản phân phối web, log staging hay evidence của revision.

### Bằng chứng trên máy chủ

Thư mục `/srv/vnpt-agent-factory/evidence/<tree>/` dùng Git tree của bản được kiểm thử. Tên file log trùng tên tác vụ và đuôi `.txt`. Ảnh staging nằm trong `stage/`. Dữ liệu nhạy cảm, bản ghi thô và secret không được đưa vào Git.

| Revision | Git tree | Mục đích |
| --- | --- | --- |
| 09a082a | `7eef9cf39853611bb0c60d60966e03007cdc3a1a` | Kiểm thử nền, 15 backend, 51 frontend, 10 private và 3 HTTPS |
| e0b1767 | `18288fc0269deb097f48c7e753887d1e0df63b7c` | sovereign-live, sovereign-audit |
| 52d3629 | `699d64c50bccf5c252f8be2c8d52783205e4e147` | Scheduler, tiếp tục sau khởi động lại, so ảnh và benchmark |
| a572445 | `a006911781d3cb7861f5586a20e30f019c4fed70` | Graph tương tác và Canvas, 5 luồng giao diện |
| 26caf00 | `7d9b83c5f4d4c31482490d37adef0675d9345659` | Bản tinh chỉnh giao diện, kiểm thử chi tiết |

Tại 52d3629, scheduler dùng role riêng đã tạo run `645ff781-4eed-4323-9182-aa843500f3de` trong 39 ms. Sau khi API khởi động lại, job `e9326748-cd3f-43eb-8952-b9738fe53cf3` tiếp tục đúng phiên sang PROPOSE v2. Phiếu `6ea9398e-f648-4646-baac-256a3e4f7bca` được duyệt đúng một lần, lượt lặp trả 409 và worker ghi nhận biên nhận FIXTURE. Trong lúc API khởi động có phản hồi 502 tạm thời, bước kiểm tra chờ dịch vụ sẵn sàng rồi mới tiếp tục.

### Giới hạn đã biết

Nguồn RSS, hợp đồng, Risk, thư mục, email, các thao tác AI và kênh trả lời là fixture hoặc chưa cấp cấu hình LIVE. Messaging có điều kiện đồng ý và nhãn có cấu trúc trong adapter riêng. Không gửi ra ngoài, không ký, không phê duyệt nghiệp vụ. Phiên Learn ghi lại các bước do người dùng nhập. API staging dùng tài khoản mô phỏng sau SSH, chưa kiểm chứng SSO ngân hàng hay hệ thống nguồn thật. Bản dùng chung chỉ phục vụ thử nghiệm. Các mục nghiệm thu AI và Trade Finance cũ bên dưới thuộc các đợt triển khai riêng.

## Khôi phục hero và giảm zoom · 20/12/2026

Bản [60e807b](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/60e807b7cacb66f2436d4de1b276e947bb393225) trên ATOMS khôi phục hero gốc ở `e2cde21`. Khác biệt duy nhất trong mã ứng dụng là hệ số zoom tại Build, Office và Ship giảm từ 1 xuống 0,90. Camera trở về hệ số 1 trước khi bay qua thành phố. Bố cục, mô hình, chuyển động, ảnh tĩnh khi thiếu WebGL và camera trong workspace giữ nguyên như bản gốc.

[Ảnh Build](images/atoms-landing.png) chụp trên `phuoc-web-vm`. Trong `/srv/vnpt-agent-factory/evidence/49772b469aa47c363f044f17df3d92ac7180e6d7/tour/` có ảnh ba điểm dừng, hai đoạn chuyển, chiều cuộn ngược và khổ 390 × 844. Đã kiểm tra bằng Chromium với dữ liệu mẫu. Lint, build, 51 kiểm thử frontend, 10 kiểm thử nội bộ và 3 kiểm thử HTTPS công khai đều đạt. Chỉ cập nhật container web ở bản công khai.

## Hero toàn cảnh đã thay thế · 20/12/2026

Bản thử [fdf3bdf](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/fdf3bdfc3f19e3e84243c02a540f90fb198a207d) hiển thị toàn bộ dây chuyền, văn phòng tròn và kho giao hàng. Khi xoay mô hình, camera lùi nhẹ để giữ các góc sàn trong khung. [Ảnh của bản thử](https://github.com/PhuocDang2104/hongkong-agent-factory/blob/09f9483405c157f080e5cfae3e066fe90ad1aede/docs/visual-review.md).

Kiểm tra trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory`. Log, ảnh chụp và bản kết xuất WebP nằm trong `evidence/75ef1d035d68cefa3f6df4052f6be8c2cd41e4de/`. Dùng Chromium với Mesa và dữ liệu mô phỏng.

| Phạm vi | Kết quả |
| --- | --- |
| `test-web` | Lint, build và 51 kiểm thử đạt. Kiểm thử phép chiếu bao gồm sàn, mái và vách cong ở hai biên xoay và góc mặc định. |
| [Tour](../tests/e2e) và [dự phòng](../tests/e2e/workshop.spec.ts) | 4/4 đạt. Thử ba cảnh ở 1440 × 900, 1280 × 800, 1024 × 768, 844 × 390, 768 × 1024, 390 × 844 và 320 × 690. Kiểm tra xoay bằng bàn phím, về góc gốc, cuộn hai chiều, giảm chuyển động, kết xuất ba ảnh 1400 × 1000 và đăng nhập khi tắt WebGL ở 360 × 780. |
| `verify-private` | 10/10 đạt, bao gồm bốn trụ cột sau hero, giao diện tiếng Việt và tiếng Anh cùng các luồng trong workspace. |
| `web` và `smoke` | Chỉ cập nhật container web của bản demo. 3/3 kiểm thử qua HTTPS đạt. Trang chủ và cả ba tệp WebP trả HTTP 200. API và PostgreSQL công khai giữ nguyên. |

Các kích thước di động được mô phỏng bằng viewport của Chromium. Chưa đo tốc độ khung hình trên điện thoại thật hay kiểm tra Safari.

## Tài liệu nguyên lý sản phẩm · 20/12/2026

Đã bổ sung [Nguyên lý ATOMS](nguyen-ly-atoms.md) và liên kết từ README cùng đặc tả tổng. Đã đối chiếu luồng tạo phiên bản, thực thi tại bàn, chuyển kết quả giữa các agent và ví dụ `INV-72` với mã nguồn ở `204c79a` và [ca kiểm thử AI](../frontend/tests/atoms.test.ts). Ví dụ thay số hóa đơn là hướng dẫn tự thử. Đợt này chỉ thay đổi Markdown, không thay đổi ứng dụng hay chạy lại kiểm thử sản phẩm.

## Giao diện nhà máy và tên miền ATOMS · 20/12/2026

Mã ứng dụng trên GitHub ở commit [204c79a](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/204c79a82f598ad361719fa14a673afac0cac4ce). Hai image web được dựng từ cây `4a8465b733b02c15b9ea5e048f5d74d4ea9800a7`. Kết quả kiểm thử và ảnh gốc được lưu tại `/srv/vnpt-agent-factory/evidence/4a8465b733b02c15b9ea5e048f5d74d4ea9800a7/` trên `phuoc-web-vm`.

### Mã nguồn và vận hành

- Mã nguồn, `.git`, `frontend/`, `backend/` và `infra/` nằm trực tiếp tại `/srv/vnpt-agent-factory`. Đã xác nhận `git rev-parse --show-toplevel` đúng thư mục và cả `sources/` lẫn `deploy/checkout/` đều đã được gỡ. Các thư mục `deploy/`, `evidence/` và `qa/` dành cho trạng thái vận hành, bằng chứng và kiểm thử. Quy trình cập nhật tiếp tục dùng GitHub và [gcp-pull](../scripts/gcp-pull).
- Đã chuyển cấu hình Compose của cả hai môi trường về đường dẫn mới, kiểm tra tệp `infra/atomix/roles.sh` được gắn vào cả hai PostgreSQL. Mốc khởi tạo dữ liệu không đổi. Sau khi triển khai từ thư mục gốc, bản chỉnh giao diện dùng `vnpt-gcp web` để cập nhật riêng frontend công khai. Cả sáu container web, API và cơ sở dữ liệu đều healthy.
- Agents, Skills/Tools và tòa tháp trả HTTP 200, chứng chỉ TLS hợp lệ. Bản demo cũ qua miền phụ vẫn dùng cùng frontend để người dùng truy cập lịch sử tại origin cũ. API văn phòng ở cả hai địa chỉ trả 5 phòng, 10 nhân sự và 10 nhiệm vụ. Bản nội bộ dùng mạng và cơ sở dữ liệu riêng.

### Kiểm tra chức năng

| Phạm vi | Kết quả | Nội dung |
| --- | --- | --- |
| Frontend | 51/51 | ESLint, Vitest, TypeScript, Vite. Bản sao skill giữ chức năng, chạy quy tắc bổ sung và tuân thủ giới hạn mô hình. |
| API | 15/15 | Ruff và bộ kiểm thử hợp đồng AI với dữ liệu mẫu. |
| Chromium nội bộ | 10/10 | Duyệt danh mục chung, tạo và xóa bộ kỹ năng, sao chép OCR, chạy agent và xem lịch sử sau tải lại. Hai lối mở trợ lý dùng cùng lịch sử riêng. Có kiểm tra bàn phím, tiếng Việt, tiếng Anh và độ rộng 320–390 px. |
| Văn phòng 3D và Canvas | 4/4 | Tạo, chạy, di chuyển bàn, kiểm tra lịch sử và sửa workflow của agent tại bàn. Chọn Iris trong phòng Product giữ góc nhìn ở văn phòng và mở hồ sơ chỉ đọc. Không có nút Lobby. |
| Query và công cụ tải xuống | 5/5 | Phiên và phiên bản, lưu trữ cục bộ, kỹ năng trong Query, Chat Live, mô phỏng quyền tải tệp AI và đăng nhập trên điện thoại. |
| HTTPS công khai | 3/3 | Trang chủ, quy trình Zalo với phản hồi mẫu, đăng nhập, điều hướng văn phòng, Query và Canvas trên tên miền mới. Đường dẫn phiên nội bộ và API giọng nói, intent công khai trả 404 như cấu hình. |

Ảnh từ Chromium trên cloud gồm thẻ Agents, [hồ sơ 3D](images/factory-profile.png), [điện thoại](images/factory-profile-mobile.png), danh mục AI, chi tiết OCR và trợ lý cá nhân. Ảnh thẻ dùng ba phiên kiểm thử bổ sung để đối chiếu màu và biểu tượng. Trình duyệt mới có một mẫu Industry Radar. Các module AI trên demo dùng dữ liệu mô phỏng.

## Một checkout từ GitHub trên Google Cloud · 20/12/2026

- Đã đồng bộ commit `3902b7f` trên `main` từ GitHub tới `phuoc-web-vm`. [gcp-pull](../scripts/gcp-pull) chỉ chuyển phần lịch sử Git còn thiếu bằng bundle tạm, kiểm tra SHA-256 và cập nhật theo fast-forward. [vnpt-gcp](../scripts/vnpt-gcp) dùng trực tiếp `/srv/vnpt-agent-factory/deploy/checkout`, lấy mã cây từ Git, đối chiếu thay đổi bằng `git diff` và giữ khóa trong khi thao tác. Đã bỏ `gcp-sync` và cập nhật [runbook](runbooks/gcp.md).
- Đã build, chạy `private` và `deploy` từ checkout cố định. Cả hai PostgreSQL đọc tập lệnh khởi tạo từ `deploy/checkout/infra/atomix/roles.sh`. Hai volume `atoms-private_studio` và `vnpt-factory_studio` được giữ nguyên. Mỗi API trả về 5 phòng, 10 agent và 10 nhiệm vụ mẫu. Sáu container đều healthy.
- Trước khi xóa, đã xác minh không còn container gắn đường dẫn trong `sources/`. Nội dung 11 thư mục khớp với các cây Git trong lịch sử GitHub và 5 thư mục còn lại khớp với gói QA tương ứng. Đã xóa 16 thư mục snapshot và thư mục cha `sources/`, thu hồi 259.133.440 byte theo `du`. Giữ nguyên bằng chứng, các tệp nén QA, cấu hình, bí mật và dữ liệu. Không thao tác trên dịch vụ khác.
- Sau khi xóa, `verify-private` đạt 8/8 và `smoke` trên HTTPS đạt 3/3, gồm văn phòng 3D. Chạy lại `gcp-pull` khi GitHub không có thay đổi vẫn giữ đúng một checkout. Thư mục gốc trên máy chủ chỉ còn `deploy/`, `evidence/` và `qa/`.

## ATOMS Sovereign · 20/12/2026

[Đặc tả ATOMS](../ATOMS.md) · [Giao diện và kiến trúc BFSI](ATOMS-Hong-Kong.pdf) · [Triển khai nội bộ](runbooks/gcp.md)

### Bản phát hành

- Đã đẩy nhánh `main` lên [repo riêng](https://github.com/PhuocDang2104/hongkong-agent-factory) và đồng bộ trên `phuoc-web-vm` bằng `scripts/gcp-pull`. Bản chạy dùng commit [d408291](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/d40829117ec9eec225890b7eb9d1d10139263131), mã cây `d6288531c275ab0390e1b5deb7d0bc4d2907c657`. Các thay đổi sau mốc đó chỉ bổ sung tài liệu và ảnh nghiệm thu ngoài ngữ cảnh build.
- Đã build và cập nhật web, FastAPI và PostgreSQL 16 bằng `scripts/vnpt-gcp`. Cả sáu container của `vnpt-factory` và `atoms-private` đều healthy. Mỗi bản trả đúng 5 phòng, 10 agent, 10 nhiệm vụ mẫu. Mạng ứng dụng, mạng dữ liệu, volume và bí mật được tách theo dự án. Bản công khai qua Caddy chỉ công bố web ở `127.0.0.1:8103`. Bản nội bộ không công bố cổng container, truy cập qua `deploy/private/run/web.sock`.
- Hai bản cùng VM trong VPC mặc định của Google Cloud. Chưa tạo VPC chuyên biệt cho ngân hàng. Không cập nhật trang Atomix, không triển khai console Trade Finance, không dùng dữ liệu khách hàng, không kết nối ngân hàng hay gửi tin thật. Cả hai bản đều trả 404 tại `/api/v1/session` và các đường dẫn intent, OCR và STT. Messaging từ xa chỉ được thử với phản hồi giả lập.

### Kiểm thử và bằng chứng

| Hạng mục | Kết quả |
| --- | --- |
| Backend | Ruff đạt. 35/35 kiểm thử đơn vị và hợp đồng đạt, trong đó có 15 ca AI. Một cảnh báo Authlib về API HTTPX cũ trong phụ thuộc. Chưa chạy lại bộ tích hợp PostgreSQL và duyệt đồng thời của console riêng trong đợt này |
| Frontend | ESLint, TypeScript và 49/49 kiểm thử Vitest đạt. Đã dựng phiên bản standalone, web có API và web nội bộ |
| Bản nội bộ | 8/8 ca Playwright đạt. Kiểm tra điều hướng, lịch sử, bộ kỹ năng, quyền đồng ý phân loại, từ chối phản hồi thừa trường, bản nháp Query, chặn đường ra dịch vụ, bàn phím và màn hình hẹp |
| Demo HTTPS | 3/3 ca đạt. Kiểm tra tên, bốn trụ cột ngay sau hero, đổi ngôn ngữ, 320 và 390 px, lưu bộ AI, chọn kênh Zalo và Telegram, chỉnh nháp và chạy thử. Kiểm tra lộ trình 3D, dữ liệu văn phòng và đăng xuất bằng Chromium, Xvfb, Mesa |
| Hồi quy web | 6/6 ca Playwright đạt trong `workflows.spec.ts` và `workshop.spec.ts`. Kiểm tra chọn bàn, tạo công cụ và tải HTML, thêm kỹ năng, Chat Live, trình duyệt di động không WebGL và xác nhận tệp mẫu |
| Tài liệu | [ATOMS.md](../ATOMS.md) có 9 mục, 17 bảng, 3 ảnh web và 4 sơ đồ được dựng thử bằng Mermaid trong Chromium. Đã đối chiếu 65 liên kết và điểm neo nội bộ. Các URL của web demo được kiểm tra đều trả HTTP 200 |
| PDF | 21 trang, 21 dấu trang và 43 liên kết. Đã kiểm tra ảnh từng trang ở dạng tổng quan, các trang mới ở kích thước đầy đủ, tràn bố cục và trích xuất tiếng Việt. SHA-256 `b43e2a04f1ae1c85fce17da0e6585af20aca70e59c3cd7132bba8d92c0d2845b` |

Bằng chứng gốc nằm dưới `/srv/vnpt-agent-factory/evidence/<mã cây>`. Ảnh [trang chủ](images/atoms-landing.png), thư viện AI trước khi gộp và luồng phản hồi lấy từ lần kiểm tra `9f2095b`. Bản `d408291` chỉ sửa cách đóng gói, khởi động và kiểm tra môi trường tại chỗ, giữ nguyên mã giao diện. Các thiết kế Electron và phần giao diện ngân hàng đề xuất trong PDF chưa được triển khai. Các liên kết tới thư mục `evidence/` từ các đợt trước chỉ có trên máy lưu bằng chứng.

### Gói cài tại chỗ

- Lần cài đầu trên volume trống phát hiện quyền đọc tệp khởi tạo PostgreSQL bị thu hẹp khi sao chép bằng `umask 077`. Đã sửa quyền của riêng tập lệnh không chứa bí mật khi đóng gói và giải nén. Bổ sung bước `verify-package` cài bằng gói thật trên dự án Compose tạm, sau đó chạy lại với cùng volume. Cả hai lần đều đạt. Đã thu hồi container, mạng và volume tạm sau kiểm tra.
- [Gói thử Linux x86_64](https://github.com/PhuocDang2104/hongkong-agent-factory/releases/tag/atoms-on-prem-d408291) có tên `ATOMS-on-prem-linux-amd64.tar.gz`, kích thước 172.692.125 byte. Đã kiểm tra ba image, manifest và tổng kiểm của bản trên VM và bản tải về máy làm việc. Chưa vận hành tại ngân hàng.

```text
c1602b33684e0068e0e69724f503c1a09457db30990033b490ffcd2b502da6aa  ATOMS-on-prem-linux-amd64.tar.gz
```

## Hồ sơ sản phẩm BFSI · 19/12/2026

- Đã tạo `docs/ATOMS-Hong-Kong.pdf` trên `phuoc-web-vm` trong `/srv/vnpt-agent-factory/qa/bfsi-report`. Ảnh giao diện lấy từ bộ nghiệm thu của bản web `fae8ea6`. Quy trình chín bước, bốn hồ sơ và chứng từ đến muộn được đối chiếu với `fixtures/trade_hk` và mã nguồn `0e6d284`.
- Chromium xuất 19 trang và không báo tràn bố cục. Đã rà soát ảnh kết xuất, kiểm tra trích xuất tiếng Việt, 19 dấu trang và 39 liên kết, gồm 26 liên kết nội bộ. Sáu đường dẫn demo khác nhau đều trả HTTP 200. Bản sao trên máy làm việc trùng SHA-256 với bản trên VM, `1c5b2961df0ebbcccf7f4a69c293ef6b652ef6504a8576b55f99f1c8719043ad`.
- Các giao diện BFSI tiếng Việt và Electron là thiết kế đề xuất. Console riêng được mô tả theo mã và kịch bản kiểm thử, chưa chạy lại trong đợt làm PDF. Đã xác nhận trạng thái STT và OCR đều tắt trên web công khai. Không thay đổi ứng dụng hay triển khai dịch vụ.

## Sảnh AI, trợ lý cá nhân, Skills/Tools và Archive · 19/12/2026

- Đã triển khai web `fae8ea6` trên `phuoc-web-vm`, cây Git `1bd8b54c84e58b70f09e7ca9db7da5cf67f9f812`. Lệnh `vnpt-gcp web` chỉ thay container web của AI Agent Factory. API, PostgreSQL, console riêng và trang ATOMIX giữ nguyên.
- Đường nét của hai logo được dựng lại thành SVG theo hình tham chiếu. Mô hình 3D là bản minh họa theo ảnh. Đã kiểm tra biển tên cong chữ nổi, năm cờ Việt Nam, bóng của mái hiên, kính xanh phản chiếu, cây và vách tròn tầng Agents. Đã chụp lại ba ảnh dự phòng khi không có WebGL.
- Lobby giữ góc máy trước sảnh. Chromium trên VM đã kiểm tra chuyển sang Tower rồi quay lại, trên màn hình máy tính và kiểm tra bố cục ở 390 × 844, 320 × 690. Bộ dựng hình là Mesa llvmpipe, chưa đo trên GPU điện thoại thật.
- Đã đạt Ruff, 11 kiểm thử gateway giả lập, ESLint, 46 kiểm thử Vitest, TypeScript và cả hai bản dựng web độc lập và có API. Năm kịch bản Playwright mới đạt trên bản dựng thử trong mạng riêng. Các kịch bản kiểm tra sảnh, hai nút mở trợ lý dùng chung lịch sử riêng, giữ bản nháp và phiên tạo agent, tạo và sửa kỹ năng, lưu bộ, đưa vào Query, đổi tab Archive, bàn phím, tiếng Việt và tiếng Anh, chế độ tối và màn hình nhỏ.
- Bản công khai đã qua kiểm tra Playwright trên HTTPS từ trang giới thiệu, đăng nhập demo và văn phòng 3D đến tạo workflow, thêm skill và đăng xuất. Đường dẫn trực tiếp Lobby, Skills/Tools và Archive đều trả HTTP 200.
- Sáu kiểm thử hồi quy trong `workflows.spec.ts` và `workshop.spec.ts` đều đạt, gồm chuyển giữa workflow và 3D, công cụ HTML ngoại tuyến, tái sử dụng skill, ảnh dự phòng trên điện thoại, Chat Live và bước duyệt nội dung nhận dạng giả lập. Tổng cộng 12 kịch bản trình duyệt trên bản phát hành này.
- Ảnh và log nằm trong thư mục trên VM `/srv/vnpt-agent-factory/evidence/1bd8b54c84e58b70f09e7ca9db7da5cf67f9f812`. Bản sao các ảnh chính trên máy làm việc ở `evidence/1bd8b54/` nằm ngoài Git. Trợ lý cá nhân dùng quy tắc cục bộ với dữ liệu mẫu, lịch sử lưu trong trình duyệt. Chưa bật dịch vụ AI thật.

## Hong Kong · No-Code Agent Studio · 19/12/2026

- Đã sao chép 375 tệp do Git quản lý từ cây làm việc `AI_Factory_HongkongBank`. Bản nhập đầu tiên là `69e34ed`, không có lịch sử, remote, khóa hay thư mục phụ thuộc của dự án cũ. Bản sao giữ phần ghi chú chưa commit trong tệp nghiệm thu gốc.
- ATOMS Tower chạy trên Google Cloud với web, API công khai và PostgreSQL tách riêng. Phiên bản `d77cefb` có 5 phòng, 10 nhân vật, 10 nhiệm vụ và 15 bàn mỗi khu Agents. Bản `80cd363` chỉ thay web và tài liệu vận hành, dùng lại API cùng cơ sở dữ liệu đã được kiểm tra.
- Mô hình Three.js dựa trên ảnh, không có số đo kiến trúc chính thức. Thân tháp và hai tầng dùng chung bán kính 18,4 m, chiều cao tầng 4,25 m và 96 nhịp kính. Chế độ Standard dùng ảnh môi trường HDR. Enhanced bổ sung phản xạ từ các bề mặt trong khung hình. Ảnh dự phòng cho ba chương Build, Office và Ship được chụp lại trên VM.
- Đã đạt ESLint, TypeScript, 38 kiểm thử Vitest, build độc lập và build có API. Ruff và 11 kiểm thử gateway chạy trong Docker không có mạng. Proxy thử riêng trả trạng thái tắt khi không có thông tin dịch vụ và từ chối yêu cầu khác nguồn.
- Chromium trên Google Cloud đã qua luồng HTTPS từ trang chủ, đăng nhập demo đến văn phòng, dữ liệu phòng ban, tạo workflow và đăng xuất. Bốn kịch bản bổ sung đạt ở bản `d77cefb` gồm di chuyển bàn và lưu qua tải lại, camera và các phòng ở cả hai chế độ hình ảnh, kiểm tra API chỉ đọc, duyệt văn bản nhận dạng giả lập trên màn hình 375 px. Đã thử chuyển động từ sảnh đến toàn cảnh, nhấp thân tháp vào văn phòng và màn hình 390 × 844. Chưa đo FPS trên GPU thiết bị thực hoặc chạy toàn bộ kiểm thử Trade Finance.
- Bản `80cd363` đã qua kiểm thử HTTPS sau khi sửa sảnh và phản chiếu. Ảnh nằm trong `evidence/80cd363` trên máy làm việc, ngoài Git. Kiểm tra lần cuối cho thấy AI Agent Factory, API văn phòng, ATOMIX và trang sức khỏe PHUOC OS đều trả HTTP 200.
- Đội sẽ tích hợp các dịch vụ AI tools sau. Speech và Document AI hiện tắt trên bản demo công khai. Cần đối chiếu trường kết quả OCR với gói của đội. GoMeet hiện mở cổng họp ngoài. [Cấu hình và cách kiểm tra](model-providers.md).

# Hồ sơ nghiệm thu lịch sử của ATOMIX

## Chuyển cảnh và giới thiệu Product · 18/12/2026

Đầu robot thu nhỏ còn khoảng 49% kích thước cũ, nằm gọn trên con lăn. Camera đi theo hai đường cong qua ba cảnh và dừng hẳn khi người dùng ngừng cuộn. Gợi ý cuộn biến mất sau lần cuộn đầu tiên trong lượt xem trang. Sau Ship, vòng tròn mở từ giữa màn hình, tiêu đề Product hiện theo hai dòng rồi các thẻ đi vào khung hình. Chế độ giảm chuyển động bỏ qua đoạn chuyển này.

Trên Google Cloud, ESLint, TypeScript, build độc lập và 37 kiểm thử đơn vị đã đạt. Chromium đã kiểm tra vòng tròn ở chiều rộng 320, 390 và 1100 px, điều hướng hai chiều qua các cảnh 3D, liên kết Product và trường hợp điện thoại tắt WebGL. Nút See workflow giữ nguyên vị trí khi đổi cảnh ở 960 × 625 px. Các bước mô phỏng 30, 60 và 120 Hz kiểm tra chuyển động camera. Chưa đo FPS trên GPU thiết bị thật.

## Dây chuyền trong xưởng và sân xuất hàng · 18/12/2026

Xưởng ATOMIX và tháp văn phòng cách nhau hai lô đất, với một tòa nhà ở giữa. Camera bắt đầu bên trong xưởng, lùi qua cửa mở, bay tới văn phòng rồi quay về sân xuất hàng của xưởng. Ba cửa xuất hàng, xe tải và đầu robot trên băng chuyền dùng các bộ phận 3D trong repo. Cảnh đóng gói minh họa việc giao agent.

Trên Google Cloud, ESLint, TypeScript, build độc lập và 35 kiểm thử đơn vị đã đạt. Chromium đã kiểm tra cuộn tới và lui qua ba cảnh, ảnh ở kích thước máy tính và điện thoại, cùng 3.603 mẫu vị trí camera với ba góc xoay. Nút cuộn nằm giữa theo chiều ngang, độ mờ thay đổi từ 1 về 0 rồi về 1. Chế độ giảm chuyển động giữ nút tĩnh. Kiểm thử điện thoại khi tắt WebGL đã đạt. Hai ảnh dự phòng Build và Ship được cập nhật từ cảnh 3D. Chưa đo tốc độ khung hình trên GPU thiết bị thật.

## Hành trình 3D qua thành phố · 18/12/2026

Hero dùng chung mô hình khu phố, tòa tháp, nội thất và vật liệu với Building. Xưởng lắp ráp nằm trên lô đất phía tây. Camera lùi ra ngoài, bay qua thành phố, đi vào tầng văn phòng qua cửa kính rồi hạ xuống khu xuất hàng. Khi cuộn tiếp, hero thu lại và nội dung Product hiện theo từng phần.

Google Cloud đã chạy ESLint, TypeScript, build độc lập và 34 kiểm thử đơn vị thành công. Đã kiểm tra các góc máy trong Chromium, gồm cửa xưởng, toàn cảnh, phòng làm việc, xe tải, phần Product và cảnh đầu trên điện thoại. Ảnh tĩnh dự phòng được dựng lại từ ba cảnh. Chưa đo tốc độ khung hình trên thiết bị thực.

## Build, Office và Ship · 18/12/2026

Chromium trên Google Cloud đã hiển thị dây chuyền lắp ráp, văn phòng cao ốc với ba worker gõ phím và trạm đóng gói có xe giao hàng. Ba ảnh dự phòng được dựng từ các cảnh mới. Trên màn hình 320 px, thanh điều hướng hiển thị avatar Builder và nút Log out, không tràn ngang. Đăng xuất đưa người dùng về trang chủ với liên kết Log in. Đây là phiên demo, việc giao agent được minh họa bằng chuyển động 3D.

## Trang chủ 3D, đăng nhập demo và Chat Live · 18/12/2026

Trang chủ có ba cảnh Build, Refine và Run. Mỗi cảnh có ảnh dự phòng dựng từ cùng mô hình 3D. Mỗi phòng ban dùng một loài vật. Mười worker có màu lông riêng, gồm ba mèo của Software Engineering. Avatar và nhân vật 3D dùng chung thiết kế.

Trên Google Cloud, ESLint, TypeScript, build độc lập và 34 kiểm thử đơn vị đã qua. Chromium đã kiểm tra giao diện từ 320 đến 1440 px, đăng nhập, đăng xuất, liên kết trên điện thoại, điều hướng 3D, đổi phòng ban, thao tác bàn và mở workflow của agent. Hai kịch bản bổ sung đã qua với WebGL hoặc giọng nói bị tắt và với giọng nói mô phỏng. Câu tạm chỉ hiện trên màn hình. Câu hoàn chỉnh tạo được Expense tracker. Trợ lý của workflow đã thêm bước giới hạn hai kết quả. Chuyển phiên, từ chối quyền micro và nhận kết quả trễ sau khi đóng đều được kiểm tra.

Bản độc lập qua 9 kịch bản Chromium. Bản triển khai `fcd55ef` trên ATOMIX qua 4 kịch bản HTTPS, gồm API, hành trình từ trang chủ tới Query, điện thoại thiếu WebGL và giọng nói mô phỏng. Kịch bản mô phỏng dùng hàm Playwright để tuân thủ CSP hiện hành. Trang chủ và đăng nhập trả đúng nội dung của container web. API trả về 5 phòng ban, 10 worker và 10 nhiệm vụ.

Đăng nhập mẫu chỉ thay đổi trạng thái của tab. Workspace vẫn mở cho khách. Chat Live dùng khả năng nhận và đọc giọng nói của trình duyệt, có thể cần dịch vụ trực tuyến. Chưa tích hợp API STT/TTS riêng hoặc kiểm tra bằng micro vật lý. Chưa đo hiệu năng trên GPU thiết bị người dùng.

## Query, Skills và tầng Agents · 18/12/2026

Query mới chỉ hỏi “What would you like to automate?”. Factory chọn bước xử lý theo mục tiêu và skill đã chọn. Người dùng có thể yêu cầu chỉ dùng quy tắc. Canvas cho phép tìm, xem mô tả và ghép các bước xử lý văn bản thành skill dùng lại. Workers có 10 linh vật tương ứng với 10 nhiệm vụ trong 5 phòng ban. Tầng Agents có 15 chỗ mỗi khu. Người dùng có thể di chuyển, đổi bàn và xem Company DB hoặc Runtime.

Trên Google Cloud, ESLint, TypeScript, build frontend độc lập và 34 kiểm thử đơn vị đã qua. Bảy kịch bản Chromium đã qua trong các lượt kiểm tra bằng Mesa, gồm tạo và tải phiên bản, tái sử dụng skill, xem các phòng, điều hướng bàn phím, kết nối node, chạy theo lịch, xem hai cụm máy chủ và lưu bàn sau khi tải lại. Đã thử thêm 16 phiên giả lập, đổi chỗ hai agent, chuyển khu và kiểm tra giao diện điện thoại 390 × 844 ở cả hai chế độ màu.

Mô hình và nguồn tin dùng dữ liệu mô phỏng. Company DB chỉ hiện dữ liệu văn phòng công khai. Runtime, skill, vị trí bàn và lịch chạy dùng bộ nhớ trình duyệt. Kiểm thử bằng Mesa chưa đo hiệu năng GPU trên thiết bị người dùng.

## Agentic Factory · Agents và Workers · 17/12/2026

Query mở trên trang hiện tại. Khi người dùng gửi yêu cầu, Canvas hiển thị workflow cạnh Query. Agents có danh sách thẻ đầu vào, đầu ra và tầng 3D dùng chung dữ liệu bàn. Mỗi khu có 12 bàn. Worker chạy các bước theo quy tắc. Trình chỉnh sửa, xuất bản và thực thi đều từ chối node mô hình ngôn ngữ trong Worker.

Trên Google Cloud, ESLint, TypeScript, build độc lập và 28 kiểm thử đơn vị đã qua. Năm kịch bản Chromium đã qua với Mesa, gồm các tầng và phòng ban, bàn phím và thiết bị di động, cấu hình và lịch chạy, chỉnh sửa workflow, Query và tải HTML. Kiểm thử API được tách sang bản có PostgreSQL. Đã thử 13 phiên giả lập, thấy đủ 12 nhãn bàn ở khu đầu, chuyển qua bàn 13 và trở lại. Đã xác nhận cả bốn lượt di chuyển giữa tòa nhà, Agentic Factory và Agents dùng cùng một canvas WebGL.

SwiftShader trên VM không có GPU đã vượt thời gian chờ. Mesa xác minh được chức năng, chưa đánh giá được tốc độ khung hình trên GPU người dùng. Agent dùng kỹ năng LLM mô phỏng. Dữ liệu phiên và lịch chạy vẫn nằm trong trình duyệt.

## Chuyển sang Google Cloud · 17/12/2026

Đã triển khai ATOMIX `2b552212d49c` và backend PHUOC OS `ebf86170890a` trên `phuoc-web-vm` theo yêu cầu của chủ dự án. Caddy dùng IP tĩnh. Một miền phụ phục vụ frontend và API đọc `/api/v1/office`. Miền còn lại phục vụ backend cho frontend trên Vercel. Hai tên miền phụ phân giải trực tiếp về IP tĩnh. Hai PostgreSQL nằm trong mạng Docker riêng của từng ứng dụng. Khóa triển khai GitHub của ATOMIX chỉ đọc và lưu trên VM.

Hai repo đã `git pull --ff-only`. Đã build image trên Google Cloud. Cả năm container báo healthy. Qua HTTPS công khai, frontend ATOMIX hiển thị tiêu đề đúng và API office trả schema v1 với 5 phòng, 10 agent và 10 task giả lập. PHUOC OS trả `ok` ở `/health` và `/health/db`, đồng thời chấp nhận CORS preflight từ frontend Vercel.

Cấu hình ATOMIX nằm ngoài repo trong `/srv/atomix-deploy`. Dockerfile dùng trên VM giữ base image và lockfile, cho phép Alpine lấy bản vá hiện có khi bản vá ghim trong repo đã bị gỡ khỏi chỉ mục. Đã chạy lại `/srv/atomix-deploy/update.sh all` để xác minh luồng pull, build và kiểm tra sức khỏe của cả hai repo.

Hai ứng dụng dùng volume mới. PHUOC OS chưa có khóa Groq nên `/ai/status` báo `ready: false`. Bản frontend trên Vercel còn gọi máy chủ cũ. Cần cập nhật `NEXT_PUBLIC_API_URL` cho môi trường Production và triển khai lại.

## Canvas của agent và worker · 16/12/2026

**Canvas** và đường dẫn `/?view=canvas` mở **New tool** cùng Query. Chọn một agent hoặc worker để xem đồ thị xử lý của đối tượng đó. Đã xóa sơ đồ bàn giao của nhà máy. Tiến độ build vẫn có trong **Activity**. Chọn robot ở văn phòng vẫn thu cảnh 3D vào góc.

Kiểm tra local trên Windows bằng dữ liệu giả lập theo xác nhận của chủ dự án. TypeScript, ESLint, build standalone và 27 kiểm thử Vitest đều đạt. Hai kịch bản Chromium `workflows.spec.ts` và `workshop.spec.ts` đã qua, bao gồm chọn Canvas từ 3D, tạo tool, chuyển agent, đổi worker, chạy thử, sửa đồ thị, mở lại bản nháp và tải tệp HTML. Đã kiểm tra chế độ tối và bố cục ở chiều rộng 320, 390 và 1024 px.

Một lượt kiểm tra bổ sung đã chạy đủ 10 worker từ Canvas, kiểm tra nhãn đầu ra theo vai trò, chọn từ Tools, bảng Agents và tìm kiếm. Đường dẫn trực tiếp hoạt động khi chưa tải WebGL. Ảnh kiểm tra ở `evidence/local/release-agent-canvas.png`, `release-radar-canvas.png`, `release-iris-canvas.png` và `release-worker-small.png` nằm ngoài Git. Các node mô phỏng dùng quy tắc cục bộ. Chưa kiểm tra Vercel hoặc bản kết nối API.

## Industry Radar tại bàn 01 · 16/12/2026

Bản standalone mở ở **Building**. **Agents & Tools** có một agent mẫu ở bàn 01. Khi chọn robot, nhãn bàn hoặc mục trong danh sách, workflow của agent mở ở vùng chính và cảnh 3D thu vào góc canvas. Khung nhỏ dùng lại WebGL của văn phòng. Bấm khung hoặc nhấn Esc để quay lại. Tùy chọn Reduce motion bỏ qua hiệu ứng chuyển cảnh.

Các tool cũ có một phiên bản mang tên Purchase requests hoặc Industry news digest và chưa có thời điểm nhận bàn vẫn nằm trong **Tools**. Chọn **Restore desk** để khôi phục bàn và lịch chạy. Các phiên khác giữ nguyên. Bản nháp Industry Radar tiếp tục dùng khóa lưu cũ.

Đã build và kiểm tra trên máy Windows bằng dữ liệu giả lập theo xác nhận của chủ dự án. TypeScript, ESLint, build standalone và 26 kiểm thử Vitest đều đạt. Chromium đã chạy các kịch bản `agent-library`, `workshop` và `workflows`. Đã kiểm tra số bàn mẫu, kết quả 5 tin từ 8 đầu vào, lọc qua chat, kéo thêm LinkedIn, lưu workflow, đổi worker và giao diện tối ở 390 × 844. Bài kiểm tra workflow chạy lại trên bản cuối xác nhận khung nhỏ nằm ở góc dưới bên phải và không che nhãn trợ lý khi căn toàn cảnh.

Đã quay Chromium với chuyển động bật. Video `evidence/local/ATOMIX-Desk-01.mp4` dài 28,48 giây, 1360 × 890, H.264, 25 fps, có phụ đề tiếng Việt. Đã cắt khoảng chờ, tăng tốc một số bước và kiểm tra giải mã toàn bộ video. Ảnh `evidence/local/release-radar-live.png` và video nằm ngoài Git. Máy dùng SwiftShader có độ trễ khi dựng cảnh. Lượt quay đầu hết thời gian, lượt sau hoàn tất. Chưa đo tốc độ trên GPU vật lý hoặc kiểm tra Vercel.

## Industry Radar · 16/12/2026

Chủ dự án cho phép build, test và quay video trên Windows bằng dữ liệu giả lập trong lần cập nhật này. Đã chạy build standalone, TypeScript, ESLint và 24 kiểm thử Vitest. Ba kịch bản Playwright đã qua trên Chromium với bản standalone.

| Kịch bản | Kết quả quan sát |
| --- | --- |
| `workflows.spec.ts` | Flow mở mặc định, lọc qua chat, kéo LinkedIn, lưu khi tải lại, đổi worker, kiểm tra giao diện đen ở 390 × 844 |
| `workshop.spec.ts` | Tạo phiên, nâng cấp công cụ và dùng bản HTML ngoại tuyến |
| `agent-library.spec.ts` | Mở bàn 3D, nhập RSS mẫu, đặt lịch, chạy hai lần, kiểm tra lịch sử và mở tool trong tab riêng |

Đã sửa xung đột CSS với canvas cũ và thêm nhãn truy cập cho lịch. Bài kiểm tra 3D mất khoảng 1,9 phút trên SwiftShader. Chưa đánh giá hiệu năng GPU vật lý hoặc kiểm tra trên Vercel. Video quay từ trình duyệt tại `evidence/local/ATOMIX-Industry-Radar.mp4` nằm ngoài Git, có phụ đề tiếng Việt, dài 62,72 giây, H.264 1536 × 960, 25 fps. Đã giải mã toàn bộ tệp để kiểm tra.

## Agents & Tools · 16/12/2026

Đã rà soát mã và diff cho tầng quản lý, thao tác mở công cụ, lịch chạy và luồng chuyển kết quả. Đã bổ sung `frontend/tests/operations.test.ts` và `tests/e2e/agent-library.spec.ts`. Các thay đổi dùng dữ liệu mẫu và lưu cục bộ trong trình duyệt.

Chưa chạy build, kiểm thử hoặc chụp ảnh vì AI đã hết hạn và AGENTS.md chỉ cho phép xác minh trên AI. Cần xác minh cấu hình CSP của Open tool, lịch trùng giữa nhiều tab, giao diện di động, chuyển khu, khung hình 3D và chế độ giảm chuyển động. Xem [danh sách kiểm tra](visual-review.md).

## Street và phiên mẫu tự chạy · 16/12/2026

Đã tách người đi bộ ngoài phố khỏi robot trong Software Factory, bỏ điều khiển tạm dừng demo và cập nhật kịch bản Playwright. Đã rà soát diff. Chưa build hoặc chạy Playwright vì AI hết hạn và AGENTS.md giới hạn môi trường xác minh. Cần kiểm tra dáng đi trên bậc thềm, chuyển cảnh vào văn phòng và thời điểm lặp sau 240 giây.

## Robot agents và phiên demo · 16/12/2026

Phiên mặc định khi tải trang là demo. Các phiên đã tạo vẫn có trong danh sách. Vào Software Factory sẽ mở Query, còn định vị agent mở thông tin agent trên desktop. Robot 3D và avatar dùng chung màu theo vị trí làm việc.

Đã rà soát mã và bổ sung kịch bản Playwright cho Query và chọn phiên sau khi tải lại. Chưa build, chạy test hay chụp màn hình bản này vì AI đã hết hạn và AGENTS.md yêu cầu xác minh trên AI. Cần kiểm tra lại chuyển động, bố cục mobile và chế độ giảm chuyển động.

## Software Factory · Windows và GitHub · 16/12/2026

Chủ dự án xác nhận máy chủ AI đã hết hạn và yêu cầu chuyển sang build cục bộ, đẩy nhánh `main` lên [GitHub](https://github.com/PhuocDang2104/atomix-factory) và tự triển khai frontend trên Vercel. Phạm vi kiểm tra lần này là bản tĩnh `build:factory` trên Windows. Không cập nhật Caddy, cơ sở dữ liệu hay dịch vụ dùng chung. Các kết quả AI bên dưới thuộc các bản trước.

Office và Canvas dùng chung năm phòng ban và mười agent mô phỏng. Trang chủ mở Building. Nút 3D / 2D Canvas thay đổi nội dung trong cùng khung Office. Canvas có 10 nhiệm vụ theo ba giai đoạn. Thanh bên trái chuyển trang, còn ngăn phải giữ nguyên trang hiện tại và có Activity, Tools, Agents, Query. Query sử dụng bộ mẫu cục bộ cho bảng dữ liệu, bảng công việc và máy tính. Tệp HTML tải xuống hoạt động độc lập. Chỉ dùng dữ liệu giả lập.

| Kiểm tra cục bộ | Kết quả |
| --- | --- |
| Cài đặt trên Windows | pnpm gặp EBUSY và EPERM khi liên kết tệp. Đã khôi phục liên kết cục bộ và đối chiếu SHA-512 của hai gói còn thiếu với `frontend/pnpm-lock.yaml` trước khi giải nén. Giữ nguyên lockfile. |
| TypeScript, Vite 7.3.0, ESLint | Kiểm tra kiểu và lint thành công. Bản standalone có tệp JavaScript đầu trang 279,33 kB, còn 91,31 kB sau gzip. Phần 3D tải riêng khi mở Office. |
| Vitest | Đạt 13/13 trong 6 tệp. Kiểm tra thêm thời gian dừng, góc quay, đường đi và việc quay lại chỗ của cả 10 agent. |
| Chromium, Playwright · `workshop.spec.ts` | Đạt trên bản build cục bộ. Đã thử hai phiên, ba phiên bản, hỏi đáp, tải HTML, nhập, tải lại, sửa, tìm kiếm và xuất CSV. Đã sửa lỗi nút Clear che hàm reset của biểu mẫu. |
| Office và Canvas | Chromium mở Building, vào Software Factory, kiểm tra tìm kiếm, mở rộng agent, đổi chế độ ngăn bên và chuyển các trang điều hướng. Ở chế độ tối, trình duyệt xác nhận nền của header, thanh icon, Canvas, panel và Query đều là `rgb(0, 0, 0)`. |
| Query mẫu | Chromium hiển thị một yêu cầu và câu trả lời có ba gạch đầu dòng, công thức MathML và nút tải HTML. Đã mở tệp ngoại tuyến, lưu một yêu cầu giả lập và đối chiếu tổng 128. |
| Camera và chuyển động | Chromium với SwiftShader hiển thị đúng sảnh, bắt đầu lùi, nhận thao tác điều khiển, vào văn phòng và ghi nhận Ava, Atlas và Theo đang đi lại. Lần kiểm tra liên tục đầu tiên hết thời gian trên bộ dựng bằng CPU. Sau khi giới hạn số khung hình chờ, đã kiểm tra từng khung với đồng hồ hoạt ảnh điều khiển được. Chưa đo tốc độ khung hình trên GPU vật lý. |
| Giao diện | Đã kiểm tra Canvas ở 1440, 1024, 390 và 320 px. Đường dẫn `/?view=canvas` không gửi yêu cầu đến API hoặc thư mục mô hình trong bài kiểm tra. Ảnh lưu cục bộ trong `evidence/local`. |

Phiên lưu trong trình duyệt theo địa chỉ trang và hồ sơ người dùng. Bản này chưa đồng bộ giữa các máy, chưa kết nối mô hình ngôn ngữ và không tạo mã tùy ý. Chưa kiểm tra tên miền Vercel hay chạy lại các bài kiểm tra tích hợp PostgreSQL. Xem [hướng dẫn triển khai](../README.md#deploy-the-standalone-frontend-on-vercel).

## ATOMIX · Nâng cấp tầng 23 và khu phố · 16/12/2026

Mở văn phòng · [Ảnh và hướng dẫn](visual-review.md) · [Quy trình triển khai](runbooks/legacy-staging.md#atomix) · [Tài sản và giấy phép](../assets/district/README.md)

Bản `42ee3a6e734a62eded30154885d94ff6ae7b4a58` mang tag `atomix-vnpt-42ee3a6`. Trên tên miền, ATOMIX có tên đầy đủ **Agentic Tool Operations & Manufacturing for Infrastructure eXecution**. Các công việc dựng mô hình, tạo vật liệu, biên dịch, vận hành cơ sở dữ liệu, kiểm tra bằng trình duyệt và quét mã diễn ra tại dự án AI đã xác minh. Tên miền chỉ phục vụ văn phòng tiếng Anh và dữ liệu mô phỏng.

### Kiểm tra bản phát hành

| Hạng mục | Kết quả và bằng chứng |
| --- | --- |
| Hình học | [Tầng 23](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/public-floor.png) giữ nguyên thân tháp phía dưới và ẩn phần phía trên. Kích thước bản sàn tăng từ 29,32 × 18,962 m lên 37,19 × 24,978 m, diện tích mô hình tăng xấp xỉ 67%. Năm phòng dùng chung mặt bằng. [Góc phố](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/public-street.png), [sảnh](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/public-plaza.png) và [toàn cảnh](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-aerial.png) dùng cùng tháp và hệ thống bóng nắng cho khu phố. |
| Đồ họa | [Danh mục](../frontend/studio-public/district/catalog.json) có 23 tệp với tổng dung lượng 5.273.733 byte, gồm 8 GLB nén Meshopt. [Đối chiếu SHA-256](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-assets.txt) trong image web đạt. Tài sản được tải từ cùng tên miền. Sau khi sửa lỗi tán cây biến mất trước bóng ở góc xa, khoảng cách chuyển mức chi tiết dựa trên gốc cây. |
| Tải dựng cảnh | [Chromium 1440 × 832](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-browser.txt) ghi nhận 561.873 tam giác cho Floor 23, 1.053.068 cho Street, 771.988 cho Plaza và 461.961 cho Aerial. Các con số tính trên lượt vẽ cảnh chính. Tốc độ khung hình và thời gian tải còn phụ thuộc thiết bị. |
| Ánh sáng | Đã kiểm tra [Enhanced trong văn phòng](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-enhanced.png), [phản xạ mặt kính](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-reflection.png), [ánh sáng tối](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-evening.png) và chuyển về Automatic trên SwiftShader. Sàn dùng bản đồ chiếu sáng gián tiếp tính sẵn trong Blender. Hai bản đồ bóng PCF bao quát bàn làm việc và khu phố. Enhanced dùng bộ đệm HDR, MSAA, phản xạ theo không gian màn hình, che khuất theo chiều sâu, quầng sáng nhẹ và hiệu chỉnh màu. |
| Kiểm tra ứng dụng | Đạt [TypeScript, ESLint, Ruff](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-results.txt), [6/6 Vitest](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-ui.txt) và [3/3 Playwright](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-browser.txt). Kiểm tra 5 nhãn phòng, 10 vai trò và nhiệm vụ, bàn phím, giảm chuyển động, chọn người, phát lại, bố cục 320–1920 px và truy cập tác vụ khi mất WebGL. Tài khoản PostgreSQL của API chỉ đọc view công khai. |
| Phát hành | Đạt [kiểm tra Trivy](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-security.txt) cho mã nguồn, [web](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-web.spdx.json) và [API](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-api.spdx.json). [HTTPS](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-https.txt) xác nhận mã băm JavaScript và ba container khỏe. [1/1 Chromium qua tên miền](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/atomix-public.txt) kiểm tra chứng thư, tên mới, phòng và nhân viên, Street, Plaza, vào tầng 23 và chọn kiến trúc sư. Chỉ đổi đích của site ATOMIX trong Caddy. API và DB ở mạng riêng, đường dẫn đăng nhập QA và phiên riêng vẫn trả 404. |

[Bộ kiểm tra console riêng](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/results.txt) trên cùng SHA đạt cả hai lượt pytest với 24/24 mỗi lượt và 11 lượt Playwright. Đã kiểm tra đổi ngôn ngữ, mất kết nối, phiên hết hạn, hai người cùng duyệt, khôi phục DB từ bản sao mã hóa và chuyển phiên bản qua lại. Biên nhận vẫn trùng sau khi khởi động lại. [Quét console](../evidence/42ee3a6e734a62eded30154885d94ff6ae7b4a58/security.txt) đạt. Authlib cảnh báo ngừng hỗ trợ module `httpx` hiện dùng. Chưa thay thư viện ở bản này.

### Vấn đề còn mở

- Dựng theo ảnh người dùng cung cấp với kích thước do nhóm chọn. Chưa có bản vẽ đo đạc, bản quét tòa nhà hay dữ liệu địa lý của khu phố để xác nhận độ khớp. Cảnh dùng vật liệu và mô hình có giấy phép kết hợp hình học tự dựng. Mặt dựng, đồ nội thất và nhân vật vẫn có chi tiết cách điệu. Xe dùng chung một mẫu với nhiều màu sơn. Chưa dùng BlenderKit, dịch vụ 3D Tiles hay dữ liệu cảm biến.
- Bóng nắng dùng hai vùng chiếu cố định. Vật thể động dùng bóng tiếp xúc. Phản xạ màn hình chỉ lấy mẫu phần có trong khung hình, dùng môi trường HDR khi tia đi ra ngoài. Chưa đo GPU vật lý, trình duyệt trên điện thoại thật hay mạng ngoài AI.
- Mười agent phát lại dự án mẫu theo chu kỳ 240 giây. Trang công khai không gọi model API, DeepSeek, hệ thống ngân hàng hoặc dịch vụ thư. Console QA riêng vẫn yêu cầu đăng nhập.

Lấy bằng chứng với `bash scripts/vnpt-remote evidence 42ee3a6e734a62eded30154885d94ff6ae7b4a58`. Các mục bên dưới ghi lại các bản trước.

## ATOMIX · Bản công khai ban đầu · 16/12/2026

Mở văn phòng · [Ảnh và hướng dẫn](visual-review.md) · [Quy trình triển khai](runbooks/legacy-staging.md#atomix) · [Hợp đồng API](../contracts/atomix.md)

Bản công khai `d83c4323a945134395642ba8fd6826a226db680c` mang tag `atomix-vnpt-d83c432`. Trình duyệt, PostgreSQL, FastAPI, web, công cụ dựng và quét đều chạy trong dự án AI đã xác minh. Giao diện tiếng Anh mở thẳng **Floor 23**. Mục **Building** có hai góc **Street** và **Aerial**. Ảnh từ tên miền cho thấy [năm khu trên một tầng](../evidence/d83c4323a945134395642ba8fd6826a226db680c/public-floor.png) và [mặt tháp nhìn từ đường phố](../evidence/d83c4323a945134395642ba8fd6826a226db680c/public-street.png).

| Hạng mục | Kết quả và bằng chứng |
| --- | --- |
| Mã nguồn và bản dựng | [TypeScript, ESLint, Ruff](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-results.txt) và [6/6 Vitest](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-ui.txt) đạt. [Trivy](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-security.txt) đạt cho mã nguồn, web và API. Lưu SBOM riêng cho [web](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-web.spdx.json) và [API](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-api.spdx.json). |
| Dữ liệu | Tài khoản API đọc view PostgreSQL, không có quyền tạo đối tượng, đọc trực tiếp bảng agent hay ghi tác vụ. Đủ bốn phòng ban, một trung tâm điều hành, mười vai trò và mười việc. Gửi POST tới tài nguyên đọc nhận 405. Không công bố cổng của ba container trên host. |
| Trình duyệt trong mạng thử | [3/3 Playwright](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-browser.txt) đạt. Đã kiểm tra góc phố, toàn cảnh, vào tháp bằng click, chọn phòng và agent, đổi sáng, bàn phím, giảm chuyển động, dừng và theo dõi lại, bố cục từ 320 đến 1920 px và danh sách khi mất WebGL. |
| Phát hành | Theo yêu cầu dùng chung Caddy của Minute, thêm một site cho tên miền ATOMIX. Chỉ frontend tham gia mạng proxy. [Kiểm tra HTTPS](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-https.txt) xác nhận chứng thư, mã băm JS, dữ liệu, ba container khỏe và hai đường dẫn QA, phiên riêng đều trả 404. |
| Trên tên miền | [1/1 Playwright](../evidence/d83c4323a945134395642ba8fd6826a226db680c/atomix-public.txt) đạt. Chromium trên AI kiểm chứng TLS, nhận đủ năm nhãn và mười người, mở mặt phố, quay về tầng và chọn kiến trúc sư. Chưa đo trên mạng người dùng cuối. |

### Kiểm tra hồi quy của console riêng

Bản `97a0974df8eb0b3b946fef5bdabe7d59969c20ca` chỉ thay đổi tài liệu và công cụ QA so với bản công khai. [Kết quả trên VM](../evidence/97a0974df8eb0b3b946fef5bdabe7d59969c20ca/results.txt) xác nhận hai lượt pytest đạt 24/24, 11 lượt Playwright đạt, bao gồm chuyển đổi ngôn ngữ, cạnh tranh khi duyệt, mất kết nối, phục hồi DB và quay về phiên bản cũ rồi đổi lại. Khôi phục bản sao mã hóa trong cơ sở dữ liệu riêng cho kết quả trùng khớp. [Trivy](../evidence/97a0974df8eb0b3b946fef5bdabe7d59969c20ca/security.txt) đạt cho source và ba image. Authlib còn cảnh báo ngừng hỗ trợ module httpx của thư viện này. Tên miền công khai vẫn phục vụ đúng cặp image phát hành ban đầu.

### Phạm vi và vấn đề còn mở

- Ngoại thất dựng từ ảnh tòa nhà người dùng cung cấp. Tầng 23, bố trí phòng và tỷ lệ của khu phố do nhóm thiết kế lựa chọn. Chưa có bản vẽ đo đạc hoặc tệp 3D gốc để xác nhận kích thước. Cảnh có đổ bóng, hậu cảnh thành phố, chuyển động máy quay và nhân vật. AI dùng Chromium với SwiftShader. Chưa đo tốc độ khung hình trên GPU của người dùng.
- Phiên bản này phát lại dự án mẫu `Workspace search` theo chu kỳ 240 giây. Đồng hồ dùng thời gian từ PostgreSQL. Chức năng tạm dừng chỉ tác động đến trình duyệt hiện tại. Không có tài khoản, lệnh chạy tác vụ hay kết nối model API, DeepSeek và hệ thống ngân hàng trên tên miền. Console Trade Finance và OIDC QA vẫn tách riêng.
- Trong lần kiểm tra hồi quy, mẫu tên tệp của console chọn thêm bài HTTPS trong mạng kín, gây lỗi DNS. Đã cố định mẫu chỉ chọn đúng tệp của console. Mạng của các lượt bị gián đoạn làm hết dải địa chỉ Docker. Đã thu hồi container và mạng tạm của hai lượt theo đúng nhãn, giữ nguyên volume. Bổ sung tự dọn dự án khi kiểm tra kết thúc. Không thay chính sách DNS, mạng hay TLS của máy chủ.

Để lấy lại bằng chứng phát hành, dùng `bash scripts/vnpt-remote evidence d83c4323a945134395642ba8fd6826a226db680c`. Bằng chứng của bộ kiểm tra console riêng được lưu theo SHA `97a0974df8eb0b3b946fef5bdabe7d59969c20ca`.

## Giao diện trắng và mô hình 3D · 16/12/2026

Bản `1932e2fd5f5453f0d4dcecca60dd257c6a839be4` dùng nền trắng, chữ xanh đậm và bóng đổ phân tách điều hướng, đầu trang, danh sách, cửa sổ trợ lý và vùng làm việc. Builder, đăng nhập và trang chọn danh tính QA cùng dùng bảng màu sáng. Các hình minh họa Pixel giữ chủ đề do người dùng chọn.

- Xem [tầng làm việc](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/office.png), [tòa nhà](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/harbour.png), [toàn màn hình](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/harbour-full.png), [bản nháp và hồ sơ](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/leo.png), [Builder](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/builder-tested.png), [màn hình 320 px](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/screen-320.png), [tiếng Hoa phồn thể](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/zh-hant.png) và [clip QA](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/office.webm).
- Mô hình thu nhỏ minh họa Central bên cảng Victoria. Tầng 11, đường phố và tỷ lệ công trình là lựa chọn thiết kế. Bốn bàn cập nhật từ cùng lượt chạy. Phương tiện và nhân vật sử dụng chuyển động dựng sẵn. Chưa có bản vẽ, thông số hiện trạng hay nguồn cảm biến tòa nhà. Đã tham chiếu ảnh sa bàn, chưa xem được video Shorts qua đường dẫn được cung cấp.
- [Hướng dẫn mở demo bằng SSH](runbooks/legacy-staging.md#dùng-thử-giao-diện-từ-máy-windows). Máy Windows chỉ chuyển tiếp SSH trên giao diện loopback. Trình duyệt tự động, API, cơ sở dữ liệu và máy chủ frontend đều chạy trong dự án QA AI. Giữ đăng nhập OIDC QA với hồ sơ giả. Máy không có cấu hình gateway model API, dùng chế độ rules. Không phát hành staging.
- [Kiểm thử trên AI](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/results.txt) đã qua TypeScript, ESLint, Vitest 4/4, hai lượt pytest 24/24, 11 lượt Playwright gồm ba lần xác nhận khôi phục và đổi phiên bản. Có cảnh báo deprecation của Authlib. [Quét mã nguồn và ba image](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/security.txt) qua cổng Trivy. Bằng chứng [demo](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/demo.txt) ghi nhận bốn hồ sơ mẫu, hai hồ sơ chờ duyệt. Tag `qa-vnpt-1932e2f` giữ nguyên bản ứng dụng đã chạy.
- Lỗi đầu tiên ở bước chọn danh tính QA do mũi tên dạng ký tự tham gia vào tên truy cập của liên kết. Đã thay bằng viền CSS và kiểm thử lại. Đã kiểm tra chuyển góc bằng bàn phím, giảm chuyển động, click vào tòa nhà, chế độ toàn màn hình, đổi ánh sáng, WebGL mất ngữ cảnh, quay về Pixel, giữ hồ sơ đang mở và thay đổi kích thước màn hình.
- Đường chuyển tiếp 127.0.0.1 cổng 8080 thuộc tiến trình SSH. Script chỉ chuyển tiếp sau khi đối chiếu image web với danh sách đã xác minh và kiểm tra cờ QA trên VM. Không chạy trình duyệt hay phép thử HTTP tại Windows. Bản thử sẵn sàng trong thời gian kết nối hoạt động.

**Hiệu năng.** Chromium trên AI chạy giới hạn 2 CPU, 3 GiB RAM, viewport 1920 × 1080. Mỗi bài đo trong 60 giây với 12 hình đại diện, 600 lần cập nhật, di chuyển và thu phóng ở góc nhìn tầng làm việc. [Pixel](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/benchmark-pixel.txt) đạt trung vị 59,88 FPS và trung bình 51,97 FPS. [3D Lite](../evidence/1932e2fd5f5453f0d4dcecca60dd257c6a839be4/benchmark-three.txt) với SwiftShader đạt trung vị 9,54 FPS, trung bình 9,18 FPS và p95 174 ms mỗi khung. Dung lượng cảnh 1 827 043 byte. So với 5,26 FPS của bản trước, lần này đã gộp lưới, tính trước ánh sáng cho chế độ nhẹ và giảm bộ đệm phần mềm từ 960 × 540 xuống 730 × 410. Không thể quy toàn bộ mức tăng cho riêng việc gộp lưới. **Chưa đạt 30 FPS trên CPU.** Không có số đo trên GPU của máy người dùng. Phép đo không bao gồm chuyển cảnh toàn tòa nhà hoặc chế độ ban ngày đầy đủ.

Tải lại bằng chứng bằng `bash scripts/vnpt-remote evidence 1932e2fd5f5453f0d4dcecca60dd257c6a839be4`. Các kết quả chi tiết dưới đây thuộc đợt trước.

## Biên bản cũ · 867102c

Bản ứng dụng `867102ce1edc845763a0c06693aebb4b657b20d7`. Đích QA là dự án Docker riêng trên hạ tầng thử nghiệm. Staging vẫn bị chặn. Không có URL HTTPS đã xác minh và chưa có revision tốt để quay lui ở staging. Không mở cổng, không tạo tài nguyên AWS, không có dữ liệu ngân hàng hay gửi thư ra ngoài.

[Ảnh đối chiếu và clip](visual-review.md) · [Biên bản chạy](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) · [Demo riêng](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/demo.txt) · [Cách vận hành](runbooks/legacy-staging.md) · [Hai cặp model](adr/001-models.md)

## Bản chạy và cách tái lập

- Bản Git gửi đến VM có SHA-256 của gói tar là `65aedf7cdb79cde8e4fe9adbfcf766c7a3613f97ec0a9e72f1dd0f8d9944781b`. Các tài liệu nghiệm thu được cập nhật riêng sau khi có kết quả.
- Từ thư mục Git sạch tại revision trên, gọi lần lượt `bash scripts/vnpt-remote preflight`, `sync`, `verify`, `demo`, `benchmark`, `evidence` với cùng tiền tố. Lệnh `verify` chạy `scripts/vm verify` dưới khóa trên máy đích. Trong bảng, V là `make hk-verify`. Mỗi lần chạy V có DB và đồng hồ độc lập. Thư mục bằng chứng không nằm trong Git.
- Tải lại riêng báo cáo và ảnh từ máy điều phối bằng `bash scripts/vnpt-remote evidence 867102ce1edc845763a0c06693aebb4b657b20d7`. Không khởi chạy trình duyệt, kiểm thử, tạo asset, Docker, giải khóa phiên bản hoặc biên dịch tại máy điều phối.
- Bộ test dùng IdP OIDC biệt lập với mã dùng một lần, PKCE và chữ ký thử. Không có tài khoản QA trên proxy công khai. Quyền, phiên và người tạo từ dịch vụ phía máy chủ. Chỉ có gateway được cấu hình đọc khóa nhà cung cấp. Chế độ chạy thật của bài thử là rules, Templates only và PgArtifactStore dùng bytea.
- Kiểm thử nghiệp vụ cố định giờ HKT ngày 15/12/2026. Thời gian chạy hạ tầng trên VM dùng UTC, chênh 7 giờ với Việt Nam.

## Ma trận theo nguồn

P là Product Proposal, B là OOP Repo Blueprint, U là UI UX Spec. Mã PASS chỉ áp dụng cho điều kiện đã thử ở từng hàng.

| ID | Trang | Điều kiện | Tệp hoặc thư mục | Lệnh | Kết quả và bằng chứng |
|---|---|---|---|---|---|
| A | B 2–7, 15–16 | Hai lockfile, Compose test, gateway, staging, migrate, health, hợp đồng, OIDC QA | [Compose](../compose.yaml), [Alembic](../backend/migrations), [contracts](../contracts), [QA](../scripts/qa) | V | PASS · [đăng nhập](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/login.png), [kết quả](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| B · TF-1044 | P 2–3, U 6, 9 | Hai checker, thử lại cùng key, đổi payload, chạy lại cùng ngày | [DecideApproval](../backend/src/factory/application/commands/decide_approval.py), [Playwright](../tests/e2e/trade.spec.ts) | V | PASS · HTTP 200 và 409 ALREADY_DECIDED. Một effect, cùng một receipt. Thay payload trả KEY_REUSED. [Leo](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/leo-ready.png) |
| C · TF-1041 | P 2, B 11–12, U 9 | Tab giữ bản v3, nhập transport 09 giờ 04, thử duyệt bản cũ 09 giờ 05 | [AddDocument](../backend/src/factory/application/commands/add_document.py), [job nhập](../backend/src/factory/entrypoints/import_fixture.py) | V | PASS · 409 STALE_CASE. Một review_task, không có thư. [Bản bị khóa](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/mia-stale.png) và [v4](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/mia-updated.png) |
| C · TF-1047 | P 2, B 18 | Alex đủ tài liệu | [PostgreSQL](../backend/tests/integration/test_postgres.py) | V | PASS · Một review_task, không draft hay receipt. [DB](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| C · TF-1050 | P 2, B 18 | Grace thiếu hóa đơn và tắt liên hệ | [ExecuteStep](../backend/src/factory/application/commands/execute_step.py) | V | PASS · Một internal_task, không draft hay receipt. [DB](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| C · REPORT | U 10, B 18 | Tải lại, List, báo cáo CSV | [REST](../backend/src/factory/entrypoints/http/routes/runs.py) | V | PASS · Bốn hồ sơ có hai chuyển chuyên viên, một việc nội bộ và một thư thử. CSV bốn hàng ngoài tiêu đề. [List](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/report.png) |
| C · POLICY | B 11–14, 18 | Tự duyệt, thu hồi grant, RLS tenant và team, key sai, tool lạ, phiên bản cũ, sửa điều kiện sau test | [pytest](../backend/tests), [Builder](../tests/e2e/builder.spec.ts) | V | PASS với các ca đã chạy. Layout giữ báo cáo, thay graph yêu cầu RETEST_REQUIRED. [Log](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| C · RESILIENCE | B 10–12, 18 | Mất kết nối, seq trùng và gap, cursor cũ, một stream, logout, 403 giả lập, lease, SIGKILL sau commit và mất DB | [Stream](../tests/e2e/stream.spec.ts), [drill](../scripts/resilience) | V | PASS · Live 200, ready 503 khi DB dừng. Kết nối lại, receipt và số bản ghi giữ nguyên. [Offline](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/disconnected.png), [drill](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| D · ASK | U 6, 14 | Cốm trả lời từ INV-77, chứng từ vận tải còn thiếu, dẫn chứng PDF và bảng kiểm | [Planner](../backend/src/factory/application/services/planner.py), [Chat](../frontend/src/features/chat) | V | PASS · [Ask](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/ask.png) |
| D · REUSE | U 5–8, 14, B 18 | Ba bộ dữ liệu, Case brief, quyền đề nghị, chạy thử, kích hoạt | [Builder](../frontend/src/app/pages/BuilderPage.tsx), [test](../tests/e2e/builder.spec.ts) | V | PASS · LN-1041 trả 409, LN-1044 trả 200. Ngày 9 bỏ qua, ngày 10 một việc kể cả khi lặp. [Offer](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/offer.png), [graph](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/trade-builder.png), [thử trên bản sao](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/builder-tested.png) |
| E · RENDER | U 1–13, B 5 | 4 Pixel theme, 20 lần chuyển List và Pixel, 20 lần chuyển có 3D, mất WebGL, giảm chuyển động, bàn phím, mobile | [Office](../frontend/src/features/office), [tests](../tests/e2e) | V | PASS · [Ảnh](visual-review.md), [clip](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/office.webm). Build cơ bản không chứa plugin và không yêu cầu đường dẫn 3D. |
| F · ASSETS | U 1, 4, 12, B 5 | 27 tệp, GLB hai mức, bốn rig, kiểm tra băm | [Blender](../assets/blender), [manifest](../assets/manifest.json), [Three](../frontend/src/plugins/office3d) | V | PASS · [Office](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/office.png) |
| F · MODEL | P 9–11, B 14 | Ánh xạ mức tác vụ, schema và chặn output thừa trường | [Gateway](../backend/src/factory/adapters/gateway), [provider](../backend/tests/contract/test_models.py) | V | PASS với HTTP mô phỏng. SKIPPED live model API do thiếu secret và phê duyệt kết nối. DeepSeek chỉ ở đề xuất. |
| G · BACKUP | B 17–19 | Bản sao PostgreSQL mã hóa AES-256, restore vào DB riêng | [Backup](../scripts/backup-drill) | V | PASS · schema 0005_events, 2 effect, 4 approval, 18 artifact, 11 document trên tất cả bộ dữ liệu. [Kết quả](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| G · ROLLBACK | B 17–19 | Chuyển API, worker, web về 831b3aa rồi trở lại bản mới | [Drill](../scripts/drill), [runbook](runbooks/rollback.md) | V | PASS trên QA · Kiểm tra lại login, SSE và receipt qua reload ở cả hai phiên bản. [Log](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt) |
| G · DEPLOY | B 17–19 | HTTPS, OIDC MFA, điều khiển route, backup và xác minh nguồn gốc | [Bộ phát hành](../infra/deploy/hk/release) | `make hk-deploy` | BLOCKED · [Kiểm tra đầu vào](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/staging.txt). Chưa chuyển route, chưa chạy smoke HTTPS. |

## Kết quả kiểm tra phần mềm

Lượt kiểm tra ngày 16/12/2026 từ 04 giờ 48 phút 11 giây đến 04 giờ 52 phút 09 giây giờ Việt Nam, tổng cộng 238 giây. Trong [log VM](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/results.txt), mốc tương ứng là 21 giờ 48 phút 11 giây đến 21 giờ 52 phút 09 giây UTC ngày 15/12. Kiểm thử lại sau giao dịch, khôi phục và chuyển phiên bản được tách riêng để tránh cộng trùng số ca.

| Nhóm | Kết quả |
|---|---|
| Kiểm tra tĩnh | Ruff, TypeScript strict và ESLint qua. Không lệch OpenAPI, schema, sự kiện, client đã sinh và đồ thị mẫu khi tạo lại trên VM. |
| Backend | 24 kiểm thử pytest qua hai lần, trước và sau nghiệp vụ. Mỗi lần có một cảnh báo Authlib về tích hợp HTTPX sắp ngừng hỗ trợ. |
| Frontend | 4 kiểm thử Vitest qua trong 3 tệp. |
| Playwright | 10 lượt qua gồm Office, theme, stream, Trade, ba ca Builder và ba lần kiểm tra reload với cùng receipt. Có 8 ca phân biệt. |
| Log trình duyệt | Lỗi mạng được tạo có chủ ý khi tắt mạng tab cũ và giả lập 403. Không thấy lỗi JavaScript chưa xử lý trong log đã kiểm tra. |
| Đóng gói | [Trivy](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/security.txt) báo 0 secret và không ghi nhận CVE trong phạm vi đã quét gồm source, dependency và ba image ứng dụng. Kết quả tại thời điểm chạy không bảo đảm an toàn tuyệt đối. |

## Bản dựng chạy trên VM

[Image ID bất biến](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/images.txt) được lấy bằng Docker inspect. Không có registry riêng của dự án. Các mã sau là ID nội dung local trên VM. Chưa có chữ ký và digest registry staging.

| Thành phần | SHA-256 | SBOM |
|---|---|---|
| API, worker, migrate | `7f6e37f6f802b9208fef59a6800180575b16c9bcf29d9384ee29676062c5bdbe` | [backend](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/backend.spdx.json) |
| Web cơ bản | `6ad70731e0adba8536398756cb64cca6e430680263e06e464e49bdd5f1e77d87` | [base](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/base.spdx.json) |
| Web kèm 3D | `54130a9bfafe38f7300d64bc4914b012cec6b56e694a6b0062af23ae0d0a585c` | [web](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/web.spdx.json) |

Demo `afdemo867102ce1` chạy cùng image đã kiểm. [Đối chiếu container](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/identity.txt) xác nhận cả năm dịch vụ có 0 port publish ra host. Cột Ports trong lệnh compose ps có thể vẫn ghi cổng trong container. Project kiểm thử afcheck đã dừng và giữ volume. Project afdemo có DB mới nên Mia và Leo ở trạng thái chờ để bắt đầu bài trình diễn.

## Đo hiệu năng

hạ tầng thử nghiệm, VM 6 vCPU Intel Xeon Ice Lake, RAM 15 GiB. Trình duyệt Headless Chrome 143.0.7499.4 trong container giới hạn 2 CPU và 3 GiB, viewport 1920 × 1080, DPR 1. Mỗi bài chạy 60 giây, 12 hình đại diện, 600 cập nhật hiển thị với pan, zoom và đổi bàn. Bộ đo renderer độc lập nhận cập nhật tổng hợp, không mở luồng SSE. Bài E2E riêng kiểm tra một kết nối đang chạy. FPS tính từ lần cập nhật khung hình ở phía JavaScript. Trên Pixel, thao tác camera dùng compositor để di chuyển canvas 640 × 405 và sprite đổi ở 5 FPS. Trên 3D Lite, SwiftShader chạy qua CPU với bộ đệm 960 × 540. Heap là ước lượng JavaScript cuối lần đo. Dung lượng đo từ tài nguyên tải lạnh của trang đo riêng, không bao gồm toàn bộ ứng dụng.

Bản trước tối ưu `2230383` đo [11,96 FPS Pixel](../evidence/2230383c627f0bee5c1db6260049b05120df64b9/benchmark-pixel.txt) và [1,28 FPS 3D](../evidence/2230383c627f0bee5c1db6260049b05120df64b9/benchmark-three.txt). Bản mới giảm số lần vẽ lại Pixel và dùng vật liệu đơn giản ở chế độ 3D Lite khi phát hiện renderer phần mềm.

| Bài đo | FPS trung vị | FPS trung bình | p95 mỗi khung | Cảnh / tổng tải lạnh (byte) | JS heap (byte) | Kết quả |
|---|---:|---:|---:|---:|---:|---|
| [Pixel](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/benchmark-pixel.txt) | 59,88 | 51,95 | 51 ms | 20 020 / 30 002 | 2 287 918 | PASS · trung vị ≥55, cảnh ≤2 MB |
| [3D Lite](../evidence/867102ce1edc845763a0c06693aebb4b657b20d7/benchmark-three.txt) | 5,26 | 5,90 | 301,6 ms | 1 827 043 / 2 445 972 | 11 210 228 | FAIL · trung vị dưới 30. Cảnh đạt ngưỡng ≤8 MB. |

Lệnh `bash scripts/vnpt-remote benchmark` hoàn tất hai bài đo trong 2,1 phút. Kết quả Playwright của lệnh này chỉ cho biết đã thu đủ số mẫu. Đối chiếu ngưỡng FPS ở bảng trên.

## Phạm vi còn mở

- **BLOCKED** với staging. Thiếu origin, OIDC có MFA, route, deploy.env, backup và trust dành riêng cho dự án. Lệnh deploy dừng với mã 78 trước khi thay tuyến. [Điều kiện](runbooks/legacy-staging.md). Chưa có smoke HTTPS và chưa thể kiểm chứng controller hạ tầng thực, bản xuất OCI và chữ ký staging.
- **SKIPPED** với gọi mô hình thật, nhận dạng ảnh ngoài và thoại. Chưa có key model API gắn riêng vào gateway hay mạng ra được duyệt. Đề xuất production dùng hai model DeepSeek. Quy trình hiện tại tạo đồ thị từ các khối có kiểu, tra cứu trường đã xác minh và mẫu kiểm soát sẵn. Chưa đánh giá hỏi đáp ngoài phạm vi này.
- **NOT RUN** với AI Object Storage, GPU phần cứng, thử tải kéo dài tìm rò bộ nhớ, phóng chữ 200%, chuỗi dài thêm 30%, kiểm tra toàn bộ WCAG, OIDC MFA của dự án và thử với 10 người mới. Chưa xác nhận chỉ tiêu 8/10 hoặc thời lượng của kịch bản 90 giây.
- **NOT RUN** với việc dừng tiến trình thật ngay trước commit trong một bước đang xử lý. Đã kiểm tra fencing của lease cũ trong giao dịch PostgreSQL và dừng worker thật sau commit. Test nội dung không tin cậy dùng dữ liệu lạ ở lớp domain. Chưa thử một PDF bị chỉnh sửa trực tiếp để chèn lệnh.
- Chưa dịch hết chuỗi hệ thống sang zh-Hant-HK. Mức chi tiết đồ họa và các sai khác với thiết kế được mô tả trong [đối chiếu UI](visual-review.md). Lịch chỉ có dữ liệu mô phỏng năm 2026.
- **FAIL** với mục tiêu 30 FPS cho 3D trên SwiftShader. Cần đo trên GPU được cấp trước khi kết luận về tốc độ desktop thật. Ưu tiên Pixel hoặc List trên máy yếu.

## Phát hành và quay lui

Sau khi hạ tầng staging có đủ điều kiện và các điểm chặn phát hành được xử lý, dùng `make hk-release` từ bản Git sạch. Lệnh gộp kiểm tra lại chính revision cần phát hành. Lệnh quay lui là `make hk-rollback RELEASE=<SHA-staging-đã-xác-minh>`. Không có SHA staging đủ điều kiện hiện nay. Revision `831b3aa1aa852e2fff31d2c7afaf9810eaa69800` chỉ là mốc của [diễn tập QA](runbooks/rollback.md). Không sử dụng revision QA để đổi route staging.

<a id="pip-factory-dag"></a>

## Pip và Agentic Factory · 26/12/2026

[Thiết kế và sơ đồ Mermaid](pip-factory.md) · Nhánh `feat/pip-factory-dag` · Nền `83354e2`

Kiểm tra trong thư mục QA riêng trên `phuoc-web-vm`. Trình duyệt nạp bản build của nhánh và gọi dịch vụ Pip trong container riêng. Các API Studio dùng tài khoản thử nghiệm với mã sandbox riêng cho mỗi bài. Chỉ dùng dữ liệu tổng hợp. Không đổi route hay bản phát hành production.

### Kết quả

| Phạm vi | Kết quả | Điều kiện kiểm tra |
| --- | ---: | --- |
| [Tạo agent từ tình huống thường ngày](../scripts/benchmark-new-agent.py) | 12/12 | Nhận đúng các skill yêu cầu, tới `TESTED`. Gửi lại cùng yêu cầu trả cùng kết quả và không gọi thêm model. |
| [Pip và Factory với model thật](../scripts/benchmark-pip-factory.py) | 8/8 | Bốn bản dựng, thảo luận tự nhiên, yêu cầu mơ hồ, yêu cầu cấm JPEG và một cuộc trao đổi hai lượt để sửa Canvas. |
| [Thực thi đồ thị do model sinh](../frontend/tests/pip-runtime.test.ts) | 5/5 | Kiểm tra tập đồ thị và chạy bốn đồ thị vừa sinh bằng chính bộ thực thi của Studio. Kiểm tra tên trên bảng xếp hạng và đầu ra trước, sau duyệt. |
| [Playwright trên cloud](../tests/e2e/procurement-agents.spec.ts) | 3/3 | Chạy lặp hai agent mẫu, xem Tracker, tạo báo cáo CSV rồi chạy hai lần, lưu và mở lại skill mới, từ chối và duyệt ở hai lượt chạy riêng. Kiểm tra lại nút Revise trên bản build cuối xác nhận nút mở Pip và chưa trả kết quả. |
| Frontend | 377/377 | 41 tệp Vitest. TypeScript, ESLint và build Vite đều đạt. |
| Backend | 346/347 | Ruff đạt. Bộ `test_recorder*.py` và `tests/contract` còn một kiểm tra kiến trúc thất bại ở cả nhánh và bản gốc. |

**Lỗi có sẵn** · [test_dependencies](../backend/tests/contract/test_api.py) chỉ chấp nhận thư viện chuẩn và một số import nội bộ. Trên cả `83354e2` và nhánh này, kiểm tra dừng tại `domain/saved_agents.py` do import `pydantic`. Đối chiếu toàn bộ cặp tệp và import tuyệt đối theo tiêu chí đó cho kết quả 68 cặp ở mỗi bản, không phát sinh cặp mới. Giữ nguyên bài kiểm tra.

### Đánh giá hành vi

- **Supplier Pulse** có 10 node, 11 cạnh. Ba nguồn Apify từ trang huấn luyện trả 8 bài của 6 nhà cung cấp. Tóm tắt, cảm xúc và kiểm chứng nguồn cùng dùng một tập bài. Ghép theo đường dẫn để việc sắp xếp lại không làm sai nguồn.
- **Call Review** có 9 node, 11 cạnh. Trên 8 cuộc gọi tổng hợp, bốn nhánh tạo tóm tắt, cảm xúc, kiểm chứng và điểm huấn luyện. Từ chối mã bản ghi trùng nhưng lời thoại khác nhau. Điểm dựa trên bốn hành vi kiểm chứng được.
- **Tự tạo skill** thành công sau một lượt sửa kế hoạch cho RSS. `Clean Feed` bỏ dấu #, chuyển chữ hoa, loại trùng và sắp xếp. Trên Canvas, một yêu cầu chỉnh sửa riêng tạo đề xuất hai phép xử lý sau RSS. Việc thêm skill mới cần xác nhận. Kiểm thử tự động kiểm tra dùng lại skill có cùng quy tắc, chặn lệnh ngoài tập được phép và ngăn ghi đè cùng tên.
- **Hội thoại** giải thích đúng khác biệt giữa phản hồi tích cực và việc hẹn giờ gọi lại. Pip hỏi rõ nghĩa của “chậm” trước khi tạo agent. Đọc ảnh PNG được chấp nhận. Nếu bắt buộc chặn JPEG, Pip giải thích giới hạn của bộ chọn tệp và hỏi lại.
- **Giới hạn** · Danh mục Neo4j chỉ cấp các trích đoạn chính sách, schema và quan hệ được phép. Truy xuất dùng đặc trưng token và trigram 256 chiều trên máy. AI là các skill mô phỏng. Apify đọc trang mẫu được phép và có thể trả bản lưu gần nhất. Không kiểm thử dữ liệu ngân hàng thật.

### Chi phí xử lý và khả năng tái lập

Trong quá trình chỉnh sửa, ba lượt chạy liên tiếp của bộ 12 tình huống đạt **8/12 → 10/12 → 12/12**. Đã sửa cách hiểu định dạng đầu vào, điều kiện lọc cột trạng thái, giới hạn mặc định và thời điểm duyệt báo cáo. Lượt cuối có một câu hỏi bổ sung về cách tìm kiếm RSS. Bộ thử đánh giá cả tiếng Việt và tiếng Anh. Kết quả ghi nhận cho lần chạy này, có thể thay đổi theo phản hồi của model.

| Lượt tạo với `Baseline A` | Token vào và ra | Số lần lập kế hoạch |
| --- | ---: | ---: |
| Supplier Pulse | 11.523 | 1 |
| Call Review | 11.576 | 1 |
| Clean Feed và bước duyệt | 15.246 | 2 |
| RSS và Facebook, tách hai nhánh rồi duyệt | 14.808 | 2 |

Bộ 12 ca thường ngày dùng **128.840 token qua 38 lần gọi**, trung bình **10.737 token/agent**, trung vị **8,13 giây** từ câu đầu đến phản hồi dựng. Số liệu bao gồm hỏi đáp, lập kế hoạch và đánh giá, có tính token đầu vào đã cache. Không tính thời gian chờ người duyệt hoặc chi phí chạy agent sau khi tạo.

Để chạy lại trên VM, dùng hai script benchmark trong container QA của Pip với catalog huấn luyện và khóa model được mount chỉ đọc. Chuyển JSONL từ `benchmark-pip-factory.py` sang container frontend dưới dạng tệp chỉ đọc. Đặt `PIP_FACTORY_RESULTS` bằng đường dẫn tệp và chạy `pnpm exec vitest run tests/pip-runtime.test.ts`. Bằng chứng cục bộ trên VM ở `qa/factory-plan-s1lb` gồm `bench5`, `live7.jsonl`, `bridge1`, `pw3log`, `pw4log`, `web7`, `broad3`, `baseline-log` và ảnh trong `shots/`. Cả ba khối Mermaid đã được kiểm tra bằng `beautiful-mermaid`.

### Sơ đồ Pip và Agentic Factory · 26/12/2026

Đã dựng [luồng nhà máy](pip-factory.md#luồng-nhà-máy) từ [một nguồn](diagrams/pip-factory.mjs) và kiểm tra trên `phuoc-web-vm` trong `qa/pip-chart-3786831`. Sơ đồ phân biệt nhánh lưu nháp của Studio public với nhánh phê duyệt và Apply của Studio Enterprise.

- SVG và draw.io có cùng 45 khối và 51 đường nối. Cả 8 hình thoi đều có ít nhất hai nhánh ra. Mermaid đầy đủ cũng có 45 khối và 51 đường nối. Ba sơ đồ Mermaid trong Markdown đều dựng được.
- Chromium mở SVG ở kích thước 1540 × 3020 và thu về 896 × 1757 khi nhúng. Kiểm tra không phát hiện khối hoặc nhãn chồng nhau. Đã xem bản thu nhỏ, xác nhận PNG 3080 × 6040, PDF một trang và sáu liên kết tệp sơ đồ.

### Graph cha Pip và điều phối hội thoại · 26/12/2026

Đã đối chiếu [sơ đồ tổng](pip-factory.md#pip-orchestration) với `make_pip(...).get_graph()` và `get_subgraphs()` trong container QA không kết nối mạng trên `phuoc-web-vm`. Mã `pip_factory.py` trong `qa/factory-plan-s1lb` trùng Git blob của nhánh. Mỗi nhánh `discuss`, `query`, `factory` nối từ `START` tới `END`. Chỉ `factory` là subgraph. Hai bộ `test_recorder_learning.py` và `test_recorder_projects.py` đạt **59/59** với dữ liệu kiểm thử.

Đã dựng sơ đồ và kiểm tra trong `qa/pip-orchestration-d542212`. Bản diễn giải gồm 41 khối, 43 đường nối và 7 hình thoi. SVG và draw.io khớp từng cạnh. PNG đạt 3080 × 6040, PDF một trang. Chromium đọc được SVG khi nhúng. Cả bốn khối Mermaid trong Markdown dựng được. So sánh từng byte với bản gốc cho kết quả trùng khớp ở bốn tệp SVG, PNG, draw.io và Mermaid của sơ đồ nhà máy.

<a id="supplier-readme-checks"></a>

## ATOMS · Supplier Status Tracker and the project overview · 26 December 2026

On `phuoc-web-vm`, the API test image built from [10cc48d](https://github.com/PhuocDang2104/hongkong-agent-factory/commit/10cc48dd23e45cee92d14b2d6cb6dddb7b78f1ea) passed all 37 [supplier contract tests](../backend/tests/contract/test_supplier.py). A separate check used the [synthetic records](../backend/src/factory/domain/supplier.py), local rules and an in-memory outbox with networking disabled. No live bank, mail or model service took part.

| Check | Expected result | Passed |
| --- | --- | ---: |
| Contract outcome | Status, responsible team and next step match the fixed answer key. | 10/10 |
| Evidence | Each contract links to its own contract, risk, supplier and correspondence records. | 40/40 |
| Day 7 and day 8 | Two supplier states × two contract stages × five risk outcomes × two days. Only unresolved cases produce a draft on day 8. | 40/40 |
| Addressing | Each draft names the expected recipient team. | 6/6 |
| Rejected sends | Six sends before approval and six repeats after delivery are rejected. | 12/12 |
| Approved sends | Each manually approved draft reaches the test outbox once. | 6/6 |

The checks used an eight-day minimum for reminders. Three of the ten contracts were ready for a human signature. Six of the seven remaining contracts met the reminder threshold. The 114 assertions include multiple checks on the same fixtures.

The README preview on the same host loaded all five original figures. Chromium showed no horizontal overflow at widths of 320, 375, 970 and 1050 pixels in light and dark layout checks. The public smoke check passed.

## 2026-12-26 · README tour and deployment address review

The README links to the Supplier Status Tracker recording while public access is deferred until after the hackathon. The landing tour uses 92 browser captures over 21 seconds, with no browser chrome. All five proposal diagrams remain unchanged. Chromium verified 57 links for local targets and anchors where applicable. Light and dark Markdown previews at 320, 375, 970 and 1050 pixels showed no horizontal overflow.

The verified cloud host ran 60 backend checks for Recorder, voice and publication and 42 frontend tests for Mirror, supplier workflows and Pip. TypeScript and targeted lint passed. A document pass checked 16 PDFs, replaced 11 launch links in the product brief with the video and preserved the text on all 21 pages. OCR screened 192 existing raster files. The URL guard checks the current tracked tree against the private deployment map. Git history, older branches and prior CI summaries remain private and outside this check.

The checked tree at `5dfa692` contained 1,270 tracked paths and no configured host or deployment IP matches. Both controls in a temporary positive test were detected. A nested QA checkout initially stopped the rollout before the build. Removing the nested Git metadata restored the clean checkout check. The retry passed, including the cloud smoke tests. Both HTTPS origins returned the expected Mirror and Recorder permissions. The English desktop and Vietnamese mobile landing pages passed keyboard focus and viewport checks. Production and the separate test site accepted the same image revision.


## 2026-12-28 · Guided tour for the first visit

Someone arriving in Factory for the first time is led through five stops. Each stop lights the real control, dims the rest of the page and explains it in one or two sentences: Assistant, the message box, Proactive Suggestions, Run on a sample agent, and Agents. The lit control keeps working. The tour can be skipped at any stop, with the button or Escape, and reopened from **Settings → Replay the tour**. The browser remembers it as seen once it is skipped or finished.

- It starts only on an arrival from sign-in, the landing page or the Mirror guide (`intro=1`). Direct links to Canvas, Assistant, Mirror and Recorder are never interrupted.
- It waits for the loading screen and the flight into the 3D office. A computer without a graphics card needs about 31 seconds to land, so the tour stops waiting after 15.
- The help text in Settings now uses the names on screen: Assistant, Pip, Canvas, Run, Activity and Agent settings.

Checked on `phuoc-web-vm` with the compiled pages from this branch in front of the live API, using the demo account. TypeScript, ESLint and 422 Vitest tests passed. [Five Chromium scenarios](../tests/e2e/factory-tour.spec.ts) passed: the full path with Back and the final jump to the message box, Skip, Escape and replay with keyboard focus kept on the card and the lit control, every stop at 390 and 320 pixels in the dark theme without motion in both languages, and the 3D arrival. Two first-visit Mirror scenarios and three loading screen scenarios still pass.

The scenarios fail as expected when the shade lets clicks through, Escape reaches the page, Tab leaves the tour, or the 3D flight is ignored. The first run also caught a real fault: the card was hidden when it asked for focus, so keyboard users started outside the tour.

Pressing the lit Run button was not exercised, because it would record a run in the shared demo account. The two Settings and motion scenarios tried in `workspace-nav.spec.ts` look for the older Query box and also fail on the live version without this change.

## Hong Kong · No-Code Agent Studio · 2026-12-31

The existing ATOMS deployment keeps the React Flow canvas, the five Factory departments, versioned skills and separate action approvals. The landing, three tour posters, model settings and [gallery](visual-review.md) use the Hong Kong identity. Earlier benchmarks retain their original measurements. [Provider configuration](model-providers.md) describes the new routes.

Verified in the project QA directory on the designated host with synthetic data.

| Check | Evidence |
| --- | --- |
| Frontend | TypeScript and ESLint passed. All 413 tests passed in 47 files. The Studio bundle built, including the 3D module. |
| Backend | Ruff passed. The expanded container run passed 656 tests. 20 were skipped and one database routing check was reserved for staging. Qwen and DeepSeek tests used synthetic transports. |
| Host separation | A combined test run exposed the private middleware on public requests. The entrypoints now create separate app instances. A regression test checks each boundary. |
| Visual review | Chromium rendered the landing, 2D agent directory, AI tools and Supplier Status Tracker. The 3D tour frames were re-rendered with the original camera paths. The five-page PDF and editable platform diagram passed structural checks. |
| Additional source-tree check | When the monorepo is mounted under the test image, test_dependencies rejects the existing Pydantic import in domain/requirements.py on both the previous main and the new tree. The standard image places the package at /app/src. |


### One Hennessy and model routing · 2026-12-31

On the verified Google Cloud host, Blender generated the [authoring scene](../assets/blender/OneHennessy.blend) and the split [tower model](../frontend/studio-public/district/hennessy.glb). Chromium rendered the [street entrance and tower](visual-review.md) in Studio. Proportions are visual estimates from reference photographs. The original interactive floors remain in place.

| Check | Result |
| --- | --- |
| Studio | TypeScript, ESLint and all 413 tests in 47 files passed, including with the public recorder flag. The Node test environment has no browser origin. Studio now tests for it before enabling public capture. |
| Backend | Ruff passed. The container run covered unit, contract and sovereign suites with the API contracts mounted. 661 passed, 20 skipped, one database routing case excluded for staging. |
| AI transports | Ten tests across the two provider contract files passed with synthetic credentials and local transports. Checks include Kimi tool continuation, Qwen ASR, TTS, Live interruption and Query transcription. No billed calls or model quality claims. |
| Deployment | The first Hong Kong revision c3b091f passed the existing main deployment pipeline. The new secret slots are optional. Follow [model setup](model-providers.md) to activate each provider and verify its entitlement. |

### Studio browser verification · 2026-12-31

Revision b8bfbec passed the main deployment pipeline and all 433 checks in the isolated sovereign suite, including the database-backed tests. Counts overlap with the earlier container suite. The public API reported empty Kimi, Qwen and DeepSeek slots. The installed compatibility route remained available.

Chromium used a separate synthetic sandbox. Sign-in, three agent cards, keyboard access to the supplier workflow, Chat Live, Skills and AI models opened without page exceptions. The mobile check covered Vietnamese settings and agents at 390 px. The downloaded tower matched the source GLB by SHA-256.

The [voice regression](../tests/e2e/qwen-live.spec.ts) passed on the host with a virtual microphone and intercepted model traffic. One final transcript reached Pip once and the browser played one synthesized test clip. No provider credentials were used. The public image now relies on the existing media policy in the site configuration.

Visual inspection found two marks modeled as triangles in the Agents room. Both were replaced in the office mesh. Chromium rendered the [updated desk and wall](images/atoms-agents-3d.jpg) on the QA host, and 413 UI tests passed against the revised asset.

### Square tower and Hong Kong Studio · 2026-12-31

Blender 4.3.2 on the project VM generated the [tower and reception](visual-review.md) with a square shaft. The model width increased from 36.8 to 41.4 m. Both interactive floors use the same perimeter. The gallery stays attached to the shaft during arrival and lifts with Agents when Archive opens. The existing office furniture, agent slots, theme and interaction targets remain in place.

The login camera pulls back for 1.95 s and enters Agents over 2.30 s of visible animation time. Direct navigation, reduced motion and the Archive transition retain their separate timing.

- TypeScript and ESLint passed on the project VM. Vitest passed 414 tests in 47 files. The geometry regression reads the Blender export and compares the shaft, gallery and crown against the slab and glazing.
- Chromium rendered a synthetic session in English at 1220 × 780 and Vietnamese at 390 × 844. The second framing pass kept the nearest corner visible. The browser received matching tower and office assets. No page exceptions were recorded.
- The VM verified read access to the renamed GitHub repository using its existing deploy key. Caddy validated the Studio host configuration. The new HTTPS origin returned 200 for the landing page, login, Agents and model status. The CI status endpoint returned the approved state. Deployment hostnames stay in VM configuration.

## 2026-12-31 · Mirror onboarding and the Factory tour on Hong Kong Studio

The Hong Kong build keeps the Mirror welcome screen and its Back controls from #15, #20 and #21. The Factory tour follows the welcome screen when the visitor skips setup. Settings keeps the AI model panel and offers separate actions to reopen Mirror setup and replay the tour. The Run step uses a built-in agent with a ready version and no pending review. Without one, the tour skips that step. Keyboard navigation skips hidden file inputs.

On the project VM, the candidate based on `d9d0f2d` passed the public Studio build, TypeScript, ESLint and all 447 Vitest checks. Seven [tour scenarios](../tests/e2e/factory-tour.spec.ts) and six [Mirror setup scenarios](../tests/e2e/mirror-setup.spec.ts) passed in Chromium. Coverage included English and Vietnamese, 320 and 390 px layouts, reduced motion, 3D arrival, Back, Escape, Shift+Tab and replay.

The highlighted Run button produced a Canvas receipt and a visible result for Supplier Pulse in an expiring QA workspace using the bundled sample board. The deleted-demo case used a simulated workspace with a personal agent. The desktop module was simulated. These checks did not install the extension on a user device or call a paid feed.

## 2026-12-31 · Hong Kong voice and reasoning services

- Verified on the designated VM against main at `940a39a`, using synthetic data. The public Studio routes Pip and Factory reasoning through SCNet AI. The live recorder, transcription, synthesis, vision and embedding adapters use OpenRouter. Credentials are mounted at runtime.
- The live Pip question identified the supplier sheet. A Factory planning request produced a workflow with a deduplication step. Speech tests returned English and Vietnamese transcripts. The recorder returned 119,040 bytes of audio in one English turn and proposed the strict greater-than operator in a Vietnamese sheet clarification before returning 430,080 bytes of audio.
- Native PDF input returned HTTP 400. The text parser and Qwen returned a structured answer for the same synthetic policy PDF. Image input remains on the vision path.
- Backend lint passed. The isolated suite passed 671 cases, with 20 skipped and one database-backed case deselected. Frontend TypeScript and lint passed, with 447 tests across 50 files.
- Historical benchmark labels A, B, C and D identify prior configurations. Their scores are not measurements of these routes. The four unused PNG masters were removed from the current tree. The landing page keeps its existing WebP assets.
- Cloud acceptance for commit cc64969 passed. The public model profile confirmed the five selected routes. Chromium received one ASR transcript, one live audio reply (134,400 bytes) and a text reply from Pip. Desktop and mobile checks covered Agents, Canvas, Query, skills and the English and Vietnamese settings views.
- The separate document recognition adapter also rejected native PDF input. Switching that adapter to the text parser returned 808 characters from the synthetic PDF. The staging rerun passed all 19 model and routing checks, including the isolated database test for Factory approval, deployment and idempotent runtime.

## 2026-12-31 · Resume a Factory tour after a reload

On the previous public build, reloading at the welcome or in Assistant dropped the guide. Escape left keyboard focus on the page body, including after a replay from Settings. At 1280 × 540 the guide overlapped the message field in English and Vietnamese.

- The active stop belongs to the current browser history entry. Refreshing keeps the step and the selected Suggestions view. Opening a fresh link still opens the requested workspace. Dismissal clears the stop and keeps the existing browser preference.
- Escape, Skip and Close return focus to the replay button when present or to the highlighted control. A sample Run control is highlighted only while the matching sample is selected.
- The shorter desktop layout keeps the whole message field clear. The phone layout retains its original sizing.

Verified on the project cloud host using a compiled candidate and isolated demo sessions. TypeScript, the production frontend build, ESLint, 447 unit tests and 17 Chromium scenarios passed. The [tour checks](../tests/e2e/factory-tour.spec.ts) cover reloads through all five stops, replay, dismissal, keyboard access, the short desktop layout, 320 and 390 px widths, both languages, reduced motion, the 3D arrival and the missing sample case. Mirror checks used a simulated desktop module. The published extension was excluded.

## 2026-12-31 · English-only ATOMS interface

ATOMS opens the tour, sign-in, Studio and Mirror in English. Legacy links with `?lang=vi` retain their destination, role and fragment. The previous language preference no longer switches the interface. Chat Live uses US English. Local assistant templates and sample skills use English while preserving user input and saved conversations. Procurement displays also accept the tone labels and report prefixes in older receipts.

The project cloud host was unreachable. With permission, verification used a local standalone build, synthetic records and simulated browser speech. TypeScript, ESLint, the Vite build, 448 unit tests and all 15 selected Playwright scenarios passed. Chrome checks used a Vietnamese browser locale and included old language links, keyboard navigation, the phone layout, sign-in, Mirror setup, Studio settings and chat.

Across 36 page and viewport combinations at 320, 390 and 1440 px, the page language remained English and there was no horizontal overflow. Recorders and the supplier workspace showed their English fallback states where service data was unavailable. A separate check reopened an existing synthetic chat and verified English responses after a new prompt and after starting a new conversation. No cloud deployment or live provider test was performed.

### README architecture figure · 2027-01-01

Verified the README image and full-size link point to the same 2048 × 2048 Blender render. The PNG matches the approved Hong Kong stack export by SHA-256.

### 2027-01-01 · Pre-merge review of main 85f08a7 into codex/proactive-review 3abfd2c

On phuoc-web-vm, the Git merge preview had seven conflicted files. Only the clean frontend was staged in isolated QA. TypeScript, lint, 479 unit tests and 17 Chromium scenarios with controlled APIs passed. An additional edit from five rows to two required a new assessment, created one project on double click and sent nothing on reload. The live English Skills invoice card failed against the existing 8104 backend (trace `88a8b170f0447bb3ce3c08eef3ed8cb6`). Two direct retries returned supported. The main reviewed example returned supported twice.

Isolated synthetic replays used the two original server images with live models, not a resolved backend. Feedback Cleanup reached TESTED on the branch and timed out twice on main. Contract Review reached TESTED on main and on two of three branch runs. A generated table fixture with a blank row blocked the other branch run (`be4ad7d1ebff1c1ddb307223f856333b`). Both invoice agents passed independent amount checks on the original and changed batches. Both servers rejected altered or cross-session approvals. With controlled model replies, a contradictory pass with unresolved issues issued an assessment on main only. A mandatory timeout yielded 503 on main and clarification without an assessment on the branch.

The automatically combined test_recorder_projects.py run against the branch passed 11 tests and failed one low versus medium effort assertion. Supplying the two reviewed main plans to the branch without model access still required business examples. These findings need resolution before the full merged backend can be tested. No deployment or change to either running stack.

### 2027-01-01 · 8104, Pip and Factory after integrating main 1e5ec98

Resolved the seven reviewed paths on codex/proactive-review. The additional main revision since 85f08a7 changed documentation only. The deployment on phuoc-web-vm uses test release `8097de21bad117db`, previous `2396d8a0fd9b986c`. Verified the combined frontend source, assets, nginx files and E2E tests against the previously built QA tree before reusing its public image. The Studio runtime loaded its editor services without the Recorder dependencies. All six test services were healthy. Production container IDs, the deployment markers and the test database container were unchanged.

Offline on the VM, Ruff passed, 357 Recorder tests passed, and the contract and reviewed procurement run passed 335 tests. The initial run exposed four tests with inconsistent clocks and two tests still expecting a null result on terminal failure. The regression checks now assert typed timeout and invalid-output errors, bounded retry counts and preservation of all seven decisions without a grant. The contract run was repeated as the snapshot owner after its first read-only mount denied access to OpenAPI. The previous combined frontend passed 479 unit tests, TypeScript and lint.

Live synthetic checks on 8104 measured chat through first creation, excluding a separate starter check, deliberate stale requests, reruns and duplicate submissions. Each row represents one run. All six reached TESTED with seven decisions and two passing business cases. An unchanged retry returned the same project. Changed brief, wrong session and another project using the same ticket returned 409.

| Flow | Seconds | Chat trace |
| --- | ---: | --- |
| Feedback Cleanup | 22.44 | `0f66a209941a1a0ee2d5f5e2828bbf2e` |
| Contract Review | 61.25 | `4f18b15cbcec2b195e22d58f3c95eb1f` |
| Vietnamese reconciliation | 30.16 | `21f7e8653d2472bba0c987288cdc392c` |
| English Skills invoice, report input off | 7.72 | `b8784f62742e93976db5d550a486346d` |
| Procurement table, one manual run | 9.58 | `45be5c7e27c679954ccc40b0c742d70a` |
| English Skills invoice, report input on | 10.29 | `9616184b31a83bc7000c0a17acc52ba1` |

The two invoice starter checks took 0.13 and 0.19 seconds. The procurement starter check took 0.33 seconds. These exact examples had versioned tests and real compilation and execution without a generation in the recommendation trace. The approved agent still went through Pip and Factory. Reconciliation returned PO-008 at +80,000 VND and six rows on the changed batch. Checked each nonzero difference independently. Replayed the returned feedback, contract and procurement graphs on two additional synthetic batches each. Review counts were 0, 1 and 1 respectively per batch. For extracted reports this checks delivery and approval after extraction, not extraction accuracy. No external delivery.

On the slower Contract Review trace, intake took 26.59 seconds. The example writer generated a padded row. It retried before freezing the cases and the first plan passed without replanning. Chromium passed 18 controlled scenarios and three live checks, including a Skills draft, a Feedback Cleanup project that survived reload and Contract Review via demo sign-in. The latter had exactly one HITL and no duplicate proposal (query trace `6469ed6aec8e4d9cc16341c12254b928`, no additional generation). Feedback's Proactive trace `be92ffe798d0d698efd3b7619a601b12` returned SKIP.

### 2027-01-01 · Production rollout of eaead9b

GitHub main advanced from 1e5ec98 to eaead9b without another merge conflict. The prior serving tree eaac09a differed from the base only in README and documentation. The release patch for backend, frontend and E2E matched the 8104 snapshot 8097de21bad117db. The public JS bundle set and 211 Python sources in each of the API and PA images matched their test counterparts.

The production timer approved tree 671ead8039c35927bcec0c7bf20cad6a28d72f3f at 09:26:13 UTC. GitHub Actions run 53118637929 succeeded. All six public services were healthy. From the VM, 65 GETs each to /login and /api/v1/office on the primary HTTPS host during deployment and verification returned 200. The separate staging knowledge check saw three startup 502s, then passed its automatic retry and an independent MS-01 lookup. The previous public tree is retained for rollback. The 8104 containers, public DB container and tracing bridges kept their IDs.

Both HTTPS hosts returned the checked invoice and procurement recommendations. All four production traces contained a passing business test without a model generation. This production check stopped before creating a project. The full Pip to Factory creation tests above ran on 8104. Disk free at the final check was 3,085,872 KiB, below the 3 GiB preflight floor for a subsequent build.
