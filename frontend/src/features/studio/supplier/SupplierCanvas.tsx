import { NodeResult } from '../NodeResult'
import { trackerOutput } from './stepOutput'
import { deleteTrackerNode, hasReview, restoreTrackerNode } from './flow'
import { freePosition, isReview, moveReview, newReview, reviewId, reviewLayout } from './reviewLayout'
import { defaults } from './types'
import { useCanvasActions, type CanvasHistory } from '../CanvasActions'
import { WorkflowGrid } from '../WorkflowLayout'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  BaseEdge, getBezierPath, Handle, MarkerType, Position, ReactFlow,
  type Edge, type EdgeProps, type Node, type NodeProps, type ReactFlowInstance, type XYPosition,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  Activity, ArrowUpRight, Check, CirclePlay, FileCheck2, LoaderCircle, MailOpen,
  Maximize, Minus, Plus, RotateCcw, Settings2, Table2, X, Trash2, UserRoundCheck, Power,
} from 'lucide-react'
import { SkillInspector } from '../SkillInspector'
import { trackerPreset, trackerTarget, applyTrackerPreset, presetMime, type Preset } from '../skillPresets'
import { usePresets } from '../usePresets'
import { toolType, optionalTools, type Choice, SkillPicker } from './SkillPicker'
import { SymbolIcon } from './SymbolIcon'
import { useLanguage } from '../language'
import { isProcessor, rowStep, validPath, supplierBlocks, type Block } from './flow'
import type { CanvasId, Link, Command, Config, NodeId, NodePositions, ReviewId, Tracker } from './types'
import './SupplierCanvas.css'

type Props = {
  config: Config
  fixed?: boolean
  // Reserve the final geometry during a Proactive preview. Only show a tile or
  // a wire once the cursor has reached its destination.
  staging?: {
    pending:readonly NodeId[]
    unlinked?:Link
    playback?:{ active:readonly NodeId[]; done:readonly NodeId[] }
  }
  labels?: Partial<Record<NodeId, Block>>
  primary?: ReactNode
  onConfig: (c: Config, positions?:NodePositions) => void
  history:CanvasHistory
  addSkill:()=>void
  skills:boolean
  closeSkills:()=>void
  onTask:()=>void
  positions: NodePositions
  onPositions: (p: NodePositions) => void
  state: Tracker
  busy: boolean
  reading: boolean
  onCommand: (c: Command) => void
  onSheet: (edit?:()=>void) => void
  onGmail: (edit?:()=>void) => void
  onActivity: () => void
  onSettings: () => void
  schedule?: ReactNode
  locked: boolean
}

type ReviewState = {status:'locked'|'waiting'|'approved'|'declined';label:string}
type Tile = Node<{
  id: CanvasId; block: Block; stacked: boolean; pill: boolean; pending?:boolean
  inputs: string[]; output: boolean; done: boolean; current: boolean
  notice: string; order: number; pulse: boolean; open: () => void
  review?: ReviewState['status']|'loose'
}, 'supplier'>

function SupplierTile({ data, dragging }: NodeProps<Tile>) {
  const { id, block, stacked, pill, inputs, output, current, done, notice } = data
  const accent = isReview(id)?'#b46205':{
    ariba: '#0578ca', risk: '#8654e6', suppliers: '#009686', mail: '#2477e7',
    summary:'#0962df', extract: '#107cdf', join: '#01938c', filter: '#3260de', sheet: '#089a60',
    active:'#009077', waiting:'#ce7a1a', byName:'#605ce5', oldest:'#2961d6', top3:'#1272cb', dedupe:'#02906d', gmail: '#dd4735', send: '#2854e9',
  }[id]
  return <div
    className={'supplier-tile' + (pill ? ' pill' : '') + (current ? ' current' : '') +
      (done ? ' done' : '') + (dragging ? ' dragging' : '') + (data.pulse ? ' pulse' : '')}
    data-node={data.pending?undefined:id} data-pending={data.pending?id:undefined}
    aria-hidden={data.pending||undefined} data-state={data.review}
    style={{ '--tint': accent, '--lag': data.order * 125 + 'ms' } as CSSProperties}
    tabIndex={data.pending?-1:0} role="group"
    aria-label={[block.title, block.subtitle, notice].filter(Boolean).join(' · ')}
    onKeyDown={event => {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
        event.preventDefault()
        event.currentTarget.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
        return
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        data.open()
      }
    }}
  >
    {inputs.map((source,i)=>{
      const offset = (i+1)*100/(inputs.length+1)+'%'
      return <Handle key={source} id={source} type="target" position={stacked ? Position.Top : Position.Left}
        style={stacked ? {left:offset} : {top:offset}}/>
    })}
    <span className="supplier-symbol">
      {isReview(id)?<UserRoundCheck/>:<SymbolIcon id={id}/>}
    </span>
    <span className="supplier-caption">
      <strong>{block.title}</strong>
      <small>{block.subtitle}</small>
    </span>
    {done && <span className="supplier-tick"><Check strokeWidth={3}/></span>}
    {notice && !isReview(id) && <span className="supplier-notice"><SymbolIcon id={id}/>{notice}<ArrowUpRight/></span>}
    {output && <Handle type="source" position={stacked ? Position.Bottom : Position.Right}/>}
  </div>
}

const nodeTypes = { supplier: SupplierTile }
// Keep the arrow on a solid path. Only the overlay moves, so the head stays
// the same size and direction during playback and while dragging.
function SupplierEdge(props: EdgeProps) {
  const [path] = getBezierPath(props)
  return <>
    <BaseEdge path={path} markerEnd={props.markerEnd} style={props.style}/>
    <path className="supplier-signal" d={path} style={{animationDelay:props.style?.animationDelay}}/>
  </>
}
const edgeTypes = { supplier: SupplierEdge }
type Board = ReactFlowInstance<Tile, Edge>
function frame(nodes: Tile[], width: number, height: number, stacked: boolean) {
  if(!nodes.length)return {x:0,y:0,zoom:1}
  const left = Math.min(...nodes.map(n => n.position.x)) - (stacked ? 34 : 54)
  const right = Math.max(...nodes.map(n => n.position.x + (n.width || 0))) + (stacked ? 34 : 54)
  const top = Math.min(...nodes.map(n => n.position.y)) - 18
  const bottom = Math.max(...nodes.map(n => n.position.y + (n.height || 0))) + (stacked ? 14 : 68)
  const zoom = Math.max(0.15, Math.min(1.24, width / (right - left), height / (bottom - top)))
  return { x: (width - (right + left) * zoom) / 2, y: (height - (bottom + top) * zoom) / 2, zoom }
}

export function SupplierCanvas({
  config, fixed, staging, labels:overrides, primary, onConfig, state, busy, reading, locked, onCommand, onSheet, onGmail,
  onActivity, onSettings, schedule, positions, onPositions, skills,closeSkills,onTask,history,addSkill,
}: Props) {
  const { t } = useLanguage()
  const board = useRef<HTMLDivElement>(null)
  const [api, setApi] = useState<Board>()
  const [size, resize] = useState({ width: 0, height: 0 })
  const {items:presets} = usePresets()
  const [resultId,view] = useState<CanvasId>()
  const [inspect, select] = useState<CanvasId>()
  const [drag, move] = useState<{ id: CanvasId; position: XYPosition }>()
  const [pulse, flash] = useState(false)
  const phase = locked ? state.phase : 'idle'
  const checking=phase==='checkpoint'
  const stopped=phase==='stopped'
  const [wireError,setWireError]=useState('')
  const checks=config.checks??[]
  const blockedEdit=fixed||busy||['checkpoint','review','drafts'].includes(state.phase)
  const preview = phase === 'preview'
  const review = phase === 'review'
  const drafting = phase === 'drafts'
  const complete = phase === 'complete'
  const hasSheet = preview||review||drafting||complete
  const hasEmail = (drafting || complete) && state.drafts.length > 0
  const approved = state.drafts.filter(d => d.status === 'approved' && (!config.verifySend||d.released)).length
  const pending = state.drafts.filter(d => d.status === 'pending').length
  const accepted = state.drafts.filter(d=>d.status==='approved'||d.status==='sent').length
  const approvedGate = {status:'approved',label:t('Đã duyệt','Approved')} as const
  const lockedGate = {status:'locked',label:'HITL'} as const
  const waitingGate = {status:'waiting',label:t('Duyệt','Review')} as const
  const gates:Partial<Record<NodeId,ReviewState>> = {
    sheet: drafting || complete ? approvedGate : review ? waitingGate : lockedGate,
    gmail: !hasEmail ? lockedGate : pending ? {...waitingGate,label:pending+' '+t('chờ','pending')}
      : accepted ? approvedGate : {status:'declined',label:t('Từ chối','Declined')},
  }
  if(!hasReview(config,'sheet'))delete gates.sheet
  const sendOnly=config.reviewDraft===false&&!!config.verifySend
  if(!hasReview(config,'gmail'))delete gates.gmail
  const sent = state.drafts.some(d => d.status === 'sent')
  if(config.verifySend)gates.send=!hasEmail?lockedGate:(sendOnly&&pending>0)||state.drafts.some(d=>d.status==='approved'&&!d.released)
    ? waitingGate : approved||sent ? approvedGate : lockedGate
  for(const step of checks)gates[step]=locked&&state.accepted?.includes(step)?approvedGate:
    locked&&state.holding===step?stopped?{status:'declined',label:t('Đã dừng','Declined')}:waitingGate:lockedGate
  const stacked = size.width < 720 && size.height > size.width * 0.88
  const { spots, links, standard, paths, loose } = reviewLayout(config, positions, stacked)
  const labels = {...supplierBlocks(config, t), ...overrides}
  const wired=validPath(config)&&!loose.length
  const missing=config.removed?.[0]
  const pathHint=missing?t('Thiếu bước ','Missing step · ')+labels[missing].title
    :loose.length?t('Chọn HITL để nối với bước cần duyệt.','Select HITL to connect it to a task.')
    :t('Nối đủ các bước trước khi chạy.','Connect all steps before preview.')
  const storeWires=(wires:Link[])=>{
    if(blockedEdit)return
    setWireError('')
    onConfig({...config,wires})
  }
  const changeReview=(id:ReviewId,to:NodeId|'loose'|'remove')=>{
    if(blockedEdit)return
    const spot=spots.find(s=>s.id===id)
    const next=spot&&moveReview(config,positions,spot,to)
    if(!next){
      setWireError(t('Hãy chọn một bước chưa có HITL.','Choose a step without an existing review.'))
      return
    }
    onConfig(next.config,next.positions)
    select(undefined)
    setWireError('')
  }
  const connect=(start:CanvasId,end:CanvasId,old?:string)=>{
    if(blockedEdit||start===end)return
    const outgoing=spots.find(s=>s.id===start)
    const incoming=spots.find(s=>s.id===end)
    if(!outgoing||!incoming)return
    // Drag from a task to an unconnected approval, or from the approval
    // to the next step when its predecessor is unambiguous.
    if(isReview(end)&&!incoming.step&&!isReview(start))return changeReview(end,start)
    if(isReview(start)&&!outgoing.step&&!isReview(end)){
      const parents=links.filter(([,b])=>b===end)
      if(end==='send')return changeReview(start,'send')
      if(parents.length===1)return changeReview(start,parents[0][0])
      setWireError(t('Chọn Chỉnh sửa trên bước HITL để chọn tác vụ.', 'Choose Edit on the HITL step to select a task.'))
      return
    }
    const source=isReview(start)?outgoing.step:start
    const target=isReview(end)?incoming.step:end
    if(!source||!target||source===target)return
    if(isReview(end)&&target!=='send')return changeReview(end,source)
    if(isReview(start)&&source==='send')return
    // Reconnect only a real workflow link. The review remains a mandatory
    // stop until explicitly moved, detached or removed.
    if(old&&paths.find(p=>p.id===old)?.review)return
    const possible=standard.some(([a,b])=>a===source&&b===target)
      || ((rowStep(source)||source==='join')&&(rowStep(target)||target==='sheet'))
    const keep=links.filter(([a,b])=>a+'-'+b!==old)
    if(!possible||source===target){
      setWireError(t('Cổng không tương thích. Nối khối xử lý từ Ghép hồ sơ tới Bảng trạng thái.','Connect compatible ports. Row tools run between Match records and Status sheet.'))
      return
    }
    if(keep.some(([a,b])=>a===source&&b===target))return
    const wire=keep.filter(([a,b])=>a!==source&&(b!==target||target==='join'))
    const seen=new Set<NodeId>([source])
    let current:NodeId|undefined=target
    while(current){
      if(seen.has(current)){
        setWireError(t('Không thể nối thành vòng lặp.','This connection would create a loop.'))
        return
      }
      seen.add(current)
      current=wire.find(([a])=>a===current)?.[1]
    }
    storeWires([...wire,[source,target]])
  }
  const pick=(id:Choice,at?:XYPosition,preset?:Preset)=>{
    if(blockedEdit)return
    closeSkills();select(undefined);setWireError('')
    const point=at&&!stacked?{x:at.x-39,y:at.y-39}:undefined
    if(id==='hitl'){
      const key=newReview(positions)
      if(!key)return setWireError(t('Nối các bước HITL hiện có trước.','Connect existing HITL steps first.'))
      onPositions({...positions,[key]:freePosition(spots,point)})
      return
    }
    if(spots.some(s=>s.id===id)){
      if (preset) {
        const next = applyTrackerPreset(config, preset)
        if (next !== config) onConfig(next)
      }
      return
    }
    let next:Config
    const restore=config.removed?.find(key=>key===id)
    if(restore)next=restoreTrackerNode(config,restore)
    else if(isProcessor(id))next={...config,tools:[...(config.tools??[]),id]}
    else if(id==='summary')next={...config,mail:true,mailSummary:true}
    else if(id==='mail'||id==='gmail'||id==='extract')next={...config,[id]:true}
    else return
    // Only Restore may reinstate wires. New tools start with no connections.
    if(!restore)next={...next,wires:[...links]}
    onConfig(preset ? applyTrackerPreset(next,preset) : next,point||!restore?{...positions,[id]:freePosition(spots,point)}:undefined)
  }
  const reached = (id: NodeId) => {
    if(checking||stopped)return spots.findIndex(s=>s.id===id)<=spots.findIndex(s=>s.id===state.holding)
    if (id === 'send') return hasEmail && (approved > 0 || sent || (sendOnly && pending > 0))
    if (id === 'gmail') return hasEmail
    return hasSheet
  }
  const completed = (id: NodeId) => {
    if (id === 'send') return complete && sent
    if (id === 'gmail') return hasEmail && !pending && accepted>0
    if (id === 'sheet') return drafting || complete
    return reached(id)&&gates[id]?.status!=='waiting'&&gates[id]?.status!=='declined'
  }
  const last = useRef({ phase, runId: state.runId })
  const motion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !board.current?.closest('.still')

  useLayoutEffect(() => {
    const el = board.current!
    // Mount React Flow with a real viewport even when the first observer tick is delayed.
    const {clientWidth:width,clientHeight:height}=el
    if(width&&height)resize({width,height})
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) resize({ width, height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const changed = phase !== last.current.phase || last.current.runId !== state.runId
    last.current = { phase, runId: state.runId }
    if (!changed) return
    select(undefined)
    flash(phase !== 'idle' && motion())
    const timer = window.setTimeout(() => flash(false), 1600)
    return () => window.clearTimeout(timer)
  }, [phase, state.runId])

  useEffect(()=>view(undefined),[state.revision,phase])
  const editor = (id: CanvasId) => blockedEdit ? undefined : () => {
    view(undefined)
    closeSkills()
    select(id)
  }
  const open = (id: NodeId) => {
    clear()
    if (!busy && hasSheet && id === 'sheet') return onSheet(editor(id))
    if (!busy && hasEmail && (id === 'gmail' || (id === 'send' && drafting))) return onGmail(editor(id))
    view(id)
  }

  const reviewName=(id:NodeId)=> (id==='send'?t('Trước khi ','Before '):t('Sau ','After '))+labels[id].title
  const playback=staging?.playback
  const nodes: Tile[] = spots.map(({ id, step, order, position, output, pill, inputs }) => {
    const measured={width:pill?212:stacked?54:78,height:stacked?54:78}
    const common={
      id, type:'supplier' as const, position:drag?.id===id?drag.position:position,
      className: playback && !isReview(id) && playback.active.includes(id) ? 'supplier-playing'
        : !skills && inspect===id ? 'inspected-step' : undefined,
      ...measured, measured,
    }
    if(isReview(id)){
      const gate=step&&gates[step]
      const current=gate?.status==='waiting'
      const subtitle=!step?(stacked?t('Chạm để nối','Tap to connect'):t('Chưa kết nối','Not connected'))
        :gate&&gate.status!=='locked'?gate.label:labels[step].title
      const detail=step?reviewName(step):t('Nối vào bước bạn muốn kiểm tra.','Connect this step to the task you want to review.')
      return {...common,zIndex:current?3:1,data:{
        id,block:{title:'HITL',subtitle,detail},stacked,pill,inputs,output,order,notice:'',
        pending:!!step&&staging?.pending.includes(step),review:gate?.status??'loose',
        current,done:gate?.status==='approved',pulse:pulse&&current,
        open:()=>{
          clear()
          if(!busy && step && checking && state.holding===step)return onTask()
          if(!busy && step==='sheet' && hasSheet)return onSheet(editor(id))
          if(!busy && (step==='gmail'||step==='send') && hasEmail)return onGmail(editor(id))
          view(id)
        },
      }}
    }
    const current = (id === 'sheet' && (preview || review)) || (drafting && (
      (id === 'gmail' && !sendOnly && pending > 0) || (id === 'send' && (approved > 0 || sendOnly&&pending>0))
    ))
    const notice = !current ? '' : id === 'sheet' ? t('Mở bảng', 'Open sheet')
      : id === 'send' && approved > 0 ? t('Đã duyệt', 'Approved') + ' · ' + approved
      : t('Nháp', 'Drafts') + ' · ' + pending
    return {...common,zIndex:current?3:1,data:{
      id,block:labels[id],stacked,pill,pending:staging?.pending.includes(id),inputs,
      output,current,done:playback ? playback.done.includes(id) : !current&&completed(id),
      notice,order,pulse:pulse&&reached(id),open:()=>open(id),
    }}
  })
  const visible=new Set(nodes.filter(n=>!n.data.pending).map(n=>n.id))
  const edges: Edge[] = paths.filter(p=>visible.has(p.source)&&visible.has(p.target) &&
    !(p.link&&staging?.unlinked?.[0]===p.link[0]&&staging.unlinked[1]===p.link[1])).map(path=>{
    const {id,source,target,handle,link,review:step}=path
    const task=link?.[1]??step!
    const order=spots.find(spot=>spot.id===target)!.order
    const lit=playback ? !isReview(target) && playback.done.includes(target) : reached(task)
    const working=playback ? !isReview(target) && playback.active.includes(target) :
      reading && !['gmail','send'].includes(task)
    const gate=isReview(source)?gates[spots.find(s=>s.id===source)!.step!]:undefined
    const blocked=gate?gate.status!=='approved':source==='gmail'&&!hasEmail
    const stroke=blocked&&gate?.status==='waiting'?'#cb8518':lit?'#537cfa':'#97aac5'
    return {
      id,source,target,targetHandle:handle,type:'supplier',selectable:false,reconnectable:!blockedEdit&&!!link,
      className: working ? 'supplier-working' : lit && pulse ? 'supplier-trail' : '',
      style: { stroke, strokeWidth: 1.9, strokeDasharray:blocked?'5 5':undefined, animationDelay: (order - 1) * 125 + 'ms' },
      markerEnd: { type: MarkerType.ArrowClosed, markerUnits:'userSpaceOnUse', width: 21, height: 21, color: stroke },
    }
  })
  const viewport = frame(nodes, size.width, size.height, stacked)
  const fit = () => { void api?.setViewport(viewport, { duration: motion() ? 280 : 0 }) }
  // Changing views or opening the assistant changes the space available to the graph.
  // Preserve the user's pan and zoom while dragging or reviewing individual drafts.
  const structure = spots.map(s => s.id).join(',')
  const moved = Object.keys(positions).length > 0
  useLayoutEffect(() => {
    if (api && size.width && size.height) void api.setViewport(viewport)
  }, [api, size, structure, phase, state.runId, moved])

  const action = checking ? {
    label:t('Duyệt tác vụ','Review task'),icon:FileCheck2,run:onTask,
  } : phase === 'idle'||stopped ? {
    label: t('Chạy thử', 'Preview'), icon: CirclePlay, run: () => onCommand({ action: 'preview', config }),
  } : preview && config.reviewSheet===false ? {
    label: t('Kiểm tra và chạy','Review & run'), icon: FileCheck2, run:()=>onSheet(),
  } : preview ? {
    label: t('Duyệt và chạy', 'Approve & run'), icon: FileCheck2, run: () => onCommand({ action: 'run', config }),
  } : review ? {
    label: t('Kiểm tra bảng', 'Review sheet'), icon: Table2, run:()=>onSheet(),
  } : drafting ? {
    label: t('Kiểm tra thư', 'Review drafts'), icon: MailOpen, run:()=>onGmail(),
  } : {
    label: t('Hoạt động', 'Activity'), icon: Activity, run: onActivity,
  }
  const status = stopped ? t('Đã từ chối','Declined') : checking ? t('Chờ bạn duyệt','Awaiting approval') : busy ? t('Đang xử lý', 'Working') : complete ? t('Hoàn tất', 'Complete')
    : drafting ? t('Chờ xử lý thư', 'Drafts ready') : review ? t('Chờ kiểm tra', 'Review required')
    : preview ? t('Đã chạy thử', 'Preview ready') : t('Bản nháp', 'Draft')
  const chosen=nodes.find(n=>n.id===inspect)
  const info=chosen?.data.block
  const chosenGate=inspect&&isReview(inspect)?spots.find(s=>s.id===inspect):undefined
  const optional = inspect==='send'?'gmail':inspect==='summary'?'mailSummary':
    inspect==='mail'||inspect==='extract'||inspect==='gmail'?inspect:undefined
  const canDisable=optional&&!(optional==='gmail'&&config.removed?.some(k=>k==='gmail'||k==='send')
    || (optional==='mail'||optional==='mailSummary')&&config.removed?.includes('mail'))
  const removeNode=()=>{
    if(!inspect||blockedEdit)return
    if(isReview(inspect))return changeReview(inspect,'remove')
    const layout={...positions}
    delete layout[inspect]
    const gate=spots.find(s=>s.step===inspect)
    const detached=gate&&moveReview(config,layout,gate,'loose')
    onConfig(deleteTrackerNode(detached?.config??config,inspect),detached?.positions??layout)
    select(undefined)
  }
  const clear=()=>{select(undefined);setWireError('');closeSkills()}
  const pickedEdge=paths.find(edge=>edge.id===wireError)
  const disconnect=()=>{
    if(pickedEdge?.review)return changeReview(reviewId(pickedEdge.review),'loose')
    if(pickedEdge?.link)storeWires(links.filter(([a,b])=>a+'-'+b!==wireError))
  }
  const remove=blockedEdit||skills?undefined:pickedEdge?disconnect:inspect?removeNode:undefined
  const viewed=nodes.find(n=>n.id===resultId)?.data
  function stepRows(id: CanvasId) {
    if (!locked || busy) return
    if (isReview(id)) {
      if(viewed?.review==='approved'||viewed?.review==='declined')
        return [viewed.block.detail+' · '+viewed.block.subtitle]
      return
    }
    if (id==='send' && complete)
      return state.drafts.filter(d=>d.status==='sent').map(d=>d.id+' · '+t('Đã gửi nội bộ','Sent internally')+'\n'+d.subject)
    if (id==='gmail' && complete && !hasEmail) return []
    return reached(id) ? trackerOutput(state,id) : undefined
  }
  const context=useCanvasActions(board,{
    result:id=>nodes.find(n=>n.id===id)?.data.open(),
    edit:blockedEdit?undefined:id=>editor(id as CanvasId)?.(),
    ...history,fit,clear,remove,add:blockedEdit?undefined:addSkill,
    restore:blockedEdit?undefined:()=>onConfig(defaults,{}),
  })
  const reset = t('Đặt lại bố cục', 'Reset layout')
  const fitLabel = t('Vừa màn hình', 'Fit workflow')

  return <div className="supplier-canvas" data-phase={phase} data-stacked={stacked} data-skills={skills}
    onDragOver={e=>{if(e.dataTransfer.types.includes(toolType) || e.dataTransfer.types.includes(presetMime)){e.preventDefault();e.dataTransfer.dropEffect='copy'}}}
    onDrop={e=>{
      const value=e.dataTransfer.getData(toolType)
      const savedId=e.dataTransfer.getData(presetMime)
      const preset=presets.find(p=>p.id===savedId)
      const id=preset ? trackerTarget(preset) : value==='hitl'?value:optionalTools.find(k=>k===value)
      if(!id||!api)return
      e.preventDefault()
      pick(id,api.screenToFlowPosition({x:e.clientX,y:e.clientY}),preset)
    }}
    onKeyDown={e=>{if(e.key==='Escape')clear()}}>
    <div className="supplier-board" ref={board}>
      {size.width>0&&size.height>0&&<ReactFlow<Tile, Edge>
        key={(stacked ? 'vertical' : 'horizontal')+structure}
        nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} onInit={setApi}
        minZoom={0.15} maxZoom={2.5} defaultViewport={viewport}
        nodesConnectable={!blockedEdit} nodesFocusable={false} edgesFocusable={!blockedEdit}
        edgesReconnectable={!blockedEdit}
        onConnect={({source,target})=>connect(source as CanvasId,target as CanvasId)}
        onReconnect={(old,{source,target})=>connect(source as CanvasId,target as CanvasId,old.id)}
        // Without a click handler React Flow marks unselectable edges pointer-inactive.
        onEdgeClick={(_,edge)=>{clear();if(!blockedEdit)setWireError(edge.id)}}
        onEdgeContextMenu={(event,edge)=>{event.preventDefault();clear();if(!blockedEdit)setWireError(edge.id)}}
        nodesDraggable={!blockedEdit && !stacked} elementsSelectable={false}
        onNodeClick={(_, node) => node.data.open()}
        onNodeContextMenu={(event,node)=>{
          event.preventDefault()
          context.showNode(event.currentTarget as Element,node.data.id)
        }}
        deleteKeyCode={null} zoomOnDoubleClick={false}
        onPaneClick={clear}
        onPaneContextMenu={context.show}
        onMoveStart={event=>{if(event)context.close()}}
        onNodeDragStart={() => select(undefined)}
        onNodeDrag={(_, node) => move({ id: node.data.id, position: node.position })}
        onNodeDragStop={(_, node) => {
          move(undefined)
          onPositions({ ...positions, [node.data.id]: node.position })
        }}
      >
        <WorkflowGrid />
      </ReactFlow>}
      {context.popup}
      {viewed && resultId && <NodeResult title={viewed.block.title} rows={stepRows(resultId)} at={state.at}
        busy={busy} waiting={checking||review||drafting} onEdit={editor(resultId)} close={()=>view(undefined)}/>}
    </div>
    <div className="supplier-stage-info" role="status">
      <i/>{status}
      {schedule}
    </div>
    {skills && <SkillPicker config={config} close={closeSkills} blocked={blockedEdit} select={pick} presets={presets}/>}
    {(wireError||!wired&&(!stacked||!loose.length||missing))&&!skills&&!info&&<div className="wire-warning" role="status">
      {pickedEdge?
        <button disabled={blockedEdit} onClick={disconnect}>{t('Gỡ kết nối','Disconnect')}</button>
        :<span>{wireError||pathHint}</span>}
      {!wired&&(missing||!loose.length)&&(missing?<button disabled={blockedEdit} onClick={()=>pick(missing)}>{t('Khôi phục','Restore')}</button>
        :<button onClick={()=>storeWires(standard)}>{t('Nối lại','Auto-connect')}</button>)}
      {wireError&&<button aria-label={t('Đóng','Dismiss')} onClick={()=>setWireError('')}><X size={15}/></button>}
    </div>}
    {!skills && info && inspect && <aside className="supplier-inspector" data-focus={chosenGate?'gate':'node'} aria-label={info.title}>
      {fixed ? <>
        <div className="supplier-inspector-title">
          {isReview(inspect)?<UserRoundCheck/>:<SymbolIcon id={inspect}/>}<strong>{info.title}</strong>
          <button aria-label={t('Đóng', 'Close')} onClick={() => select(undefined)}><X/></button>
        </div>
        <p>{info.detail}</p>
      </> : <SkillInspector key={inspect} title={info.title} description={info.detail}
        icon={isReview(inspect) ? <UserRoundCheck/> : <SymbolIcon id={inspect}/>}
        close={<button className="icon" aria-label={t('Đóng', 'Close')} onClick={() => select(undefined)}><X/></button>}
        data={trackerPreset(isReview(inspect)?'hitl':inspect, config)} disabled={!!blockedEdit}
        apply={profile=>{
          if (!blockedEdit && (inspect==='summary'||inspect==='extract'))
            onConfig({...config,profiles:{...config.profiles,[inspect]:profile}})
        }}>
        {info.skill && hasSheet && state.provider && <small>{state.provider}</small>}
      </SkillInspector>}
      {!fixed&&chosenGate&&isReview(inspect)&&<>
        <label className="tracker-review-target">
          {t('Vị trí duyệt','Review point')}
          <select disabled={blockedEdit} value={chosenGate.step??''}
            onChange={event=>changeReview(inspect,event.target.value as NodeId)}>
            <option disabled value="">{t('Chọn bước để nối','Choose a step to connect')}</option>
            {spots.map(({id})=>!isReview(id)&&(!hasReview(config,id)||id===chosenGate.step)&&
              <option key={id} value={id}>{reviewName(id)}</option>)}
          </select>
        </label>
        <div className="supplier-inspector-actions sd-node-controls">
          {chosenGate.step&&<button disabled={blockedEdit} onClick={()=>changeReview(inspect,'loose')}>{t('Ngắt kết nối','Disconnect')}</button>}
          <button className="sd-delete-node" disabled={blockedEdit} onClick={removeNode}>
            <Trash2/>{t('Xóa HITL','Remove HITL')}<kbd>Del</kbd>
          </button>
        </div>
      </>}
      {!fixed&&!chosenGate&&<>
        <div className="supplier-inspector-actions">
          <button onClick={() => { select(undefined); onSettings() }}><Settings2/>{t('Cài đặt', 'Settings')}</button>
        </div>
        {canDisable&&optional==='gmail'&&<small>{t('Tắt cả nhánh thư hoặc xóa riêng bước này.','Disable both email steps or delete only this step.')}</small>}
        {canDisable&&optional==='mail'&&config.mailSummary!==false&&<small>{t('Tắt cả AI Tóm tắt hoặc xóa riêng bước này.','Disable with AI Summary or delete only this step.')}</small>}
        <div className="supplier-inspector-actions sd-node-controls">
          {canDisable&&<button disabled={blockedEdit} onClick={()=>{onConfig({...config,[optional]:false});select(undefined)}}><Power/>{t('Tắt bước','Disable step')}</button>}
          <button className="sd-delete-node" disabled={blockedEdit} onClick={()=>removeNode()}>
            <Trash2/>{t('Xóa bước','Delete step')}<kbd>Del</kbd>
          </button>
        </div>
      </>}
    </aside>}
    <div className="supplier-zoom" role="group" aria-label={t('Điều khiển sơ đồ', 'Workflow controls')}>
      <button aria-label={t('Thu nhỏ', 'Zoom out')} onClick={() => void api?.zoomOut()}><Minus/></button>
      <button aria-label={t('Phóng to', 'Zoom in')} onClick={() => void api?.zoomIn()}><Plus/></button>
      <button aria-label={fitLabel} title={fitLabel} onClick={fit}><Maximize/></button>
      {moved && !stacked && <button disabled={blockedEdit} aria-label={reset} title={reset}
        onClick={() => onPositions(Object.fromEntries(loose.map(id=>[id,positions[id]])))}><RotateCcw/></button>}
    </div>
    <div className="supplier-actions">
      {complete && !fixed && <button className="supplier-replay" disabled={busy}
        onClick={() => onCommand({ action: 'preview', config })}>
        <RotateCcw/>{t('Chạy thử lại', 'Preview again')}
      </button>}
      {primary??<button className="supplier-primary" disabled={busy||!wired} onClick={action.run}>
        {busy ? <LoaderCircle className="supplier-spinner"/> : <action.icon/>}{action.label}
      </button>}
    </div>
  </div>
}
