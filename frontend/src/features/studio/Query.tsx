import { QueryComposer } from './QueryComposer'
import { useCanvasCoach } from './CanvasCoach'
import { systemCopy } from './systemCopy'
import { sessionTitle, sessionRequest, sessionMessage } from './presets'
import { supplierId } from './supplier/types'
import { Fragment, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { paQueryEnabled } from './deployment'
import { projectChat } from './conversation'
import { guidePreview } from './deployment'
import { chatName, chatPrompt, requests } from './tour/requests'
import { home } from './assistant/agents'
import { Pip } from './recorder/workspace/Pip'
import {
  Download,
  Bot,
  FileCode2,
  ArrowUpRight,
  Check,
  ChevronRight,
  Plus,
  Newspaper,
  ReceiptText,
  Package,
  Trash2,
  X,
} from 'lucide-react'
import {
  colors,
  field,
  formulas,
  issue,
  layouts,
  types,
  type Definition,
  type Field,
} from './composer'
import { download, starter } from './factory'
import { evaluate, radar } from './pipeline'
import { ChatLive, LiveButton } from './ChatLive'
import { SkillShelf } from './SkillShelf'
import { libraryName } from './skillCatalog'
import { useLanguage } from './language'
import { AiInput } from './AiInput'
import { symbol } from './Brand'
import { intakeChoices, policyRequest } from './policyBrief'
import './intake.css'
import { SessionSelect } from './Workspace'
import type { Workshop } from './useWorkshop'
import { ChatReply, showTurn } from './ChatReply'

const optionsVi: Record<string, string> = {
  'Industry news digest': 'Bản tin ngành', 'Purchase requests': 'Yêu cầu mua sắm',
  'Inventory tracker': 'Theo dõi tồn kho', 'Expense tracker': 'Theo dõi chi phí',
  'Customer directory': 'Danh bạ khách hàng', 'Support desk': 'Hỗ trợ người dùng', 'Invoice register': 'Sổ hóa đơn',
  'Habit tracker': 'Theo dõi thói quen', 'Leave planner': 'Kế hoạch nghỉ phép', 'Time log': 'Nhật ký thời gian',
  'Task manager': 'Quản lý công việc', Table: 'Bảng dữ liệu', Board: 'Bảng trạng thái', Calculator: 'Máy tính',
  Sum: 'Tổng', Product: 'Tích', Difference: 'Hiệu', Average: 'Trung bình', Percentage: 'Tỷ lệ phần trăm',
  text: 'Văn bản', number: 'Số', date: 'Ngày', status: 'Trạng thái', email: 'Email', note: 'Ghi chú', priority: 'Ưu tiên',
  Blue: 'Xanh dương', Teal: 'Xanh ngọc', Green: 'Xanh lá', Orange: 'Cam', Purple: 'Tím', Red: 'Đỏ',
}
const optionLabel = (name: string, vi: boolean) => vi ? optionsVi[name] ?? name : name

function Designer({ work, initial, close }: { work: Workshop; initial: Definition; close: () => void }) {
  const { vi, t } = useLanguage()
  const [spec, update] = useState(initial)
  const patch = (d: Partial<Definition>) => update((old) => ({ ...old, ...d }))
  const change = (i: number, value: Partial<Field>) =>
    patch({ fields: spec.fields.map((f, k) => (i === k ? { ...f, ...value } : f)) })
  const problem = issue(spec)
  return (
    <form
      className="designer"
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem && !work.busy) {
          work.compose(spec)
          close()
        }
      }}
    >
      <div className="row">
        <h3>{t('Tùy chỉnh công cụ', 'Build settings')}</h3>
        <button className="icon" aria-label={t('Hủy chỉnh sửa', 'Cancel editing')} type="button" onClick={close}>
          <X />
        </button>
      </div>
      <label>
        {t('Tên', 'Name')}
        <input
          required
          maxLength={64}
          value={work.run.revision && spec.title === work.run.revision.spec.title
            ? sessionTitle(work.run.session, vi, work.run.revision) : spec.title}
          onChange={(e) => patch({ title: e.target.value })}
        />
      </label>
      <div className="row">
        <label>
          {t('Bố cục', 'Layout')}
          <select
            value={spec.layout}
            onChange={(e) => {
              const layout = e.target.value as Definition['layout']
              const fields = [...spec.fields]
              if (layout === 'Board' && !fields.some((f) => f.type === 'status'))
                fields.push(field('Status', 'status'))
              if (layout === 'Calculator')
                while (fields.filter((f) => f.type === 'number').length < 2)
                  fields.push(field('Value ' + (fields.length + 1), 'number'))
              patch({ layout, fields })
            }}
          >
            {layouts.map((t) => (
              <option key={t} value={t}>{optionLabel(t, vi)}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Giao diện', 'Theme')}
          <select
            value={spec.accent}
            onChange={(e) => patch({ accent: e.target.value as Definition['accent'] })}
          >
            {Object.keys(colors).map((t) => (
              <option key={t} value={t}>
                {optionLabel(t.charAt(0).toUpperCase() + t.slice(1), vi)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {spec.layout === 'Calculator' && (
        <label>
          {t('Phép tính', 'Calculation')}
          <select
            value={spec.formula}
            onChange={(e) => patch({ formula: e.target.value as Definition['formula'] })}
          >
            {formulas.map((f) => (
              <option key={f} value={f}>{optionLabel(f, vi)}</option>
            ))}
          </select>
          <small>
            {spec.formula === 'Percentage'
              ? t('Chia số thứ nhất cho số thứ hai và hiển thị dưới dạng phần trăm.', 'First number divided by the second, as a percentage.')
              : t('Tính theo thứ tự các trường số.', 'Uses numeric fields in order.')}
          </small>
        </label>
      )}
      <div className="row">
        <b>{t('Trường dữ liệu', 'Fields')}</b>
        <small>{t('Trường đầu tiên là bắt buộc', 'First field required')}</small>
      </div>
      {spec.fields.map((f, i) => (
        <div key={i} className="field-line">
          <input
            aria-label={t('Trường ', 'Field ') + (i + 1)}
            maxLength={38}
            required
            value={f.name}
            onChange={(e) => change(i, { name: e.target.value })}
          />
          <select
            aria-label={t('Kiểu ', 'Type ') + (i + 1)}
            value={f.type}
            onChange={(e) => change(i, { type: e.target.value as Field['type'] })}
          >
            {types.map((t) => (
              <option key={t} value={t}>{optionLabel(t, vi)}</option>
            ))}
          </select>
          <button
            type="button"
            className="icon"
            aria-label={t('Xóa trường ', 'Remove field ') + (i + 1)}
            onClick={() => patch({ fields: spec.fields.filter((_, j) => i !== j) })}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="light-button"
        disabled={spec.fields.length >= 14}
        onClick={() => patch({ fields: [...spec.fields, field('')] })}
      >
        <Plus />
        {t('Thêm trường', 'Add field')}
      </button>
      <div className="modules">
        {(['search', 'csv', 'summary'] as const).map((key, i) => (
          <label key={key}>
            <input type="checkbox" checked={spec[key]} onChange={(e) => patch({ [key]: e.target.checked })} />
            {[t('Tìm kiếm và bộ lọc', 'Search & filters'), t('Xuất CSV', 'CSV export'), t('Tổng hợp', 'Summary')][i]}
          </label>
        ))}
      </div>
      {problem && <small role="alert">{systemCopy(problem, vi)}</small>}
      <button className="primary" type="submit" disabled={!!problem || work.busy}>
        <Check />
        {t('Tạo phiên bản', 'Build version')}
      </button>
    </form>
  )
}
// The sample belongs to the built-in session. Edits create a separate personal tool.
function SampleThread() {
  if(guidePreview) return <div className="sample-thread">
    <div className="sample-question"><p>{chatPrompt}</p></div>
    <div className="sample-answer">
      <h2>{chatName}</h2>
      <p>Each Teams message gets one row. “{requests[0].message}” becomes {requests[0].item} in Item and {requests[0].quantity} in Quantity.</p>
    </div>
  </div>
  return <NewsSampleThread/>
}

function NewsSampleThread() {
  const { t, vi } = useLanguage()
  const { spec } = starter.versions[0]
  const [storyCount] = useState(() => evaluate(radar()).lines.length)
  return (
    <div className="sample-thread">
      <div className="sample-question">
        <small>{t('Bạn', 'You')}</small>
        <p>{sessionRequest(starter, vi, starter.versions[0])}</p>
      </div>
      <div className="sample-answer">
        <div className="answer-by">
          <img className="atoms-mark" src={symbol} width={22} height={22} alt="" />
          AI <span>{t('Ví dụ', 'Example')}</span>
        </div>
        <h2>Industry Radar</h2>
        <ul>
          <li>
            <strong>{t('Thu thập', 'Collect')}</strong> {t('tám tin mẫu từ X, Facebook và RSS.', 'eight sample items from X, Facebook and RSS.')}
          </li>
          <li>
            <strong>{t('Đối chiếu', 'Compare')}</strong> {t('tiêu đề và nhãn ảnh với các tin đã có.', 'headlines and image labels against known stories.')}
          </li>
          <li>
            <strong>{t('Xem lại', 'Review')}</strong> {t('bản tin trong mục Agent. Công cụ ngoại tuyến sẽ lưu ghi chú của bạn.', 'the brief in Agents. The offline tracker stores your notes.')}
          </li>
        </ul>
        <p className="sample-summary">
          {t(
            `Bản tin hôm nay có ${storyCount} tin mới.`,
            `Today’s brief includes ${storyCount} new ${storyCount === 1 ? 'story' : 'stories'}.`,
          )}
        </p>
        <button className="sample-download" onClick={() => download(spec, starter.id, 1)}>
          <FileCode2 />
          <span>
            <b>{t('Tải công cụ mẫu', 'Download example tool')}</b>
            <small>{t('industry-radar-v1.html · Ngoại tuyến', 'industry-radar-v1.html · Offline')}</small>
          </span>
          <Download />
        </button>
      </div>
    </div>
  )
}

const RecordingThread=lazy(()=>import('./recorder/learn/RecordingProject').then(m=>({default:m.RecordingThread})))

export function Query({ work, skills, returnToChat }: { work: Workshop; skills: boolean; returnToChat: () => void }) {
  const { vi, t, language } = useLanguage()
  const { run, busy, draft, write } = work
  const [edit, design] = useState(false)
  const [live, voice] = useState(false)
  const [ai, showAiInput] = useState<string>()
  const feed = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const active = run.active[0]
  const blank = !run.revision
  const coach=useCanvasCoach(work,!blank&&!edit)
  const {send}=coach
  const planned = run.session.skills ?? []
  const messages = run.session.messages
  const pip=paQueryEnabled && !work.recording
  const opening=work.pipBuild
  const earlier=useMemo(()=>pip?projectChat(run.session.id):[],[pip,run.session.id])
  const tracker = run.session.id === supplierId
  const intake=run.session.intake
  const legacy=run.revision&&!run.revision.policy&&policyRequest(run.revision.request)&&run.revision.spec.fields.map(f=>f.name).join(',')==='Name,Owner,Date,Status,Notes'
  const submit = () => {
    if (!blank && draft.trim() === '/settings' && !run.revision?.policy) {
      write('')
      if (tracker) window.dispatchEvent(new Event('atoms:supplier-settings'))
      else design(true)
    } else send(draft)
  }
  useEffect(() => {
    showTurn(feed.current, '.bubble')
  }, [messages.length, edit, live, skills, work.answering, opening?.error])
  useEffect(() => {
    if (!edit && window.matchMedia('(min-width: 800px)').matches) input.current?.focus()
  }, [run.session.id, edit, live, skills, !!opening])
  useEffect(() => { if (skills) voice(false) }, [skills])
  useEffect(() => { showAiInput(undefined) }, [run.session.id, busy])
  if(work.recording)return <div className="query-body">
    <div className="row query-select"><SessionSelect work={work} compact/></div>
    <Suspense><RecordingThread project={work.recording}/></Suspense>
  </div>
  return (
    <div className={blank||edit?'query-body':'query-body canvas-coach'}>
      {!opening && <div className="row query-select">
        <SessionSelect work={{ ...work, pick: (id, version) => {
          voice(false)
          design(false)
          work.pick(id, version)
        } }} compact />
      </div>}
      {coach.cursor}
      {coach.card}
      {blank && skills ? (
        <>
          <SkillShelf work={work} planning add={work.selectSkill}
            importFile={busy ? undefined : () => showAiInput(run.session.id)} />
          {ai === run.session.id && !busy && (
            <AiInput draft={draft} close={(value) => {
              showAiInput(undefined)
              if (value !== undefined) {
                write(value)
                returnToChat()
              }
            }} />
          )}
        </>
      ) : live ? (
        <ChatLive name={sessionTitle(run.session, vi, run.revision)} limit={16_000}
          proactiveControl={coach.controls} proactive={coach.on} performing={coach.performing} interrupt={coach.interrupt}
          receipt={messages.at(-1)} reply={messages.length ? sessionMessage(run.session, messages.at(-1)!, vi) : undefined} busy={busy}
          progress={active?.task?.title} send={send} close={() => voice(false)} />
      ) : edit && run.revision ? (
        <Designer work={work} initial={run.revision.spec} close={() => design(false)} />
      ) : (
        <>
          <div className="conversation" ref={feed} role="log" aria-label={pip?t('Trò chuyện với Pip','Chat with Pip'):t('Cuộc trò chuyện trong Query', 'Query conversation')}>
            {earlier.map(turn=><Fragment key={turn.id}>
              <div className="bubble you"><span className="chat-speaker">{t('Bạn','You')}</span><p>{turn.user}</p></div>
              <div className="bubble query"><span className="chat-speaker">Pip</span><ChatReply text={turn.reply}/></div>
            </Fragment>)}
            {opening?<div className="bubble pip-brief">
              <strong>{t('Yêu cầu của agent','Agent brief')}</strong><p>{opening.brief}</p>
            </div>:earlier.length?null:run.demo ? (
              <SampleThread />
            ) : (
              <div className={blank ? 'query-intro starting' : 'query-intro'}>
                {!blank && <img alt="" className="atoms-mark" src={symbol} width="32" height="32" />}
                <h2>{blank ? t('Bạn muốn tự động hóa việc gì?', 'What would you like to automate?') : sessionTitle(run.session, vi, run.revision)}</h2>
                {blank && !busy && !messages.length && !planned.length && !draft && !intake && (
                  <div className="query-examples">
                    <p>{t('Chọn một gợi ý để chỉnh sửa trước khi gửi.', 'Pick an example to edit before sending.')}</p>
                    {[
                      { Icon: ReceiptText, label: t('Lập bảng từ hóa đơn', 'Report from a receipt'),
                        prompt: t('Tạo agent nhận ảnh hóa đơn hoặc văn bản, tóm tắt và lập bảng mã, nhà cung cấp, ngày, tổng tiền và đơn vị tiền tệ.', 'Build an agent to read a receipt image or pasted text, summarize it and report invoice ID, supplier, date, total and currency in a table.') },
                      { Icon: Newspaper, label: t('Tổng hợp tin tức công nghệ', 'Summarize tech news'),
                        prompt: t('Tạo agent tổng hợp tin tức công nghệ từ RSS mỗi ngày.', 'Build an agent that summarizes technology news from RSS feeds every day.') },
                      { Icon: ReceiptText, label: t('Theo dõi chi phí', 'Track expenses'),
                        prompt: t('Tạo công cụ theo dõi chi phí theo ngày, danh mục và số tiền.', 'Build an expense tracker with dates, categories and amounts.') },
                      { Icon: Package, label: t('Quản lý tồn kho', 'Manage inventory'),
                        prompt: t('Tạo công cụ quản lý tồn kho theo mã hàng, số lượng và vị trí.', 'Build an inventory tracker with SKU, quantity and location.') },
                    ].map(({Icon, label, prompt}) => (
                      <button key={label} onClick={() => { write(prompt); input.current?.focus() }}>
                        <Icon />{label}<ArrowUpRight />
                      </button>
                    ))}
                  </div>
                )}
                {blank && planned.length > 0 && (
                  <div className="query-plan" aria-label={t('Kỹ năng đã chọn', 'Planned skills')}>
                    {planned.map((choice, i) => (
                      <button key={i} aria-label={t('Bỏ kỹ năng “' + libraryName(choice, true) + '” khỏi quy trình', 'Remove “' + libraryName(choice) + '” from build')}
                        onClick={() => work.selectSkill(choice)}>{libraryName(choice, vi)} <X /></button>
                    ))}
                  </div>
                )}
                {!blank && <p>{t('Đặt câu hỏi hoặc mô tả thay đổi bạn muốn.', 'Ask about this workflow or request changes to build a new version.')}</p>}
                {legacy && !intake && <button className="clarify-legacy" disabled={busy}
                  onClick={()=>send('Tạo agent tổng hợp chính sách SPD Bank')}>{t('Chọn phạm vi chính sách cho agent mới','Set up a new policy brief')}</button>}
              </div>
            )}
            {messages.map((m, i) => i===0&&run.session.versions[0]?.factory&&m.role==='You'?
              <details className="bubble pip-brief" key={i}>
                <summary>{t('Yêu cầu đã chốt','Agreed brief')}</summary>
                <p>{m.text}</p>
              </details>:(
              <div className={'bubble ' + m.role.toLowerCase()} key={i}>
                <span className="chat-speaker">{m.role === 'You' ? t('Bạn', 'You') : pip?'Pip':'ATOMS'}</span>
                {m.role === 'You' ? <p>{sessionMessage(run.session,m,vi)}</p>
                  : <ChatReply text={sessionMessage(run.session,m,vi)}/>}
                {intake?.kind==='proposal' && intake.spec && m.role==='Query' && i===messages.length-1 &&
                  <div className="query-draft-preview">
                    <strong>{intake.spec.title} · {intake.spec.layout}</strong>
                    <span>{intake.spec.fields.map(f=>f.name+(f.required?t(' (bắt buộc)',' (required)'):'')).join(' · ')}</span>
                    {!!intake.skills?.length && <span>{intake.skills.map(s=>libraryName(s,vi)).join(' → ')}</span>}
                  </div>}
                {intake && m.role==='Query' && i===messages.length-1 && <div className="intake-actions" data-confirm={!!(intake.spec||intake.codes&&intake.depth)}>
                  {intakeChoices(intake,work.bank?.policies??[]).map(value=>
                    <button key={value} type="button" disabled={busy} onClick={()=>send(value)}>{value}</button>)}
                </div>}
                {m.version > 0 && m.role === 'Query' && m.version !== run.version && (
                  <button onClick={() => work.pick(run.session.id, m.version)}>
                    {t('Mở v', 'Open v')}{m.version}
                    <ChevronRight />
                  </button>
                )}
              </div>
            ))}
            {work.answering&&<div className="bubble you"><span className="chat-speaker">{t('Bạn','You')}</span><p>{work.answering}</p></div>}
          </div>
          {!blank && !busy && run.session.deskSince === undefined && (
              <button className="desk-link" onClick={() => work.restoreDesk(run.session.id)}>
                <Bot />
                {t('Khôi phục agent', 'Restore agent')}
                <ChevronRight />
              </button>
            )}
          {run.revision?.error && <small role="alert">{systemCopy(run.revision.error, vi)}</small>}
          {opening && <div className="pip-build">
            {opening.error?<><p role="alert">{opening.error}</p>
              <a href={home(language)}>{opening.retry?t('Sửa yêu cầu','Edit brief'):t('Xem lại với Pip','Review with Pip')}</a>
              {opening.retry&&<button type="button" onClick={opening.retry}>{t('Thử lại','Retry')}</button>}</>:
              <p role="status"><Pip motion="thinking"/>{t('Factory đang tạo agent…','Factory is building your agent…')}</p>}
          </div>}
          {work.answering && <div className="run-link" role="status">{pip?'Pip':'ATOMS'} · {t('Đang trả lời…','Thinking…')}</div>}
          {busy && !work.answering && !opening && (
            <div className="run-link" role="status">
              <span>
                {active?.name ?? t('Tạo phiên bản', 'Build')} · {active?.task?.title ?? t('Đang chuẩn bị phiên bản mới nhất', 'Preparing the latest version')}
              </span>
            </div>
          )}
          {!opening && <div className="compose-area">
            <QueryComposer input={input} draft={draft} write={write} submit={submit} busy={busy} blank={blank} pip={pip}>
              {coach.controls}
              <LiveButton start={() => voice(true)} disabled={busy} />
            </QueryComposer>
            {!work.saved && <small role="status">
              {t('Không thể lưu. Dữ liệu chỉ có trong tab này.', 'Storage unavailable · This tab only')}
            </small>}
          </div>}
        </>
      )}
    </div>
  )
}
