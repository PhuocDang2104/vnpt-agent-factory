import { catalog, type Skill } from './pipeline'
import { skillName } from './skillCatalog'

const skillLabels = new Map((Object.keys(catalog) as Skill[]).map(k => [String(catalog[k][0]), skillName(k, true)]))
const outputModes = new Map([['Original', 'Bản gốc'], ['Brief', 'Tóm tắt'], ['Topics', 'Chủ đề']])

function stepLabel(item: string) {
  const [step, ...values] = item.split(' · ')
  return [skillLabels.get(step) ?? step, ...values].join(' · ')
}

// These messages can also come from saved versions. Match system text only, never prompts, records or custom labels.
const notices = new Map([
  ['Choose a title of up to 64 characters.', 'Tên không được dài quá 64 ký tự.'],
  ['Choose between 1 and 14 fields.', 'Chọn từ 1 đến 14 trường.'],
  ['Give every field a valid name and type.', 'Nhập tên và chọn kiểu dữ liệu cho từng trường.'],
  ['Use a different name for each field.', 'Đặt tên khác nhau cho từng trường.'],
  ['Select a supported layout, calculation and color.', 'Chọn bố cục, phép tính và màu được hỗ trợ.'],
  ['A board needs a status field.', 'Thêm một trường “Trạng thái” để dùng bố cục này.'],
  ['Add at least two numeric fields for the calculation.', 'Thêm ít nhất hai trường số để tính toán.'],
  ['Select Download tool, then open the HTML file in a browser. It runs offline and saves entries in that browser when storage is available.', 'Chọn “Tải công cụ” rồi mở tệp HTML trong trình duyệt. Bạn có thể dùng công cụ khi không có mạng.'],
  ['Open an agent and select Run. In Activity, expand a run to see its time, status and output.', 'Mở agent và chọn Chạy. Trong Hoạt động, mở một lần chạy để xem thời gian, trạng thái và kết quả.'],
  ['Try “Add a priority field”, “Switch to a board”, “Add fields: Owner, Deadline:date” or “Change the theme to teal”. Type /settings to fine-tune types and modules.', 'Thử “Thêm trường ưu tiên” hoặc “Chuyển sang bảng trạng thái”. Bạn cũng có thể chọn `/settings` để sửa từng trường.'],
  ['Signed-in users share agents, Query and Activity on the same account. Guest sessions and downloaded tools keep their data on this device.', 'Người dùng chung tài khoản chia sẻ agent, Query và Hoạt động. Dữ liệu khách và công cụ tải xuống được lưu trên máy này.'],
  ['Enter a request of up to 16,000 characters.', 'Nhập yêu cầu dài tối đa 16.000 ký tự.'],
  ['Describe what you want to automate. The factory will choose the steps for you.', 'Mô tả việc bạn muốn tự động hóa. Factory sẽ chọn các bước phù hợp.'],
  ['This builder runs workflows on local sample data. Connected services, authentication and live deployments are unavailable. You can add a field to track the information manually.', 'Workflow chạy trên dữ liệu mẫu tại máy. Bản demo chưa hỗ trợ kết nối dịch vụ, xác thực hay triển khai thực tế. Bạn có thể thêm trường để theo dõi thủ công.'],
  ['I did not change this version. Try “Add fields: Budget:number, Owner”, “Rename to Release tracker”, “Use a board” or type /settings.', 'Chưa có thay đổi. Thử “Thêm trường ưu tiên” hoặc chọn `/settings`.'],
  ['The library changed in another tab. Check your changes and try again.', 'Thư viện đã thay đổi ở tab khác. Kiểm tra các thay đổi rồi thử lại.'],
  ['The library could not be saved in this browser.', 'Không lưu được thư viện trong trình duyệt này.'],
  ['Enter a skill name and a supported rule.', 'Nhập tên kỹ năng và một quy tắc được hỗ trợ.'],
  ['Name the set and choose 1–16 distinct skills.', 'Đặt tên bộ và chọn từ 1 đến 16 kỹ năng khác nhau.'],
  ['Wait for the current build to finish.', 'Chờ tạo xong phiên bản hiện tại.'],
  ['Open Add skill to insert it into a workflow.', 'Chọn Thêm kỹ năng để chèn vào workflow.'],
  ['Enable browser storage to configure and run agents.', 'Bật bộ nhớ trình duyệt để cấu hình và chạy agent.'],
  ['Unable to save. Check browser storage.', 'Không thể lưu. Kiểm tra bộ nhớ trình duyệt.'],
  ['Could not load the feed. Please run again.', 'Không tải được bản tin. Vui lòng chạy lại.'],
  ['The seating plan changed. Try the move again.', 'Sơ đồ chỗ ngồi đã thay đổi. Hãy thử di chuyển lại.'],
  ['Unable to save the seating plan. Check browser storage.', 'Không lưu được sơ đồ chỗ ngồi. Kiểm tra bộ nhớ trình duyệt.'],
  ['Invalid feed or file over 32,000 characters.', 'Nguồn tin không hợp lệ hoặc tệp vượt quá 32.000 ký tự.'],
  ['Use 1–100 article elements.', 'Dùng từ 1 đến 100 phần tử article.'],
  ['Use an array of up to 100 public posts.', 'Dùng mảng chứa tối đa 100 bài đăng công khai.'],
  ['Use RSS, Atom or an authorised public post export.', 'Dùng RSS, Atom hoặc dữ liệu bài đăng công khai được phép xuất.'],
  ['Use 1–100 stories.', 'Dùng từ 1 đến 100 tin.'],
  ['Feed unavailable.', 'Nguồn tin không khả dụng.'],
  ['Invalid source references.', 'Tham chiếu nguồn không hợp lệ.'],
  ['Select the corresponding role.', 'Chọn vị trí nghiệp vụ tương ứng.'],
  ['Request not found in this edition.', 'Không tìm thấy yêu cầu trong kỳ này.'],
  ['Workers use rules. This workflow excludes model steps.', 'Worker chạy theo quy tắc. Workflow này không dùng các bước có mô hình.'],
  ['Use up to 32 skills and 64 connections.', 'Dùng tối đa 32 kỹ năng và 64 kết nối.'],
  ['Invalid skill. Reset the workflow to start again.', 'Kỹ năng không hợp lệ. Đặt lại workflow để bắt đầu lại.'],
  ['Keep exactly one output node.', 'Chỉ giữ một nút đầu ra.'],
  ['Remove the circular connection.', 'Xóa kết nối tạo vòng lặp.'],
  ['Remove the broken connection.', 'Xóa kết nối bị hỏng.'],
  ['Connect a single model to an LLM agent.', 'Kết nối một mô hình duy nhất với agent LLM.'],
  ['Connect every skill to the output or remove unused skills.', 'Kết nối mọi kỹ năng với đầu ra hoặc xóa kỹ năng không dùng.'],
  ['Enter at least one keyword.', 'Nhập ít nhất một từ khóa.'],
  ['Choose a limit between 1 and 100.', 'Chọn giới hạn từ 1 đến 100.'],
  ['Too many items. Add a limit before merging.', 'Quá nhiều mục. Thêm giới hạn trước khi gộp.'],
  ['This step belongs to the workflow.', 'Bước này thuộc workflow.'],
  ['This canvas supports 32 skills.', 'Canvas hỗ trợ tối đa 32 kỹ năng.'],
  ['Add an LLM agent before adding a model.', 'Thêm agent LLM trước khi thêm mô hình.'],
  ['This agent already has a model. Click AI model to change its output style.', 'Agent đã có mô hình. Chọn AI model để đổi kiểu đầu ra.'],
  ['Invalid factory skill.', 'Kỹ năng Factory không hợp lệ.'],
  ['Add a model to the workflow first.', 'Thêm mô hình vào workflow trước.'],
  ['Try “Add LinkedIn”, “Keep only robotics”, “Limit to 3” or “Remove filter”.', 'Thử “Thêm LinkedIn”, “Chỉ giữ ATM”, “Tối đa 3 dòng” hoặc “Xóa bộ lọc”.'],
  ['That step is not on the canvas.', 'Bước này không có trên Canvas.'],
  ['Use a sample of up to 32,000 characters.', 'Dùng mẫu dài tối đa 32.000 ký tự.'],
  ['Remove the document type and entities.', 'Xóa khai báo loại tài liệu và các thực thể.'],
  ['Paste valid RSS or Atom XML, or use one headline per line.', 'Dán XML hợp lệ theo RSS hoặc Atom, hoặc nhập mỗi dòng một tiêu đề.'],
  ['Enter a sample headline or feed with item titles.', 'Nhập tiêu đề mẫu hoặc nguồn tin có tiêu đề.'],
  ['Use up to 100 sample items per run.', 'Dùng tối đa 100 mục mẫu mỗi lần chạy.'],
  ['This handoff would create a loop.', 'Việc chuyển tiếp sẽ tạo vòng lặp.'],
  ['You can link up to eight agents.', 'Bạn có thể nối tối đa 8 agent.'],
  ['Each agent needs a finished version before it can run.', 'Mỗi agent cần có ít nhất một phiên bản hoàn chỉnh để chạy.'],
  ['Agent unavailable. Reopen the agent list.', 'Không tìm thấy agent. Hãy mở lại danh sách agent.'],
  ['Settings changed in another tab. Reopen Configure.', 'Cài đặt đã thay đổi ở tab khác. Mở lại mục Cài đặt.'],
  ['Check the operation, time and keyword settings.', 'Kiểm tra tác vụ, thời gian và từ khóa.'],
  ['Could not read this tool’s entries.', 'Không đọc được bản ghi của công cụ này.'],
  ['No entries yet. Open tool to add sample data.', 'Chưa có bản ghi. Mở công cụ để thêm dữ liệu mẫu.'],
  ['Feed settings changed. Please run again.', 'Cài đặt nguồn tin đã thay đổi. Hãy chạy lại.'],
  ['SPD Bank edition unavailable.', 'Dữ liệu SPD Bank không khả dụng.'],
  ['Agent settings changed. Reopen Canvas.', 'Cài đặt agent đã thay đổi. Hãy mở lại Canvas.'],
  ['Run or settings not confirmed. Check sync status.', 'Chưa xác nhận được lần chạy hoặc cài đặt. Hãy kiểm tra đồng bộ.'],
  ['Wait for the first build to finish.', 'Chờ tạo xong phiên bản đầu tiên.'],
  ['Connect the agent’s data source.', 'Kết nối nguồn dữ liệu của agent.'],
  ['Try “Keep only robotics, remove duplicates, then limit to 3”. You can also clean text, sort A–Z, change case or extract emails.', 'Thử “Chỉ giữ robotics, xóa trùng lặp, tối đa 3”. Bạn cũng có thể làm sạch văn bản, sắp xếp A–Z, đổi chữ hoa và chữ thường hoặc trích xuất email.'],
  ['Use 1–8 steps, keywords up to 80 characters and limits from 1 to 100.', 'Dùng 1–8 bước, từ khóa tối đa 80 ký tự và giới hạn từ 1 đến 100.'],
  ['This skill is incomplete. Create it again in Skills.', 'Kỹ năng chưa hoàn chỉnh. Tạo lại trong Kỹ năng và công cụ.'],
  ['This skill produced over 500 rows. Limit the input first.', 'Kỹ năng tạo ra hơn 500 dòng. Hãy giới hạn đầu vào trước.'],
  ['The library changed. Reopen the item and try again.', 'Thư viện đã thay đổi. Mở lại mục này rồi thử lại.'],
  ['This name is already in use. Choose another name.', 'Tên này đã được dùng. Chọn tên khác.'],
  ['Microphone access is off. Allow it in your browser or type a message.', 'Quyền truy cập micrô đang tắt. Bật quyền trong trình duyệt hoặc nhập tin nhắn.'],
  ['Speech input is disabled by this browser. You can still type.', 'Trình duyệt đã tắt nhập liệu bằng giọng nói. Bạn vẫn có thể nhập tin nhắn.'],
  ['No speech detected. Start the microphone to try again.', 'Chưa nhận được giọng nói. Bật micrô để thử lại.'],
  ['No microphone available. Check your input device or type below.', 'Không tìm thấy micrô. Kiểm tra thiết bị đầu vào hoặc nhập tin nhắn bên dưới.'],
  ['The speech service is unavailable. Try again or type below.', 'Dịch vụ giọng nói không khả dụng. Thử lại hoặc nhập tin nhắn.'],
  ['Listening ended. Start the microphone to continue.', 'Đã ngừng nghe. Bật micrô để tiếp tục.'],
  ['Browser voice services are disabled in private workspaces.', 'Không gian riêng tư đã tắt dịch vụ giọng nói của trình duyệt.'],
  ['Voice playback timed out. The reply is shown below.', 'Quá thời gian phát âm thanh. Bạn có thể đọc câu trả lời bên dưới.'],
  ['Audio playback unavailable. The reply is shown below.', 'Không phát được âm thanh. Bạn có thể đọc câu trả lời bên dưới.'],
  ['Choose the corresponding SPD Bank role at sign in to use this register.', 'Đăng nhập bằng vai trò SPD Bank phù hợp để xem dữ liệu này.'],
  ['This is the first version of this workflow.', 'Đây là phiên bản đầu tiên của workflow này.'],
  ['Voice input stopped. Try again or type a message.', 'Đã dừng nhập bằng giọng nói. Thử lại hoặc nhập tin nhắn.'],
])

export function systemCopy(value: string, vi: boolean) {
  if (!vi) return value
  return notices.get(value) ?? value
    .replace(/^Saved “(.+)” in Skills\. It will run in the next workflow you build here\.$/, 'Đã lưu kỹ năng “$1”. Workflow tiếp theo bạn tạo ở đây sẽ dùng kỹ năng này.')
    .replace(/^Saved “(.+)” in Skills\. Open Add skill to insert it into a workflow\.$/, 'Đã lưu kỹ năng “$1”. Chọn “Thêm kỹ năng” để dùng trong workflow.')
    .replace(/^Packaging stopped at .+\. Edit the definition to try again\.$/, 'Không thể đóng gói công cụ. Hãy kiểm tra cài đặt rồi thử lại.')
    .replace(/^Check the input of (.+)\.$/, (_, item) => 'Kiểm tra đầu vào của ' + stepLabel(item) + '.')
    .replace(/^(.+) is already connected\.$/, (_, item) => stepLabel(item) + ' đã được kết nối.')
    .replace(/^Changed the model output to (.+)\. Run the workflow to see the result\.$/, (_, mode) =>
      'Đã đổi cách hiển thị sang “' + (outputModes.get(mode) ?? mode) + '”. Chọn “Chạy” để xem.')
    .replace(/^(Added|Updated) (.+)\. Run the workflow to inspect the result\.$/, (_, verb, item) =>
      (verb === 'Added' ? 'Đã thêm bước “' : 'Đã cập nhật bước “') + stepLabel(item) + '”. Chọn “Chạy” để xem kết quả.')
    .replace(/^Removed (.+)\.$/, (_, item) => 'Đã xóa bước “' + stepLabel(item) + '”.')
    .replace(/^Saved and added “(.+)”\. Run the workflow to check the output\.$/, 'Đã lưu và thêm “$1”. Chọn “Chạy” để kiểm tra kết quả.')
}
