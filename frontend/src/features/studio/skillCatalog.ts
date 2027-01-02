import { clean } from './composer'
import { catalog, modelSkill, type Choice, type Skill } from './pipeline'
import { describeRecipe, validRecipe, sources, processing, intelligence, type Recipe } from './recipes'
import { details, isAi, aiNamesVi, type AiSkill } from './aiSkills'
import { skillGuide } from './skillGuides'

const sections = [
  ['Sources', [...sources, 'vnSocial', 'smartbotIn']],
  ['Processing', [...processing, 'smartbotReply', 'smartbotNotify']],
  ['Intelligence', [...intelligence, 'stt', 'tts', 'ocr', 'informationExtraction', 'conversationSummary',
    'documentSummary', 'sentiment', 'smartbotRag']],
] as const

type BuiltIn = typeof sections[number][1][number]
export function isLibraryTool(key: string): key is BuiltIn {
  return sections.some(([, items]) => items.some(item => item === key))
}
const tips: Record<BuiltIn, string> = {
  hitl: 'Pause after a task for human approval (HITL). Only approved input can continue to the next step.',
  x: skillGuide('x').summary,
  facebook: skillGuide('facebook').summary,
  linkedin: skillGuide('linkedin').summary,
  apify: skillGuide('apify').summary,
  rss: skillGuide('rss').summary,
  input: 'Provide your own sample rows, one per line.',
  imageInput: 'Read a PNG or JPEG on this device. Review the text before extracting a table.',
  documentInput: 'Read PDF or Office text in ATOMS. Choose SCNet or Qwen for a file when enabled.',
  textInput: 'Paste text or open a UTF-8 TXT or CSV file at Run. Pair with Extract & summarize.',
  tableReport: 'Extract a table and summary from reviewed text. Attach a short source excerpt to every row.',
  vision: skillGuide('vision').summary,
  extract: 'Strip hashtag symbols and collapse repeated spaces.',
  parse: 'Normalize the spacing around topic and title separators.',
  filter: 'Keep rows matching any of your comma-separated keywords.',
  unique: 'Collapse repeated rows, ignoring case and accents.',
  merge: 'Combine the connected branches into a single list of rows.',
  limit: 'Keep the first 1 to 100 results. Set the count in the inspector.',
  analyze: 'Match incoming stories against known items and keep the new ones.',
  model: 'Use simulated model output to format a brief or count stories by topic.',
  stt: 'Preview a transcript from a sample audio recording.',
  tts: 'Preview how text would be read aloud without generating audio.',
  conversationSummary: 'Summarize the main points of a conversation from its transcript.',
  ocr: 'Read the sample text layer of a photo or scanned document.',
  informationExtraction: 'Extract case, invoice and transport details from a document template.',
  documentSummary: 'Summarize the key points of a document.',
  vnSocial: skillGuide('vnSocial').summary,
  sentiment: 'Classify posts and comments as positive, neutral or negative.',
  smartbotIn: 'Import sample messages from Zalo, Facebook, Viber or Telegram.',
  smartbotRag: 'Answer questions using accessible policies or the TF-1041 sample. Cite the source or request a document ID.',
  smartbotReply: 'Preview an agent’s reply on Zalo, Facebook, Viber or Telegram.',
  smartbotNotify: 'Draft a notification for Zalo, Facebook, Viber or Telegram.',
}

const namesVi: Record<Skill, string> = {
  tableStep: 'Xử lý bảng',
  apify: 'Apify', hitl: 'Phê duyệt thủ công',
  imageInput: 'Ảnh đầu vào', documentInput: 'Tài liệu đầu vào', textInput: 'Văn bản / CSV', tableReport: 'Trích xuất và tóm tắt',
  x: 'X', facebook: 'Facebook', linkedin: 'LinkedIn', rss: 'Nguồn RSS', input: 'Nhập văn bản',
  vision: 'Nhận diện hình ảnh', extract: 'Trích xuất văn bản', parse: 'Chuẩn hóa dữ liệu',
  filter: 'Lọc theo từ khóa', unique: 'Xóa dòng trùng', merge: 'Gộp dữ liệu', limit: 'Giới hạn số dòng',
  analyze: 'Agent lọc tin mới', model: 'AI model', recipe: 'Kỹ năng tùy chỉnh',
  output: 'Bản tin hằng ngày', context: 'Nhiệm vụ', operation: 'Nhiệm vụ của agent',
  ...aiNamesVi,
}

const tipsVi: Record<BuiltIn, string> = {
  hitl: 'Dừng sau tác vụ để người dùng kiểm tra (HITL). Chỉ chuyển kết quả sang bước tiếp theo khi được duyệt.',
  x: skillGuide('x', true).summary,
  facebook: skillGuide('facebook', true).summary,
  linkedin: skillGuide('linkedin', true).summary,
  apify: skillGuide('apify', true).summary,
  rss: skillGuide('rss', true).summary,
  input: 'Nhập dữ liệu mẫu, mỗi dòng một mục.',
  imageInput: 'Đọc ảnh PNG hoặc JPEG trên máy và kiểm tra văn bản trước khi lập bảng.',
  documentInput: 'Đọc PDF hoặc Office trong ATOMS. Chọn SCNet hoặc Qwen cho từng tệp khi được bật.',
  textInput: 'Dán văn bản hoặc mở TXT, CSV mã hóa UTF-8 khi chạy. Kết nối với Trích xuất và tóm tắt.',
  tableReport: 'Lập bảng, tóm tắt từ văn bản đã kiểm tra và trích dẫn nguồn cho từng dòng.',
  vision: skillGuide('vision', true).summary,
  extract: 'Xóa dấu thăng và khoảng trắng thừa.',
  parse: 'Chuẩn hóa khoảng cách giữa chủ đề và tiêu đề.',
  filter: 'Giữ các dòng chứa ít nhất một từ khóa trong danh sách phân cách bằng dấu phẩy.',
  unique: 'Loại bỏ dòng trùng lặp, không phân biệt chữ hoa, chữ thường hay dấu.',
  merge: 'Gộp các luồng dữ liệu thành một danh sách.',
  limit: 'Giữ lại từ 1 đến 100 dòng đầu tiên theo số lượng bạn chọn.',
  analyze: 'So sánh với tin đã đọc để chỉ giữ lại tin mới.',
  model: 'Dùng kết quả mô phỏng để soạn bản tin hoặc đếm số tin theo chủ đề.',
  stt: 'Xem bản chép lời từ một đoạn ghi âm mẫu.',
  tts: 'Xem trước lời đọc từ văn bản mà không tạo tệp âm thanh.',
  conversationSummary: 'Tóm tắt các ý chính từ bản chép lời hội thoại.',
  ocr: 'Đọc lớp văn bản mẫu trong ảnh chụp hoặc tài liệu quét.',
  informationExtraction: 'Bóc tách thông tin hồ sơ, hóa đơn và chứng từ vận tải theo mẫu.',
  documentSummary: 'Tóm tắt các ý chính của tài liệu.',
  vnSocial: skillGuide('vnSocial', true).summary,
  sentiment: 'Phân loại bài đăng và bình luận theo cảm xúc tích cực, trung lập hoặc tiêu cực.',
  smartbotIn: 'Đưa tin nhắn mẫu từ Zalo, Facebook, Viber hoặc Telegram vào quy trình.',
  smartbotRag: 'Tra cứu quy định được phép xem hoặc hồ sơ mẫu TF-1041. Trả lời kèm nguồn hoặc yêu cầu mã tài liệu.',
  smartbotReply: 'Xem trước phản hồi của agent trên Zalo, Facebook, Viber hoặc Telegram.',
  smartbotNotify: 'Soạn thông báo nháp cho Zalo, Facebook, Viber hoặc Telegram.',
}

const groupsVi: Record<string, string> = {
  All: 'Tất cả', Saved: 'Đã lưu', Sources: 'Nguồn dữ liệu', Processing: 'Xử lý', Intelligence: 'Trí tuệ nhân tạo',
}
export const groupLabel = (name: string, vi: boolean) => vi ? groupsVi[name] ?? name : name
export const skillName = (key: Skill, vi: boolean) => vi ? namesVi[key] : catalog[key][0]
export function skillFamily(key: AiSkill, vi: boolean) {
  if (vi && key === 'smartbotRag') return 'Messaging · Tri thức'
  if (vi && (key === 'vnSocial' || key === 'sentiment')) return 'Phân tích mạng xã hội'
  if (vi && key.startsWith('smartbot')) return 'Messaging · Kênh liên lạc'
  return details[key].family
}
export const aiNote = (vi: boolean) => vi
  ? 'Mô phỏng trên trình duyệt với dữ liệu mẫu. Messaging không gửi tin nhắn thật.'
  : 'Local previews use sample data. Messaging does not send messages.'

export type Tool = BuiltIn | Recipe
export const pickName = (item: Choice, vi = false) => typeof item === 'string' ? skillName(item, vi) : item.name
export function libraryName(item: Choice, vi = false) {
  if (item === 'tableStep' || item === 'output' || item === 'context' || item === 'operation') return pickName(item, vi)
  return typeof item === 'string' ? skillGuide(item, vi).title : item.name
}
export const glyphName = (item: Choice) => typeof item === 'string' ? item : item.base ?? 'recipe'
export function description(item: Tool, vi = false) {
  if (typeof item === 'string') return (vi ? tipsVi : tips)[item]
  return [item.base && skillName(item.base, vi), describeRecipe(item, vi)].filter(Boolean).join(' → ')
}
export function skillSummary(item: Tool, vi = false) {
  const text = description(item, vi)
  return isAi(item) ? skillFamily(item, vi) + ' · ' + text : text
}
export const sameChoice = (a: Choice, b: Choice) => typeof a === 'string' || typeof b === 'string'
  ? a === b
  : a.name === b.name && a.base === b.base && JSON.stringify(a.steps) === JSON.stringify(b.steps)

const formerTitles: Partial<Record<BuiltIn, string>> = {
  smartbotRag: 'knowledge rag knowledge q&a',
  facebook: 'Đọc bài đăng Facebook',
  linkedin: 'Read LinkedIn updates Đọc tin trên LinkedIn',
  rss: 'Read news headlines Đọc tiêu đề tin tức',
  extract: 'Dọn văn bản',
  parse: 'Format headlines Định dạng tiêu đề tin',
  limit: 'Keep the first few items Giới hạn số mục',
  vnSocial: 'Social intelligence',
  sentiment: 'Social intelligence',
  stt: 'Speech to Text – STT',
  tts: 'Text to Speech – TTS',
}

export function skillGroups(recipes: Recipe[], rulesOnly = false, search = '') {
  const query = clean(search.trim())
  function matches(item: Tool) {
    if (!query) return true
    if (typeof item === 'string' && clean(formerTitles[item] ?? '').includes(query)) return true
    return [false, true].some(vi => {
      const guide = skillGuide(item, vi)
      return clean([pickName(item, vi), skillSummary(item, vi), guide.title, guide.summary].join(' ')).includes(query)
    })
  }
  const group = (name: string, items: readonly Tool[]) => ({
    name,
    items: items.filter(item =>
      (!rulesOnly || !modelSkill(glyphName(item))) &&
      matches(item)),
  })
  return sections.map(([name, items]) => {
    const custom = recipes.filter(recipe =>
      recipe.base ? items.some(key => key === recipe.base) : name === 'Processing')
    return group(name, [...custom, ...items])
  })
}

export const skillLimit = 16
import { scoped } from './employee'
export const setKey = scoped('atoms.skill-sets.v1')
export type SkillSet = { name: string; skills: Choice[] }

export function validSet(value: SkillSet): boolean {
  return !!value && typeof value.name === 'string' && !!value.name.trim() && value.name.length <= 48 &&
    Array.isArray(value.skills) && value.skills.length > 0 && value.skills.length <= skillLimit &&
    value.skills.every((item, i, all) =>
      (typeof item === 'string' ? isAi(item) || Object.hasOwn(tips, item) : validRecipe(item)) &&
      !all.slice(0, i).some(other => sameChoice(item, other)))
}

export function updateLibrary<T extends { name: string }>(items: T[], next?: T, previous?: T) {
  if (previous && !items.includes(previous)) throw Error('The library changed. Reopen the item and try again.')
  const rest = items.filter(item => item !== previous)
  if (!next) return rest
  if (rest.some(item => item.name.toLowerCase() === next.name.toLowerCase())) {
    throw Error('This name is already in use. Choose another name.')
  }
  return [next, ...rest]
}
