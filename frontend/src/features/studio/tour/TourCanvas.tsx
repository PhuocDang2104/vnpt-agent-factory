import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react'
import { Activity, ArrowRight, Check, ChevronDown, CirclePlay, Layers, LoaderCircle, MousePointer2, RotateCcw, ShieldCheck, Table2, X } from 'lucide-react'
import { useLanguage } from '../language'
import { Pip } from '../recorder/workspace/Pip'
import { SupplierCanvas } from '../supplier/SupplierCanvas'
import { defaults, type Config, type NodeId, type Tracker } from '../supplier/types'
import { supplierBlocks } from '../supplier/flow'
import { contracts, previewRows, tasks } from './exampleAgent'
import type { CanvasStep } from './StudioWalkthrough'
import { DemoControl } from './DemoControl'
import { useDemoClock } from './useDemoClock'
import { RunPreview, RunProgress, useRunStages } from './RunPlayback'
import './tour-canvas.css'

const order:NodeId[] = ['ariba','risk','suppliers','mail','extract','summary','join','filter','sheet','gmail','send']
const empty = () => {}
const name = tasks.contracts.name
const example = previewRows('contracts',contracts.map(row=>row.cleared),[]).map((row,i)=>({...row,days:contracts[i].days}))
const initial:Tracker = {
  revision:0, runId:'', phase:'idle', config:defaults, scheduled:false, rows:[], drafts:[], at:0, provider:'',
}
type Props = {
  step:CanvasStep; count:ReactNode; back:ReactNode; dismiss:ReactNode; forward:()=>void
  runs:SampleRun[]; record:Dispatch<SetStateAction<SampleRun[]>>
}
type Edit = 'waiting'|'oldest'
export type SampleRun = { at:number; edit?:Edit }

function Sheet({edit}:{edit?:Edit}) {
  const {t} = useLanguage()
  const rows = edit==='waiting' ? example.filter(row=>row.needsReview) :
    [...example].sort((a,b)=>edit==='oldest' ? b.days-a.days : a.days-b.days)
  return <div className="sg-sheet">
    <b><Table2/>{t('Bảng trạng thái','Status sheet')} · {rows.length}</b>
    {rows.map(row=><div key={row.id}>
      <b>{row.id}</b><span>{t(row.detail.replace('days','ngày'),row.detail)}</span>
      <small data-waiting={row.needsReview}>{t(row.needsReview?'Chờ duyệt':'Sẵn sàng ký',row.status)}</small>
      <span>{t(row.needsReview?'Rủi ro':'Mua sắm',row.owner)}</span>
    </div>)}
  </div>
}

function PipEditor({applied,apply}:{applied?:Edit; apply:(value:Edit)=>void}) {
  const {t} = useLanguage()
  const [{query,turn},ask] = useState<{query:'why'|Edit;turn:number}>({query:'waiting',turn:0})
  const prompts = {
    waiting:t('Chỉ hiện hồ sơ cần theo dõi.','Show only cases that need follow-up.'),
    oldest:t('Ưu tiên hồ sơ chờ lâu nhất.','Sort by longest wait first.'),
    why:t('Vì sao cần duyệt bảng?','Why review the sheet?'),
  }
  const appliedHere = query===applied
  const options={why:t('Giải thích','Explain'),oldest:t('Sắp xếp','Sort'),waiting:t('Lọc','Filter')}
  return <div className="sg-thread">
    <b><Pip motion="idle"/>Pip · {t('Chỉnh trên Canvas','Canvas assistant')}</b>
    <p>{t('Chọn câu hỏi hoặc yêu cầu thay đổi.','Try a question or a workflow change.')}</p>
    <div className="sg-questions">{(['why','oldest','waiting'] as const).map(id=><button key={id} aria-pressed={query===id}
      aria-label={prompts[id]} onClick={()=>ask({query:id,turn:turn+1})}><span>{prompts[id]}</span><small>{options[id]}</small><ArrowRight/></button>)}</div>
    <div className="sg-answer" key={turn}>
      <div className="sg-asked">{prompts[query]}</div>
      <PipResponse>
      {query==='why'?t('Bạn kiểm tra kết quả trước khi agent soạn thư. Mỗi thư vẫn cần duyệt riêng.',
        'You check the matches before the agent drafts reminders. Each message still needs your approval.')
        : <>
          <span>{query==='waiting' ? t('Thêm bước lọc hồ sơ chờ trước bảng trạng thái.','Add a Follow up step before the sheet to keep only pending cases.')
            : t('Thêm bước sắp xếp theo thời gian chờ trước bảng trạng thái.','Add Oldest first before the status sheet to sort by days waiting.')}</span>
          <button disabled={appliedHere} onClick={()=>apply(query)}><Check/>{appliedHere?t('Đã áp dụng','Applied to sample'):t('Áp dụng','Apply change')}</button>
        </>}
      </PipResponse>
    </div>
  </div>
}

function PipResponse({children}:{children:ReactNode}) {
  const {t}=useLanguage()
  const [ready,show]=useState(false)
  useEffect(()=>{
    const timeout=window.setTimeout(()=>show(true),1450)
    return ()=>clearTimeout(timeout)
  },[])
  return <div role="status" aria-live="polite">
    {ready ? <div className="sg-reply"><Pip motion="idle"/>{children}</div> :
      <div className="pip-chat-wait sg-thinking">
        <Pip motion="thinking"/>{t('Pip đang suy nghĩ…','Pip is thinking…')}
      </div>}
  </div>
}

function ActivityLog({runs}:{runs:SampleRun[]}) {
  const {t} = useLanguage()
  return <div className="sg-log">
    <b><Activity/>{t('Lịch sử chạy','Run history')}</b>
    <p>{t('Phiên hướng dẫn này','This tutorial session')}</p>
    {!runs.length && <p>{t('Hãy quay lại và chạy thử để xem kết quả.','Go back and run the sample to see a result here.')}</p>}
    {runs.map(({at,edit},i)=><details key={at} open={i===0}>
      <summary><ChevronDown/>{name}<small>{new Date(at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})} · {t('Chờ duyệt','Review required')}</small></summary>
      <Sheet edit={edit}/>
      <p>{t('Chưa gửi thư nào.','No reminders sent.')}</p>
    </details>)}
  </div>
}

// This clock only publishes a new module when the cursor reaches it.
// The live graph does not need to re-render on animation frames.
function Assembly({reveal,finish}:{reveal:(count:number)=>void;finish:()=>void}) {
  const {t} = useLanguage()
  const clock = useDemoClock(order.length*515+850)
  const visible = Math.min(order.length,Math.floor(clock.time/515))
  useEffect(()=>{reveal(visible)},[visible,reveal])
  useEffect(()=>{
    if(clock.done && !clock.still) finish()
  },[clock.done,clock.still,finish])
  return <div className="sg-progress" data-complete={visible===order.length && !clock.still && (clock.playing || clock.done)}>
    <progress aria-label={t('Các bước đã kết nối','Steps connected')} value={visible} max={order.length}/>
    <span>{visible}/{order.length}</span>
    {!clock.still && <DemoControl {...clock}/>}
  </div>
}

function Placer({node}:{node:NodeId}) {
  const cursor=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=cursor.current!
    const board=el.parentElement!
    let frame=0, last=''
    const point=()=>{
      frame=requestAnimationFrame(point)
      const target=board.querySelector('[data-pending="'+node+'"],[data-node="'+node+'"]')
      if(!target)return
      const box=target.getBoundingClientRect(), area=board.getBoundingClientRect()
      const at='translate('+(box.left-area.left+box.width*.8)+'px,'+(box.top-area.top+box.height*.7)+'px)'
      if(last!==at)el.style.transform=last=at
    }
    point()
    return ()=>cancelAnimationFrame(frame)
  },[node])
  return <div className="sg-placer" aria-hidden ref={cursor}><MousePointer2/><Pip motion="working"/></div>
}

export default function TourCanvas({step,count,back,dismiss,forward,runs,record}:Props) {
  const {t} = useLanguage()
  const root=useRef<HTMLDivElement>(null)
  const [visible,reveal]=useState(0)
  const [phase,setPhase]=useState<number|null>(null)
  const [collapsed,collapse]=useState(false)
  const [editing,edit]=useState(false)
  const [tool,apply]=useState<Edit|undefined>(runs[0]?.edit)
  const building=step==='build'
  const testing=step==='canvas'
  const history=step==='history'
  const chat=step==='pip' && editing
  const latest=runs[0]
  const stages=useRunStages(tool)
  const running=testing && phase!==null
  const stage=running ? stages[phase] : undefined
  const playback=stage && phase!==null ? {active:stage.nodes,done:stages.slice(0,phase).flatMap(s=>s.nodes)} : undefined
  const result=testing && latest && !running && latest.edit===tool
  const sidebar=chat || history
  const spotlight = building || running || (result && collapsed) ? 'graph' : result ? 'result' : sidebar ? 'detail' : testing ? 'run' : 'assistant'
  const launch = building || (testing && !result)
  const config:Config=tool ? {...defaults,tools:[tool]} : defaults
  const state:Tracker=result?{...initial,phase:'review',config}:initial
  const labels=supplierBlocks(config,t)
  const part=order[visible]
  const runTip = t('Nhấn Chạy để kiểm tra hai hợp đồng mẫu. Không gửi email.','Click Run to check two sample contracts. No email will be sent.')
  const heading = building ? t('Đang tạo agent','Building your agent')
    : history ? t('Xem lại từng lần chạy','Review past runs')
    : chat ? t('Chỉnh quy trình cùng Pip','Edit the workflow with Pip')
    : !testing ? t('Hỏi Pip ngay trên Canvas','Ask Pip about this workflow')
    : running ? t('Đang chạy agent…','Running your agent…')
    : result ? t('Bảng đã sẵn sàng để kiểm tra','Your sheet is ready for review')
    : t('Chạy thử agent','Run your agent')
  const tip = building ? part ? labels[part].title+' · '+labels[part].subtitle : t('Đã kết nối các bước.','All modules connected.')
    : history ? t('Mở bản ghi để xem kết quả. Trong Studio, vào Kho lưu trữ › Hoạt động.','Open a run to see its results. Find past runs in Archive › Activity.')
    : chat ? tool ? t('Bản mẫu đã thay đổi. Quay lại để chạy thử.','The sample graph changed. Go back to run it again.')
      : t('Thử thêm một bước rồi xem thay đổi trên sơ đồ.','Try adding a step and watch the graph change.')
    : !testing ? t('Mở Pip để hỏi về một bước hoặc thay đổi cách lọc.','Ask Pip to explain a step or change how the agent works.')
    : running ? t('Theo dõi kết quả trên từng bước của Canvas.','Follow the results as each step completes.')
    : result ? t('Agent dừng để bạn kiểm tra trước khi soạn thư.','The agent pauses for your review before drafting reminders.')
    : runTip
  const cta = building ? t('Xem Canvas','Show canvas') : history ? t('Xem agent','View agents') : chat ? t('Hoạt động','Activity')
    : !testing ? t('Mở Pip','Open Pip') : running ? t('Đang chạy…','Running…') : result ? t('Tiếp theo','Next') : t('Chạy','Run')

  // Use the same Studio workspace bounds and React Flow renderer as the editor.
  // This instance has no session, persistence, run stream, or command transport.
  useLayoutEffect(()=>{
    const el=root.current!
    const workspace=document.querySelector('.studio .work-window')!
    const fit=()=>{
      const box=workspace.getBoundingClientRect()
      el.style.inset=innerWidth<760 || innerHeight<560 ? '0' :
        box.top+'px '+(innerWidth-box.right)+'px '+(innerHeight-box.bottom)+'px '+box.left+'px'
    }
    const observer=new ResizeObserver(fit)
    observer.observe(workspace)
    fit()
    window.addEventListener('resize',fit)
    return ()=>{observer.disconnect();window.removeEventListener('resize',fit)}
  },[])
  useLayoutEffect(()=>{
    if(step!=='pip')edit(false)
    if(!testing){setPhase(null);collapse(false)}
    if(building){apply(undefined);record([])}
  },[step,building,testing,record])
  useLayoutEffect(()=>{
    if(!running)root.current?.querySelector<HTMLButtonElement>('.sg-next')?.focus({preventScroll:true})
  },[step,chat,running,collapsed])
  useEffect(()=>{
    if(!running || phase!==stages.length)return
    record(previous=>[{at:Date.now(),edit:tool},...previous])
    setPhase(null)
  },[phase,stages.length,running,tool,record])
  function run() {
    collapse(false)
    setPhase(0)
  }
  function advance() {
    if(testing && !result)run()
    else if(step==='pip' && !editing)edit(true)
    else forward()
  }

  return <div className="sg-stage" data-building={building} data-spot={spotlight} data-launch={launch} ref={root}>
    <div className="sg-bar">
      <Layers/><b>{name}</b><small>{t('Bản mẫu','Sample')}</small>
      {step==='pip' && <button className="sg-tool" aria-expanded={chat} onClick={()=>edit(!editing)}><Pip motion="idle"/>Pip</button>}
      {history && <span className="sg-tool"><Activity/>{t('Hoạt động','Activity')}</span>}
      {dismiss}
    </div>
    <div className="sg-workflow">
      <div className="sg-graph">
        <div className="sg-board" inert>
          <SupplierCanvas fixed config={config} positions={{}} history={{}} state={state} locked busy={running} reading={false}
            staging={building ? {pending:order.slice(visible)} : playback ? {pending:[],playback} : undefined} skills={false} primary={false}
            onConfig={empty} onPositions={empty} onSheet={empty} onGmail={empty} onActivity={empty} onSettings={empty}
            onCommand={empty} addSkill={empty} closeSkills={empty} onTask={empty}/>
        </div>
        {building && part && <Placer node={part}/>}
        {stage && <RunPreview key={stage.nodes[0]} stage={stage}/>}
        {result && !collapsed && <section className="sg-output" aria-label={t('Kết quả chạy thử','Sample run results')}>
          <button className="sg-hide" onClick={()=>collapse(true)} aria-label={t('Đóng kết quả','Close results')}><X/></button>
          <Sheet edit={latest.edit}/>
          <p><ShieldCheck/>{t('Chờ bạn duyệt · Chưa gửi thư nào','Review required · No reminders sent')}</p>
        </section>}
      </div>
      {sidebar && <div className="sg-detail-wrap" key={step}><div className="sg-detail">
        {history ? <ActivityLog runs={runs}/> : <PipEditor applied={tool} apply={apply}/>}
      </div></div>}
    </div>
    <div className="sg-hint" key={launch?'launch':step+spotlight}>
      <section className="sg-panel sg-dock">
        <div className="sg-coach" aria-live="polite">
          <div className="sg-instruction" key={step}>
            <h2 id="studio-guide-title">{heading}</h2>
            <p>{tip}</p>
          </div>
          {/* Reserve the wrapped Run hint before the graph is fitted to the available height. */}
          {building && <p className="sg-run-space" aria-hidden>{runTip}</p>}
        </div>
        <div className="sg-buttons">
          {count}
          {building && <Assembly reveal={reveal} finish={forward}/>}
          {running && <RunProgress count={stages.length} advance={setPhase}/>}
          {back}
          {result && collapsed && <button className="sg-view" onClick={()=>collapse(false)} aria-label={t('Xem kết quả','View results')}><Table2/></button>}
          {result && <button onClick={run} aria-label={t('Chạy lại','Run again')}><RotateCcw/></button>}
          {!launch && <button className="sg-next" onClick={advance}>
            {step==='pip'&&!chat ? <Pip motion="idle"/> : chat ? <Activity/> : null}
            {cta}{(history||result)&&<ArrowRight/>}
          </button>}
        </div>
      </section>
    </div>
    {launch && <button className="sg-next sg-launch" disabled={running} onClick={advance}
      aria-describedby="studio-guide-title">{building ? <>{cta}<ArrowRight/></> : <>{running ? <LoaderCircle className="supplier-spinner"/> : <CirclePlay/>}{cta}</>}</button>}
  </div>
}
