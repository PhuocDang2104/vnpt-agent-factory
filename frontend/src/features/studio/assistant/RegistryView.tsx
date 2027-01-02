import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, ArrowRightLeft, BookOpen, ChartColumn, Check, ChevronDown, ChevronRight,
  AudioLines, CircleCheck, ClipboardCheck, Copy, FileSearch, Filter, MessagesSquare, Play, ReceiptText,
  Rss, ScanText, Table2, TrendingUp, UserRoundCheck, Workflow,
} from 'lucide-react'
import { useLanguage } from '../language'
import { RateLimit, request } from '../recorder/flow'
import { messageFor, nameOf, type Sheet } from '../recorder/learn/contracts'
import { Pip } from '../recorder/workspace/Pip'
import { libraryName, type Tool } from '../skillCatalog'
import { account } from '../shared'
import { columnName, displayCell } from './tableFormat'
import {
  businessLibrary, searchLibrary, studioExample, type Activity, type Family, type Registry,
} from './businessLibrary'
import { verifyExample, type Verdict } from './recommendation'
import './registry-view.css'

export function useRegistry(enabled: boolean, query: string) {
  const {vi} = useLanguage()
  const [skills, set] = useState<Registry>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!enabled) return
    const abort = new AbortController()
    request<Registry>('learn/skills?input_reports=' + String(!!account), undefined, abort.signal)
      .then(result => { if (!abort.signal.aborted) set(result) })
      .catch(() => { if (!abort.signal.aborted) fail(true) })
    return () => abort.abort()
  }, [enabled, attempt])
  const items = useMemo(() => {
    const t = (v:string, e:string) => vi ? v : e
    return skills && searchLibrary(businessLibrary(skills,t),query,t)
  }, [skills,query,vi])
  return {items, failed, reload: () => {fail(false); retry(n => n + 1)}}
}

export type PipSelection = { family: Family; id?: string; collapsed?: boolean }
type Actions = {
  startPip: (prompt: string) => Promise<void>
  detail: (tool: Tool) => void
}

const paths = {
  'invoice-reconciliation': [ReceiptText, ArrowRightLeft, CircleCheck],
  'table-analysis': [Table2, Filter, ChartColumn],
  'studio-workflow': [Rss, Workflow, UserRoundCheck],
  'document-fields': [ScanText, FileSearch, Table2],
  'conversation-notes': [AudioLines, MessagesSquare, BookOpen],
  'social-tone': [TrendingUp, Filter, ChartColumn],
}
const route = (id: string) => Object.hasOwn(paths, id) ? paths[id as keyof typeof paths] : [Table2, Workflow, CircleCheck]

function TaskTile({item, open}: {item: Activity; open: () => void}) {
  return <button className="choose-tool pip-task" aria-label={item.title} aria-description={item.summary} onClick={open}>
    <span className="pip-path" aria-hidden="true">
      {route(item.id).map((Icon,i) => <span className="pip-node" key={i}><Icon/></span>)}
      <ArrowUpRight/>
    </span>
    <strong>{item.title}</strong><span className="tool-detail">{item.summary}</span>
  </button>
}

type Preview = {sheet: Sheet} | ReturnType<typeof studioExample>

function Sample({sample}: {sample: NonNullable<Activity['sample']>}) {
  const {vi,t} = useLanguage()
  const [preview, show] = useState<Preview>()
  const result = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (preview) result.current?.scrollIntoView({block:'nearest'})
  }, [preview])
  const [error, fail] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    async function run() {
      if ('program' in sample) {
        const sheet = await request<Sheet>('learn/preview', sample.program, controller.signal)
        if (!controller.signal.aborted) show({sheet})
      } else show(studioExample(sample.graph))
    }
    void run().catch(e => {
      if (!controller.signal.aborted) fail(messageFor(t,e))
    })
    return () => controller.abort()
  }, [sample])
  if (error) return <p role="alert">{error}</p>
  if (!preview) return <p role="status">{t('Đang chạy mẫu…','Running sample…')}</p>
  const waiting = 'waiting' in preview && preview.waiting
  const heading = waiting ? t('Dữ liệu chờ duyệt','Input awaiting review') : t('Kết quả mẫu','Sample result')
  const fields = 'sheet' in preview ? Object.keys(preview.sheet.fields) : []
  const source = 'program' in sample ? sample.program.source : ''
  return <div ref={result} className="pip-sample" role="region" aria-label={heading}>
    <strong>{heading}</strong>
    {'sheet' in preview ? <div tabIndex={0} className="pip-sheet-scroll">
      <table><thead><tr>{fields.map(key => <th scope="col" key={key}>{columnName(key,source,vi)}</th>)}</tr></thead>
        <tbody>{preview.sheet.rows.map((row,i) => <tr key={i}>{fields.map(key => <td key={key}>
          {displayCell(key,row[key],vi)}
        </td>)}</tr>)}</tbody>
      </table>
      {!preview.sheet.rows.length && <p>{t('Không có dòng phù hợp.','No matching rows.')}</p>}
    </div> : <ul>{preview.rows.map((line,i) => <li key={i}>{line}</li>)}</ul>}
    {waiting && <p>{t('Mẫu dừng ở bước duyệt. Khi chạy agent, bạn quyết định có tiếp tục hay không.',
      'The sample stops at review. When the agent runs, you decide whether it continues.')}</p>}
  </div>
}

type Verification = { status: Verdict | 'checking' | 'unavailable' } | { status: 'limited'; retryAt?: number }

function verificationText(check: Verification, t: ReturnType<typeof useLanguage>['t']) {
  switch (check.status) {
    case 'checking': return t('Factory đang kiểm tra xem có thể tạo agent này không…',
      'Factory is checking whether it can build this agent…')
    case 'ready': return t('Factory đã xác minh yêu cầu mẫu. Bạn có thể xem lại trước khi gửi.',
      'Factory verified the example. Review the draft with Pip before sending.')
    case 'ask': return t('Factory cần thêm thông tin. Hãy bổ sung yêu cầu cùng Pip.',
      'Factory needs more details. Edit the request with Pip before sending.')
    case 'unverified': return t('Factory chưa xác minh được quy trình. Hãy sửa yêu cầu cùng Pip hoặc kiểm tra lại.',
      'Factory could not confirm this plan. Edit the request with Pip or check again.')
    case 'continuous': return t('Yêu cầu này cần theo dõi nền. Hãy sửa yêu cầu cùng Pip để chạy từng lượt.',
      'This request needs background monitoring. Edit it with Pip for a single run.')
    case 'refused': return t('Factory không hỗ trợ yêu cầu này. Hãy chọn công việc khác.',
      'Factory cannot support this request. Choose another task.')
    case 'unavailable': return t('Dịch vụ xác minh đang gián đoạn. Hãy kiểm tra lại sau.',
      'Verification is temporarily unavailable. Please check again later.')
    case 'limited': {
      if (!check.retryAt) return t('Bây giờ bạn có thể kiểm tra lại.', 'You can check again now.')
      const time = new Date(check.retryAt).toLocaleTimeString()
      return t('Đã chạm giới hạn yêu cầu. Kiểm tra lại lúc ' + time + '.',
        'Request limit reached. Check again at ' + time + '.')
    }
  }
}

function Guide({item, startPip, detail}: Actions & {item: Activity}) {
  const {t,vi,language} = useLanguage()
  const fixedInvoice = item.id === 'invoice-reconciliation' && !!item.sample
  const [check, checked] = useState<Verification>({status:'checking'})
  const [attempt, again] = useState(0)
  const approved = check.status === 'ready'
  const editable = check.status === 'ask' || check.status === 'unverified' || check.status === 'continuous'
  const pending = check.status === 'checking'
  const cooling = check.status === 'limited' && !!check.retryAt
  useEffect(() => {
    const abort = new AbortController()
    let timer: number | undefined
    void verifyExample(item.prompt, item.title + ' ' + item.summary, language, abort.signal, {
      context: fixedInvoice ? 'example' : 'live', fresh: attempt > 0,
    })
      .then(status => { if (!abort.signal.aborted) checked({status}) })
      .catch(error => {
        if (abort.signal.aborted) return
        if (error instanceof RateLimit) {
          checked({status:'limited',retryAt:error.retryAt})
          timer = window.setTimeout(() => checked({status:'limited'}), Math.max(0, error.retryAt - Date.now()))
        } else checked({status:'unavailable'})
      })
    return () => { abort.abort(); window.clearTimeout(timer) }
  }, [item.prompt, item.title, item.summary, language, fixedInvoice, attempt])
  const [preview, toggle] = useState(false)
  const [copy, copied] = useState(false)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  async function start() {
    wait(true)
    try { await startPip(item.prompt) }
    catch { fail(t('Chưa mở được Pip. Hãy thử mở lại.', 'Could not open Pip. Please try again.')) }
    finally { wait(false) }
  }
  async function copyText() {
    try { await navigator.clipboard.writeText(item.prompt); copied(true); fail('') }
    catch { fail(t('Chọn nội dung bên dưới để sao chép thủ công.', 'Select the prompt below to copy it manually.')) }
  }
  return <div className="pip-task-details">
    <div role="status" className="pip-verification" data-verification={check.status}>
      {verificationText(check, t)}
    </div>
    {approved && <div className="pip-prompt">
      <div>{t('Yêu cầu mẫu','Example prompt')}
        <button onClick={copyText}>{copy ? <Check/> : <Copy/>}
          {copy ? t('Đã sao chép','Copied') : t('Sao chép','Copy')}
        </button>
      </div>
      <p>{item.prompt}</p>
    </div>}
    <div className="pip-task-bindings">
      {item.source && <span>{t('Bảng mẫu','Sample table')} · {nameOf(t,item.source)}</span>}
      {item.fields && <span>{item.fields}</span>}
      {item.operations.map(key => <span key={key}>{nameOf(t,key)}</span>)}
      {item.tools.map(key => <button key={key} onClick={() => detail(key)} aria-haspopup="dialog">
        {libraryName(key,vi)} <ArrowUpRight/>
      </button>)}
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="skill-actions">
      {item.sample && <button aria-expanded={preview} onClick={() => toggle(!preview)}>
        {preview ? <ChevronDown/> : <Play/>}
        {preview ? t('Ẩn mẫu','Hide sample') : t('Thử với dữ liệu mẫu','Try sample data')}
      </button>}
      {(approved || editable) && <button className="primary" disabled={busy} onClick={() => void start()}>
        {approved ? t('Tạo agent với Pip','Create agent with Pip') : t('Sửa yêu cầu cùng Pip','Edit request with Pip')} <ArrowRight/>
      </button>}
      {!approved && check.status !== 'refused' && (!pending || attempt > 0) &&
        <button disabled={busy || pending || cooling} onClick={() => {
          fail('')
          checked({status:'checking'})
          again(n => n + 1)
        }}>
          {t('Kiểm tra lại', 'Check again')}
        </button>}
    </div>
    {preview && item.sample && <Sample sample={item.sample}/>}
  </div>
}

function ActivityRow({item, expanded, change, ...actions}: Actions & {
  item: Activity; expanded: boolean; change: () => void
}) {
  const id = useId()
  const Icon = item.fields ? ClipboardCheck : route(item.id)[0]
  return <div className="pip-task-row">
    <button className="pip-task-toggle" aria-label={item.title} aria-expanded={expanded} aria-controls={id} onClick={change}>
      <span className="tool-glyph"><Icon/></span>
      <span><strong>{item.title}</strong><span className="tool-detail">{item.summary}</span></span>
      <ChevronDown/>
    </button>
    <div id={id} hidden={!expanded}>{expanded && <Guide key={item.prompt} item={item} {...actions}/>}</div>
  </div>
}

const families: Family[] = ['business','templates','approved']

export function RegistryView({registry, selection, select, query, ...actions}: Actions & {
  registry: ReturnType<typeof useRegistry>; selection?: PipSelection; select: (value: PipSelection) => void; query: string
}) {
  const {t,language} = useLanguage()
  const {items,failed,reload} = registry
  const collapsed = selection?.collapsed
  const panels = {
    business: [t('Kỹ năng nghiệp vụ','Business skills'),t('Chọn một công việc để thử với dữ liệu mẫu hoặc soạn yêu cầu cùng Pip.',
      'Choose a task to try sample data or draft a request with Pip.')],
    templates: [t('Quy trình mẫu','Sample workflows'),t('Khám phá cách các công cụ trong Studio phối hợp với nhau.',
      'Explore how Studio tools work together.')],
    approved: [t('Kỹ năng đã duyệt','Approved skills'),t('Dùng lại các kỹ năng Factory đã kiểm thử và bạn đã duyệt.',
      'Reuse skills tested by Factory and approved by you.')],
  }
  if (failed) return <p role="status" className="pip-unavailable">{t('Chưa tải được kỹ năng của Pip.','Could not load Pip skills.')}
    <button onClick={reload}>{t('Thử lại','Retry')}</button></p>
  if (!items) return <p role="status">{t('Đang tải kỹ năng…','Loading skills…')}</p>
  const hits = families.flatMap(family => items[family].map(item => ({family,item})))
  if (!hits.length && query) return selection ? <p role="status">{t('Không tìm thấy nghiệp vụ phù hợp.','No matching tasks.')}</p> : null
  if (!selection) {
    const featured = query ? hits : hits.filter(x => x.family==='business').slice(0,3)
    if (!featured.length) return null
    const title = featured.some(x => x.family === 'approved')
      ? 'Pip Factory'
      : t('Bộ kỹ năng', 'Skill set')
    return <section className="pip-skills" aria-label={title}>
      <h3><Pip motion="idle"/>{title}
        <button onClick={() => select({family:featured[0].family})}>{t('Xem tất cả','View all')}<ChevronRight/></button>
      </h3>
      <div className="tool-options pip-featured">{featured.map(({family,item}) =>
        <TaskTile key={family+item.id} item={item} open={() => select({family,id:item.id})}/>)}</div>
    </section>
  }
  const current = query && !items[selection.family].length ? hits[0].family : selection.family
  const rows = items[current]
  const active = rows.find(item => item.id === selection.id) ?? rows[0]
  return <section className="pip-skills pip-catalog" aria-label="Pip · Factory">
    <div className="pip-families" role="group" aria-label={t('Nhóm nghiệp vụ','Task categories')}>
      {families.map((family,i) => {
        const Icon = [BookOpen, Workflow, ClipboardCheck][i]
        const compact = [t('Nghiệp vụ','Tasks'),t('Mẫu','Examples'),t('Đã duyệt','Approved')][i]
        return <button key={family} aria-pressed={family===current} disabled={!!query&&!items[family].length}
          aria-label={panels[family][0]} data-short={compact}
          onClick={e => {
            select({family})
            e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})
          }}><Icon/><span>{panels[family][0]}</span><small>{items[family].length}</small></button>
      })}
    </div>
    <div className="pip-shelf">
      <h3>{panels[current][0]} <span>{rows.length}</span></h3>
      <p>{panels[current][1]}</p>
      {!rows.length && <div className="pip-empty">
        <ClipboardCheck/><strong>{current==='approved' ? t('Chưa có kỹ năng đã duyệt','No approved skills yet')
          : t('Chưa có mục nào trong nhóm này','Nothing available in this category')}</strong>
        {current==='approved' && <span>{t('Khi bạn duyệt kỹ năng mới do Factory tạo, kỹ năng đó sẽ xuất hiện tại đây.',
          'New skills appear here once you approve them in Factory.')}</span>}
        {items.business.length > 0 && <button onClick={() => select({family:'business'})}>
          {t('Xem nghiệp vụ','Browse tasks')} <ArrowRight/>
        </button>}
      </div>}
      <div className="pip-task-list">{rows.map(item =>
        <ActivityRow key={language+current+item.id} item={item} {...actions} expanded={!(collapsed&&selection.id===item.id)&&item===active}
          change={() => select({family:current,id:item.id,collapsed:item===active&&!collapsed})}/>)}</div>
    </div>
  </section>
}
