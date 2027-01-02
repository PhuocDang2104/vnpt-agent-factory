import { AnalysisError, replayAnalysis } from './rankAnalysis'
import { upgradeProfile } from './skillTasks'
import { EditStep, NodeResult } from './NodeResult'
import { CanvasWindow, RankSheet } from './RankSheet'
import { productTourEnabled } from './deployment'
import { chatFields, chatId, chatOutput } from './tour/requests'
import { platform, platforms, readRank } from './ranking'
import { Assembly } from './Assembly'
import { useCanvasActions } from './CanvasActions'
import { WorkflowGrid, WorkflowLayout, type WorkflowBack } from './WorkflowLayout'
import { AgentSchedule } from './AgentSchedule'
import { CanvasStart } from './CanvasStart'
import { RunViewer } from './RunDocument'
import { RegisterInfo, RegisterLink } from './RegisterControls'
import { InputDialog } from './InputDialog'
import { canApproveStep, inputKinds, needsInput, reportRules, ruleText, type ReportTable } from './inputReport'
import type { Receipt } from './operations'
import { systemCopy } from './systemCopy'
import { builtInLabel } from './presets'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { addLooseSkill, alignNode, bypass, endPort, fromPortrait, portraitSize, tidyWorkflow, toPortrait, visibleWorkflow } from './workflowConnections'
import { useWiring, type Wiring } from './useWiring'
import { WorkflowOverlay, WorkflowTools } from './WorkflowTools'
import {
  ReactFlow,
  BaseEdge,
  getBezierPath,
  Handle,
  Position,
  MarkerType,
  applyNodeChanges,
  type NodeProps,
  type ReactFlowInstance,
  type Edge,
  type EdgeProps,
  type XYPosition,
} from '@xyflow/react'
import {
  Check,
  CheckCircle2, Database, FileSpreadsheet, FileText, ListChecks, ShieldCheck, Trophy,
  ChevronDown,
  MessageCircle,
  Shapes,
  Trash2,
  Workflow,
  X,
} from 'lucide-react'
import { actions, currentRequestWorkflow, defaultWorkflow, initialRecord, type Desk } from './operations'
import { account, equal } from './shared'
import { scoped } from './employee'
import type { Operations } from './useOperations'
import type { Workshop } from './useWorkshop'
import type { ChangeSet } from './canvasEdits'
import { lockedRules } from './factory'
import {
  insertChoice,
  evaluate,
  catalog,
  checkWorker,
  isSource, modelSkill,
  promptChange,
  UnknownGraphEdit,
  workerSteps,
  removeSkill,
  wire,
  type Block,
  type Execution,
  type Graph,
  type Choice,
} from './pipeline'

import { SkillInspector } from './SkillInspector'
import { isBranchMode, insertPreset, presetMime, type Preset, portable, modelNames } from './skillPresets'
import { usePresets } from './usePresets'
import { available, Glyph, SkillShelf } from './SkillShelf'
import { useLanguage } from './language'
import { isLibraryTool, skillName, skillSummary } from './skillCatalog'
import { channelSkill, channels, isChannel, aiOutput } from './aiSkills'
import { craftRecipe, describeRecipe, skillRequest, validRecipe } from './recipes'

const hintsVi: Record<Block['data']['skill'], string> = {
  apify: 'Bảng mời thầu', x: 'Bài đăng mẫu', facebook: 'Bài đăng mẫu', linkedin: 'Cập nhật mẫu', rss: 'Tin mẫu',
  tableStep:'Xử lý bảng', input: 'Mỗi dòng một mục', context: 'Nhiệm vụ hiện tại', operation: 'Dữ liệu trên máy',
  extract: 'Xóa dấu thăng', parse: 'Chuẩn hóa dữ liệu', vision: 'Nhãn ảnh mẫu',
  merge: 'Gộp đầu vào', unique: 'Mỗi dòng chỉ xuất hiện một lần', filter: 'Khớp từ khóa', limit: 'Giới hạn số dòng',
  analyze: 'LLM mô phỏng', model: 'Mô hình mẫu', recipe: 'Quy tắc riêng', output: 'Kết quả workflow',
  hitl: 'Cần phê duyệt',
  imageInput:'PNG · JPEG · OCR', documentInput:'PDF · Office', textInput:'Dán hoặc mở tệp', tableReport:'Bảng kèm trích dẫn',
  stt: 'Âm thanh → Văn bản', tts: 'Văn bản → Giọng nói', conversationSummary: 'STT + GenAI',
  ocr: 'Bản quét → Văn bản', informationExtraction: 'Trường dữ liệu', documentSummary: 'Bản tóm tắt',
  vnSocial: 'Chủ đề thịnh hành', sentiment: 'Nhãn cảm xúc',
  smartbotRag: 'Hỏi đáp có trích dẫn', smartbotIn: 'Nhận tin', smartbotReply: 'Xem trước phản hồi', smartbotNotify: 'Xem trước thông báo',
}

const nodeHint = (skill: Block['data']['skill'], vi: boolean) => vi ? hintsVi[skill] : catalog[skill][1]

type DisplayBlock = Block & {data:Block['data'] & {
  reviewLabel?:string; artifact?:string; sheet?:boolean; ports:ReturnType<Wiring['ports']>
}}
function SkillNode({ data, selected, sourcePosition, targetPosition }: NodeProps<DisplayBlock>) {
  const { vi, t } = useLanguage()
  const { skill, label, text } = data
  const feed=skill==='apify'?platform(text&&Object.hasOwn(platforms,text)?text:undefined):undefined
  const fixed = text === '@recordings' && skill === 'stt' ? t('Nhận dạng giọng nói', 'Speech to text')
    : (text === '@posts' || text === '@calls') && skill === 'sentiment' ? t('Phân tích cảm xúc', 'AI Sentiment')
    : (text === '@posts' || text === '@calls') && ['conversationSummary', 'documentSummary'].includes(skill)
      ? t('Tóm tắt', 'AI Summary') : undefined
  const name = fixed ?? (label ? builtInLabel(label, vi && !data.recipe) : skill === 'hitl' ? 'HITL' : skillName(skill, vi))
  const hint = data.profile && data.profile.model !== 'auto' ? modelNames[data.profile.model]
    : productTourEnabled && text===chatOutput ? 'One row per request'
    : productTourEnabled && text===chatFields ? 'Split into columns'
    : skill === 'hitl' ? data.reviewLabel ?? t('Phê duyệt thủ công','Human approval')
    : feed ? platforms[feed] : text==='@library'?t('Kho âm thanh','Audio database')
    :text==='@calls'&&skill==='sentiment'?t('Lời thoại → Cảm xúc','Transcript → Tone')
    :text==='@verify-posts'?t('Mã và nguồn','ID and source')
    :text==='@verify-calls'?t('Mã và lời thoại','ID and transcript')
    :text==='@rubric'?t('4 tiêu chí','4 criteria'):text==='@pulse'?t('Điểm cảm xúc','Sentiment score')
    :text==='@call-rank'?t('Thang điểm 100','Score out of 100'):channelSkill(skill) ? data.channel + t(' · Xem trước', ' · Preview')
    : skill === 'filter' || skill === 'limit' || skill === 'tableStep' || (skill==='operation'&&text) ? text : nodeHint(skill, vi)
  return (
    <div className={'skill-block kind-' + skill + (selected ? ' picked' : '')}
      style={{'--skill-color':catalog[skill][2]} as CSSProperties}>
      {data.ports.map(({handle,state}) => <Handle key={handle} id={handle} type={handle === 'out' ? 'source' : 'target'}
        isConnectableStart={false} data-port={state}
        position={handle === 'model' ? Position.Bottom : handle === 'in' ? targetPosition! : sourcePosition!}/>)}
      <span className="workflow-glyph">{(text==='@verify-posts'||text==='@verify-calls')?<ShieldCheck/>:text==='@library'?<Database/>:text==='@rubric'?<ListChecks/>:
        (text==='@pulse'||text==='@call-rank')?<Trophy/>:data.sheet?<FileSpreadsheet/>:
        <Glyph skill={feed==='x'||feed==='facebook'||feed==='linkedin'?feed:skill} />}</span>
      {data.artifact && <button className="canvas-artifact nodrag nopan" aria-haspopup="dialog">
        {data.sheet?<FileSpreadsheet/>:<FileText/>}{data.artifact} ↗
      </button>}
      <div className="skill-caption">
        <strong>{name}</strong>
        {hint && hint !== name && <small>{hint}</small>}
      </div>
      <span className="step-tick">
        <Check />
      </span>
    </div>
  )
}
function rankLabel(line:string){
  const row=readRank(line)
  return row?row.name+' · '+row.score+'/100 · '+(row.type==='call'?row.summary:row.mentions.map(m=>m.summary).join(' / ')):line
}

const nodeTypes = { skill: SkillNode }
// Animate a second stroke. The actual connection, its arrow and the row count
// stay visible throughout playback, even on very short connections.
function WorkflowEdge(props: EdgeProps<Edge<{route?:ReturnType<typeof bypass>; blocked?:boolean; running?:boolean}>>) {
  const route = props.data?.route
  const [path, labelX, labelY] = route ? [route.path,route.x,route.y] : getBezierPath(props)
  const showGrip = !props.label && !props.data?.blocked && !props.data?.running
    && Math.hypot(props.sourceX-props.targetX,props.sourceY-props.targetY) > 48
  return <>
    <BaseEdge path={path} markerEnd={props.markerEnd} style={props.style} interactionWidth={props.interactionWidth}
      labelX={labelX} labelY={labelY} label={props.label}
      labelStyle={props.labelStyle} labelBgStyle={props.labelBgStyle}/>
    {showGrip && <g className="wire-grip" transform={'translate('+labelX+','+labelY+')'} aria-hidden="true">
      <circle r="10"/>
      <path d="M-4 0h.1M0 0h.1M4 0h.1"/>
    </g>}
    {props.data?.running === true && <path className="flow-signal" d={path} aria-hidden="true"/>}
  </>
}
const edgeTypes = { workflow: WorkflowEdge }
type Tab = 'Skills' | 'Inspector'
export type WorkflowDraft = { id: string; graph: Graph; blocked?:boolean; undo:()=>boolean; redo:()=>boolean; apply:(next:Graph)=>void; editGraph: (prompt: string) => ChangeSet | string | undefined }
import { MortgageEditor } from './mortgage/MortgageEditor'
import { mortgageId } from './mortgage/workflow'
import { SupplierEditor } from './supplier/SupplierEditor'
import { supplierId } from './supplier/types'

type Props = {
  tourSample?: boolean
  launch: RefObject<string>
  showActivity: () => void
  visibleGraph: RefObject<WorkflowDraft | undefined>
  work: Workshop
  ops: Operations
  scope: string
  openSkills: () => void
  queryVisit: number
  back: WorkflowBack
  dismissPanel: () => void
  queryOpen: boolean
  openQuery: () => void
  hiddenPanel: boolean
}

export function Workflows(props: Props) {
  const { t } = useLanguage()
  const { scope, ops, work, queryVisit } = props
  const desk = ops.desks.find((d) => 'desk:' + d.id === scope)
  if (desk?.id === mortgageId) return <MortgageEditor {...props} />
  if (desk?.id === supplierId) return <SupplierEditor {...props} />
  // Keep the original Radar draft when the demo moves to its own desk.
  const id = desk?.id === 'industry-radar' ? 'radar' : scope
  const editorKey=props.tourSample ? 'tour:'+id : desk?.session.versions.at(-1)?.policy ? id + '-' + desk.version : id
  const label = desk ? t('Trình chỉnh sửa workflow', 'Workflow editor') + ' · ' + desk.title
    : t('Sơ đồ workflow của agent', 'Agent workflow canvas')
  return (
    <section className="workflow-editor" aria-label={label}>
      {desk
        ? <Editor {...props} key={editorKey} identity={id} desk={desk} />
        : <CanvasStart key={work.run.session.id + ':' + queryVisit} work={work} back={props.back}
            openSkills={props.openSkills} openQuery={props.hiddenPanel ? undefined : props.openQuery} />}
    </section>
  )
}

function snapshot(graph: Graph): Graph {
  return {
    nodes: graph.nodes.map(({ id, position, data }) => ({ id, position, type:'skill',
      data:data.profile ? {...data,profile:upgradeProfile(data.skill,data.text,data.profile)} : data })),
    edges: graph.edges.map(({ source, target }) => wire(source, target)),
  }
}

function Editor({
  tourSample,
  launch,
  visibleGraph,
  ops,
  work,
  desk,
  identity,
  back: navigation,
  dismissPanel,
  queryOpen,
  openQuery,
  hiddenPanel,
}: Props & { desk: Desk; identity: string }) {
  const { vi, t } = useLanguage()
  const title = (node: Block) => node.data.label ? builtInLabel(node.data.label, vi && !node.data.recipe) : skillName(node.data.skill, vi)
  const record = ops.records[desk.id] ?? initialRecord(desk)
  const rulesOnly = lockedRules(desk.session)
  const skills = available(work, rulesOnly)
  const {items:presets} = usePresets()
  const defaults = () => defaultWorkflow(desk, record)
  const key = scoped('atomix.flow.v1.' + identity)
  const flowKey = 'flow:' + desk.id
  const [loaded] = useState(() => {
    // The guided example has its own lifetime. A draft may contain different
    // input columns or the previous sample format. Leave that draft intact.
    if (tourSample) return defaults()
    if (account) return account.read<Graph>(flowKey) ?? record.workflow ?? defaults()
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null')
      if (
        saved &&
        Array.isArray(saved.graph.nodes) &&
        Array.isArray(saved.graph.edges) &&
        saved.graph.nodes.every((n: Block) => Object.hasOwn(catalog, n.data.skill) &&
          (n.data.skill !== 'recipe' || validRecipe(n.data.recipe)))
      )
        return saved.graph as Graph
    } catch {
      /* Start from a clean template. */
    }
    return record?.workflow ?? defaults()
  })
  const [initial] = useState(() => rulesOnly ? workerSteps(loaded) : currentRequestWorkflow(desk,loaded))
  const [graph, set] = useState<Graph>(initial)
  const previousGraph = useRef(snapshot(graph))
  useLayoutEffect(() => {
    visibleGraph.current = { id: desk.id, graph:snapshot(graph), blocked, editGraph, undo:()=>history(true), redo:()=>history(false), apply(next) {
      if (beforeDrag.current || running || ops.working || record.pendingReview)
        throw Error(t('Hoàn tất thao tác hoặc lượt duyệt hiện tại trước.','Finish the current action or review first.'))
      if (rulesOnly) checkWorker(next)
      replace(next,true,true)
    } }
    return () => { visibleGraph.current = undefined }
  })
  const review = record.pendingReview
  const unverified=review&&!canApproveStep(review.table,review.graph)
  const reviewChanged = review && review.trigger==='Canvas' && !equal(review.graph,snapshot(graph))
  const [tab, show] = useState<Tab>('Skills')
  const [panel, toggle] = useState(false)
  const [preview,view] = useState('')
  const [selected, select] = useState('')
  const [error, fail] = useState('')
  const [saved, save] = useState(true)
  const [undo, back] = useState<Graph[]>([])
  const [redo, forward] = useState<Graph[]>([])
  const [result, finish] = useState<Execution>()
  const [documentRun,showDocument]=useState<Receipt>()
  const [declined,markDeclined]=useState('')
  const [intake,setIntake]=useState<{kinds:string[];graph:Graph;version:number}>()
  const [step, advance] = useState(0)
  const [fit, requestFit] = useState(0)
  const [api, ready] = useState<ReactFlowInstance<Block, Edge>>()
  const [zoom, setZoom] = useState(1)
  const [narrow, setNarrow] = useState(() => innerWidth <= 560)
  const [guides, guide] = useState<Partial<XYPosition>>()
  const freeDrag = useRef(false)
  const [publishing, publish] = useState(false)
  const [edit, revision] = useState(record?.edit ?? 0)
  const stage = useRef<HTMLDivElement>(null)
  const beforeDrag = useRef<Graph | null>(null)
  const current = graph.nodes.find((n) => n.id === selected)
  // A restored review has no animation cursor. Recover the approved prefix from the saved input.
  useEffect(()=>{
    if(!review || reviewChanged){
      if(result?.waiting)finish(undefined)
      return
    }
    if(result?.waiting===review.node)return
    try {
      const restored=evaluate(review.graph,review.context,desk.bank?.policies,review.approved,review.apify,review.recordings,undefined,replayAnalysis(review.analysis))
      if(restored.waiting!==review.node)return
      finish(restored)
      advance(restored.order.length)
    } catch { fail(t('Không thể mở lại tác vụ.', 'Unable to restore this review.')) }
  },[review?.id,reviewChanged])
  const running = !!result && step < result.order.length
  const blocked = !!review || running || !!ops.working || publishing
  useEffect(()=>{
    // A local canvas has no shared-store notification. Send no workflow data in the event.
    window.dispatchEvent(new Event('atoms:canvas-changed'))
  },[graph,blocked,desk.id])
  const diagram = useMemo(() => visibleWorkflow(graph), [graph])
  const vertical = narrow && diagram.nodes.length <= 5 &&
    !diagram.nodes.some(n => ['model','analyze'].includes(n.data.skill))
  function clearNode() {
    select('')
    if (tab === 'Inspector') toggle(false)
  }
  const wiring = useWiring({graph:diagram.draft, diagram, api, blocked, clearNode, edit: next => replace(next, false)})
  const published = !!record?.workflow && equal(snapshot(graph), record.workflow)
  const heading = desk.title

  const resumeChat = useRef(false)
  const open = (name: Tab) => {
    resumeChat.current = queryOpen
    wiring.clear()
    if (hiddenPanel) dismissPanel()
    show(name)
    toggle(true)
  }
  const fitted = () => requestFit((n) => n + 1)
  // Allow room for the node captions and the floating test button.
  const onFit = () => {
    if (!stage.current || !graph.nodes.length) return
    const mobile = innerWidth <= 700
    const compact = mobile && stage.current.clientHeight < innerHeight / 2
    const short = compact && stage.current.clientHeight < 245
    const bottom = compact ? 50 : Math.min(186, stage.current.clientHeight * 0.38)
    void api?.fitView({
      padding: { x: 0.15, top: compact ? '30px' : vertical ? '100px' : '52px',
        bottom: vertical && !compact ? '120px' : `${bottom}px` },
      maxZoom: vertical ? 1.1 : 1.25,
      minZoom: short ? 0.1 : 0.16,
    })
  }
  useEffect(() => {
    if (!api || !stage.current) return
    let frame = 0
    const resize = () => {
      if (stage.current) setNarrow(stage.current.clientWidth <= 560)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(onFit)
    }
    const size = new ResizeObserver(resize)
    size.observe(stage.current)
    resize()
    return () => {
      size.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [api, fit, vertical])
  useEffect(() => {
    const store = account
    if (!store) return
    return store.subscribe(keys => {
      if (keys.has('desk:'+desk.id) || keys.has('runs')) revision(store.registry()[desk.id]?.edit ?? 0)
      if (tourSample || !keys.has(flowKey)) return
      const next = store.read<Graph>(flowKey) ?? defaults()
      wiring.clear()
      previousGraph.current = snapshot(next)
      set(next)
      save(true)
      back([])
      forward([])
      finish(undefined)
      view('')
      showDocument(undefined)
      fitted()
    })
  }, [flowKey,tourSample])
  useEffect(() => {
    if (tourSample || beforeDrag.current) return
    // Render the upgraded template without overwriting the previous local
    // draft on open. Start persisting only after a deliberate edit.
    if (productTourEnabled && desk.id===chatId && initial!==loaded && equal(snapshot(graph),snapshot(initial))) return
    if (account) {
      const next = snapshot(graph)
      if (equal(previousGraph.current,next)) return
      previousGraph.current = next
      save(false)
      void account.write({[flowKey]:next}).then(ok => {
        if (previousGraph.current === next) save(ok)
      })
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify({ graph: snapshot(graph) }))
      save(true)
    } catch {
      save(false)
    }
  }, [graph, key, tourSample,desk.id,initial,loaded])
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => advance((n) => n + 1), 240)
    return () => clearTimeout(timer)
  }, [step, running])
  function replace(next: Graph, autoFit = true, fromAssistant = false) {
    if(!fromAssistant)work.assistant.manualEdit(desk.id,desk.version,{graph},{graph:next})
    wiring.clear()
    back((list) => [...list.slice(-49), snapshot(graph)])
    forward([])
    set(next)
    fail('')
    finish(undefined)
    if (autoFit) fitted()
  }
  function history(reverse: boolean) {
    const list = reverse ? undo : redo
    if (!list.length||beforeDrag.current||blocked) return false
    wiring.clear()
    select('')
    if(tab==='Inspector')toggle(false)
    const previous = list.at(-1)!
    if (reverse) {
      back(list.slice(0, -1))
      forward([...redo, snapshot(graph)])
    } else {
      forward(list.slice(0, -1))
      back([...undo, snapshot(graph)])
    }
    set(previous)
    fail('')
    finish(undefined)
    if (previous.nodes.length !== graph.nodes.length) fitted()
    return true
  }
  function changeText(text: string) {
    changeNode({ text })
  }
  function changeNode(changes: Pick<Block['data'], 'channel' | 'text' | 'profile'>) {
    if (blocked) return
    replace(
      {
        ...graph,
        nodes: graph.nodes.map((n) => (n.id === selected ? { ...n, data: { ...n.data, ...changes } } : n)),
      },
      false,
    )
  }
  function add(skill: Choice | Preset, position?: XYPosition) {
    if (blocked) return
    try {
      const preset = typeof skill === 'object' && 'id' in skill
      if (preset && (!skill.skill || rulesOnly && modelSkill(skill.skill))) return
      if (preset && skill.skill && ['output','context','operation','tableStep'].includes(skill.skill)) {
        const match = graph.nodes.find(n => n.data.skill === skill.skill)
        if (!match) throw Error(t('Bước này cần workflow tương thích.', 'This step requires a compatible workflow.'))
        replace({...graph, nodes:graph.nodes.map(n => n === match ? {...n,data:{...n.data,label:skill.name}} : n)},false)
        select(match.id)
        toggle(false)
        return
      }
      const next = preset ? insertPreset(diagram.draft, skill, position, vertical)
        : addLooseSkill(diagram.draft, skill, position, vertical)
      const tile = next.nodes.at(-1)!
      replace(next, !position || tile.position.y !== position.y)
      select(tile.id)
      toggle(false)
    } catch (e) {
      fail((e as Error).message)
    }
  }
  // A local shortcut may prepare a draft, but only Apply saves it or its recipe.
  function editGraph(question: string): ChangeSet | string | undefined {
    // Report rules are supplied by the report planner, never a generic graph shortcut.
    if(graph.nodes.some(n=>n.data.skill==='tableReport'))return
    const recipeRequest = skillRequest(question)
    if (!recipeRequest && !/^(?:(?:please|hãy)\s+)?(?:top|limit|first|tối đa|only|filter|keep only|chỉ giữ|lọc|add|thêm|remove|delete|drop|bỏ|xóa|show original text|group by topic|use brief format|hiện văn bản gốc|nhóm theo chủ đề|tóm tắt)(?:\s|$)/iu.test(question)) return
    try {
      const recipe = recipeRequest ? craftRecipe(question) : undefined
      const next = recipe ? insertChoice(diagram.draft, recipe) : promptChange(diagram.draft, question)[0]
      if (rulesOnly) checkWorker(next)
      const added=next.nodes.find(n=>!graph.nodes.some(old=>old.id===n.id))
      const removed=graph.nodes.find(n=>!next.nodes.some(updated=>updated.id===n.id))
      const updated=next.nodes.find(n=>graph.nodes.some(old=>old.id===n.id&&!equal(old.data,n.data)))
      const text=recipe?describeRecipe(recipe,vi):removed?t('Xóa ','Remove ')+title(removed):
        added?t('Thêm ','Add ')+title(added)+(added.data.text?' · '+added.data.text:''):
        updated?title(updated)+' → '+updated.data.text:question
      return {before:{graph:snapshot(graph)},after:{graph:snapshot(next)},text,
        edits:recipe?[{op:'add_step',target:'recipe',recipe}]:undefined}
    } catch (e) {
      if (e instanceof UnknownGraphEdit) return
      return (e as Error).message
    }
  }
  useEffect(() => {
    if (launch.current !== desk.id || !ops.ready || ops.working) return
    launch.current = ''
    void execute()
  }, [desk.id, ops.ready, ops.working, launch])
  async function execute() {
    if (!ops.ready || ops.working) return
    wiring.clear()
    if (review) return view(review.node)
    if(needsInput(desk.session.skills)||needsInput(graph.nodes.map(n=>n.data.skill))){
      if(!account||!needsInput(desk.session.skills))return fail(t('Hãy tạo agent nhập liệu trong New Agent.','Build an input workflow in New Agent first.'))
      try {
        setIntake({kinds:inputKinds(graph),graph:snapshot(graph),version:desk.version})
      }catch(e){fail((e as Error).message)}
      return
    }
    await runGraph()
  }
  async function runGraph(table?:ReportTable) {
    setIntake(undefined)
    const active=tourSample ? defaults() : currentRequestWorkflow(desk,graph)
    if(active!==graph && !equal(snapshot(active),snapshot(graph))) set(active)
    let outcome
    try { outcome = await ops.runCanvas(desk,snapshot(active),edit,table) }
    catch (e) { if(e instanceof AnalysisError)return fail(e.message); throw e }
    if (!outcome) return fail(t('Chưa ghi được kết quả. Kiểm tra kết nối và chạy lại.','Could not save this run. Check your connection and run again.'))
    const output = outcome.result
    markDeclined('')
    showDocument(outcome.receipt)
    finish(output)
    if (!output) { fail(outcome.receipt.summary); return }
    fail('')
    select('')
    advance(document.querySelector('.studio.still') ? output.order.length : 0)
    toggle(false)
    view(outcome.receipt.sheet && !(productTourEnabled && desk.id===chatId)?'output':'')
  }
  async function decide(approve:boolean) {
    if (!review || ops.working) return
    const outcome=await ops.decide(desk.id,review.id,approve)
    if (!outcome) return
    const next=outcome.result
    markDeclined(approve?'':review.node)
    showDocument(outcome.records[desk.id]?.history[0])
    finish(next)
    advance(next ? next.order.indexOf(review.node)+1 : 0)
    view('')
    toggle(false)
  }
  const complete = (id: string) => !!result && result.waiting!==id && result.order.includes(id) && result.order.indexOf(id) < step
  function viewResult(id:string){
    wiring.clear()
    select(id)
    toggle(false)
    view(id)
  }
  function inspectNode(id:string){
    if (blocked) return
    view('')
    select(id)
    open('Inspector')
  }
  const nodes = diagram.nodes.map((n) => {
    const held = review?.node === n.id
    const reviewLabel = n.data.skill !== 'hitl' ? undefined
      : held ? t('Bấm để duyệt', 'Click to review')
      : complete(n.id) ? t('Đã duyệt', 'Approved')
      : declined === n.id && !result ? t('Đã từ chối', 'Declined') : undefined
    const active = result?.order[step] === n.id
    // Saved drafts have no renderer metadata. Preserve React Flow handle bounds
    // across rehydration, undo and execution without saving them in the graph.
    const {skill} = n.data
    const size = skill === 'model' ? 74 : 82
    const candidate = wiring.candidates.has(n.id)
    return {
      ...n,
      position:vertical ? toPortrait(n.position) : n.position,
      measured: vertical ? portraitSize : {width:skill === 'analyze' ? 185 : size, height:size},
      sourcePosition:vertical ? Position.Bottom : skill==='model' ? Position.Top : Position.Right,
      targetPosition:vertical ? Position.Top : Position.Left,
      data:{...n.data,ports:wiring.ports(n),reviewLabel,sheet:skill==='output'&&(!!readRank(result?.lines[0]??'')||(productTourEnabled && n.data.text===chatOutput)),
        artifact:skill==='output'&&result&&!running&&!result.waiting?
          (readRank(result.lines[0])||documentRun?.table||documentRun?.sheet?t('Bảng','Sheet'):t('Tài liệu','Document'))+' · '+result.lines.length:undefined},
      selected: n.id === selected,
      className: [
        held ? 'step-review' : active ? 'step-active' : complete(n.id) ? 'step-done' : '',
        wiring.link ? 'nodrag nopan' : '', candidate ? 'wire-candidate' : '',
        wiring.tip?.target?.id === n.id ? 'wire-target' : '',
      ].join(' '),
      ariaLabel: [title(n),reviewLabel].filter(Boolean).join(' · '),
    }
  })
  const edges = diagram.edges.map((edge) => {
    const model = endPort(edge, diagram.nodes).handle === 'model'
    const source = edge.source
    const waiting = review?.node === source
    const selectedWire = wiring.selected?.id === edge.id
    const color = selectedWire ? '#3864ff' : waiting ? '#bc862a' : complete(source) ? '#10a27a' : '#899bb6'
    return {
      ...edge,
      selected:selectedWire,
      ariaLabel:title(nodes.find(n => n.id === edge.source)!) + ' → ' + title(nodes.find(n => n.id === edge.target)!),
      className: wiring.link?.replaceId === edge.id ? 'wire-moving' : '',
      interactionWidth: Math.max(18, 26/zoom),
      sourceHandle: 'out',
      targetHandle: model ? 'model' : 'in',
      type: 'workflow',
      data: {blocked, route:bypass(nodes,edge.source,edge.target), running: running && complete(source) && !complete(edge.target) },
      style: { stroke: color, strokeWidth: selectedWire ? 2.5 : 1.9, strokeDasharray: model || waiting ? '5 5' : undefined },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 12, height: 12 },
      label: complete(source) ? String(result!.values[source].length) : undefined,
      labelStyle: { fill: '#008861', fontWeight: 650, fontSize: 12 },
      labelBgStyle: { fill: '#ecfdf5' },
    }
  })
  const canRemove=!!current
  function remove(id:string){
    if(blocked)return
    try{
      replace(removeSkill(diagram.draft,id))
      select('')
      toggle(false)
      if(panel&&resumeChat.current)openQuery()
      resumeChat.current=false
    }catch(error){fail((error as Error).message)}
  }
  const travel={
    undo:!blocked&&undo.length?()=>history(true):undefined,
    redo:!blocked&&redo.length?()=>history(false):undefined
  }
  function pickNode(id: string) {
    if (wiring.link) return wiring.tapNode(id)
    viewResult(id)
  }
  function placement(id: string, point: XYPosition) {
    const result = freeDrag.current ? {position:point,guides:{}} : alignNode(nodes, id, point, zoom)
    return vertical ? {...result, position:fromPortrait(result.position)} : result
  }
  const viewed = preview && diagram.nodes.find(n=>n.id===preview)
  const values = viewed && complete(preview) && !ops.working ? result?.values[preview] : undefined
  const ranked = viewed && viewed.data.skill!=='output' && values?.length && readRank(values[0])
    ? values.map(readRank) : undefined
  const at = (review ? record.history[0] : documentRun)?.at
  const editViewed = blocked ? undefined : () => inspectNode(preview)
  const closeResult = () => view('')
  const context=useCanvasActions(stage,{
    result:viewResult, edit:blocked?undefined:inspectNode,
    ...travel,fit:onFit,add:blocked?undefined:()=>open('Skills'),
    restore:blocked?undefined:()=>replace(defaults()),
    remove:blocked || wiring.link ? undefined : wiring.selected ? () => wiring.disconnect(wiring.selected!.id)
      : canRemove ? () => remove(selected) : undefined,
    disconnect:wiring.disconnect,
    clear:()=>{wiring.clear();clearNode()},
    shortcut:event=>{
      if (event.target instanceof Element && event.target.matches('.react-flow__node') &&
          (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
        event.preventDefault()
        event.target.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
        return
      }
      if (beforeDrag.current || event.shiftKey || event.repeat) return
      if (!['Enter',' '].includes(event.key) || !(event.target instanceof Element)) return
      if (event.target.matches('.react-flow__edge')) {
        const edge = diagram.edges.find(e => e.id === (event.target as Element).getAttribute('data-id'))
        if (edge) { event.preventDefault(); wiring.pick(edge) }
      } else if (event.target.matches('.react-flow__node')) {
        const id = event.target.getAttribute('data-id')
        if (id) { event.preventDefault(); pickNode(id) }
      }
    },
  })
  const apply = (
    <button className="apply-draft" type="button"
      disabled={!ops.ready || publishing || !desk.version || running}
      title={published
        ? t('Dùng lại workflow mặc định và giữ bản nháp.', 'Use the default workflow again and keep this draft.')
        : t('Dùng bản nháp này cho các lần chạy tiếp theo.', 'Use this draft for future runs.')}
      onClick={async () => {
        publish(true)
        const ok = await ops.publish(desk, edit, published ? undefined : snapshot(graph))
        publish(false)
        if (ok) {
          revision(edit + 1)
          fail('')
        }
      }}>
      <CheckCircle2 />{published ? t('Dùng mặc định', 'Use default') : t('Áp dụng workflow', 'Apply workflow')}
    </button>
  )
  return (
    <WorkflowLayout
      toolbar={{
        back: navigation,
        status: tourSample ? <>Sample</> : <>
          {published || saved ? <Check /> : null}
          {published ? t('Đã áp dụng', 'Applied') : saved ? t('Đã lưu bản nháp', 'Draft saved') : t('Chưa lưu bản nháp', 'Draft not saved')}
        </>,
        ...travel,
        reset: blocked ? undefined : () => { replace(defaults()); select(''); toggle(false) },
        addSkill: blocked ? undefined : () => open('Skills'),
        openQuery: hiddenPanel ? undefined : () => { wiring.clear(); select(''); toggle(false); openQuery() },
      }}
      controls={{
        heading: !panel && !hiddenPanel ? heading : undefined,
        schedule: <AgentSchedule desk={desk} record={record} ops={ops} onSaved={revision} disabled={publishing || running} />,
        zoom,
        resetZoom: () => void api?.zoomTo(1),
        tools: <WorkflowTools blocked={blocked} tidy={() => {
          const next = tidyWorkflow(graph, diagram)
          if (!equal(snapshot(next),snapshot(graph))) replace(next)
          else onFit()
          clearNode()
        }}/>,
        zoomOut: () => void api?.zoomOut(),
        zoomIn: () => void api?.zoomIn(),
        fit: onFit,
        run: !ops.ready || !!ops.working || running || !desk.version ? undefined : execute,
        runLabel: running || ops.working === desk.id ? t('Đang chạy…', 'Running…') : review ? t('Kiểm tra', 'Review task') : undefined,
      }}
      stage={{
        ref: stage,
        className:'flow-stage editable-workflow',
        onDragOver: (e) => {
          if (blocked || !e.dataTransfer.types.some(type => type === 'application/atomix' || type === presetMime)) return
          e.preventDefault()
          e.dataTransfer.dropEffect = 'copy'
        },
        onDrop: (e) => {
          e.preventDefault()
          const id = e.dataTransfer.getData('application/atomix')
          const savedId = e.dataTransfer.getData(presetMime)
          const choice = savedId ? presets.find(p => p.id === savedId && p.skill)
            : /^\d+$/.test(id) ? skills[Number(id)] : undefined
          if (blocked || !choice || !api) return
          const p = api.screenToFlowPosition({ x: e.clientX, y: e.clientY })
          add(choice, vertical ? fromPortrait({x:p.x-portraitSize.width/2, y:p.y-portraitSize.height/2})
            : {x:p.x-(choice==='analyze'?92.5:41), y:p.y-41})
        },
      }}
      canvas={
        <>
          {intake && equal(intake.graph,snapshot(graph)) && desk.version===intake.version &&
            <InputDialog desk={desk} kinds={intake.kinds} rules={reportRules(intake.graph)} close={()=>setIntake(undefined)} finish={runGraph}/>}
          <Assembly request={work.assembly} desk={desk.id} version={desk.version} links={edges} stage={stage}/>
          <ReactFlow<Block, Edge>
            key={vertical ? 'portrait' : 'wide'}
            {...wiring.handlers}
            data-vertical={vertical}
            data-tool={wiring.link ? 'connect' : 'select'}
            data-locked={blocked}
            style={{'--flow-scale':zoom, '--step-width':portraitSize.width+'px','--step-height':portraitSize.height+'px'} as CSSProperties}
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onInit={ready}
            onMove={(_,viewport) => setZoom(viewport.zoom)}
            fitView
            fitViewOptions={{ padding: 0.15, maxZoom: 1.25 }}
            minZoom={0.16}
            maxZoom={2.3}
            deleteKeyCode={null}
            nodesConnectable={false}
            connectOnClick={false}
            nodesDraggable={!blocked && !wiring.link}
            nodeDragThreshold={4}
            nodeClickDistance={4}
            elementsSelectable={false}
            zoomOnDoubleClick={false}
            onNodesChange={(changes) =>
              set((old) => ({ ...old, nodes: applyNodeChanges(changes.map(change=>
                change.type==='position' && change.position
                  ? {...change,position:placement(change.id,change.position).position} : change
              ), changes.some(change=>change.type==='position') ? visibleWorkflow(old).nodes : old.nodes) }))
            }
            onNodeDragStart={(event,node) => {
              wiring.clear()
              if(tab==='Inspector')toggle(false)
              select(node.id)
              freeDrag.current = event.altKey
              beforeDrag.current = snapshot(graph)
              guide({})
            }}
            onNodeDrag={(event,node) => {
              freeDrag.current = event.altKey
              guide(placement(node.id,node.position).guides)
            }}
            onNodeDragStop={(event, node) => {
              freeDrag.current = event.altKey
              const {position} = placement(node.id, node.position)
              if (beforeDrag.current && !equal(position,beforeDrag.current.nodes.find(n => n.id===node.id)?.position)) {
                back([...undo.slice(-49), beforeDrag.current])
                forward([])
              }
              beforeDrag.current = null
              guide(undefined)
              set((old) => ({
                ...old,
                nodes: old.nodes.map((n) => (n.id === node.id ? { ...n, position } : n)),
              }))
            }}
            onNodeClick={(_,node)=>pickNode(node.id)}
            onPaneClick={()=>{wiring.clear();clearNode()}}
            onPaneContextMenu={context.show}
            onNodeContextMenu={(event,node)=>{
              event.preventDefault()
              context.showNode(event.currentTarget as Element,node.id)
            }}
            onMoveStart={event=>{if(event)context.close()}}
            onEdgeClick={(_,edge)=>wiring.pick(edge)}
            onEdgeContextMenu={(event,edge)=>{
              event.preventDefault()
              if(!blocked)context.show(event,edge.id)
            }}
          >
            <WorkflowGrid />
            <WorkflowOverlay wiring={wiring} nodes={nodes} guides={guides} undo={travel.undo} blocked={blocked}
              showSkills={panel && tab==='Skills' && !hiddenPanel}
              node={!preview && !panel && !hiddenPanel && !blocked ? nodes.find(n=>n.id === selected) : undefined}
              inspect={() => inspectNode(selected)} remove={() => remove(selected)} />
          </ReactFlow>
          {context.popup}
          {preview && review && preview===review.node &&
            <CanvasWindow title="Human-in-the-loop" close={()=>view('')}>
              <div className="hitl-review">
                <strong>{t('Chờ bạn duyệt','Awaiting your approval')}</strong>
                <span>{review.graph.edges.filter(e=>e.target===review.node)
                  .map(e=>title(review.graph.nodes.find(n=>n.id===e.source)!)).join(' + ')} · {review.rows.length}</span>
                {review.graph.nodes.find(n=>n.id===review.node)?.data.text}
                {(reviewChanged || review.version!==desk.version) && <p role="alert">
                  {t('Bản nháp đã thay đổi. Từ chối rồi chạy lại.', 'Draft changed. Decline and run again.')}
                </p>}
                {unverified && <p role="alert">
                  {t('Báo cáo chưa có đủ bằng chứng. Từ chối rồi chạy lại để kiểm tra nguồn.',
                     'This report lacks verified evidence. Decline and run again to check its source.')}
                </p>}
                <div className="flow-items">{review.rows.map((line,i)=><p key={i}>{rankLabel(line)}</p>)}</div>
                <div className="hitl-actions">
                  <button disabled={!!ops.working} onClick={()=>void decide(false)}>{t('Từ chối','Decline')}</button>
                  <button disabled={!!ops.working || unverified || reviewChanged || review.version!==desk.version} onClick={()=>void decide(true)}>
                    {t('Duyệt và tiếp tục','Approve & continue')}
                  </button>
                </div>
              </div>
            </CanvasWindow>}
          {viewed && preview!==review?.node && !(running && selected!==preview && viewed.data.skill==='output' && documentRun?.sheet) && (
            values && viewed.data.skill==='output' && documentRun && !review
              ? <RunViewer desk={desk} entry={documentRun} close={closeResult} actions={<EditStep onEdit={editViewed}/>}/>
              : ranked?.length && ranked.every(row=>row!==undefined) && at
                ? <RankSheet title={title(viewed)} rows={ranked} at={at} close={closeResult}
                    provenance={t('Kết quả của bước','Step result')} actions={<EditStep onEdit={editViewed}/>}/>
                : <NodeResult key={preview} title={title(viewed)} rows={values} at={at} close={closeResult}
                    rubric={viewed.data.text==='@rubric'} busy={running||!!ops.working} waiting={!!review} onEdit={editViewed}/>
          )}
          {result && !running && !result.waiting && !equal(snapshot(graph),defaults()) &&
            <div className="canvas-publish">{apply}</div>}
          {!panel && !hiddenPanel && nodes.length > 1 && (
            <label className="flow-jump">
              {t('Xem từng bước', 'View a step')} <ChevronDown />
              <select aria-label={t('Phóng to một bước', 'Zoom to a step')} value="" onChange={event => {
                const id = event.target.value
                if (id) void api?.fitView({ nodes: [{ id }], padding: .25, maxZoom: 1.05 })
              }}>
                <option value="" disabled>{t('Chọn bước để phóng to', 'Choose a step to zoom in')}</option>
                {nodes.map(node => <option key={node.id} value={node.id}>{node.ariaLabel}</option>)}
              </select>
            </label>
          )}
          {(error || (desk && ops.problem)) && (
            <div className="flow-error" role="alert">
              {systemCopy(error || ops.problem, vi)}
              <button
                onClick={() => {
                  fail('')
                  ops.dismiss()
                }}
              >
                <X />
              </button>
            </div>
          )}
        </>
      }
    >
        {panel && !hiddenPanel && (
          <aside className="flow-side" aria-label={t('Bảng workflow', 'Workflow panel')}>
            <div className="flow-panel-head">
              {tab === 'Skills' ? (
                <Shapes />
              ) : (
                <Workflow />
              )}
              <strong>{tab === 'Skills' ? t('Kỹ năng', 'Skills') : t('Chi tiết', 'Inspector')}</strong>
              <span className="flex" />
              <button aria-label={t('Quay lại trò chuyện', 'Return to chat')} onClick={() => { toggle(false); openQuery() }}>
                <MessageCircle />
              </button>
              <button aria-label={t('Đóng bảng workflow', 'Close workflow panel')} onClick={() => toggle(false)}>
                <X />
              </button>
            </div>
            {tab === 'Skills' ? (
              <SkillShelf work={work} rulesOnly={rulesOnly} add={add} addPreset={add} />
            ) : (
              <div className="flow-scroll" key={selected}>
                {current && (
                  <SkillInspector key={current.id} title={title(current)} icon={current.data.text==='@pulse'||current.data.text==='@call-rank'?<Trophy/>:current.data.text==='@rubric'?<ListChecks/>:<Glyph skill={current.data.skill}/>}
                    disabled={blocked} data={portable(current.data)}
                    apply={profile => changeNode({profile})}
                    description={current.data.skill==='apify' ? t('Chọn nguồn bài đăng cho bước này.', 'Select a feed for this step.')
                      : current.data.text==='@verify-posts' ? t('Đối chiếu mã và liên kết nguồn. Dừng nếu có nội dung mâu thuẫn.', 'Check post IDs and links. Stop on conflicting evidence.')
                      : current.data.text==='@verify-calls' ? t('Kiểm tra mã, định dạng và lời thoại từng cuộc gọi.', 'Verify each call ID, format and transcript.')
                      : current.data.text==='@pulse' ? t('Ghép tóm tắt và cảm xúc theo liên kết bài đăng. Xếp hạng theo điểm giảm dần, rồi theo tên nếu bằng điểm.', 'Match each summary to its sentiment by post link. Rank suppliers by score, breaking ties by name.')
                      : current.data.text==='@call-rank' ? t('Cộng điểm theo bốn tiêu chí, ghép tóm tắt và cảm xúc theo mã cuộc gọi.', 'Score the four checks and match summaries and tone by call ID.')
                      : current.data.text==='@rubric' ? t('Kiểm tra việc ghi nhận, nhận trách nhiệm, hẹn giờ và xác nhận.', 'Check acknowledgement, ownership, deadline and confirmation.')
                      : current.data.text==='@library' ? t('Đọc các bản ghi thuộc tài khoản của bạn.', 'Read the recordings assigned to your account.')
                      : current.data.text==='@calls' && current.data.skill==='sentiment' ? t('Gắn nhãn cảm xúc cho từng bản chép lời.', 'Label the tone of each call transcript.')
                      : current.data.recipe ? describeRecipe(current.data.recipe, vi) : isLibraryTool(current.data.skill)
                      ? skillSummary(current.data.skill, vi) : nodeHint(current.data.skill, vi)}>
                    {!!current.data.reportRules?.length&&<ol>
                      {current.data.reportRules.map((rule,index)=><li key={index}>{ruleText(rule,vi)}</li>)}
                    </ol>}
                    {channelSkill(current.data.skill) && (
                      <label>{t('Kênh Messaging', 'Messaging channel')}
                        <select value={current.data.channel} onChange={e => {
                          const channel = e.target.value
                          if (isChannel(channel)) changeNode({ channel })
                        }}>{channels.map(name => <option key={name}>{name}</option>)}</select>
                      </label>
                    )}
                    {current.data.skill==='apify' && <>
                      <label>{t('Nền tảng','Platform')}
                        <select aria-label={t('Nền tảng','Platform')} disabled={blocked} value={current.data.text||'board'} onChange={e=>changeText(e.target.value)}>
                          {Object.entries(platforms).filter(([value])=>value!=='board'||!graph.nodes.some(n=>n.data.text==='@pulse')).map(([id,label])=><option key={id} value={id}>{label}</option>)}
                        </select>
                      </label>
                      <p>{t('Apify đọc bảng mời thầu và bài đăng mô phỏng trên ATOMS.','Apify reads tender notices and sample social posts on ATOMS.')}</p>
                    </>}
                    {current.data.skill === 'hitl' && <label>{t('Hướng dẫn duyệt','Review instructions')}
                      <textarea disabled={blocked} rows={3} maxLength={500} value={current.data.text ?? ''} onChange={e=>changeText(e.target.value)}/>
                    </label>}
                    {current.data.register ? <div className="flow-items">
                      <RegisterInfo program={current.data.register}/>
                      <RegisterLink desk={desk}/>
                    </div> : current.data.skill === 'operation' && desk && record && (
                      <div className="flow-items">
                        <h3>{builtInLabel(actions[record.settings.action], vi)}</h3>
                        <p>{desk.title}</p>
                        {record.settings.keywords && <p>{t('Từ khóa ·', 'Keywords ·')} {record.settings.keywords}</p>}
                        {(record.settings.action === 'digest' || record.settings.action === 'summary') && (
                          <p>{record.settings.source}</p>
                        )}
                      </div>
                    )}
                    {aiOutput(current.data.skill) ? (
                      <label>{t('Mẫu tin nhắn', 'Draft template')}
                        <textarea aria-label={t('Mẫu tin nháp', 'Draft template')} rows={4} maxLength={600}
                          value={current.data.text ?? ''} onChange={e => changeText(e.target.value)} />
                        <small>{t('Dùng {{text}} một lần để chèn dòng đầu vào. Để trống để dùng mẫu mặc định.',
                          'Use {{text}} once to include the incoming row. Leave blank for the default template.')}</small>
                      </label>
                    ) : current.data.skill === 'model' ? (
                      <label>
                        {t('Phản hồi mẫu', 'Demo response')}
                        <select value={current.data.text} onChange={(e) => changeText(e.target.value)}>
                          <option value="Brief">{t('Tóm tắt', 'Brief')}</option>
                          <option value="Topics">{t('Chủ đề', 'Topics')}</option>
                          <option value="Original">{t('Bản gốc', 'Original')}</option>
                        </select>
                      </label>
                    ) : (
                      !['hitl','apify'].includes(current.data.skill) && !isBranchMode(current.data.text) && current.data.text !== undefined && (
                        <label>
                          {current.data.skill === 'filter'
                            ? t('Từ khóa', 'Keywords')
                            : current.data.skill === 'limit'
                              ? t('Số mục tối đa', 'Maximum items')
                              : current.data.skill === 'analyze'
                                ? t('Tin đã đọc · Mỗi dòng một tin', 'Already known · one per line')
                                : t('Dữ liệu mẫu', 'Sample input')}
                          <textarea
                            aria-label={t('Giá trị của bước', 'Node value')}
                            rows={isSource(current.data.skill) ? 7 : 2}
                            maxLength={6000}
                            value={current.data.text}
                            onChange={(e) => changeText(e.target.value)}
                          />
                        </label>
                      )
                    )}
                    {current.id === declined && !result && <button className="flow-upgrade" disabled={blocked}
                      onClick={() => {markDeclined(''); toggle(false); openQuery()}}>
                      {t('Chỉnh sửa với Pip', 'Revise with Pip')}
                    </button>}
                    {canRemove && (
                      <button disabled={blocked} className="flow-remove" onClick={()=>remove(current.id)}>
                        <Trash2 />
                        {t('Xóa kỹ năng', 'Remove skill')}
                      </button>
                    )}
                  </SkillInspector>
                )}
              </div>
            )}
          </aside>
        )}
    </WorkflowLayout>
  )
}
