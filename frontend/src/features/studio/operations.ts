import { prepareAnalysis, replayAnalysis, type Analysis } from './rankAnalysis'
import { NodeLog } from './runtimeTrace'
import { registerOf, registerLines } from './manualRegister'
import { guidePreview, productTourEnabled } from './deployment'
import { chatFields, chatId, chatInput, chatName, chatOutput } from './tour/requests'
import { procurementWorkflow } from './procurementWorkflows'
import { recordingLines } from './ranking'

export async function collectRecordings(graph: Graph) {
  if(!graph.nodes.some(n=>n.data.skill==='operation' && n.data.text==='@library'))return
  if(!account) throw Error('Sign in to load your recordings.')
  // Only seeded training references and text. The audio download is a separate endpoint.
  return recordingLines(await account.calls())
}
import { collectBoard, type TenderEdition } from './tenderBoard'
import { policyInput } from './policyBrief'
import { canApprove, canApproveStep, inputKinds, inputWorkflow, needsInput, reportLines, type ReportTable } from './inputReport'
import { checkWorker, policyWorkflow, deskGraph, evaluate, insertChoice, radar, workerSteps, type Graph } from './pipeline'
import { clean } from './composer'
import { account, equal, rowsKey } from './shared'
import { allDays, nextDaySlot, sameDays, scheduleOffset, validDays } from './scheduleDays'
import { mortgageId } from './mortgage/workflow'
import { supplierId } from './supplier/types'
import { bankAction, bankActions, collectEdition, exceptions, procurement, reportFor, reports, watch, type Bank } from './bank'
import { block, wire } from './pipeline'
import { aiSource } from './aiSkills'
import { count, kindOf, lockedRules, packageTool, starter, type Session } from './factory'

export const actions = {
  ...bankActions,
  radar: guidePreview ? chatName : 'Industry Radar workflow',
  digest: 'Find new headlines',
  summary: 'Summarize by topic',
  report: 'Summarize records',
  package: 'Build offline app',
}
export const frequencies = {
  off: 'Manual only',
  five: 'Every 5 minutes',
  hourly: 'Every hour',
  daily: 'Daily',
}
export type Settings = {
  action: keyof typeof actions
  keywords: string
  source: string
  next: string
  frequency: keyof typeof frequencies
  clock: string
  scheduleDays?: number[]
}
export type Receipt = {
  traceRun?:string
  sheet?:import('./assistant/tableProject').SheetOutput
  table?:ReportTable
  at: number
  status?: 'COMPLETED' | 'FAILED' | 'REVIEW' | 'REJECTED'
  version: number
  trigger: string
  action: Settings['action']
  summary: string
  lines: string[]
  next: string
}
export type PendingReview = {
  analysis?:Analysis
  traceRun?:string
  apify?: string[]
  recordings?: string[]
  table?:ReportTable
  id:string; graph:Graph; node:string; version:number; approved:string[]
  context:string[]; rows:string[]; trigger:string; seen:string[]
}
export type RecordState = {
  pendingReview?: PendingReview
  workflow?: Graph
  edit: number
  settings: Settings
  due: number
  seen: string[]
  history: Receipt[]
}
export type Registry = Record<string, RecordState>

function checkpoint(desk:Desk,graph:Graph,context:string[],seen:string[],trigger:string,
  result:ReturnType<typeof evaluate>,approved:string[]=[]):PendingReview|undefined {
  const node=result.waiting
  if(!node) return
  return {id:crypto.randomUUID(),graph,node,context,version:desk.version,seen,trigger,approved,rows:result.values[node]}
}

function waitingReceipt(receipt:Receipt, review:PendingReview):Receipt {
  return {...receipt,status:'REVIEW',summary:'Human approval required · '+review.rows.length+' items',lines:[],next:''}
}

// Running the visible draft writes one receipt. Only Apply changes the graph
// used for scheduled execution and handoffs.
export function executeCanvas(desk: Desk, state: RecordState, graph: Graph, now: number, table?:ReportTable, board?:TenderEdition, recordings?:string[], analysis?:Analysis) {
  const log=new NodeLog(!!table || !!registerOf(graph))
  const base = { at: now, version: desk.version, trigger: 'Canvas', action: state.settings.action, next: '' }
  try {
    if (lockedRules(desk.session)) checkWorker(graph)
    if(table) {
      inputKinds(graph)
      if(!canApprove(table)||table.review?.requiresReview!==graph.nodes.some(n=>n.data.skill==='hitl'))
        throw Error('The report must be verified against its source before release.')
    }
    else if(needsInput(desk.session.skills)||needsInput(graph.nodes.map(n=>n.data.skill)))throw Error('Review the input before running.')
    const output = table ? {lines:reportLines(table),summary:'Report · '+table.columns.length+' columns'} : operationResult(desk,state,undefined,graph)
    const result = evaluate(graph, output.lines, desk.bank?.policies, [], board?.lines, recordings,log,replayAnalysis(analysis))
    const pendingReview = checkpoint(desk,graph,output.lines,state.seen,'Canvas',result)
    if(pendingReview && board) pendingReview.apify=board.lines
    if(pendingReview && analysis) pendingReview.analysis=analysis
    if(pendingReview && recordings) pendingReview.recordings=recordings
    if(pendingReview&&table)pendingReview.table=table
    const receipt: Receipt = {
      ...(!pendingReview && table ? {table}:{}),
      ...(result.sheet ? {sheet:result.sheet} : {}),
      ...base, lines: result.lines, status:'COMPLETED',
      summary: productTourEnabled && desk.id===chatId && result.sheet ? result.sheet.rows.length+' requests · Requests.xlsx'
        : (board?.label ?? output.summary) + ' · Workflow output ' + result.lines.length,
    }
    const entry=pendingReview ? waitingReceipt(receipt,pendingReview) : receipt
    log.attach(desk,entry,pendingReview)
    return {result,receipt:entry,pendingReview}
  } catch (e) {
    const receipt: Receipt = {...base, status:'FAILED', summary:(e as Error).message, lines:[]}
    log.attach(desk,receipt)
    return {result:undefined,receipt,pendingReview:undefined}
  }
}
export type Desk = {
  bank?: Bank
  id: string
  index: number
  session: Session
  version: number
  title: string
}
export const sampleFeed = [
  'Robotics | Delta Lab trials a quieter warehouse arm',
  'Energy | North Pier tests battery cooling with seawater',
  'Robotics | Cedar Works opens a modular assembly line',
  'Software | Lumen adds offline inspection reports',
].join('\n')

export function desksFor(sessions: Session[]): Desk[] {
  return sessions
    .filter((s) => s.versions.length > 0)
    .sort(
      (a, b) =>
        (a.deskSince ?? a.versions[0].started) - (b.deskSince ?? b.versions[0].started) ||
        a.id.localeCompare(b.id),
    )
    .map((session, index) => {
      const version =
        session.id === starter.id
          ? 1
          : session.versions.findLastIndex((v) => !v.error && v.checkpoints.length === count) + 1
      const title = session.versions[(version || session.versions.length) - 1].spec.title
      return { id: session.id, session, title, version, index }
    })
}

export function initialRecord(desk: Desk): RecordState {
  const prompt = clean(desk.session.versions[0].request)
  const news = /\b(news|headlines?|novelty|rss|atom feed|tin tuc|tin moi|diem tin|scrape)\b/.test(prompt)
  const brief = /\b(digest|brief|summari[sz]e by topic|tong hop tin)\b/.test(prompt)
  const keywords = news ? ['robotics', 'energy', 'software'].filter((word) => prompt.includes(word)) : []
  return {
    edit: 0,
    settings: {
      action: registerOf(desk.session.versions[desk.version-1]?.factory?.graph) || desk.session.versions[desk.version-1]?.factory?.table || desk.session.versions.at(-1)?.policy || needsInput(desk.session.skills) ? 'report' : bankAction(desk.id) ?? (desk.bank && reportFor(prompt) ? 'report' :
        desk.id === starter.id ? 'radar' : news ? 'digest' : brief ? 'summary' : 'report'),
      keywords: keywords.join(', '),
      source: bankAction(desk.id) ? '' : sampleFeed,
      next: '',
      frequency: 'off',
      clock: '09:00',
    },
    due: 0,
    seen: [],
    history: [],
  }
}

function requestWorkflow():Graph {
  return {
    nodes:[
      block('input',0,120,'Teams messages',chatInput),
      block('parse',225,120,'Item and quantity',chatFields),
      block('output',450,120,'Excel sheet',chatOutput),
    ],
    edges:[wire('input','parse'),wire('parse','output')],
  }
}

// Older previews persisted the name/item template under the same desk ID.
// Only upgrade that retired demo. Never reinterpret an edited quantity input.
export function currentRequestWorkflow(desk:Desk,graph:Graph):Graph {
  if(!productTourEnabled || desk.id!==chatId || graph.nodes.length!==3) return graph
  const input=graph.nodes.find(n=>n.id==='input')?.data
  const parse=graph.nodes.find(n=>n.id==='parse')?.data
  if(input?.label!=='Chat requests' || !input.text || /^\d+\s/.test(input.text.trim()) || parse?.label!=='Name and item' ||
    parse.text!==chatFields || !graph.nodes.some(n=>n.data.text===chatOutput)) return graph
  const sample=requestWorkflow()
  return {...graph,nodes:graph.nodes.map(node=>{
    const next=sample.nodes.find(n=>n.id===node.id)
    return next ? {...node,data:{...node.data,...next.data}} : node
  })}
}

export function defaultWorkflow(desk: Desk, record: RecordState) {
  if(productTourEnabled && desk.id===chatId) return requestWorkflow()
  const preset = procurementWorkflow(desk.id)
  if (preset) return preset
  if (desk.id === starter.id) return radar()
  const factory = desk.session.versions[(desk.version || desk.session.versions.length) - 1]?.factory
  if (factory) return structuredClone(factory.graph)
  const plan=desk.session.versions[(desk.version||desk.session.versions.length)-1]?.policy
  if(plan)return policyWorkflow(plan)
  if(needsInput(desk.session.skills))return inputWorkflow(desk.session.skills!)
  const action = record.settings.action
  if (action === 'sourcing' || action === 'banking' || action === 'signals') {
    const source = { sourcing: 'PR · RFQ · PO', banking: 'Banking RSS', signals: 'X · Facebook · RSS' }[action]
    const output = { sourcing: 'Review queue', banking: 'Banking brief', signals: 'AI digest' }[action]
    const nodes = [block('operation', 0, 140, source), block('parse', 210, 140, action === 'sourcing' ? 'Format checks' : 'Format stories'),
      block('unique', 420, 140), block('output', 630, 140, output)]
    return { nodes, edges: [wire('operation', 'parse'), wire('parse', 'unique'), wire('unique', 'output')] }
  }
  const base = deskGraph(actions[action], action)
  const report = desk.bank && action === 'report' && reportFor(desk.session.versions[0].request)
  if (report) {
    const [policy, name, source] = reports[report]
    base.nodes.find(n => n.id === 'operation')!.data.label = policy + ' · ' + source
    base.nodes.find(n => n.id === 'output')!.data.label = name
  }
  let graph = kindOf(desk.session) === 'worker' ? workerSteps(base) : base
  // A selected AI source replaces the example record totals in a new build.
  if (desk.session.skills?.some(c => aiSource(typeof c === 'string' ? c : c.base))) {
    graph.nodes = graph.nodes.filter(n => n.data.skill !== 'operation')
    graph.edges = graph.edges.filter(e => e.source !== 'operation')
  }
  for (const [index, choice] of (desk.session.skills ?? []).entries()) {
    if (typeof choice === 'string' && graph.nodes.some(n => n.data.skill === choice)) continue
    graph = insertChoice(graph, choice, undefined, 'initial-' + index)
  }
  return graph
}

export function nextTime(config: Pick<Settings, 'frequency' | 'clock' | 'scheduleDays'>, now: number) {
  if (config.frequency === 'off') return 0
  if (config.frequency !== 'daily') return now + (config.frequency === 'hourly' ? 60 : 5) * 60000
  return nextDaySlot(config.scheduleDays ?? allDays, config.clock, now)
}

// Older browser-local deadlines stored the clock and epoch without a time zone.
// Match the clock to the Hong Kong slot around that epoch, even across midnight.
export function scheduleDue({ settings, due }: RecordState) {
  if (!due || settings.frequency !== 'daily') return due
  // UTC-12 through UTC+14 allow a shift of -20h to +6h. Prefer the later
  // calendar date if both fit, but always honor an unambiguous selected weekday.
  const latest = due + 6 * 3600000
  const slot = nextTime(settings, latest - 86400000)
  return (slot > latest ? nextTime(settings, due - 20 * 3600000 - 1) : slot) || due
}

// On resume, skip missed weekdays until a selected day reaches its Hong Kong time.
// A daily schedule without a weekday filter still catches up once as before.
export function deferMissedRun(records: Registry, id: string, now: number): Registry {
  const state = records[id]
  if (!state?.due || state.pendingReview) return records
  const { settings } = state
  if (settings.frequency !== 'daily' || sameDays(settings.scheduleDays, allDays) || scheduleDue(state) > now) return records
  const midnight = new Date(now + scheduleOffset).setUTCHours(0, 0, 0, 0) - scheduleOffset
  const slot = nextTime(settings, midnight - 1)
  if (slot <= now) return records
  return { ...records, [id]: { ...state, due: slot } }
}

// Accept a bounded local feed only. Never render markup, follow URLs or resolve external entities.
export function headlines(source: string) {
  if (source.length > 32000) throw Error('Use a sample of up to 32,000 characters.')
  let rows = source.split(/\r?\n/)
  if (source.trimStart().startsWith('<')) {
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw Error('Remove the document type and entities.')
    const xml = new DOMParser().parseFromString(source, 'application/xml')
    if (!['rss', 'feed', 'RDF'].includes(xml.documentElement.localName)) {
      throw Error('Paste valid RSS or Atom XML, or use one headline per line.')
    }
    rows = Array.from(xml.getElementsByTagNameNS('*', '*'))
      .filter((entry) => ['entry', 'item'].includes(entry.localName))
      .map((entry) => {
        const child = (name: string) => Array.from(entry.children).find((e) => e.localName === name)
        const category = child('category')
        const topic = category?.getAttribute('term') || category?.textContent
        const title = child('title')?.textContent?.trim()
        return title ? (topic ? topic.trim() + ' | ' : '') + title : ''
      })
  }
  const lines = rows.map((line) => line.trim().replace(/\s+/g, ' ').slice(0, 200)).filter(Boolean)
  if (!lines.length) throw Error('Enter a sample headline or feed with item titles.')
  if (lines.length > 100) throw Error('Use up to 100 sample items per run.')
  return lines
}

function pathFor(desks: Desk[], records: Registry, start: string) {
  const path: Desk[] = []
  let id = start
  while (id) {
    if (id === mortgageId) throw Error('Open Mortgage Application Follow-up to review this workflow.')
    if (id === supplierId) throw Error('Open Supplier Status Tracker to preview and approve this workflow.')
    if (path.some((d) => d.id === id)) throw Error('This handoff would create a loop.')
    if (path.length === 8) throw Error('You can link up to eight agents.')
    const desk = desks.find((entry) => entry.id === id)
    if (!desk?.version) throw Error('Each agent needs a finished version before it can run.')
    path.push(desk)
    id = records[id]?.settings.next ?? ''
  }
  return path
}

export function configure(
  desks: Desk[],
  records: Registry,
  id: string,
  edit: number,
  settings: Settings,
  now: number,
): Registry {
  const desk = desks.find((d) => d.id === id)
  if (!desk) throw Error('Agent unavailable. Reopen the agent list.')
  const old = records[id] ?? initialRecord(desk)
  if (old.pendingReview) throw Error('Resolve the pending approval before changing settings.')
  const factory=desk.session.versions[desk.version-1]?.factory
  if ((registerOf(factory?.graph) || factory?.table || needsInput(desk.session.skills)) && (settings.frequency!=='off'||settings.next||settings.action!=='report'))
    throw Error('This report needs fresh input. Run it manually on Canvas.')
  if (edit !== old.edit) throw Error('Settings changed in another tab. Reopen Configure.')
  if (
    !Object.hasOwn(actions, settings.action) ||
    (desk.session.versions.at(-1)?.policy && settings.action!=='report') ||
    (bankAction(id) ? bankAction(id) !== settings.action : Object.hasOwn(bankActions, settings.action)) ||
    (settings.action === 'radar') !== (id === starter.id) ||
    !Object.hasOwn(frequencies, settings.frequency) ||
    !validDays(settings.scheduleDays) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(settings.clock) ||
    settings.keywords.length > 160
  ) {
    throw Error('Check the operation, time and keyword settings.')
  }
  if (settings.action === 'summary' || settings.action === 'digest') headlines(settings.source)
  if (bankAction(id)) operationResult(desk, { ...old, settings })
  const sameClock = settings.frequency === old.settings.frequency && settings.clock === old.settings.clock &&
    (settings.frequency !== 'daily' || sameDays(settings.scheduleDays, old.settings.scheduleDays))
  const result = {
    ...records,
    [id]: {
      ...old,
      edit: edit + 1,
      settings,
      due: sameClock ? scheduleDue(old) : nextTime(settings, now),
    },
  }
  // Check incoming paths too, so extending an existing chain cannot bypass its length limit.
  for (const d of desks) {
    // A retired desk may still be referenced by an older saved handoff.
    if (d.id === id || desks.some((target) => target.id === records[d.id]?.settings.next))
      pathFor(desks, result, d.id)
  }
  return result
}

function processInput(input: string[], settings: Settings, seen: string[]) {
  const keys = clean(settings.keywords)
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
  const unique = new Map<string, string>()
  for (const line of input) {
    const key = clean(line)
    if (!keys.length || keys.some((k) => key.includes(k))) unique.set(key, line)
  }
  if (settings.action === 'digest') {
    const fresh = [...unique].filter(([key]) => !seen.includes(key))
    return {
      lines: fresh.map(([, line]) => line),
      summary: fresh.length + ' new · ' + unique.size + ' matches · ' + input.length + ' scanned',
      seen: [...seen, ...fresh.map(([key]) => key)].slice(-300),
    }
  }
  const groups = new Map<string, string[]>()
  for (const line of unique.values()) {
    const [topic, ...words] = line.split('|')
    const key = words.length ? topic.trim() : 'General'
    const items = groups.get(key) ?? []
    items.push(words.length ? words.join('|').trim() : line)
    groups.set(key, items)
  }
  return {
    lines: [...groups]
      .sort((a, b) => b[1].length - a[1].length)
      .map(([key, items]) => (key + ' | ' + items.length + ' · ' + items.join(' • ')).slice(0, 400)),
    summary: unique.size + ' unique items · ' + groups.size + ' topics',
    seen,
  }
}

export function summarizeRecords(desk: Desk, saved: unknown) {
  const spec = desk.session.versions[desk.version - 1].spec
  const columns = spec.fields.length + (spec.layout === 'Calculator' ? 1 : 0)
  if (!Array.isArray(saved)) throw Error('Could not read this tool’s entries.')
  const rows = saved.filter(
    (row): row is string[] =>
      Array.isArray(row) && row.length === columns && row.every((value) => typeof value === 'string'),
  )
  const lines = [desk.title + ' | ' + rows.length + ' entries']
  spec.fields.forEach((field, index) => {
    if (field.type === 'number') {
      const sum = rows.reduce((total, row) => total + (Number(row[index]) || 0), 0)
      lines.push(field.name + ' | Total ' + sum.toLocaleString('en-US', { maximumFractionDigits: 6 }))
    }
    if (field.type === 'status') {
      for (const status of ['Open', 'In progress', 'Done']) {
        lines.push(status + ' | ' + rows.filter((row) => row[index] === status).length)
      }
    }
  })
  if (spec.layout === 'Calculator' && rows.length) {
    lines.push(spec.formula + ' | Latest result ' + rows[0][columns - 1].slice(0, 64))
  }
  return {
    lines,
    summary: rows.length
      ? (account ? 'Workspace report · v' : 'Local report · v') + desk.version
      : 'No entries yet. Open tool to add sample data.',
  }
}

type Editions = Map<string, Bank['feeds']> & {board?: TenderEdition; recordings?:string[]; analyses?: Map<string,{graph:Graph; answers:Analysis}>}

// Keep asynchronous reads outside the atomic deadline and history update.
export async function collectForRun(desks: Desk[], records: Registry, id: string) {
  const feeds: Editions = new Map()
  for (const desk of pathFor(desks, records, id)) {
    const state = records[desk.id] ?? initialRecord(desk)
    const graph = state.workflow ?? defaultWorkflow(desk, state)
    feeds.recordings ??= await collectRecordings(graph)
    if (!feeds.board && graph.nodes.some(n => n.data.skill === 'apify')) feeds.board = await collectBoard()
    if (!state.pendingReview && (feeds.board || feeds.recordings)) {
      if (lockedRules(desk.session)) checkWorker(graph)
      const answers=await prepareAnalysis({graph,board:feeds.board?.lines,recordings:feeds.recordings})
      if(answers){
        feeds.analyses??=new Map()
        feeds.analyses.set(desk.id,{graph,answers})
      }
    }
    const action = bankAction(desk.id)
    if (!desk.bank || (action !== 'signals' && action !== 'banking') || records[desk.id]?.settings.source.trim()) continue
    feeds.set(desk.id, await collectEdition(action, desk.bank.profile[0].asOf))
  }
  return feeds
}

export function execute(
  desks: Desk[],
  records: Registry,
  id: string,
  now: number,
  scheduled = false,
  editions?: Editions,
  handoff?: {input:string[];from:string},
): Registry {
  if (scheduled) {
    const current = records[id]
    if (!current?.due || scheduleDue(current) > now) return records
    const deferred = deferMissedRun(records, id, now)
    if (deferred !== records) return deferred
  }
  const result = { ...records }
  let input = handoff?.input
  let trigger = handoff ? 'From '+handoff.from : scheduled ? 'Scheduled' : 'Manual'
  for (const desk of pathFor(desks, records, id)) {
    const state = records[desk.id] ?? initialRecord(desk)
    const { settings, history } = state
    if(needsInput(desk.session.skills)||needsInput(state.workflow?.nodes.map(n=>n.data.skill)))
      throw Error('This report needs fresh input. Open Canvas and select Run.')
    if (state.pendingReview) throw Error('A task is waiting for human approval. Open its canvas to review.')
    const { action, next } = settings
    let resolved = desk
    if (editions && desk.bank && (action === 'signals' || action === 'banking') && !settings.source.trim()) {
      const feeds = editions.get(desk.id)
      if (!feeds) throw Error('Feed settings changed. Please run again.')
      resolved = { ...desk, bank: { ...desk.bank, feeds } }
    }
    const flow = state.workflow ? currentRequestWorkflow(desk,state.workflow)
      : (desk.id === starter.id || desk.session.kind ? defaultWorkflow(desk, state) : undefined)
    if (flow && lockedRules(desk.session)) checkWorker(flow)
    const readsBoard = flow?.nodes.some(n => n.data.skill === 'apify')
    const board = readsBoard ? editions?.board : undefined
    if (!board && readsBoard) throw Error('Refresh the tender board and run again.')
    if (registerOf(flow) && (scheduled || input || next)) throw Error('Run this register manually without a handoff.')
    const log=new NodeLog(!!registerOf(flow))
    if(!flow)log.begin('operation','operation',input??[settings.source],[],action,settings.keywords)
    const output = operationResult(resolved, state, input, flow)
    if(!flow)log.end(output.lines)
    const analysis=editions?.analyses?.get(desk.id)
    if(analysis && !equal(flow,analysis.graph))throw Error('Reopen the updated agent.')
    const execution = flow && evaluate(flow, output.lines, desk.bank?.policies, [], board?.lines, editions?.recordings, log, replayAnalysis(analysis?.answers))
    const pendingReview = execution && flow && checkpoint(desk,flow,output.lines,output.seen,trigger,execution)
    if (pendingReview && analysis) pendingReview.analysis = analysis.answers
    if (pendingReview && board) pendingReview.apify = board.lines
    if (pendingReview && editions?.recordings) pendingReview.recordings=editions.recordings
    input = execution ? execution.lines : output.lines
    const receipt: Receipt = {
      ...(execution?.sheet ? {sheet:execution.sheet} : {}),
      at: now,
      version: desk.version,
      trigger,
      action,
      next,
      lines: input,
      summary: productTourEnabled && desk.id===chatId && execution?.sheet ? execution.sheet.rows.length+' requests · Requests.xlsx'
        : (board?.label ?? output.summary) + (flow && !bankAction(desk.id) ? ' · Workflow output ' + input.length : ''),
    }
    const entry=pendingReview ? waitingReceipt(receipt,pendingReview) : receipt
    log.attach(desk,entry,pendingReview)
    result[desk.id] = {
      ...state,
      pendingReview,
      seen: pendingReview ? state.seen : output.seen,
      history: [entry, ...history].slice(0, 15),
      due: scheduled && desk.id === id ? nextTime(settings, now) : state.due,
    }
    if (pendingReview) break
    trigger = 'From ' + desk.title
  }
  return result
}

// Re-evaluate the pure steps against the captured input only. A new gate
// always gets a fresh ID, including two gates in the same graph.
export function assertReviewCurrent(desk:Desk, review:PendingReview) {
  const {graph,node,context,version}=review
  const before=evaluate(graph,context,desk.bank?.policies,review.approved,review.apify,review.recordings,undefined,replayAnalysis(review.analysis))
  if(version!==desk.version || before.waiting!==node || !equal(before.values[node],review.rows) ||
    !canApproveStep(review.table,graph) || review.table && !equal(reportLines(review.table),context))
    throw Error('The task changed. Decline this review and run again.')
}

export function decideReview(desks:Desk[], records:Registry, id:string, token:string, approve:boolean,
  now:number, editions?:Editions, resumed?:Analysis) {
  const state=records[id], review=state?.pendingReview
  const desk=desks.find(d=>d.id===id)
  if(!desk || !review || review.id!==token) throw Error('This review is no longer current.')
  const {graph,node,context,trigger,version}=review
  const log=new NodeLog(!!review.table)
  const approved=[...review.approved,node]
  let result: ReturnType<typeof evaluate>|undefined
  if(approve){
    assertReviewCurrent(desk,review)
    result=evaluate(graph,context,desk.bank?.policies,approved,review.apify,review.recordings,log,replayAnalysis(resumed??review.analysis))
  }
  const pendingReview=result && checkpoint(desk,graph,context,review.seen,trigger,result,approved)
  if(pendingReview && (resumed||review.analysis))pendingReview.analysis=resumed??review.analysis
  if(pendingReview && review.apify) pendingReview.apify = review.apify
  if(pendingReview && review.recordings)pendingReview.recordings=review.recordings
  const next=approve && !pendingReview && trigger!=='Canvas' ? state.settings.next : ''
  const receipt:Receipt={
    ...(approve&&review.table?{table:review.table}:{}),
    at:now,version,trigger,action:state.settings.action,next,lines:result?.lines ?? [],
    status:approve?'COMPLETED':'REJECTED',
    summary:approve?'Human approval recorded · '+(result?.lines.length ?? 0)+' items':'Human review declined',
  }
  const entry=pendingReview ? waitingReceipt(receipt,pendingReview) : receipt
  log.attach(desk,entry,pendingReview,review,approve)
  const updated={...records,[id]:{...state,pendingReview,
    seen:approve && !pendingReview ? review.seen : state.seen, history:[entry,...state.history].slice(0,15)}}
  return {result,records:next ? execute(desks,updated,next,now,false,editions,{input:receipt.lines,from:desk.title}) : updated}
}

export function operationResult(desk: Desk, state: RecordState, input?: string[], graph?:Graph) {
  const { settings } = state
  const { action } = settings
  let output
  const vi = typeof document !== 'undefined' && document.documentElement.lang === 'vi'
  const revision=desk.session.versions[desk.version-1]
  const register=registerOf(revision?.factory?.graph)
  const active=registerOf(graph ?? state.workflow ?? revision?.factory?.graph)
  if (register || active) {
    if (!register || !equal(register,active) || action!=='report' || input ||
        !equal(register.fields,revision.spec.fields.map(({name,type})=>({name,type}))))
      throw Error('Restore the verified register for this version before running.')
    const key=rowsKey(desk.id,desk.version)
    const saved=account ? account.read(key)??[] : JSON.parse(localStorage.getItem('atomix.tool.'+desk.id+'.'+desk.version)??'[]')
    const lines=registerLines(saved)
    return {lines,seen:state.seen,summary:(vi?'Sổ nhập tay':'Manual register')+' · v'+desk.version+' · '+lines.length}
  }
  if (action === 'sourcing' || action === 'banking' || action === 'signals') {
    if (!desk.bank) throw Error('SPD Bank edition unavailable.')
    const result = action === 'sourcing' ? procurement(desk.bank, vi)
      : watch(desk.bank, action === 'signals', settings.source, settings.keywords, vi)
    return { ...result, seen: state.seen }
  }
  if (desk.id === 'acb-calls' || desk.id === 'acb-tenders') {
    return { lines: [] as string[], summary: desk.title + ' · AI preview', seen: state.seen }
  }
  if (productTourEnabled && desk.id===chatId) return {lines:[],summary:chatName,seen:state.seen}
  if (action === 'radar') {
    return { lines: [] as string[], summary: 'Daily brief', seen: state.seen }
  }
  const policy=desk.session.versions[desk.version-1]?.policy
  if(policy)return {...policyInput(desk.bank,policy),seen:state.seen}
  if (action === 'report') {
    const report = desk.bank && reportFor(desk.session.versions[0].request)
    if (report && desk.bank) return { ...exceptions(desk.bank, report, vi), seen: state.seen }
    const key = 'atomix.tool.' + desk.id + '.' + desk.version
    const rows: unknown = account ? account.read(rowsKey(desk.id,desk.version)) ?? []
      : JSON.parse(localStorage.getItem(key) ?? '[]')
    output = { ...summarizeRecords(desk, rows), seen: state.seen }
  } else if (action === 'package') {
    const spec = desk.session.versions[desk.version - 1].spec
    const bytes = new TextEncoder().encode(packageTool(spec, desk.id, desk.version)).length
    output = {
      summary: 'HTML built · ' + bytes.toLocaleString('en-US') + ' bytes',
      lines: [desk.title + ' | ' + spec.layout + ' · ' + spec.fields.map((f) => f.name).join(', ')],
      seen: state.seen,
    }
  } else {
    output = processInput(input ?? headlines(settings.source), settings, state.seen)
  }
  return output
}

export function publishWorkflow(desk: Desk, records: Registry, edit: number, workflow?: Graph): Registry {
  const state = records[desk.id] ?? initialRecord(desk)
  if (state.pendingReview) throw Error('Resolve the pending approval before applying another workflow.')
  if (state.edit !== edit) throw Error('Agent settings changed. Reopen Canvas.')
  if (!desk.version) throw Error('Wait for the first build to finish.')
  if (workflow) {
    if (lockedRules(desk.session)) checkWorker(workflow)
    if (desk.id !== starter.id && !workflow.nodes.some((n) => n.data.skill === 'operation' || n.data.skill === 'apify' || aiSource(n.data.skill)))
      throw Error('Connect the agent’s data source.')
    evaluate(workflow, operationResult(desk, state, undefined, workflow).lines, desk.bank?.policies)
  }
  return { ...records, [desk.id]: { ...state, workflow, edit: edit + 1 } }
}
