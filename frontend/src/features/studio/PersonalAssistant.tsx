import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { privateWorkspace, enterpriseEnabled, recorderEnabled } from './deployment'
import { EvidenceLookup } from './EnterpriseDetails'
import { useLanguage } from './language'
import { dismissDialog } from './factoryMotion'
import { classifyIntent } from './classifyIntent'
import {maskLocal,protectedHistory} from './supplier/privacy'
import {
  ArrowUp, ArrowUpRight, CalendarClock, ChevronDown, History, ListChecks,
  Mail, PanelsTopLeft, Plus, Trash2, X, type LucideIcon,
} from 'lucide-react'
import {
  deleteChat, emptyChats, newChat, personalChatKey, postMessage, promptLimit,
  restoreChats, updateDraft, type PersonalChats,
} from './personalChat'
import './personal-assistant.css'
import type { AgentView } from './agentGuide'
import { ChatReply, showTurn } from './ChatReply'
import type { Bank } from './bank'
import { briefs, duties } from './bfsi'

const starters: { icon: LucideIcon; label: [string, string]; prompt: [string, string] }[] = [
  {
    icon: CalendarClock, label: ['Lên kế hoạch tập thuyết trình 30 phút', 'Plan a 30-minute pitch rehearsal'],
    prompt: ['Lập kế hoạch 30 phút để tập thuyết trình', 'Plan a 30-minute pitch rehearsal'],
  },
  {
    icon: ListChecks, label: ['Lập danh sách chuẩn bị demo', 'Make a demo checklist'],
    prompt: ['Danh sách việc cần làm: thử mic, mở slide, quay demo', 'Checklist: test the mic, open slides, record a demo'],
  },
  {
    icon: Mail, label: ['Soạn email mời cả nhóm chạy thử lúc 9 giờ', 'Draft a 9 am rehearsal invite'],
    prompt: ['Soạn email: Mời cả nhóm chạy thử lúc 9 giờ', 'Draft an email: Join our rehearsal at 9 am'],
  },
  {
    icon: PanelsTopLeft, label: ['Tìm hiểu cách tạo agent trong Factory', 'Learn to build an agent in Factory'],
    prompt: ['Làm sao để tạo agent trong Factory?', 'How do I build an agent in the factory?'],
  },
]

const employeeStarters: typeof starters = [
  { icon: ListChecks, label: ['Kiểm tra yêu cầu mua sắm', 'Review a purchase request'],
    prompt: ['PR-26-003 còn thiếu gì?', 'What is missing on PR-26-003?'] },
  { icon: CalendarClock, label: ['Rà soát phục hồi dịch vụ', 'Review service recovery'],
    prompt: ['Dịch vụ nào vượt RTO hoặc RPO?', 'Which services missed RTO or RPO?'] },
  { icon: PanelsTopLeft, label: ['Đối soát lô giao dịch', 'Reconcile batches'],
    prompt: ['Lô giao dịch nào bị lệch?', 'Show batch exceptions'] },
  { icon: Mail, label: ['Điểm tin AI', 'Read AI signals'],
    prompt: ['Bản tin AI tuần này', 'AI signals this week'] },
]

// When browser storage is blocked, reopening the dialog still works in this tab.
let temporary: PersonalChats | undefined
function load(language: PersonalChats['language']) {
  if (temporary) return temporary
  try {
    const restored=restoreChats(localStorage.getItem(personalChatKey),language)
    const clean=protectedHistory(restored)
    if(JSON.stringify(restored)!==JSON.stringify(clean))localStorage.setItem(personalChatKey,JSON.stringify(clean))
    return clean
  }
  catch { return temporary = emptyChats(language) }
}

export function PersonalAssistant({ close: onClose, bank, agentView }: {
  close: () => void; bank?: Bank; agentView: () => AgentView | undefined
}) {
  const { language, vi, t } = useLanguage()
  const modal = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const [savedChats, setChats] = useState(() => load(language))
  const chats = { ...savedChats, language }
  const [confirming, confirm] = useState(false)
  const [available, enable] = useState(false)
  const [classify, optIn] = useState(false)
  const [pending, wait] = useState(false)
  const request = useRef<AbortController | null>(null)
  const chat = chats.history.find(item => item.id === chats.selected)!
  const { draft } = chat
  const title = t('Trợ lý cá nhân', 'Personal assistant')
  const blank = t('Trò chuyện mới', 'New chat')
  const history = t('Lịch sử trò chuyện', 'Chat history')
  const remove = t('Xóa cuộc trò chuyện', 'Delete chat')
  const last = chat.turns.at(-1)?.reply
  const teachingTask = (request:string) => recorderEnabled
    && /tạo (?:một )?(?:agent|quy trình)|dạy (?:mình|bạn|trợ lý)|làm mẫu|ghi thao tác|tự động|workflow|automate|record a task|build an agent/i.test(request)

  function close() {
    request.current?.abort()
    dismissDialog(modal.current, onClose)
  }

  useEffect(() => {
    if (!privateWorkspace && !import.meta.env.DEV) return
    const probe = new AbortController()
    fetch('/api/ai/capabilities', { mode: 'same-origin', cache: 'no-store', signal: probe.signal, redirect: 'error' })
      .then(async r => r.ok ? r.json() : null)
      .then(value => { if (!probe.signal.aborted) enable(value?.intent === true) })
      .catch(() => {})
    return () => { probe.abort(); request.current?.abort() }
  }, [])

  useLayoutEffect(() => {
    const panel = modal.current!
    const opener = document.activeElement
    panel.showModal()
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus()
    return () => {
      panel.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    showTurn(log.current, '.pa-turn')
  }, [chat.id, chat.turns])
  useLayoutEffect(() => {
    if (confirming) cancel.current?.focus()
  }, [confirming])

  function save(next: PersonalChats) {
    const clean=protectedHistory(next)
    try {
      localStorage.setItem(personalChatKey, JSON.stringify(clean))
      temporary = undefined
    } catch { temporary = clean }
    setChats(next)
  }
  function switchChat(next: PersonalChats) {
    optIn(false)
    save(next)
    confirm(false)
    input.current?.focus()
  }
  async function send(text: string) {
    if (request.current || !text.trim() || text.length > promptLimit) return
    let intent
    if (classify && available && !last?.waiting) {
      const controller = new AbortController()
      request.current = controller
      wait(true)
      intent = await classifyIntent(text.trim(), AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]))
      if (controller.signal.aborted) return
      request.current = null
      wait(false)
    }
    const next = postMessage(chats, maskLocal(text), intent, bank, agentView())
    if (next === chats) return
    save(next)
    input.current?.focus()
  }

  return (
    <dialog ref={modal} className="personal-assistant" lang={chats.language} aria-label={title}
      onClick={event => {
        if (event.target !== event.currentTarget || confirming) return
        const box = event.currentTarget.getBoundingClientRect()
        if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) close()
      }}
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {
        // React also delivers the cancel event from the diagram's nested dialog.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        if (confirming) { confirm(false); input.current?.focus() }
        else close()
      }}>
      <div className="pa-top">
        <img src="/ai-tools.svg" alt="AI tools" />
        <strong>{title}</strong>
        <button onClick={close} aria-label={t('Đóng trợ lý', 'Close assistant')}><X /></button>
      </div>
      {confirming ? (
        <div className="pa-tools">
          <strong role="alert">{t('Xóa cuộc trò chuyện này?', 'Delete this chat?')}</strong>
          <button ref={cancel} onClick={() => { confirm(false); input.current?.focus() }}>{t('Hủy', 'Cancel')}</button>
          <button className="pa-confirm" onClick={() => switchChat(deleteChat(chats))}>
            {t('Xóa', 'Delete')}
          </button>
        </div>
      ) : (
        <div className="pa-tools" inert={pending}>
          <label>
            <History />
            <select className="pa-history" aria-label={history} title={history}
              value={chat.id} onChange={event => switchChat({ ...chats, selected: Number(event.target.value) })}>
              {chats.history.map(item => (
                <option key={item.id} value={item.id}>
                  {chats.history.length > 1 && item.id + ' · '}
                  {(item.turns[0]?.prompt || item.draft || (chats.history.length === 1 ? history : blank)).slice(0, 55)}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <button className="pa-delete" aria-label={remove} title={remove} disabled={!chat.turns.length && !draft}
            onClick={() => confirm(true)}><Trash2 /></button>
          <button className="pa-new" aria-label={blank} title={blank} onClick={() => switchChat(newChat(chats))}>
            <Plus /><span>{blank}</span>
          </button>
        </div>
      )}
      <div className="pa-log" ref={log} role="log" aria-label={title} tabIndex={0}>
        {recorderEnabled && !teachingTask(chat.turns.at(-1)?.prompt ?? '') && (
          <a className="pa-recorder-link" href={'/?view=recorder&lang=' + language}>
            <PanelsTopLeft size={18}/>{t('Dạy trợ lý từ video hoặc thao tác', 'Teach from video or actions')}
            <ArrowUpRight size={17}/>
          </a>
        )}
        {enterpriseEnabled && <EvidenceLookup vi={vi}/>}
        {!last && (
          <div className="pa-welcome">
            <h2>{t('Mình có thể giúp gì?', 'How can I help?')}</h2>
            <p>{t('Cuộc trò chuyện này không thay đổi agent hay nội dung trong Query.',
              'This chat stays separate from Query and your agents.')}</p>
            <div className="pa-start" inert={confirming || pending}>
              {(bank ? duties(bank).length ? duties(bank).map(key=>({ icon:ListChecks, label:briefs[key], prompt:briefs[key] })) : employeeStarters : starters).map(({ icon: Icon, label, prompt }) => (
                <button key={label[1]} title={t(...prompt)} onClick={() => send(t(...prompt))}>
                  <Icon /><span>{t(...label)}</span><ArrowUpRight />
                </button>
              ))}
            </div>
          </div>
        )}
        {chat.turns.map(({ prompt, reply }, index) => (
          <div className="pa-turn" key={index}>
            <p>{prompt}</p>
            <div lang={reply.language}>
              <img src="/ai-tools.svg#symbol" alt="AI tools" />
              {teachingTask(prompt) ? <>
                <p>{t('Mở Skill Recorder để kiểm tra yêu cầu này hoặc làm mẫu bằng video. Mình sẽ tra graph và hỏi lại nếu có bước chưa rõ.',
                  'Open Skill Recorder to review this request or show me a video. I’ll check the graph and ask about unclear steps.')}</p>
                <a className="pa-recorder-link" href={'/?view=recorder&lang='+language}
                  onClick={()=>{
                    try { sessionStorage.setItem('atoms.recorder.handoff',maskLocal(prompt).slice(0,550)) } catch { /* typing is still available */ }
                  }}>{t('Mở bản nháp trong Skill Recorder','Open draft in Skill Recorder')}<ArrowUpRight size={17}/></a>
              </> : <ChatReply text={reply.text}/>}
            </div>
          </div>
        ))}
      </div>
      <form className="pa-composer" onSubmit={event => { event.preventDefault(); send(draft) }}>
        {available && <label className="pa-classifier">
          <input type="checkbox" disabled={pending} checked={classify} onChange={e => optIn(e.target.checked)} />
          {t('Cho phép Messaging xác định nội dung bạn muốn hỏi', 'Share each new question with Messaging for intent classification')}
        </label>}
        {!!last && !last.waiting && !draft && (
          <div className="pa-follow">
            {(last.text.startsWith('### ') ?
              [t('Các bước', 'Show steps'), t('Sơ đồ', 'Diagram'), t('Công thức', 'Formula')] :
              [t('Ngắn hơn', 'Shorter'), t('Danh sách', 'Checklist'), t('Soạn email', 'Draft an email')]).map(text =>
              <button type="button" key={text} disabled={confirming || pending} onClick={() => send(text)}>{text}</button>)}
          </div>
        )}
        <div className="pa-field">
          <textarea className="pa-input" ref={input} rows={1} maxLength={promptLimit} readOnly={confirming || pending}
            aria-label={t('Nhắn trợ lý cá nhân', 'Message personal assistant')}
            placeholder={t('Nhắn trợ lý cá nhân…', 'Message your assistant…')}
            value={draft} onChange={event => save(updateDraft(chats, event.target.value))}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                if (!confirming) send(draft)
              }
            }} />
          <button className="pa-send" type="submit" disabled={!draft.trim() || confirming || pending}
            aria-label={t('Gửi tin nhắn', 'Send message')}><ArrowUp /></button>
        </div>
        <small role="status">
          {pending ? t('Đang phân tích câu hỏi…', 'Classifying intent…') : temporary
            ? t('Trình duyệt không thể lưu nội dung. Nếu tải lại trang, bạn sẽ mất cuộc trò chuyện này.', 'Storage unavailable. Reloading this page will clear unsaved chats.')
            : classify ? t('Messaging chỉ phân loại ý định · Dữ liệu mẫu', 'Messaging classifies intent only · Sample data')
            : bank ? 'SPD Bank · ' + bank.profile[0].asOf + ' · ' + t('Tra cứu trên máy', 'On-device lookup')
            : t('Demo trên trình duyệt · Chỉ dùng dữ liệu mẫu', 'On-device demo · Use sample data only')}
        </small>
      </form>
    </dialog>
  )
}
