import { systemCopy } from './systemCopy'
import { observeScene } from './sceneRetention'
import { fetchAgentOffice } from '@/plugins/office3d/atomix/AgentSource'
import { roomCopy, stateLabel, teamLabel } from './factoryCopy'
import { deskPresets, sessionTitle, supplierTitle } from './presets'
import { duties } from './bfsi'
import type { AgentView } from './agentGuide'
import { BankGraph } from './BankLibrary'
import './office-base.css'
import { lazy, Suspense, useEffect, useState, useRef, type CSSProperties, type ReactNode } from 'react'
import {
  Archive,
  Bot,
  ChevronLeft,
  ChevronRight,
  Layers,
  LogOut,
  LogIn,
  Maximize,
  MessageSquareText,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Shrink,
  Sun,
  Blocks,
} from 'lucide-react'
import { DeskPanel, deskNumber, deskStatus, scheduled } from './DeskPanel'
import { useOperations } from './useOperations'
import { Infrastructure, RackMarkers, type Utility } from './Infrastructure'
import { endDemo, signedIn } from './DemoAccount'
import { employeeSession, googleName, initials, staff } from './employee'
import {
  dismissFactoryLoader, finishFactoryLoading, paintFactoryProgress, reportFactoryAssets, showFactoryLoader,
} from './factoryLoader'
import { Wordmark, product, symbol, tagline } from './Brand'
import { useLanguage } from './language'
import { FactorySettings } from './FactorySettings'
import { pressFeedback, usePresence } from './factoryMotion'
import { PersonalAssistant } from './PersonalAssistant'
import { CanvasAssistant } from './SharedAssistant'
import { guidePreview, productTourEnabled, paQueryEnabled, privateWorkspace, recorderEnabled, recorderWorkspaceEnabled } from './deployment'
import { FirstAgent, QuickStartLink } from './tour/FirstAgent'
import { StudioWalkthrough } from './tour/StudioWalkthrough'
import { Extensions, type ExtensionPanel } from './tour/Extensions'
import type { WalkPage } from './tour/walkPath'
import { chatId, chatInput, requestSheet, splitRequest } from './tour/requests'
import { RequestSheet } from './tour/RequestSheet'
import { rememberGuide } from './mirror/visit'
import { home } from './assistant/agents'
import { StudioAssistant } from './assistant/StudioAssistant'
import { usePromptDrafts } from './assistant/promptDrafts'
import { stageStarter, type PipRequest } from './assistant/queryProject'
import { flushSync } from 'react-dom'
import './assistant/pipProject.css'
import { useSuggestionInbox } from './assistant/useSuggestionInbox'
import { useMirror } from './mirror/useMirror'
import { preference, savePreference } from './preference'
import { FactoryTour } from './tour/FactoryTour'
import { finishTour, tourPending } from './tour/place'
import { Pip } from './recorder/workspace/Pip'
import { baySize, slots } from '@/plugins/office3d/atomix/Bays'
import { account, connectAccount } from './shared'
import { mortgageId } from './mortgage/workflow'
import { supplierId } from './supplier/types'
import { AccountSync } from './AccountSync'
import { openWorkshop, useWorkshop } from './useWorkshop'
import { RoomIcon, info, type Page } from './Workspace'
import { Sidebar, DirectoryPage, Finder, ArchiveTabs, type ArchiveView, type Mode } from './Panels'
import type { WorkflowDraft } from './Workflows'
import { Enterprise, useEnterprise } from './enterprise'
// Keep the shared editor styles and mobile overrides in their original order
// even when the associated JS is loaded after the Studio shell.
import './assistant/registry-view.css'
import './skill-library.css'
import './canvas-actions.css'
import '@xyflow/react/dist/style.css'
import './flow.css'
import { AgentDimensions, AgentViewPicker, type AgentView as ListView } from './AgentViewPicker'
import { deskHue } from './AgentCards'
import { Notifications } from './Notifications'
import type { mount, View, Quality } from '@/plugins/office3d/atomix/Studio'
import { type Studio } from './model'
import sample from './sample.json'
import './workspace.css'
import './drawer.css'
import './operations.css'
import './agent-cards.css'
import './enterprise.css'
import './factory-motion.css'
import './workspace-navigation.css'
import './factory-ui.css'
const standalone = import.meta.env.MODE === 'standalone'
const Workflows = lazy(() => import('./Workflows').then(m => ({ default: m.Workflows })))
const EnterpriseCanvas = lazy(() => import('./EnterpriseCanvas').then(m => ({ default: m.EnterpriseCanvas })))
const SkillLibrary = lazy(() => import('./SkillLibrary').then(m => ({ default: m.SkillLibrary })))
const MirrorInsights = lazy(() => import('./mirror/Insights'))
const LearningStudio = lazy(() => import('./recorder/learn/LearningStudio').then(m => ({default:m.LearningStudio})))
const InvoiceRecorder = lazy(() => import('./recorder/Recorder').then(m => ({default:m.Recorder})))
const views = [
  ['Agents', Bot, 'Agent', 'Agents', 'Agent'],
  ['Assistant', Pip, 'Trợ lý', 'Assistant', 'Trợ lý'],
  ['Skills/Tools', Blocks, 'Kỹ năng và công cụ', 'Skills', 'Kỹ năng'],
  ['Archive', Archive, 'Kho lưu trữ', 'Archive', 'Lưu trữ'],
  ['Settings', Settings, 'Cài đặt', 'Settings', 'Cài đặt'],
] as const
function Icon({
  name,
  children,
  click,
  pressed,
  className = '',
}: {
  name: string
  children: ReactNode
  click: () => void
  pressed?: boolean
  className?: string
}) {
  return (
    <button className={'icon ' + className} title={name} aria-label={name} aria-pressed={pressed} onClick={click}>
      {children}
    </button>
  )
}
function AgentDot({ hue }: { hue: number }) {
  return <span className="agent-dot" aria-hidden="true" style={{ '--hue': hue } as CSSProperties} />
}
// The tour leads through Pip, which these builds serve in this page.
const tourEnabled = paQueryEnabled && !recorderWorkspaceEnabled
const ReplayCanvas=lazy(()=>import('./recorder/workspace/ReplayCanvas'))

export function Office() {
  const params=new URLSearchParams(location.search)
  const run=recorderEnabled&&params.get('view')==='canvas' ? params.get('workspaceRun') : null
  return run!==null
    ? <Suspense fallback={<p role="status">Canvas…</p>}><ReplayCanvas run={run}/></Suspense>
    : <FactoryOffice />
}

function FactoryOffice() {
  const { t } = useLanguage()
  const [data, setData] = useState<Studio | undefined>(() =>
    standalone
      ? { ...sample, schema_version: 1, now: Date.now() / 1000, started: Math.floor(Date.now() / 1000) - 94 }
      : undefined,
  )
  const [connected, online] = useState(true)
  const [reload, retry] = useState(0)
  const [time, setTime] = useState(Date.now())
  const [offset, drift] = useState(0)
  useEffect(() => {
    const stop = new AbortController()
    let handle = 0
    async function sync() {
      try {
        const role = employeeSession()
        if (role) await connectAccount()
        const r = await fetch(role ? '/api/v1/office?workspace=acb&role=' + role : '/api/v1/office', {
          signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10000)]),
        })
        if (!r.ok) throw Error()
        const studio: Studio = await r.json()
        if (role && studio.bank?.profile[0]?.code !== staff[role].id) throw Error()
        if (studio.schema_version !== 1 || !studio.rooms.length || !studio.agents.length) throw Error()
        if (!stop.signal.aborted) {
          setData(studio)
          drift(studio.now * 1000 - Date.now())
          setTime(Date.now())
          online(true)
        }
      } catch {
        if (!stop.signal.aborted) online(false)
      }
      if (!stop.signal.aborted) handle = window.setTimeout(sync, 30000)
    }
    if (!standalone) void sync()
    const tick = window.setInterval(() => setTime(Date.now()), 1000)
    return () => {
      stop.abort()
      clearInterval(tick)
      clearTimeout(handle)
    }
  }, [reload])
  useEffect(() => {
    if (!connected && !data) dismissFactoryLoader()
  }, [connected, data])
  if (!data)
    return (
      <main className={preference('theme') === 'dark' ? 'factory-start night' : 'factory-start'}>
        <div className="factory-brand"><img src={symbol} alt="" /><strong>{product}</strong></div>
        {connected ? (
          <span role="status">{t('Đang mở Factory…', 'Opening Factory…')}</span>
        ) : (
          <>
            <span role="alert">{t('Không thể kết nối với Factory.', 'Could not connect to Factory.')}</span>
            <button
              onClick={() => {
                if (new URLSearchParams(location.search).get('view') === 'building') showFactoryLoader()
                online(true)
                retry((n) => n + 1)
              }}
            >
              {t('Thử lại', 'Retry')}
            </button>
          </>
        )}
      </main>
    )
  return <ReadyStudio data={data} now={connected ? (time + offset) / 1000 : data.now} connected={connected} />
}

type ReadyProps = { data: Studio; now: number; connected: boolean }

function ReadyStudio(props:ReadyProps) {
  const { t, language } = useLanguage()
  const [initial] = useState(() => openWorkshop(props.data))
  if (!initial) return <main className={preference('theme') === 'dark' ? 'factory-start night' : 'factory-start'}>
    <span role="alert">{t('Không mở được dự án trong không gian làm việc này.', 'This project is unavailable in this workspace.')}</span>
    <a href={'/?view=agents&mode=2d&lang='+language}>{t('Về danh sách agent', 'Back to my agents')}</a>
  </main>
  return <StudioView {...props} initial={initial}/>
}

function StudioView({ data, now, connected, initial: workshop }: ReadyProps & {initial: NonNullable<ReturnType<typeof openWorkshop>>}) {
  const { language, vi, t } = useLanguage()
  const member = employeeSession()
  const google = googleName()
  const profileName = google ?? data.bank?.profile[0].name ?? (member ? staff[member].name : signedIn() ? 'Builder' : undefined)
  const host = useRef<HTMLDivElement>(null),
    engine = useRef<ReturnType<typeof mount> | null>(null)

  const params = new URLSearchParams(location.search)
  const entry = params.get('view')
  const guide = guidePreview && entry === 'pa' ? params.get('guide') : null
  const fromAssistant = recorderWorkspaceEnabled && params.get('from') === 'pa'
  const queryFromAssistant = paQueryEnabled && entry === 'canvas' && params.get('from') === 'assistant'
  const backLabel = t('Về Agent của tôi', 'Back to My agents')
  // Each Home press requests a fresh arrival, even when Agents is already open.
  const [arrival, setArrival] = useState(entry === 'agents' && params.get('intro') === '1' && params.get('mode') !== '2d' ? 1 : 0)
  const [tour, setTour] = useState(() => !productTourEnabled && tourEnabled && tourPending(location.search, history.state?.factoryTour))
  const [walking, walk] = useState(() => productTourEnabled && !guide && (params.get('walk')==='1' || !!history.state?.studioWalkthrough))
  const tourCanvas = walking && ['mortgage','supplier'].includes(params.get('example')??'')
  const [previewSheet,previewResult]=useState(()=>{
    if(!guidePreview || params.get('example')!=='result') return
    const messages=chatInput.split('\n')
    return requestSheet(messages.map(splitRequest),messages)
  })
  const [extensionPanel,openExtensions] = useState<ExtensionPanel | undefined>(()=>{
    const ext=params.get('extension')
    return productTourEnabled && (ext==='mirror'||ext==='recorder') ? ext : undefined
  })
  function dismissExtensions(){
    const url=new URL(location.href)
    url.searchParams.delete('extension')
    history.replaceState(history.state,'',url)
    openExtensions(undefined)
    if(page==='Settings') requestAnimationFrame(()=>document.querySelector<HTMLElement>('[data-open-extensions]')?.focus())
  }
  const [queryVisit, newVisit] = useState(0)
  useEffect(() => {
    if (!arrival) return
    const url = new URL(location.href)
    if (!url.searchParams.has('intro')) return
    url.searchParams.delete('intro')
    history.replaceState(history.state, '', url)
  }, [arrival])
  const [view, change] = useState<View>(entry === 'agents' ? 'library' : entry === 'archive' ? 'floor' : 'building')
  const defaultArchive = privateWorkspace ? 'Factory' : 'Activity'
  const [archiveView, setArchive] = useState<ArchiveView>(params.get('mode') === '3d' ? 'Factory' : defaultArchive)
  const [listView, setList] = useState<ListView>('Canvas')
  const [fromDesks, returnToDesks] = useState(false)
  const [lobby, setLobby] = useState(entry === 'lobby')
  const [pipVisit, newPipVisit] = useState(0)
  const pipDrafts = usePromptDrafts()
  const [page, navigate] = useState<Page | 'Assistant' | 'Recorder'>(
    recorderEnabled && entry === 'recorder' ? 'Recorder'
      : paQueryEnabled && (entry === 'pa' || entry === 'assistant') ? 'Assistant'
      : entry === 'agents' ? 'Agents' : entry === 'skills' ? 'Skills/Tools'
      : !privateWorkspace && entry === 'mirror' ? 'Mirror'
      : entry === 'archive' ? 'Archive' : entry === 'settings' ? 'Settings' : 'Office',
  )
  const inAssistant = page === 'Assistant' || page === 'Recorder'
  const mirror = useMirror(page, language)
  const [suggestions, setSuggestions] = useState(params.get('mode') === 'suggestions' && params.get('new') !== '1')
  const inbox = useSuggestionInbox(mirror, paQueryEnabled && !recorderWorkspaceEnabled, page === 'Assistant' && suggestions, walking)
  const suggestionHint = inbox.notice?.unread ? t('Có gợi ý mới', 'New suggestions') : undefined
  const pageChatShortcut = !inAssistant && !recorderWorkspaceEnabled
  const [assistant, openAssistant] = useState(false)
  const [agentFilter, filterAgents] = useState('')
  const [skillFilter, filterSkills] = useState('')
  const startChat = () => {
    window.dispatchEvent(new Event('studio:suspend-audio'))
    if(paQueryEnabled && page==='Office' && flat && run.revision && !server.active){
      show('Query')
      return
    }
    openAssistant(true)
  }
  const [flat, setFlat] = useState(entry === 'agents' ? params.get('mode') === '2d'
    : page === 'Archive' ? archiveView !== 'Factory' : entry === 'canvas' || page !== 'Office')
  const sceneVisible = !flat && (page === 'Office' || page === 'Agents' || page === 'Archive')
  const visibleGraph = useRef<WorkflowDraft | undefined>(undefined)
  const work = useWorkshop(data, now, workshop, visibleGraph)
  const { run } = work
  const operations = useOperations(work.sessions.filter((s) => s.deskSince !== undefined), data.bank)
  const ops = vi ? { ...operations, problem: systemCopy(operations.problem, vi), desks: operations.desks.map(d => ({
    ...d, title: sessionTitle(d.session, vi, d.session.versions[d.version - 1]),
  })) } : operations
  const assigned = ops.desks.find((d) => d.id === run.session.id)
  const scope = !flat || page !== 'Office' ? '' : assigned ? 'desk:' + assigned.id : ''
  const server = useEnterprise((query) => openCanvas(query), () => show(''), () => directory())
  const editor = !!scope && !server.active
  function agentView(): AgentView | undefined {
    if (server.active) return server.job ? {job:server.job} : undefined
    if (!assigned || !run.revision) return
    const graph = visibleGraph.current?.id === assigned.id ? visibleGraph.current.graph : undefined
    return {desk:assigned, record:ops.records[assigned.id], graph, version:run.version}
  }
  const [started3d, start3d] = useState(() => sceneVisible && !document.hidden)
  useEffect(() => {
    if (!started3d && !sceneVisible) return
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    return observeScene(document, sceneVisible, memory, () => start3d(true), () => {
      start3d(false)
      setArrival(0)
    })
  }, [sceneVisible, started3d])
  const [selected, select] = useState('')
  const [{utility, movingDesk}, setUtility] = useState<{utility: Utility; movingDesk: string}>({utility:'database', movingDesk:''})
  const [notice, notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 2800)
    return () => clearTimeout(timer)
  }, [notice])
  const [side, panel] = useState<Mode | 'QuerySkills' | 'Desks' | 'Services' | ''>(entry === 'canvas' && params.get('project')!==mortgageId ? 'Query' : '')
  const main = useRef<HTMLElement>(null)
  const drawer = usePresence(editor && assigned?.id===mortgageId && side==='Query' ? '' : side, main, '.work-drawer')
  const [bay, setBay] = useState(0)
  const [quality, setQuality] = useState<Quality>(() => (preference('quality') as Quality) || 'auto')
  const [evening, night] = useState(() => preference('theme') === 'dark')
  const [full, expand] = useState(false)
  const [motion, animate] = useState(() =>
    preference('motion') !== null
      ? preference('motion') === 'true'
      : !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [failed, fallback] = useState(false)
  const [reload, retry] = useState(0)
  const pages = Math.ceil(ops.desks.length / baySize)
  const focused = ops.desks.find((desk) =>
    editor ? scope === 'desk:' + desk.id : side === 'Desks' && desk.id === selected,
  )
  const currentBay = focused ? Math.floor(focused.index / baySize) : Math.min(pages - 1, bay)
  const desks = slots.map((_, i) => ops.desks.find(d => d.index === currentBay * baySize + i))
  const vacancy = desks.findIndex(d => !d)
  const rack = side === 'Services' && utility !== 'arrange' ? utility : ''
  const links =
    view === 'library'
      ? desks
          .map((desk) => {
            const next = desk && ops.records[desk.id]?.settings.next
            return next ? desks.findIndex((d) => d?.id === next) : -1
          })
          .join(',')
      : ''
  const activity = desks
    .flatMap((desk, index) => {
      if (!desk) return []
      const state = ops.records[desk.id]
      const recent = state?.history[0]?.at ?? 0
      return Date.now() - recent < 5000 || deskStatus(desk, state) === 'Building' ? [index] : []
    })
    .join(',')
  const agents = server.active ? run.people.map(a => ({...a,state:server.activity(a.id)})) : run.people
  const active = server.active ? agents.filter(a => a.state === 'Working') : run.active
  const agent = agents.find((a) => a.id === selected)
  const room = run.stages.find((s) => s.id === (agent?.room ?? selected))
  const focus =
    view === 'library'
      ? focused
        ? 'desk-' + (focused.index % baySize)
        : rack
      : selected
  const occupants = view === 'library' ? desks.map(d => d ? '1' : '0').join('') : ''
  const labels = view === 'library' ? desks.map(desk => desk && ({
    ...desk, hue: deskHue(desk, ops.records[desk.id], vi), scheduled: scheduled(desk.id, ops.records[desk.id]),
    supplier: desk.id === supplierId && desk.session.versions[desk.version - 1]?.spec.title === supplierTitle.en,
  })) : []
  // Swapping two occupied desks leaves the occupancy bitmap unchanged.
  const labelKey = JSON.stringify(labels.map(d => d && [d.id, d.title, d.hue, d.scheduled]))
  const mode = {
    view,
    arrival,
    lobby: lobby && view === 'building',
    preview: false,
    selected: sceneVisible ? focus : '',
    evening,
    motion,
    quality,
    occupants,
    hues: labels.map(d => d?.hue),
    links,
    activity: view === 'library' ? activity : '',
  }
  useEffect(() => {
    document.documentElement.style.colorScheme = evening ? 'dark' : 'light'
    savePreference('theme', evening ? 'dark' : 'light')
    savePreference('motion', String(motion))
    savePreference('quality', quality)
  }, [evening, motion, quality])
  const show = (next: Mode | 'QuerySkills' | 'Desks' | '') => {
    panel(next)
    select('')
  }
  function openUtility(id: Utility, deskId = '') {
    setUtility({utility:id, movingDesk:deskId})
    select('')
    panel('Services')
  }
  function moveAgent(id: string, index: number) {
    const desk = ops.desks.find(d => d.id === id)
    if (!desk || desk.index === index) return
    const swap = ops.desks.find(d => d.index === index)
    if (ops.move(id, index)) {
      setBay(Math.floor(index / baySize))
      notify(swap ? desk.title + t(' đã đổi bàn với ', ' swapped desks with ') + swap.title : desk.title + t(' đã chuyển đến bàn ', ' moved to desk ') + deskNumber(index))
    } else if (side !== 'Desks') show('Desks')
  }
  const services = { ops, data, connected, sample: standalone, open: openUtility }
  const move = useRef<(from: number, to: number) => void>(() => {})
  move.current = (from, to) => {
    const source = desks[from]
    if (source) moveAgent(source.id, currentBay * baySize + to)
  }
  const route = (next: 'canvas' | 'building' | 'agents' | 'skills' | 'archive' | 'settings' | 'pa' | 'recorder',
    three = false, option?: 'new' | 'proposal' | 'arrival' | 'suggestions', starter?: string) => {
    setArrival(current => option === 'arrival' ? current + 1 : 0)
    setLobby(false)
    const url = new URL(location.href)
    url.searchParams.set('view', next)
    url.searchParams.delete('guide')
    url.searchParams.delete('walk')
    if (['mortgage','supplier'].includes(url.searchParams.get('example')??'')) url.searchParams.delete('example')
    url.searchParams.delete('project')
    url.searchParams.delete('sample')
    url.searchParams.delete('intro')
    if (inAssistant) {
      for (const key of ['new', 'from', 'tool', 'recipe', 'sheet', 'demo', 'tab', 'agent', 'draft', 'run']) {
        url.searchParams.delete(key)
      }
    }
    // Preserve the return target of existing Canvas links only during that visit.
    if (next !== 'canvas' && url.searchParams.get('from') === 'assistant') url.searchParams.delete('from')
    if (option === 'new') url.searchParams.set('new', '1')
    if (starter) url.searchParams.set('starter',starter)
    else url.searchParams.delete('starter')
    if (option === 'proposal') url.searchParams.set('tool', 'proposal')
    if (next === 'agents') url.searchParams.set('mode', three ? '3d' : '2d')
    else if (next === 'archive' && three) url.searchParams.set('mode', '3d')
    else if (next === 'pa' && option === 'suggestions') url.searchParams.set('mode', 'suggestions')
    else url.searchParams.delete('mode')
    // The guide follows its own in-page transitions, including an asynchronous visit to Pip.
    const stop = history.state?.factoryTour
    history.replaceState(tour && stop ? { factoryTour: stop } : null, '', url)
  }
  const overview = (next: View, option?: 'arrival') => {
    navigate(next === 'library' ? 'Agents' : next === 'floor' ? 'Archive' : 'Office')
    if (next === 'floor') setArchive('Factory')
    setFlat(false)
    route(next === 'floor' ? 'archive' : next === 'library' ? 'agents' : 'building', next !== 'building', option)
    show('')
    change(next)
    if (!option && sceneVisible && view === next) engine.current?.fit()
  }
  const setCanvasProject = (project: string) => {
    const url = new URL(location.href)
    url.searchParams.set('project', project)
    history.replaceState(history.state, '', url)
  }
  const openCanvas = (query = true, project?:string) => {
    navigate('Office')
    setFlat(true)
    route('canvas')
    if (project && paQueryEnabled) setCanvasProject(project)
    show(query ? 'Query' : '')
  }
  const createFromPip = (project:PipRequest) => {
    if(main.current?.classList.contains('pip-transition'))return
    function open(){
      server.close()
      returnToDesks(false)
      work.startPipProject(project)
      openCanvas(true,project.id)
    }
    if(!motion || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches){
      open()
      return
    }
    const root=main.current
    const briefs = root?.querySelectorAll('.pa-brief[data-ready=true] textarea')
    if (briefs?.length) briefs[briefs.length-1].setAttribute('data-transfer','')
    root?.classList.add('pip-transition')
    const transition=document.startViewTransition(()=>flushSync(open))
    void transition.finished.finally(()=>root?.classList.remove('pip-transition'))
  }
  const switchAssistant = (messages: boolean) => {
    setSuggestions(messages)
    route('pa', false, messages ? 'suggestions' : undefined)
  }
  const visitPip = async (fresh: boolean, messages = false, prompt?: string) => {
    if (account && !await account.waitForWrites()) return
    const starter = prompt ? stageStarter(prompt) : undefined
    if (recorderWorkspaceEnabled) {
      location.assign(home(language) + (fresh ? '&new=1' : '') + (starter ? '&starter='+starter : ''))
      return
    }
    if (fresh) newPipVisit(n => n + 1)
    setSuggestions(messages)
    navigate('Assistant')
    setFlat(true)
    show('')
    route('pa', false, fresh ? 'new' : messages ? 'suggestions' : undefined, starter)
  }
  const openRecorder = (tool?: 'proposal') => {
    if (guidePreview) return openExtensions('recorder')
    navigate('Recorder')
    setFlat(true)
    show('')
    route('recorder', false, tool)
  }
  const create: typeof work.create = () => {
    if (paQueryEnabled) return void visitPip(true)
    returnToDesks(false)
    server.close()
    newVisit(n => n + 1)
    work.create()
    openCanvas()
  }
  const directory = () => {
    navigate('Agents')
    change('library')
    setFlat(true)
    show('')
    route('agents')
  }
  const archive = (index: ArchiveView) => {
    if (index === 'Factory') return overview('floor')
    navigate('Archive')
    setArchive(index)
    setFlat(true)
    show('')
    route('archive')
  }
  const dimension = (three: boolean) => three ? overview('library') : directory()
  const visit = (next: Page | 'Home') => {
    if (next === 'Home' && privateWorkspace) return overview('building')
    if (next === 'Agents' || next === 'Home') {
      filterAgents('')
      setList('Canvas')
      if (guidePreview && next === 'Agents') return directory()
      return overview('library', next === 'Home' ? 'arrival' : undefined)
    }
    if (next === 'Archive') return archive(defaultArchive)
    if (next === 'Office') return overview('building')
    if (next === 'Skills/Tools') { filterSkills(''); route('skills') }
    if (next === 'Settings') route('settings')
    navigate(next)
    setFlat(true)
    show('')
  }
  const workflow = (id: string) => {
    if (!id) return create()
    const desk = ops.desks.find((d) => 'desk:' + d.id === id)
    if (!desk) return
    server.close()
    work.pick(desk.id)
    returnToDesks(sceneVisible && view === 'library')
    setBay(Math.floor(desk.index / baySize))
    openCanvas(false,desk.id)
    ops.dismiss()
  }
  const launch = useRef('')
  const canvas = (id: string, run = false) => {
    launch.current = run ? id : ''
    server.close()
    if (ops.desks.some((d) => d.id === id)) return workflow('desk:' + id)
    work.pick(id)
    openCanvas(false)
  }
  const inspect = (id: string) => {
    show('Workers')
    select(id)
  }
  const locate = (id: string) => {
    overview('floor')
    show('Workers')
    select(id)
  }
  const openDesk = (id: string) => {
    if (id === supplierId || id === mortgageId) return canvas(id)
    server.close()
    const desk = ops.desks.find((d) => d.id === id)
    if (!desk) return
    // Inspect the record beside the employee's filtered list without starting WebGL.
    if (!data.bank || page !== 'Agents' || !flat) overview('library')
    work.pick(id)
    setBay(Math.floor(desk.index / baySize))
    if (ops.ready) ops.dismiss()
    show('Desks')
    select(id)
  }
  const choose = (id: string) => {
    if (id) openDesk(id)
    else {
      if (ops.ready) ops.dismiss()
      show('Desks')
    }
  }
  const queryDesk = (id?: string) => {
    server.close()
    if (!id) return create()
    work.pick(id)
    returnToDesks(sceneVisible && view === 'library')
    openCanvas(true,id)
  }
  // Desk order is editable. Never present someone's own workflow or a pending review as a demo.
  const tourSample = tour && data.bank ? deskPresets(duties(data.bank))
    .map(({ action }) => ops.desks.find(d => d.id === 'acb-' + action))
    .find(d => d && d.version > 0 && !ops.records[d.id]?.pendingReview) : undefined
  const closeTour = (startTask: boolean) => {
    finishTour()
    if (history.state?.factoryTour) history.replaceState({ ...history.state, factoryTour: undefined }, '')
    setTour(false)
    if (startTask) void visitPip(false).then(() => requestAnimationFrame(() => document.getElementById('lr-message')?.focus()))
  }
  function showSection(section:WalkPage) {
    if(section==='assistant' || section==='suggestions') {
      void visitPip(section==='assistant', section==='suggestions')
    } else if(section==='agents') {
      filterAgents('')
      setList('Canvas')
      directory()
    } else if(section==='canvas') {
      // The walkthrough owns an isolated sample, never a user's editable desk.
      openCanvas(false)
      const url = new URL(location.href)
      url.searchParams.set('example','mortgage')
      history.replaceState(history.state,'',url)
    } else if(section==='settings') visit('Settings')
  }
  function endWalk(action:'skip'|'own'|'downloads') {
    if (tourCanvas && action==='skip') directory()
    walk(false)
    rememberGuide('pa')
    if (action==='downloads') {
      openExtensions('both')
    } else if (action==='own') {
      requestAnimationFrame(()=>document.getElementById('lr-message')?.focus())
    } else {
      requestAnimationFrame(()=>document.querySelector<HTMLElement>('.fa-launch')?.focus())
    }
  }
  const hit = useRef<(id: string) => void>(() => {})
  hit.current = (id) => {
    if (id === 'database' || id === 'runtime') openUtility(id)
    else if (id === 'floor') visit('Agents')
    else if (id.startsWith('desk-')) {
      const desk = desks[Number(id.slice(5))]
      if (desk) workflow('desk:' + desk.id)
    } else inspect(id)
  }
  const actions = {
    ops,
    queryVisit,
    work: {
      ...work,
      assistant:{...work.assistant,getView:agentView},
      pick: (id: string, version?: number) => {
        server.close()
        if (side === 'QuerySkills') show('Query')
        work.pick(id, version)
        if (paQueryEnabled && entry === 'canvas') {
          if (side === 'Activity') setCanvasProject(id)
          else openCanvas(true, id)
        }
      },
      create,
      send: (prompt: string) => {
        if (!prompt.trim() || work.busy) return
        const draft = visibleGraph.current
        work.send(prompt, agentView(), editor && draft?.id === run.session.id ? draft.editGraph : undefined)
        if(!editor)openCanvas()
      },
      compose: (spec: Parameters<typeof work.compose>[0]) => {
        work.compose(spec)
        openCanvas()
      },
    },
    inspect,
    show,
    canvas,
    locate,
    openDesk,
    workflow,
  }
  const initial = useRef(mode)
  initial.current = mode
  useEffect(() => {
    if (failed) {
      dismissFactoryLoader()
      return
    }
    if (!started3d) return
    let cancelled = false
    const request = new AbortController()
    let office = initial.current.view === 'library' ? fetchAgentOffice(request.signal) : undefined
    import('@/plugins/office3d/atomix/Studio')
      .then(async ({ mount, acquire }) => {
        if (cancelled) return
        const art = await acquire((loaded, total) => {
          if (!cancelled) reportFactoryAssets(loaded, total)
        })
        if (!cancelled) await paintFactoryProgress()
        if (cancelled) {
          art.dispose()
          return
        }
        engine.current = mount(
          host.current!,
          {
            enter: (id) => hit.current(id),
            move: (from, to) => move.current(from, to),
            ready: finishFactoryLoading,
            error: () => fallback(true),
          },
          initial.current,
          art,
          initial.current.view === 'library' ? office : undefined,
        )
        office = undefined
      })
      .catch((err) => {
        if (!cancelled) {
          console.error(err)
          fallback(true)
        }
      })
    return () => {
      cancelled = true
      request.abort()
      engine.current?.dispose()
      engine.current = null
    }
  }, [reload, failed, started3d])

  useEffect(() => {
    engine.current?.update(initial.current)
  }, [page, flat, editor, view, arrival, lobby, focus, evening, motion, quality, occupants, links, mode.activity, currentBay, labelKey])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (productTourEnabled && document.querySelector('.tour-card:modal,.studio-guide:modal')) return
      if (e.key === 'Escape' && !assistant && !e.defaultPrevented) {
        if (side === 'QuerySkills') show('Query')
        else if (side || selected) show('')
        else if (page !== 'Office' && !inAssistant) overview('building')
      }
    }
    const fs = () => expand(!!document.fullscreenElement)
    document.addEventListener('keydown', key)
    document.addEventListener('fullscreenchange', fs)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('fullscreenchange', fs)
    }
  })

  return (
    <Enterprise.Provider value={server}>
    <div
      onClickCapture={pressFeedback}
      className={
        'studio' + (sceneVisible && view === 'floor' && agent && side === 'Workers' ? ' inspecting-worker' : '') + (side ? ' with-drawer' : '') + (evening ? ' evening' : '') + (!motion ? ' still' : '')
      }
    >
      {account && <AccountSync store={account} />}
      <header>
        <button
          className="brand"
          title={fromAssistant ? backLabel : product + ' | ' + tagline}
          aria-label={fromAssistant ? backLabel : t('Trang chủ ' + product, product + ' home')}
          onClick={() => fromAssistant ? location.assign(home(language,'agents')) : visit('Home')}
        >
          {fromAssistant ? <><ChevronLeft/><span className="pa-office-back">{t('Agent của tôi','My agents')}</span></> : <Wordmark />}
        </button>
        <Finder {...actions}
          filter={page === 'Skills/Tools' ? skillFilter : page === 'Agents' && flat ? agentFilter : undefined}
          label={page === 'Skills/Tools' ? t('Tìm kỹ năng và công cụ', 'Search skills and tools')
            : page === 'Agents' && flat ? t('Tìm agent', 'Search agents') : t('Tìm kiếm trong Factory', 'Search workspace')}
          onFilter={page === 'Skills/Tools' ? filterSkills : filterAgents} />
        <span className="flex" />
        {productTourEnabled && !guide && !walking && <QuickStartLink open={()=>walk(true)}/>}
        {!connected && <span role="status">{t('Ngoại tuyến', 'Offline')}</span>}
        <Notifications work={work} ops={ops} inspect={openDesk} activity={() => show('Activity')}
          pip={inbox.notice && { ...inbox.notice, open: () => void visitPip(false, true) }} />
        <Icon name={evening ? t('Chế độ sáng', 'Light mode') : t('Chế độ tối', 'Dark mode')} click={() => night(!evening)}>
          {evening ? <Sun /> : <Moon />}
        </Icon>
        {document.fullscreenEnabled && (
          <Icon
            className="fullscreen"
            name={full ? t('Thoát toàn màn hình', 'Exit full screen') : t('Toàn màn hình', 'Full screen')}
            click={() =>
              void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
                () => expand(!!document.fullscreenElement),
              )
            }
          >
            {full ? <Shrink /> : <Maximize />}
          </Icon>
        )}
        <button
          className="query-trigger primary"
          aria-label={t('Tạo agent', 'New Agent')}
          title={t('Tạo agent', 'New Agent')}
          disabled={server.busy}
          onClick={create}
        >
          <Plus />
          <span>{t('Tạo agent', 'New Agent')}</span>
        </button>
      </header>
      <main ref={main}>
        <nav className="rail" aria-label="Studio">
          {views.map(([name, Symbol, vietnamese, caption, captionVi]) => name === 'Assistant' ? (
            paQueryEnabled && <button key={name} data-page={name}
              aria-label={t(vietnamese, name)} aria-current={inAssistant ? 'page' : undefined}
              aria-description={suggestionHint}
              title={pageChatShortcut
                ? t('Trợ lý · Shift+Enter để hỏi về trang hiện tại', 'Assistant · Shift+Enter for page chat')
                : t(vietnamese, name)}
              aria-keyshortcuts={pageChatShortcut ? 'Shift+Enter' : undefined}
              onKeyDown={event => {
                if (!pageChatShortcut || event.key !== 'Enter' || !event.shiftKey) return
                event.preventDefault()
                startChat()
              }}
              onClick={() => void visitPip(false)}>
              <Pip motion="idle" />
              {inbox.notice?.unread && <i className="pa-unread" aria-hidden="true" />}
              <span>{t(captionVi, caption)}</span>
            </button>
          ) : (
            <button
              key={name}
              data-page={name}
              title={t(vietnamese, name)}
              aria-label={t(vietnamese, name)}
              aria-current={page === name || (name === 'Agents' && page === 'Office' && flat) ? 'page' : undefined}
              onClick={() => visit(name)}
            >
              <Symbol />
              <span>{t(captionVi, caption)}</span>
            </button>
          ))}
          <span className="account-face" role="img" aria-label={profileName ?? t('Khách', 'Guest')}
            title={google ? 'Google · ' + google : data.bank ? 'SPD Bank · ' + profileName : profileName ? profileName + ' · Demo' : t('Khách', 'Guest')}>
            {google ? initials(google) : member ? staff[member].initials : signedIn() ? 'B' : 'G'}
          </span>
          {signedIn() ? (
            <button aria-label={t('Đăng xuất', 'Log out')} title={t('Đăng xuất', 'Log out')} onClick={endDemo}><LogOut /><span>{t('Đăng xuất', 'Log out')}</span></button>
          ) : (
            <button aria-label={t('Đăng nhập', 'Log in')} title={t('Đăng nhập', 'Log in')} onClick={() => location.assign('/login')}><LogIn /><span>{t('Đăng nhập', 'Log in')}</span></button>
          )}
        </nav>
        <div className="work-window">
          {page === 'Assistant' && !guide && (
            <div className="tools top scene-views pa-modes">
              <div className="switch-mode" role="group" aria-label={t('Chế độ trợ lý', 'Assistant mode')}>
                <button aria-pressed={!suggestions} onClick={() => switchAssistant(false)}>
                  <MessageSquareText aria-hidden />{t('Nhập yêu cầu', 'Write a Prompt')}
                </button>
                <button className="pa-suggest-mode" aria-pressed={suggestions} onClick={() => switchAssistant(true)}
                  aria-description={suggestionHint}>
                  <Sparkles aria-hidden />{t('Gợi ý chủ động', 'Proactive Suggestions')}
                  {inbox.notice?.unread && <i className="pa-unread" aria-hidden="true" />}
                </button>
              </div>
            </div>
          )}
          {(page === 'Agents' || page === 'Archive') && (
            <div className="tools top scene-views">
              {page === 'Archive' ? (
                <ArchiveTabs index={archiveView} change={archive}/>
              ) : (
                <>
                  <AgentDimensions three={!flat} change={dimension}/>
                  {flat && <AgentViewPicker view={listView} change={setList}/>}
                </>
              )}
            </div>
          )}
          <div className="scene-shell" data-view={view} hidden={!sceneVisible}>
            <section className="viewport" aria-label={t('Văn phòng ảo', 'Virtual office')}>
              <div
                className="world"
                ref={host}
                data-working={active.map((a) => a.id).join(',')}
              >
                {!failed &&
                  view === 'library' &&
                  labels.map((desk, slot) => desk && (
                    <button
                      className={desk.supplier && vi ? 'tag desk-tag supplier-vi' : 'tag desk-tag'}
                      key={desk.id}
                      data-slot={slot}
                      data-anchor={'desk-' + slot}
                      onClick={() => workflow('desk:' + desk.id)}
                      aria-keyshortcuts="Shift+Enter"
                      onKeyDown={event => {
                        if (event.key !== 'Enter' || !event.shiftKey) return
                        event.preventDefault()
                        openUtility('arrange', desk.id)
                      }}
                      aria-label={t('Xem ' + desk.title + ' tại bàn ', 'Inspect ' + desk.title + ' at desk ') + deskNumber(desk.index)}
                      title={desk.title + ' · ' + deskStatus(desk, ops.records[desk.id], vi) + t(' · Kéo hoặc nhấn Shift+Enter để chuyển bàn', ' · Drag or press Shift+Enter to move')}
                    >
                      <AgentDot hue={desk.hue} />
                      <strong>{desk.supplier && !vi ? 'Supplier Tracker' : desk.id===mortgageId ? t('Hồ sơ vay','Mortgage Desk') : desk.title}</strong>
                      {desk.scheduled && <i className="scheduled" />}
                    </button>
                  ))}
                {!failed && view === 'library' && !focused && !rack && <RackMarkers {...services} />}
                {!failed && view === 'library' && !focused && !rack && vacancy >= 0 && (
                  <button
                    className="tag desk-tag vacant"
                    aria-label={t('Tạo agent', 'New agent')}
                    data-anchor="vacant"
                    data-slot={vacancy}
                    onClick={() => queryDesk()}
                  >
                    <Plus />
                    <strong>{t('Tạo agent', 'New agent')}</strong>
                  </button>
                )}
                {!failed &&
                  view === 'floor' &&
                  (!room
                    ? data.rooms.map((r) => (
                        <button key={r.id} data-anchor={r.id} className="tag" onClick={() => inspect(r.id)}>
                          <RoomIcon id={r.id} />
                          <span className="label-long">{roomCopy(r, vi).name}</span>
                          <span className="label-short">{teamLabel(r.id, 1, info(r.id)[2], vi)}</span>
                          {server.active && <small className="sv-room">
                            {agents.filter(a=>a.room===r.id && a.state==='Done').length}/{agents.filter(a=>a.room===r.id).length}
                          </small>}
                        </button>
                      ))
                    : agents
                        .filter((a) => a.room === room.id)
                        .map((a) => (
                          <button
                            data-anchor={a.id}
                            className="tag pin"
                            key={a.id}
                            onClick={() => inspect(a.id)}
                          >
                            <i className={a.state} />
                            {a.name}
                            <em>{stateLabel(a.state, vi)}</em>
                          </button>
                        )))}
              </div>
              {failed && (
                <div className="unavailable">
                  <Layers />
                  <strong>{t('Không thể mở chế độ 3D', '3D view unavailable')}</strong>
                  <p>{t('Bật WebGL 2 để khám phá tòa nhà. Bạn vẫn có thể xem nhóm và công việc.',
                    'Enable WebGL 2 to explore the building. Your team and tasks are still available.')}</p>
                  {view === 'library' && <button className="light-button" onClick={directory}>
                    <Layers />{t('Xem danh sách agent', 'View agent list')}
                  </button>}
                  <button
                    className="primary"
                    onClick={() => {
                      if (view === 'building') showFactoryLoader()
                      fallback(false)
                      retry((n) => n + 1)
                    }}
                  >
                    {t('Thử lại 3D', 'Retry 3D')}
                  </button>
                </div>
              )}
              {notice && view === 'library' && <div className="seat-notice" role="status">{notice}</div>}
              {!failed && view === 'library' && pages > 1 && (
                <div className="island bay-controls">
                  <button aria-label={t('Khu trước', 'Previous bay')} disabled={!currentBay}
                    onClick={() => { setBay(currentBay - 1); show('') }}>
                    <ChevronLeft />
                  </button>
                  <small>{t('Khu', 'Bay')} {currentBay + 1} / {pages}</small>
                  <button aria-label={t('Khu tiếp theo', 'Next bay')} disabled={currentBay + 1 === pages}
                    onClick={() => { setBay(currentBay + 1); show('') }}>
                    <ChevronRight />
                  </button>
                </div>
              )}
            </section>
          </div>
          {page === 'Office' && flat && !tourCanvas && (
            <Suspense fallback={<p className="recorder-loading" role="status">Canvas…</p>}>
              {server.active ? (
                <EnterpriseCanvas key={server.job?.id} query={() => show('Query')} activity={() => show('Activity')} panel={!!side}/>
              ) : <Workflows
                launch={launch}
                tourSample={walking && scope==='desk:'+chatId}
                queryVisit={queryVisit}
                openSkills={() => show('QuerySkills')}
                visibleGraph={visibleGraph}
                showActivity={() => show('Activity')}
                scope={scope}
                back={queryFromAssistant || work.pipBuild
                  ? { label: t('Quay lại Trợ lý', 'Back to Assistant'), short: t('Trợ lý', 'Assistant'), go: () => void visitPip(false) }
                  : { label: t('Về danh sách agent', 'Back to agent list'), short: t('Agent', 'Agents'), go: () => dimension(fromDesks) }}
                dismissPanel={() => show('')}
                queryOpen={side==='Query'}
                work={work}
                ops={ops}
                hiddenPanel={!!side}
                openQuery={() => show('Query')}
              />}
            </Suspense>
          )}
          {page === 'Assistant' && guide ? (
            <FirstAgent entry={guide}
              skip={() => { rememberGuide('pa'); void visitPip(true) }}
              finish={() => { rememberGuide('agents'); filterAgents(''); setList('Canvas'); directory() }}/>
          ) : page === 'Assistant' ? (
            <StudioAssistant key={pipVisit} drafts={pipDrafts} dark={evening} openRecorder={openRecorder} createAgent={createFromPip}
              suggestions={suggestions} feed={inbox.feed}
              openPrompt={() => switchAssistant(false)} />
          ) : page === 'Recorder' ? (
            <Suspense fallback={<p className="recorder-loading" role="status">{t('Đang mở Skill Recorder…', 'Opening Skill Recorder…')}</p>}>
              {params.get('recipe') === 'invoice' ? <InvoiceRecorder embedded/> : <LearningStudio onBack={() => void visitPip(false)}/>}
            </Suspense>
          ) : page === 'Skills/Tools' ? (
            <Suspense fallback={<p className="recorder-loading" role="status">{t('Đang mở kỹ năng…', 'Opening skills…')}</p>}>
              <SkillLibrary work={work} startPip={prompt => visitPip(true, false, prompt)} search={skillFilter} clear={() => filterSkills('')} openQuery={() => { returnToDesks(false); server.close(); openCanvas() }} />
            </Suspense>
          ) : page === 'Mirror' ? (
            <Suspense fallback={<p className="recorder-loading" role="status">Mirror…</p>}>
              <MirrorInsights mirror={mirror} openMessages={paQueryEnabled && !recorderWorkspaceEnabled
                ? () => void visitPip(false, true) : undefined} />
            </Suspense>
          ) : page === 'Settings' ? (
            <FactorySettings evening={evening} night={night} motion={motion} animate={animate}
              openExtensions={productTourEnabled ? ()=>openExtensions('both') : undefined}
              quality={quality} setQuality={setQuality} startTour={productTourEnabled ? () => walk(true) : tourEnabled ? () => setTour(true) : undefined} />
          ) : (
            !sceneVisible && page !== 'Office' && <DirectoryPage key={page} {...actions} page={page} filter={agentFilter}
              view={listView} index={archiveView} tour={walking} />
          )}
          {!paQueryEnabled && <button
            className="assistant-float"
            aria-label={t('Trò chuyện với trợ lý cá nhân', 'Chat with personal assistant')}
            aria-haspopup="dialog"
            aria-expanded={assistant}
            title={t('Trợ lý cá nhân', 'Personal assistant')}
            onClick={startChat}
          >
            <img src="/ai-tools.svg#symbol" width="36" height="36" alt="" />
            <span>{t('Trợ lý', 'Assistant')}</span>
          </button>}
        </div>
        {drawer === 'Services' && utility === 'database' && data.bank ? (
          <BankGraph bank={data.bank} onClose={() => show('')} />
        ) : drawer === 'Services' ? (
          <Infrastructure key={movingDesk} {...services} active={utility} initialAgent={movingDesk}
            back={() => choose('')} close={() => show('')} move={moveAgent} />
        ) : drawer === 'Desks' ? (
          <DeskPanel
            configure={editor}
            workflow={workflow}
            ops={ops}
            selected={selected}
            choose={choose}
            query={queryDesk}
            close={() => show('')}
          />
        ) : (
          drawer && <Sidebar {...actions} selected={selected} mode={drawer === 'QuerySkills' ? 'Query' : drawer}
            planning={drawer === 'QuerySkills' && !run.revision} openSkills={() => show('QuerySkills')} close={() => show('')}
            schedule={editor && assigned?.id === supplierId ? () => window.dispatchEvent(new Event('atoms:supplier-schedule')) : undefined}
            openDesk={editor ? id => {
              if (id === supplierId || id === mortgageId) canvas(id)
              else { show('Desks'); select(id) }
            } : openDesk} />
        )}
      </main>
      {assistant && (recorderEnabled
        ? <CanvasAssistant close={()=>openAssistant(false)} view={agentView()} bank={data.bank}
            section={page==='Office'&&flat?'Canvas':page}
            summary={run.revision?[run.revision.spec.title,'v'+run.version,run.revision.spec.layout,
              run.revision.spec.fields.map(f=>f.name).join(', '),run.revision.spec.formula].join(' · '):''}/>
        : <PersonalAssistant bank={data.bank} agentView={agentView} close={()=>openAssistant(false)} />)}
      {walking && <StudioWalkthrough navigate={showSection} close={endWalk}/>}
      {previewSheet && <RequestSheet sheet={previewSheet} close={()=>{
        previewResult(undefined)
        const url=new URL(location.href)
        url.searchParams.delete('example')
        history.replaceState(history.state,'',url)
      }}/>}
      {extensionPanel && <Extensions entry={extensionPanel} close={dismissExtensions}/>}
      {tour && <FactoryTour close={closeTour}
        assistant={message => { if (page !== 'Assistant' || (message && suggestions)) void visitPip(false) }}
        sample={tourSample && {
          id: tourSample.id,
          selected: page === 'Office' && flat && run.session.id === tourSample.id,
          open: () => workflow('desk:' + tourSample.id),
        }} />}
    </div>
    </Enterprise.Provider>
  )
}
