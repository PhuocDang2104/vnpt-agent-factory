import { createPortal } from 'react-dom'
import { removeProjectChat } from './conversation'
import { guidePreview, paQueryEnabled, productTourEnabled } from './deployment'
import { chatId } from './tour/requests'
import { PracticeCard, PracticeTip } from './tour/PracticeCard'
import { describeView } from './agentGuide'
import { savedExamples, tasks } from './tour/exampleAgent'
import { AgentSchedule, scheduleLabel } from './AgentSchedule'
import { House, Clock3 } from 'lucide-react'
import { mortgageId, mortgageName, labelsFor, nodesFor, plan, type Mortgage } from './mortgage/workflow'
import { TrackerCardSchedule } from './supplier/Schedule'
import { CircleHelp, Trash2 } from 'lucide-react'
import { RunDocument } from './RunDocument'
import { needsInput } from './inputReport'
import { trackingDescription } from './recordCopy'
import { builtInLabel, receiptSummary, sessionTitle } from './presets'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  Activity, ArrowUpRight, ChevronRight, Database, Download, Ellipsis, FileText,
  Landmark, Layers, ListChecks, MessageSquare, Newspaper, NotebookText, Package,
  Play, Plus, Rss, ReceiptText, Table2, AudioLines, Workflow,
} from 'lucide-react'
import { clean } from './composer'
import { reportFor, reports } from './bank'
import { briefs, extraReports, type Extra } from './bfsi'
import { pickName, skillName } from './skillCatalog'
import { useLanguage } from './language'
import { useServer } from './enterprise'
import { deskNumber } from './DeskPanel'
import { building, download, starter, titleOf, type Session } from './factory'
import { BrowserGraph } from './KnowledgeGraph'
import type { GraphPage } from './knowledgeMap'
import { defaultWorkflow, initialRecord, type Desk, type RecordState } from './operations'
import type { Actions } from './Panels'
import { defaults, supplierId, type Config, type Tracker } from './supplier/types'
import { supplierBlocks, supplierLayout } from './supplier/flow'
import { account } from './shared'

function presetIdentity(id:string,vi:boolean) {
  if (id === mortgageId) return { from: House, to: Table2, hue: 219, description: vi
    ? 'Đối chiếu hồ sơ vay mua nhà và duyệt lời nhắc qua Gmail hoặc Teams.'
    : 'Check mortgage documents and review Gmail or Teams follow-ups.' }
  if (id === supplierId) return { from: Database, to: Table2, hue: 222, description: vi
    ? 'Đối chiếu hợp đồng, rủi ro và nhà cung cấp. Duyệt từng thư nhắc việc.'
    : 'Check supplier contracts and review reminders.' }
  if (id === 'acb-tenders') return {from: Rss, to: Newspaper, hue: 171, description: vi
    ? 'Xếp hạng nhà cung cấp từ bài đăng trên X, Facebook và LinkedIn. Mở từng nguồn để kiểm tra.'
    : 'Rank suppliers by social media sentiment.'}
  if (id === 'acb-calls') return {from: AudioLines, to: ListChecks, hue: 262, description: vi
    ? 'Nghe lại cuộc gọi của bạn, xem điểm từng tiêu chí và luyện cách chốt bước tiếp theo.'
    : 'Score calls and review closing techniques.'}
}

function identity(session: Session, record: RecordState | undefined, vi: boolean) {
  const preset = presetIdentity(session.id,vi)
  if (preset) return preset
  const table=session.versions.at(-1)?.factory?.table
  if(table)return {from:ReceiptText,to:Table2,hue:164,description:session.versions.at(-1)!.request}
  const plan=session.versions.at(-1)?.policy
  if(needsInput(session.skills)){
    const sources=[session.skills?.includes('imageInput')?'PNG/JPEG':'',session.skills?.includes('documentInput')?'PDF/Office':'',
      session.skills?.includes('textInput')?'TXT/CSV':''].filter(Boolean).join(' · ')
    return {from:FileText,to:Table2,hue:219,description:sources+(vi
      ? ' · Kiểm tra văn bản và lập báo cáo kèm trích dẫn.'
      : ' · Review the text and generate a table with source excerpts.')}
  }
  if(plan)return {from:Landmark,to:FileText,hue:217,description:vi
    ? 'Tổng hợp '+plan.codes.length+' chính sách, kèm mã, phiên bản và liên kết đến tài liệu gốc.'
    : 'Summarise '+plan.codes.length+' policies with IDs, versions and links to source documents.'}
  const action = record?.settings.action
  if (action === 'sourcing') return { from: ReceiptText, to: ListChecks, hue: 216, description: vi
    ? 'Kiểm tra báo giá và ngân sách, đối chiếu PO, GRN và hóa đơn.'
    : 'Check quotes and budgets, then match orders, receipts and invoices.' }
  if (action === 'banking') return { from: Landmark, to: Newspaper, hue: 172, description: vi
    ? 'Tổng hợp tin ngân hàng, mua sắm và tài chính trong 7 ngày qua.'
    : 'Collect seven days of banking, procurement and finance news from RSS.' }
  if (action === 'signals') return { from: Rss, to: NotebookText, hue: 262, description: vi
    ? 'Lọc bài về LLM, RAG và agent từ X, Facebook và RSS để xác minh.'
    : 'Find LLM, RAG and agent updates in X, Facebook and RSS exports.' }
  const job = action === 'report' && reportFor(session.versions[0].request)
  if (job && Object.hasOwn(extraReports,job)) {
    const index = Object.keys(extraReports).indexOf(job) % 4
    return { from:[Landmark,ReceiptText,FileText,Database][index], to:[Table2,ListChecks,NotebookText,Activity][index],
      hue:[215,172,262,28][index], description:briefs[job as Extra][vi ? 0 : 1] }
  }
  const spec = session.versions.at(-1)!.spec
  const skills = session.skills ?? []
  const text = clean([spec.title, ...skills.map(skill => pickName(skill)), ...(record?.workflow?.nodes.map(n => n.data.skill) ?? [])].join(' '))
  if (productTourEnabled && session.id===chatId)
    return {from:MessageSquare,to:Table2,hue:215,description:'Puts each item and quantity in a new row.'}
  if (action === 'radar' || action === 'digest')
    return { from: Rss, to: Newspaper, hue: 215, description: action === 'radar'
      ? vi ? 'Tổng hợp bản tin ngành hằng ngày từ mạng xã hội và nguồn RSS.' : 'Turns social posts and RSS feeds into a daily industry brief.'
      : vi ? 'Tìm tin mới từ các nguồn đã chọn và loại bỏ tin trùng lặp.' : 'Finds new headlines in the selected feeds and removes repeats.' }
  if (action === 'package')
    return { from: FileText, to: Package, hue: 194, description: vi ? 'Đóng gói phiên bản mới nhất để dùng ngoại tuyến.' : 'Packages the latest version as an offline application.' }
  const description = skills.length ? (vi ? 'Xử lý dữ liệu bằng ' : 'Processes records with ') + skills.slice(0, 3).map(skill => pickName(skill, vi)).join(', ') + '.'
    : trackingDescription(spec.fields, vi)
  if (/\b(stt|tts|conversation|audio|voice|calls?|cuoc goi)\b/.test(text))
    return { from: AudioLines, to: NotebookText, hue: 264, description }
  if (/payment|bank|thanh toan|reconcil|ngan hang/.test(text))
    return { from: Landmark, to: ListChecks, hue: 34, description }
  if (/ocr|invoice|receipt|expense|chi phi|hoa don/.test(text))
    return { from: ReceiptText, to: Table2, hue: 168, description }
  if (action === 'summary')
    return { from: FileText, to: NotebookText, hue: 256, description: vi ? 'Nhóm và tóm tắt nội dung theo chủ đề.' : 'Groups source items by topic into a short summary.' }
  const hue = [196, 224, 158, 274, 345, 32][Array.from(spec.title).reduce((n, ch) => n + ch.charCodeAt(0), 0) % 6]
  return { from: Database, to: Table2, hue, description }
}

export function deskHue(desk: Desk, record: RecordState | undefined, vi: boolean) {
  return identity(desk.session, record ?? initialRecord(desk), vi).hue
}

function elapsed(at: number, now: number, vi: boolean) {
  const minutes = Math.floor((now - at) / 60000)
  if (minutes < 1) return vi ? 'Vừa xong' : 'Now'
  if (minutes < 60) return minutes + (vi ? ' phút trước' : 'm ago')
  if (minutes < 1440) return Math.floor(minutes / 60) + (vi ? ' giờ trước' : 'h ago')
  return Math.floor(minutes / 1440) + (vi ? ' ngày trước' : 'd ago')
}

function DeleteAgent({name,id,stop,actions,close}:{name:string;id:string;stop:boolean;actions:Actions;close:()=>void}){
  const {t}=useLanguage()
  const ref=useRef<HTMLDialogElement>(null)
  const [version]=useState(account?.revision)
  const [waiting,wait]=useState(false)
  const [failed,fail]=useState(false)
  useEffect(()=>{
    const box=ref.current!
    box.showModal()
    return ()=>box.close()
  },[])
  async function remove(){
    wait(true)
    const ok=account?await account.deleteDesk(id,version!):await actions.ops.removeLocal(id)
    if(!ok){fail(true);wait(false);return}
    removeProjectChat(id)
    if(!account)actions.work.forgetLocalAgent(id)
    close()
  }
  return createPortal(<dialog ref={ref} className="delete-agent" aria-labelledby="delete-agent-title"
    onCancel={e=>{e.preventDefault();if(!waiting)close()}} onKeyDown={e=>e.stopPropagation()}>
    <Trash2 size={23}/>
    <h2 id="delete-agent-title">{t('Xóa agent','Delete agent')} “{name}”?</h2>
    <p>{account?t('Thao tác này áp dụng cho mọi người dùng chung tài khoản.','This affects everyone using this account.'):t('Chỉ trên thiết bị này.','On this device only.')} {t('Lịch chạy sẽ dừng. Workflow, dữ liệu nhập, hội thoại và lịch sử chạy sẽ bị xóa vĩnh viễn.','Schedules will stop. The workflow, saved inputs, chat and run history will be permanently deleted.')}</p>
    {(stop||failed)&&<p role="alert">{stop?t('Hãy hoàn tất hoặc từ chối lượt duyệt trước khi xóa.','Finish or decline the current review before deleting.'):t('Chưa xác nhận xóa. Kiểm tra đồng bộ rồi mở lại hộp thoại.','Deletion was not confirmed. Check sync and reopen this dialog.')}</p>}
    <footer>
      <button disabled={waiting} onClick={close}>{t('Hủy','Cancel')}</button>
      <button disabled={waiting||stop||failed} onClick={()=>void remove()}><Trash2 size={15}/>{t('Xóa agent','Delete agent')}</button>
    </footer>
  </dialog>,document.body)
}

function CardFlow({from:Input,to:Output,hue}:{from:typeof Database;to:typeof Database;hue:number}) {
  return <span className="card-flow" aria-hidden="true">
    <span className="agent-port"><Input /></span>
    <span className="agent-link"><ChevronRight /></span>
    <span className="agent-bot" data-style={hue % 5}><i /><b /><i /></span>
    <span className="agent-link"><ChevronRight /></span>
    <span className="agent-port"><Output /></span>
  </span>
}

// A guest may have fewer than three agents. These illustrations never enter
// the directory, schedule a run or create a project in the visitor's account.
function TourCard({id,name}:{id:string;name:string}) {
  const {t,vi}=useLanguage()
  const info=presetIdentity(id,vi)!
  return <article className="tool-card agent-card sg-sample" inert style={{'--hue':info.hue} as CSSProperties}>
    <div className="tool-info">
      <CardFlow {...info}/>
      <span className="agent-title"><strong>{name}</strong></span>
      <span className="agent-description">{info.description}</span>
    </div>
    <div className="agent-controls">
      <small>{t('Ví dụ','Sample')}</small>
      <button className="agent-cta" tabIndex={-1}><Play/>{t('Chạy','Run')}</button>
    </div>
  </article>
}

function AgentCard({ session, now, actions, table }: { table?: boolean; session: Session; now: number; actions: Actions }) {
  const { work, ops, openDesk, canvas, show } = actions
  const { vi, t } = useLanguage()
  const [expanded, expand] = useState(false)
  const { id, versions } = session
  const [help,showHelp] = useState(false)
  const mortgage = id === mortgageId
  const tracker = id === supplierId || mortgage
  const loan = mortgage ? account?.read<Mortgage>('mortgage') : undefined
  const current = id === supplierId ? account?.read<Tracker>('tracker') : undefined
  const rev = versions.at(-1)!
  const title = sessionTitle(session, vi)
  const desk = ops.desks.find(d => d.id === id)
  const record = desk && (ops.records[id] ?? initialRecord(desk))
  const schedule = record && (current ?? record.settings)
  const detailsId = useId()
  const last = record?.history[0]
  const running = ops.working === id
  const guide = (guidePreview || (productTourEnabled && id===chatId)) && desk && !table && !tracker && desk.version>0
  const detail = guide && help && desk ? describeView({ desk, record }, vi) : undefined
  const pending = building(rev) && id !== starter.id
  const status = running ? 'Running' : !desk ? 'Paused' : pending ? 'Building' : rev.error || (loan && ['review','drafts'].includes(loan.phase)) || record?.pendingReview || (current && ['checkpoint','review','drafts'].includes(current.phase)) ? 'Review' : 'Ready'
  const { from: Input, to: Output, hue, description } = identity(session, record, vi)
  const query = () => { canvas(id); show('Query') }
  const run = () => canvas(id,true)
  const style = { '--hue': hue } as CSSProperties
  const stateVi = { Running: 'Đang chạy', Paused: 'Tạm dừng', Building: 'Đang tạo', Review: 'Cần xem lại', Ready: 'Sẵn sàng' }
  const stateLabel = t(stateVi[status], status)
  const badge = <span className="agent-state" data-state={status} title={stateLabel}>{stateLabel}</span>
  const time = last ? <button className="agent-time" aria-label={t('Kết quả gần nhất của ', 'Last result for ') + title}
    title={new Date(last.at).toLocaleString(vi ? 'vi-VN' : 'en-GB') + ' · ' + receiptSummary(last.summary, vi)}
    aria-expanded={expanded} onClick={() => { if (tracker) { canvas(id); show('Activity') } else expand(!expanded) }}>{elapsed(last.at, now, vi)}</button>
    : <span className="agent-time">{running ? t('Vừa xong', 'Just now') : t('Chưa chạy', 'Never run')}</span>
  const [deleting,confirmDelete]=useState(false)
  const menu=useRef<HTMLElement>(null)
  const more = <><details className="agent-more" onToggle={event => {
    const menu = event.currentTarget
    if (table || !menu.open) return
    const panel = menu.querySelector('div')!
    const bounds = menu.closest('.work-scroll')?.getBoundingClientRect()
    const anchor = menu.getBoundingClientRect()
    const below = (bounds?.bottom ?? innerHeight) - anchor.bottom
    const above = anchor.top - (bounds?.top ?? 0)
    menu.dataset.above = String(below < panel.offsetHeight && above >= panel.offsetHeight)
    if (Math.max(above, below) < panel.offsetHeight) panel.scrollIntoView({ block: 'nearest' })
  }} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
  }} onKeyDown={e => {
    if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus() }
  }}>
    <summary ref={menu} aria-label={t('Thao tác khác cho ', 'More actions for ') + title}><Ellipsis /></summary>
    <div onClick={e => { e.currentTarget.closest('details')!.open = false }}>
      <button onClick={() => canvas(id)}><Workflow /> {t('Mở Canvas', 'Open canvas')}</button>
      <button onClick={query}><MessageSquare /> {paQueryEnabled?t('Sửa với Pip','Edit with Pip'):t('Sửa trong Query', 'Edit in Query')}</button>
      {desk && !tracker && <button aria-label={t('Chi tiết agent ', 'Agent details ') + title} onClick={() => openDesk(id)}><Layers /> {t('Chi tiết agent', 'Agent details')}</button>}
      {tracker || rev.policy || needsInput(session.skills) ? <button onClick={() => { canvas(id); show('Activity') }}><Activity /> {t('Hoạt động','Activity')}</button>
        : <button disabled={pending || !!rev.error} aria-label={t('Tải xuống ', 'Download ') + title}
          onClick={() => download(rev.spec, id, versions.length)}><Download /> {t('Tải xuống', 'Download')}</button>}
      <button className="delete-action" disabled={!!ops.working} onClick={()=>confirmDelete(true)}>
        <Trash2/> {t('Xóa agent','Delete agent')}
      </button>
    </div>
  </details>
    {deleting&&<DeleteAgent name={title} id={id} actions={actions}
      stop={!!record?.pendingReview||!!current&&['checkpoint','review','drafts'].includes(current.phase)}
      close={()=>{confirmDelete(false);menu.current?.focus()}}/>}
  </>
  const primary = !desk ? <button className="agent-cta" aria-label={t('Khôi phục agent ', 'Restore agent ') + title}
    onClick={() => work.restoreDesk(id)}><Layers /> {t('Khôi phục', 'Restore')}</button>
    : <button className="agent-cta" disabled={!ops.ready || !!ops.working || pending} onClick={rev.error ? query : run}>
        <Play /> {running ? t('Đang chạy…','Running…') : pending ? t('Đang tạo…','Building…') : t('Chạy', 'Run')}
      </button>
  const result = expanded && <div className="agent-result" aria-live="polite">
    <button onClick={() => expand(false)}>{t('Đóng', 'Close')}</button>
    {last && <>
      <b>{receiptSummary(last.summary, vi)}</b>
      {desk&&<RunDocument desk={desk} entry={last}/>}
      <button onClick={() => openDesk(id)}>{t('Xem chi tiết', 'View details')} <ArrowUpRight /></button>
    </>}
  </div>

  if (table) return <>
    <tr className="agent-row" style={style}>
      <th scope="row">
        <button className="agent-name" onClick={() => canvas(id)} aria-label={t('Mở workflow của ', 'Open workflow for ') + title}>
          <span className="agent-port"><Input/></span>
          <span><strong>{title}</strong><small title={description}>{description}</small></span>
        </button>
      </th>
      <td>{mortgage ? loan?.scheduled ? '08:00 HKT' : t('Thủ công','Manual') : schedule ? scheduleLabel(schedule) : '—'}</td>
      <td>{badge}</td>
      <td>{time}</td>
      <td><div className="agent-row-actions">{more}{primary}</div></td>
    </tr>
    {result && <tr><td colSpan={5}>{result}</td></tr>}
  </>
  return (
    <article className="tool-card agent-card" style={style}>
      <button className="tool-info" onClick={() => canvas(id)} aria-label={t('Mở workflow của ', 'Open workflow for ') + title}
        aria-describedby={detailsId + ' ' + detailsId + '-status'}>
        <CardFlow from={Input} to={Output} hue={hue}/>
        <span className="agent-title">
          <strong>{title}</strong>
          <span id={detailsId + '-status'}>{badge}</span>
        </span>
        <span className="agent-description" id={detailsId} title={description}>{description}</span>
      </button>
      <div className="agent-meta">
        {last && time}
        {more}
      </div>
      <div className="agent-controls">
        {guide && <button className="fa-more" aria-expanded={help} onClick={()=>showHelp(!help)}>
          <CircleHelp size={15}/>How to use</button>}
        {desk && record && (mortgage ? <button onClick={()=>canvas(id)}><Clock3 size={14}/> {loan?.scheduled?'08:00 HKT':t('Thủ công','Manual')}</button> : tracker
          ? <TrackerCardSchedule />
          : <AgentSchedule desk={desk} record={record} ops={ops} disabled={pending} />)}
        {primary}
      </div>
      {detail && <div className="fa-usage">
        <b>1. Check the input</b>
        <p>{needsInput(session.skills) ? 'Have your sample files ready to upload.' : detail.source || 'Open the agent to check its connected sources.'}</p>
        <b>2. Select Run</b>
        <p>{detail.purpose}</p>
        <b>3. Review the result</b>
        <p>{detail.output ? detail.output + ' · ' : ''}Check the result on Canvas. Find earlier runs in Activity.</p>
      </div>}
      {result}
    </article>
  )
}

function directory(actions: Actions, filter: string) {
  const entries = [
    ...actions.ops.desks.map(d => d.session),
    ...actions.work.sessions.filter(s => s.versions.length && s.deskSince === undefined),
  ]
  entries.sort((a,b)=>Number(b.id===mortgageId)-Number(a.id===mortgageId))
  const query = clean(filter.trim())
  return { entries, visible: entries.filter(s => clean(titleOf(s) + ' ' + sessionTitle(s, true)).includes(query)) }
}

export function LocalAgentGraph({ actions, filter }: { actions: Actions; filter: string }) {
  const { vi, t } = useLanguage()
  const { visible } = directory(actions, filter)
  const { desks, records } = actions.ops
  const loan = account?.read<Mortgage>('mortgage')
  const supplierConfig = account?.read<Config>('supplierConfig') ?? defaults
  // Desk objects are recreated on each clock tick. Keep the diagram stable until its inputs change.
  const key = JSON.stringify(visible.map(s => {
    const desk = desks.find(d => d.id === s.id)
    return [s.id, titleOf(s), s.versions.length, desk?.index, desk?.version, s.id === mortgageId ? [loan?.followUp,loan?.days] : s.id === supplierId ? supplierConfig : records[s.id]?.edit]
  }))
  const page = useMemo(() => {
    const result: GraphPage = {nodes:[],edges:[],usage:[],impact:[],pending:0,more:false,source:'Browser',as_of:''}
    for (const session of visible) {
      const id = 'Agent:' + session.id
      result.nodes.push({ id, kind:'Agent', label:sessionTitle(session, vi), version:session.versions.length })
      const desk = desks.find(d => d.id === session.id)
      if (!desk) continue
      const deskId = 'Desk:' + desk.id
      result.nodes.push({ id:deskId, kind:'Desk', label:(vi ? 'Vị trí 3D · ' : '3D position · ') + deskNumber(desk.index) })
      result.edges.push({ source:id, target:deskId, type:'ASSIGNED_TO' })
      const stepId = (step:string) => 'Skill:' + session.id + ':' + step
      if (session.id === mortgageId) {
        const labels=labelsFor(t,loan?.days??7)
        for(const step of nodesFor(loan?.followUp??true)){
          const [,,...inputs]=plan[step]
          const [label,description]=labels[step]
          result.nodes.push({id:stepId(step),kind:inputs.length?'Skill':'Source',label,description})
          if(!inputs.length)result.edges.push({source:id,target:stepId(step),type:'REQUIRES'})
          for(const from of inputs)result.edges.push({source:stepId(from),target:stepId(step),type:'FEEDS'})
        }
        continue
      }
      if (session.id === supplierId) {
        const { spots, links } = supplierLayout(supplierConfig)
        const labels = supplierBlocks(supplierConfig, t)
        for (const step of spots) {
          const block = labels[step.id]
          result.nodes.push({
            id:stepId(step.id), kind:step.input ? 'Skill' : 'Source', label:block.title,
            description:(block.skill ? 'AI ' + block.skill + ' · ' : '') + block.detail,
          })
          if (!step.input) result.edges.push({source:id, target:stepId(step.id), type:'REQUIRES'})
        }
        for (const [from, to] of links) {
          result.edges.push({source:stepId(from), target:stepId(to), type:'FEEDS'})
        }
        continue
      }
      const record = records[desk.id] ?? initialRecord(desk)
      const report = desk.bank && record.settings.action === 'report' && reportFor(session.versions[0].request)
      const policyCodes = session.versions.at(-1)?.policy?.codes.slice() ?? (report ? [reports[report][0]] : record.settings.action === 'sourcing' ? ['MS-01','NCC-02','KS-03','DC-04']
        : record.settings.action === 'banking' ? ['TT-07'] : record.settings.action === 'signals' ? ['AI-08'] : [])
      if (report === 'disputes') policyCodes.push('GD-14')
      if (report === 'forecast') policyCodes.push('TM-13')
      if (report === 'recurrence') policyCodes.push('KN-17')
      for (const policy of desk.bank?.policies ?? []) {
        if (!policyCodes.includes(policy.code)) continue
        const ref = 'Source:' + policy.code
        if (!result.nodes.some(n => n.id === ref)) result.nodes.push({
          id:ref, kind:'Source', label:policy.code, version:policy.version,
          description:policy.owner + ' · ' + (vi ? policy.rule : policy.english),
        })
        result.edges.push({source:id, target:ref, type:'REQUIRES'})
      }
      const workflow = record.workflow ?? defaultWorkflow(desk, record)
      for (const node of workflow.nodes) {
        result.nodes.push({ id:stepId(node.id), kind:'Skill', label:node.data.label ? builtInLabel(node.data.label, vi && !node.data.recipe) : skillName(node.data.skill, vi) })
        if (!workflow.edges.some(e => e.target === node.id)) {
          result.edges.push({source:id,target:stepId(node.id),type:'USES'})
        }
      }
      for (const e of workflow.edges) {
        result.edges.push({source:stepId(e.source),target:stepId(e.target),type:'FEEDS'})
      }
    }
    return result
  }, [key, vi])
  return <BrowserGraph page={page}/>
}

export function Library({ filter = '', compact, table, tour, ...actions }: Actions & { filter?: string; compact?: boolean; table?: boolean; tour?: boolean }) {
  const { t } = useLanguage()
  const [practice, refresh] = useState(() => guidePreview && !compact ? savedExamples() : [])
  const samples = practice.filter(agent => clean(tasks[agent.task].name).includes(clean(filter.trim())))
    .map(agent => <PracticeCard key={agent.task} agent={agent} table={table} onRemove={()=>refresh(savedExamples())}/>)
  const [now, update] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => update(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  const {entries, visible} = directory(actions, filter)
  const server = useServer()
  const agents = visible.map(session =>
    <AgentCard key={session.id} session={session} now={now} actions={actions} table={table} />)
  const fillers = tour && !table ? [
    {id:mortgageId,name:mortgageName},
    {id:'acb-tenders',name:'Supplier Pulse'},
    {id:'acb-calls',name:'Call Review'},
  ].filter(card=>!visible.some(s=>s.id===card.id)).slice(0,Math.max(0,3-agents.length-samples.length)) : []
  if (table && (visible.length || samples.length)) return <table className="agent-table" aria-label={t('Danh sách agent', 'Agents')}>
    <thead><tr>
      <th scope="col">Agent</th><th scope="col">{t('Lịch chạy', 'Schedule')}</th><th scope="col">{t('Trạng thái', 'Status')}</th>
      <th scope="col">{t('Lần chạy gần nhất', 'Last run')}</th><th scope="col">{t('Thao tác', 'Actions')}</th>
    </tr></thead>
    <tbody>{samples}{agents}</tbody>
  </table>
  return (
    <div className={'library' + (compact ? ' compact' : '')}>
      {samples.length>0 && !filter && <PracticeTip/>}
      <div className="tool-grid">
        {samples}
        {agents}
        {fillers.map(card=><TourCard key={card.id} {...card}/>)}
        {!visible.length && !samples.length && <p className="muted">{entries.length ? t('Không tìm thấy agent.', 'No matching agents.') : t('Chọn Tạo agent để bắt đầu.', 'Select New Agent to get started.')}</p>}
        {!compact && !table && !filter.trim() && !server.busy && (
          <button className="create-agent-tile" onClick={() => actions.work.create()}>
            <Plus />
            <strong>{t('Tạo agent mới', 'Create an agent')}</strong>
            <span>{t('Mô tả một việc bạn thường làm để bắt đầu.', 'Start with a task you do often.')}</span>
          </button>
        )}
      </div>
    </div>
  )
}
