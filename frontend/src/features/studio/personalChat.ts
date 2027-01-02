import { localIntent, type Intent } from './classifyIntent'
import { lookup, type Bank } from './bank'
import { agentGuide, type AgentView } from './agentGuide'

export type Language = 'vi' | 'en'
type Task = 'checklist' | 'email' | 'summary'
type Reply = { language: Language; text: string; waiting?: Task }
type Turn = { prompt: string; reply: Reply }
type Conversation = { id: number; turns: Turn[]; draft: string }
export type PersonalChats = { language: Language; selected: number; history: Conversation[] }

import { scoped } from './employee'
export const personalChatKey = scoped('atoms.personal-assistant.v1')
export const promptLimit = 2000

export function emptyChats(language: Language): PersonalChats {
  return { language, selected: 1, history: [{ id: 1, turns: [], draft: '' }] }
}

function validLanguage(value: unknown): value is Language {
  return value === 'vi' || value === 'en'
}

export function restoreChats(raw: string | null, language: Language): PersonalChats {
  try {
    const saved: PersonalChats = JSON.parse(raw ?? 'null')
    if (saved && validLanguage(saved.language) && Array.isArray(saved.history) &&
      saved.history.every(chat => Number.isSafeInteger(chat.id) && chat.id > 0 &&
        typeof chat.draft === 'string' && chat.draft.length <= promptLimit &&
        Array.isArray(chat.turns) && chat.turns.every(({ prompt, reply }: Turn) =>
          typeof prompt === 'string' && validLanguage(reply.language) && typeof reply.text === 'string' &&
          (!reply.waiting || ['checklist', 'email', 'summary'].includes(reply.waiting)))) &&
      new Set(saved.history.map(chat => chat.id)).size === saved.history.length &&
      saved.history.some(chat => chat.id === saved.selected)) return saved
  } catch { /* Ignore broken browser data. */ }
  return emptyChats(language)
}

export function newChat(chats: PersonalChats): PersonalChats {
  const blank = chats.history.find(chat => !chat.turns.length && !chat.draft)
  if (blank) return { ...chats, selected: blank.id }
  const id = chats.history.reduce((max, chat) => Math.max(max, chat.id), 0) + 1
  return { ...chats, selected: id, history: [{ id, turns: [], draft: '' }, ...chats.history] }
}

export function deleteChat(chats: PersonalChats): PersonalChats {
  const history = chats.history.filter(chat => chat.id !== chats.selected)
  return history.length ? { ...chats, history, selected: history[0].id } : emptyChats(chats.language)
}

export function updateDraft(chats: PersonalChats, draft: string): PersonalChats {
  const history = chats.history.map(chat => chat.id === chats.selected ? { ...chat, draft } : chat)
  return { ...chats, history }
}

export function postMessage(chats: PersonalChats, input: string, predicted?: Intent, bank?: Bank, view?: AgentView): PersonalChats {
  const prompt = input.trim()
  if (!prompt || prompt.length > promptLimit) return chats
  const history = chats.history.map(chat => {
    if (chat.id !== chats.selected) return chat
    const text = agentGuide(prompt, view, chats.language === 'vi')
      || (bank && !chat.turns.at(-1)?.reply.waiting && lookup(bank, prompt, chats.language === 'vi'))
    const reply = text ? { language: chats.language, text } :
      respond(prompt, chats.language, chat.turns, predicted ?? localIntent(prompt))
    return { ...chat, draft: chat.draft === input ? '' : chat.draft, turns: [...chat.turns, { prompt, reply }] }
  })
  return { ...chats, history }
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
}

function points(text: string) {
  const lines = text.split(/\n+|;|(?<=[.!?])\s+/)
  return [...new Set(lines.map(line => line.replace(/^\s*(?:[•☐*-]|\d+\.)\s+/, '').trim()).filter(Boolean))]
}

function nickname(prompt: string) {
  return prompt.match(/^(?:call me|my name is|tên (?:tôi|mình) là|(?:hãy )?gọi (?:tôi|mình) là)\s+([\p{L}\p{M} '-]{1,36})[.!]?$/iu)?.[1]?.trim()
}

// Local templates only see turns in the selected personal conversation.
function respond(prompt: string, language: Language, turns: Turn[], intent?: Intent): Reply {
  const previous = turns.at(-1)?.reply
  const key = normalize(prompt)
  const say = (vietnamese: string, english: string): Reply =>
    ({ language, text: language === 'vi' ? vietnamese : english })
  const prior = previous?.text ?? ''
  const command = key.split(/[:\n]/, 1)[0]
  const body = prompt.replace(/^[^:\n]*[:\n]\s*/, '')
  const source = body === prompt ? '' : body
  const name = nickname(prompt)
  if (name) return say('Chào ' + name + '! Mình sẽ dùng tên này trong cuộc trò chuyện này.',
    'Hi ' + name + '! I’ll use that name in this conversation.')
  if (/\b(my name|ten (toi|minh)|toi ten gi|minh ten gi)\b/.test(command)) {
    const known = turns.findLast(turn => nickname(turn.prompt))
    const remembered = known && nickname(known.prompt)
    return remembered
      ? say('Bạn đã chọn tên ' + remembered + '.', 'You chose the name ' + remembered + '.')
      : say('Bạn chưa chọn tên trong cuộc trò chuyện này.', 'You haven’t chosen a name in this conversation.')
  }
  if (intent === 'archive')
    return say('Mở Kho lưu trữ → Hoạt động rồi chọn một lần chạy để xem kết quả. Chọn Nhân sự để xem phân công.',
      'Open Archive → Activity and select a run to see its results. Choose Workers to see assignments.')
  if (intent === 'skills')
    return say('Vào Kỹ năng và công cụ, chọn Tạo kỹ năng, nhập “Xóa trùng, lấy 3 dòng” rồi chọn Lưu kỹ năng. Mở kỹ năng vừa lưu trong nhóm Xử lý và chọn Dùng trong Query.',
      'Open Skills/Tools and pick a skill. Try Create skill with “Remove duplicates, then limit to 3” and select Save skill. Select Create skill set, choose skills, enter a name and select Save set. Open the set under Skill sets and select Use in Query.')
  const task: Task | undefined = intent === 'summary' || intent === 'checklist' || intent === 'email' ? intent
    : previous?.waiting
  if (task) {
    const inline = prompt.replace(/^(?:please\s+)?(?:summari[zs]e|tóm tắt|checklist|(?:soạn|viết)\s+(?:thư|email)|(?:draft|write) an email(?: about)?)\s+/iu, '')
    const entry = previous?.waiting ? prompt : source || (inline !== prompt ? inline : prior)
    if (!entry) return {
      ...say('Gửi mình nội dung mẫu ở tin nhắn tiếp theo nhé. Mỗi ý có thể viết trên một dòng.',
        'Send the sample notes in your next message. You can put each idea on a separate line.'),
      waiting: task,
    }
    const notes = points(entry)
    if (task === 'summary') {
      const highlights = notes.slice(0, 3).map(line => '• ' + line).join('\n')
      return say('Các ý chính\n' + highlights, 'Key points\n' + highlights)
    }
    if (task === 'email') {
      const content = notes.join('\n')
      return say('Bản nháp\n\nChào cả nhóm,\n\n' + content + '\n\nMọi người xem và phản hồi giúp mình nhé.\nCảm ơn cả nhóm!',
        'Draft\n\nHi team,\n\n' + content + '\n\nPlease take a look and share your feedback.\nThank you!')
    }
    const items = notes.flatMap(line => line.split(/,\s+/)).filter(Boolean)
    return { language, text: items.map(item => '☐ ' + item).join('\n') }
  }
  if (prior && /\b(shorter|shorten|rut gon|ngan hon)\b/.test(command)) {
    const lines = points(prior).filter(item => !/^(Key points|Các ý chính|Draft|Bản nháp|Chào cả nhóm,|Hi team,)$/.test(item))
    return { language, text: lines.slice(0, Math.max(1, Math.floor(lines.length / 2))).join('\n') }
  }
  if (intent === 'plan') {
    const minutes = Number(key.match(/\b(\d{1,3})[\s-]*(?:min(?:ute)?s?|phut)\b/)?.[1])
    const total = minutes >= 5 ? minutes : 30
    const first = Math.round(total / 6)
    const last = total - first
    const topic = source || prompt
    if (/\b(thuyet trinh|trinh bay|tap duot|pitch|presentation|demo|rehearsal)\b/.test(key))
      return say(
        'Gợi ý tập thuyết trình trong ' + total + ' phút\n\n' +
        '0–' + first + ' phút · Kiểm tra mic, mở slide và chuẩn bị dữ liệu mẫu.\n' +
        first + '–' + last + ' phút · Bấm giờ và trình bày trọn vẹn từ vấn đề đến bản demo.\n' +
        last + '–' + total + ' phút · Ghi lại đoạn vượt giờ và tập lại câu kết.',
        'Suggested ' + total + '-minute rehearsal\n\n' +
        '0–' + first + ' min · Check the mic, open slides and prepare sample data.\n' +
        first + '–' + last + ' min · Time one full run from the problem statement through the demo.\n' +
        last + '–' + total + ' min · Note where you ran over and repeat the closing line.')
    return say(
      'Gợi ý phân bổ ' + total + ' phút\n' + topic + '\n\n' +
      '0–' + first + ' phút · Chọn một kết quả cần đạt.\n' +
      first + '–' + last + ' phút · Làm phần quan trọng nhất và ghi lại vướng mắc.\n' +
      last + '–' + total + ' phút · Kiểm tra kết quả và chọn bước tiếp theo.',
      'Suggested ' + total + '-minute plan\n' + topic + '\n\n' +
      '0–' + first + ' min · Decide what a good result looks like.\n' +
      first + '–' + last + ' min · Work on the main task and note any obstacles.\n' +
      last + '–' + total + ' min · Review the result and choose a next step.')
  }
  const math = key.match(/^(?:tinh|calculate|what is)?\s*(-?\d+(?:\.\d+)?)\s*(% of|% cua|[+\-*/×])\s*(-?\d+(?:\.\d+)?)\??$/)
  if (math) {
    const a = Number(math[1]), b = Number(math[3]), op = math[2]
    const value = op === '+' ? a + b : op === '-' ? a - b : op === '/' ? a / b : op.startsWith('%') ? a / 100 * b : a * b
    if (!Number.isFinite(value)) return say('Phép tính này không cho kết quả hữu hạn.', 'There is no finite result for this calculation.')
    return { language, text: String(Number(value.toPrecision(12))) }
  }
  if (intent === 'ai')
    return say('Mở Kỹ năng và công cụ. Thêm Messaging · Nhận tin, chọn Zalo rồi thêm Messaging · Trả lời để xem trước tin nhắn. Bản demo không gửi tin thật.',
      'Open Skills & tools for speech, OCR, social feeds and chat. Add Messaging · Ingest, select Zalo and add Messaging · Reply to preview a response. File recognition is off in the public demo.')
  if (intent === 'office')
    return say('Mở Kho lưu trữ → Agentic Factory để xem nhà máy 3D. Trong mục Agent, chọn 3D để xem các bàn làm việc. Nhấn logo ATOMS để về tòa nhà.',
      'Open Archive → Agentic Factory for the 3D factory. In Agents, choose 3D to see the desks. Select the ATOMS logo to return to the building.')
  if (intent === 'builder')
    return say('Mở Query, chọn Tạo agent và nhập “Tạo công cụ theo dõi chi phí”. Vào Canvas và chọn Chạy để kiểm tra. Trò chuyện ở đây không thay đổi agent.',
      'Open Query, choose New agent and enter “Build an expense tracker”. Open Canvas and select Run. This chat leaves your agents unchanged.')
  if (intent === 'reminder')
    return say('Mình có thể soạn lời nhắc để bạn chép vào lịch. Bản demo không gửi thông báo.\n\n' + prompt,
      'Here is a reminder for your calendar. This demo cannot send notifications.\n\n' + prompt)
  return say('Mình có thể giúp bạn lập kế hoạch, tóm tắt ghi chú, soạn email hoặc tìm hiểu Factory. Thử nhập “Tóm tắt” rồi gửi vài dòng ghi chú mẫu nhé.',
    'I can plan a work session, summarize notes, draft an email or explain the factory. Try “Summarize” and send a few lines of sample notes.')
}
