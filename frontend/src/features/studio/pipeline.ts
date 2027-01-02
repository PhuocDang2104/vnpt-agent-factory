import type { NodeLog } from './runtimeTrace'
import { productTourEnabled } from './deployment'
import { chatFields, chatOutput, requestSheet, splitRequest } from './tour/requests'
import { registerOf, runRegister, type Register } from './manualRegister'
import type { SheetOutput } from './assistant/tableProject'
import { policyDigest, type PolicyPlan } from './policyBrief'
import { distinctLines, runRecipe, validRecipe, type Recipe } from './recipes'
import type { Bank } from './bank'
import type { Edge, Node } from '@xyflow/react'
import { clean, describe, modules } from './composer'
import type { Person, Run } from './factory'
import {
  channelSkill, details, isChannel, isAi, messageTemplates, previewAi, aiIntelligence, aiOutput,
  aiSkills, aiSource, type Channel,
} from './aiSkills'

import { annotate, rankRows, scoreCalls, selectFeed, transcribe, verifiedRows } from './ranking'

export const catalog = {
  ...aiSkills,
  apify: ['Apify', 'Public tender board', '#087f74'],
  imageInput: ['Image input', 'PNG · JPEG · OCR', '#2463d2'],
  documentInput: ['Document input', 'PDF · Office', '#137467'],
  textInput: ['Text / CSV', 'Paste or open file', '#097c98'],
  tableReport: ['Extract & summarize', 'Table with evidence', '#784ad3'],
  hitl: ['Human-in-the-loop', 'Human approval', '#b46205'],
  x: ['X', 'Sample posts', '#121823'],
  facebook: ['Facebook', 'Sample posts', '#1877ec'],
  rss: ['RSS feed', 'Sample stories', '#e77412'],
  linkedin: ['LinkedIn', 'Sample updates', '#1564bd'],
  input: ['Text input', 'One item per line', '#44749d'],
  tableStep: ['Table operation', 'Factory · Table', '#157968'],
  context: ['Assignment', 'Current task', '#2961de'],
  operation: ['Agent task', 'Local input', '#2563eb'],
  extract: ['Extract text', 'Clean hashtags', '#d37910'],
  parse: ['Parse stories', 'Normalize rows', '#2984ba'],
  vision: ['Computer Vision', 'Image labels · Demo', '#8656d4'],
  merge: ['Merge', 'Combine inputs', '#028579'],
  unique: ['Deduplicate', 'Remove repeats', '#0b9873'],
  filter: ['Keyword filter', 'Match any term', '#c05a31'],
  limit: ['Limit', 'Keep first items', '#596acb'],
  model: ['AI model', 'Model · Demo', '#098572'],
  analyze: ['Novelty agent', 'LLM · Demo', '#4d59dd'],
  recipe: ['Factory skill', 'Custom rules', '#8651d7'],
  output: ['Daily brief', 'Workflow output', '#2463d2'],
} as const
export type Skill = keyof typeof catalog
export type Choice = Exclude<Skill, 'recipe'> | Recipe
export type Block = Node<{ skill: Skill; profile?: import('./skillPresets').SkillProfile; recipe?: Recipe; label?: string; text?: string; channel?: Channel; register?:Register
  reportRules?: import('./inputReport').ReportRule[] }, 'skill'>
export type Graph = { nodes: Block[]; edges: Edge[] }
export type Execution = { order: string[]; values: Record<string, string[]>; lines: string[]; waiting?: string; sheet?: SheetOutput }
const samples: Partial<Record<Skill, string>> = {
  x: '#Robotics | Cedar unveils a tactile gripper\n#Energy | North Pier pilots salt batteries\n#Robotics | Orion releases a warehouse rover',
  facebook:
    '[Image] Robotics | Cedar unveils a tactile gripper\n[Image] Mobility | Delta tests a solar cargo bike',
  rss: 'Energy | North Pier pilots salt batteries\nRobotics | Atlas announces a modular arm\nSoftware | Iris adds offline diagnostics',
  linkedin: 'Robotics | Finch launches an inspection robot\nEnergy | Nori tests battery reuse',
  input: 'Robotics | Lark prototypes a sorting arm',
  filter: 'Robotics',
  limit: '3',
  model: 'Brief',
}
export const isSource = (skill: Skill) =>
  aiSource(skill) || ['x', 'facebook', 'apify', 'rss', 'linkedin', 'input', 'imageInput', 'textInput', 'documentInput', 'context', 'operation', 'model'].includes(skill)
export const title = (node: Block) => node.data.label || catalog[node.data.skill][0]
export function block(skill: Skill, x: number, y: number, label?: string,
  text = aiOutput(skill) ? messageTemplates[skill] : isAi(skill) ? details[skill].sample : samples[skill]): Block {
  const data: Block['data'] = { skill, label, text }
  if (channelSkill(skill)) data.channel = 'Zalo'
  return { id: skill, type: 'skill', position: { x, y }, data }
}
export const wire = (source: string, target: string): Edge => ({
  id: source + '>' + target,
  source,
  target,
})
export function radar(): Graph {
  return {
    nodes: [
      block('x', 0, 0),
      block('facebook', 0, 174),
      block('rss', 0, 348),
      block('extract', 181, 0),
      block('vision', 181, 174),
      block('parse', 181, 348),
      block('merge', 368, 174),
      block('unique', 533, 174),
      block('analyze', 699, 174, undefined, 'Energy | North Pier pilots salt batteries'),
      block('model', 750, 368),
      block('output', 950, 174),
    ],
    edges: [
      wire('x', 'extract'),
      wire('facebook', 'vision'),
      wire('extract', 'merge'),
      wire('vision', 'merge'),
      wire('rss', 'parse'),
      wire('parse', 'merge'),
      wire('merge', 'unique'),
      wire('unique', 'analyze'),
      wire('model', 'analyze'),
      wire('analyze', 'output'),
    ],
  }
}

export const roles: Record<string, [string, string, string]> = {
  iris: ['User request', 'Identify needs', 'Requirements'],
  ava: ['Product scope', 'Check scope', 'Acceptance criteria'],
  owen: ['Field definitions', 'Map fields', 'Data model'],
  atlas: ['Available modules', 'Select modules', 'Architecture'],
  mia: ['Form fields', 'Plan layout', 'Form design'],
  kai: ['Editor schema', 'Assemble fields', 'Record editor'],
  nova: ['Search & totals', 'Plan automation', 'Search & totals'],
  theo: ['Test inputs', 'Check coverage', 'Test plan'],
  zara: ['Access rules', 'Check permissions', 'Risk review'],
  jude: ['Build status', 'Prepare version', 'Release notes'],
}
// Project the worker's current inputs, keeping inspection independent of build checkpoints.
export function assignment(run: Run, worker: Person): string[] {
  const rev = run.revision
  const rows = [worker.role, worker.task?.title, worker.task?.detail].filter((r): r is string => !!r)
  if (!rev) return rows
  const { spec, request } = rev
  const numeric = spec.fields.filter((f) => f.type === 'number').map((f) => f.name)
  const details: Record<string, string[]> = {
    iris: [request, 'Required fields | ' + describe(spec)],
    ava: [request, 'Acceptance | ' + modules(spec)],
    owen: spec.fields.map((f) => f.name + ' | ' + f.type),
    atlas: [modules(spec), 'Storage | Local to this browser and version'],
    mia: ['Layout | ' + spec.layout, 'Theme | ' + spec.accent, 'Form | ' + describe(spec)],
    kai: ['Editor | ' + describe(spec), 'Actions | Create, edit and delete'],
    nova: [
      'Search | ' + (spec.search ? 'Enabled' : 'Disabled'),
      'Numeric fields | ' + (numeric.join(', ') || 'None'),
    ],
    theo: ['Test entry | ' + describe(spec), 'Verify | ' + modules(spec)],
    zara: ['Network | Offline package', 'Export | ' + (spec.csv ? 'CSV enabled' : 'Disabled')],
    jude: ['Package | ' + spec.title + ' v' + run.version, 'Build | ' + (run.ready ? 'Complete' : 'Pending')],
  }
  return [...rows, ...(details[worker.id] ?? [])]
}
export const modelSkill = (skill: Skill) => skill === 'model' || skill === 'analyze' || skill === 'tableReport' || aiIntelligence(skill)

// Old worker drafts used a model input. Keep custom branches, positions and labels.
export function workerSteps(graph: Graph): Graph {
  const models = new Set(graph.nodes.filter((n) => n.data.skill === 'model').map((n) => n.id))
  return {
    nodes: graph.nodes.filter((n) => !models.has(n.id)).map((node) =>
      node.data.skill === 'analyze'
        ? { ...node, data: { skill: 'parse', label: node.data.label ?? 'Format rows' } }
        : node,
    ),
    edges: graph.edges.filter((e) => !models.has(e.source) && !models.has(e.target)),
  }
}

export function checkWorker(graph: Graph) {
  if (graph.nodes.some((n) => modelSkill(n.data.skill))) {
    throw Error('Workers use rules. This workflow excludes model steps.')
  }
}

export function deskGraph(action: string, kind?: string): Graph {
  const steps: Record<string, [string, string, string]> = {
    digest: ['New headlines', 'Prepare digest', 'News digest'],
    summary: ['Topic counts', 'Summarize topics', 'Topic summary'],
    report: ['Record totals', 'Prepare report', 'Records summary'],
    package: ['HTML package', 'List contents', 'Package summary'],
  }
  const [source, process, output] = steps[kind ?? ''] ?? [action, 'Process input', 'Send result']
  return {
    nodes: [
      block('operation', 0, 160, source),
      block('merge', 219, 160),
      block('unique', 399, 160),
      block('analyze', 580, 160, process),
      block('model', 630, 350),
      block('output', 829, 160, output),
    ],
    edges: [
      wire('operation', 'merge'),
      wire('merge', 'unique'),
      wire('unique', 'analyze'),
      wire('model', 'analyze'),
      wire('analyze', 'output'),
    ],
  }
}

export function checkGraph(graph: Graph) {
  const { nodes, edges } = graph
  if (!nodes.length || nodes.length > 32 || edges.length > 64)
    throw Error('Use up to 32 skills and 64 connections.')
  const byId = new Map(nodes.map((n) => [n.id, n]))
  if (
    byId.size !== nodes.length ||
    nodes.some(
      (n) =>
        !Object.hasOwn(catalog, n.data.skill) ||
        (channelSkill(n.data.skill) && !isChannel(n.data.channel)) ||
        ((n.data.skill === 'recipe' || n.data.recipe !== undefined) &&
          (!validRecipe(n.data.recipe) || (n.data.recipe.base ?? 'recipe') !== n.data.skill)) ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(n.id) ||
        (n.data.text?.length ?? 0) > 6000,
    )
  ) {
    throw Error('Invalid skill. Reset the workflow to start again.')
  }
  const outputs = nodes.filter((n) => n.data.skill === 'output')
  if (outputs.length !== 1) throw Error('Keep exactly one output node.')
  const order: string[] = []
  const visiting = new Set<string>()
  function walk(id: string) {
    if (visiting.has(id)) throw Error('Remove the circular connection.')
    if (order.includes(id)) return
    const node = byId.get(id)
    if (!node) throw Error('Remove the broken connection.')
    visiting.add(id)
    const parents = edges.filter((e) => e.target === id)
    const modelCount = parents.filter((e) => byId.get(e.source)?.data.skill === 'model').length
    if (isSource(node.data.skill) && !(node.data.skill==='stt' && node.data.text==='@recordings') ? parents.length : !parents.length || parents.length === modelCount)
      throw Error('Check the input of ' + title(node) + '.')
    if (modelCount && (modelCount !== 1 || node.data.skill !== 'analyze')) {
      throw Error('Connect a single model to an LLM agent.')
    }
    for (const edge of parents) walk(edge.source)
    visiting.delete(id)
    order.push(id)
  }
  walk(outputs[0].id)
  if (order.length !== nodes.length || edges.some((e) => !byId.has(e.target))) {
    throw Error('Connect every skill to the output or remove unused skills.')
  }
  return order
}

export function policyWorkflow(plan:PolicyPlan):Graph {
  const vi=plan.lang==='vi'
  const nodes=[
    block('operation',0,140,vi?'Chính sách SPD Bank':'SPD Bank policies'),
    block('unique',215,140,vi?'Loại trùng':'Deduplicate'),
    {...block('documentSummary',430,140,vi?'Tổng hợp quy định':'Summarise policies',plan.depth),id:'policy-digest'},
    block('output',645,140,vi?'Tài liệu HTML':'HTML document'),
  ]
  return {nodes,edges:nodes.slice(1).map((n,i)=>wire(nodes[i].id,n.id))}
}

export type AnalyzeStep = (node:Block, rows:string[], preview:string[])=>string[]
export function evaluate(graph: Graph, context: string[] = [], policies?: Bank['policies'], approved: string[] = [], apify: string[] = [], recordings: string[] = [], log?:NodeLog,analyze?:AnalyzeStep): Execution {
  const order = checkGraph(graph)
  const register=registerOf(graph)
  if (register && (order.length!==2 || graph.edges.length!==1 || graph.nodes.some(n=>n.data.recipe || n.data.text)))
    throw Error('Connect the verified register directly to output.')
  let sheet:SheetOutput|undefined
  const values: Record<string, string[]> = Object.create(null)
  for (const id of order) {
    const node = graph.nodes.find((n) => n.id === id)!
    const { skill, text = '' } = node.data
    const parents = graph.edges
      .filter((e) => e.target === id)
      .map((e) => graph.nodes.find((n) => n.id === e.source)!)
    const model = parents.find((n) => n.data.skill === 'model')
    const rows = parents.filter((n) => n !== model).flatMap((n) => values[n.id])
    if(log){
      const source=skill==='apify'?apify:skill==='operation'&&text==='@library'?recordings:
        ['operation','context','textInput','imageInput','documentInput','tableReport'].includes(skill)?context:
        skill==='stt'&&text==='@recordings'?rows:isSource(skill)?[text]:rows
      log.begin(id,skill,source,parents.map(p=>p.id),title(node),text)
    }
    if (skill === 'hitl' && !approved.includes(id)) {
      // A review has input, but no outgoing value until explicitly approved.
      if (rows.length > 500) throw Error('Too many items. Add a limit before review.')
      values[id] = rows
      log?.end([],'waiting')
      return {order: order.slice(0, order.indexOf(id) + 1), values, waiting:id, lines:[]}
    }
    let result = rows
    if (skill === 'tableStep') throw Error('This step requires a verified Factory table plan.')
    if (skill==='operation' && register) {
      sheet=runRegister(register,context)
      result=sheet.rows.map(row=>register.outputs.map(k=>k+' · '+(row[k] === ''?'—':row[k])).join(' | '))
    }
    else if (productTourEnabled && skill==='parse' && text===chatFields) result=rows.map(splitRequest)
    else if (productTourEnabled && skill==='output' && text===chatOutput) sheet=requestSheet(rows,values.input)
    else if (skill === 'apify') result = selectFeed(apify,text||undefined)
    else if (skill==='operation' && text==='@library') result=recordings.map(r=>r.split(' | ')[0])
    else if (skill==='stt' && text==='@recordings') result=previewAi(skill,[],transcribe(rows,recordings).join('\n'))
    else if (skill==='merge' && text==='@rubric') result=scoreCalls(rows)
    else if (skill==='unique' && (text==='@posts'||text==='@calls')) result=verifiedRows(rows,text==='@calls')
    else if (skill==='merge' && (text==='@verify-posts'||text==='@verify-calls')) result=verifiedRows(rows,text==='@verify-calls')
    else if (skill==='merge' && (text==='@pulse'||text==='@call-rank')){
      const verify=parents.find(n=>n.data.text===(text==='@pulse'?'@verify-posts':'@verify-calls'))
      result=rankRows(rows,text==='@call-rank',verify?values[verify.id]:undefined)
    }
    else if ((skill==='documentSummary'||skill==='conversationSummary'||skill==='sentiment') &&
      (text==='@calls'||text==='@posts')) result=annotate(skill,rows)
    else if (skill==='documentSummary'&&node.id==='policy-digest') result=policyDigest(rows,text,policies)
    else if ((skill === 'conversationSummary' || skill === 'documentSummary') && rows.length &&
      rows.every(row => /^(?:Case = [A-Z]+-\d+|[^|]+ · SR-\d+) \|/.test(row))) {
      // Keep task ownership and the source URL attached to each individual case.
      result = rows.flatMap(row => previewAi(skill, [row], text, node.data.channel, policies))
    }
    else if (isAi(skill)) result = previewAi(skill, rows, text, node.data.channel, policies)
    else if (['operation','context','textInput','imageInput','documentInput','tableReport'].includes(skill)) result = context
    else if (isSource(skill))
      result = text
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean)
    else if (skill === 'recipe') result = runRecipe(node.data.recipe!, rows)
    else if (skill === 'parse')
      result = rows.map((r) =>
        r
          .split('|')
          .map((v) => v.trim())
          .join(' | '),
      )
    else if (skill === 'extract') result = rows.map((r) => r.replace(/#/g, '').replace(/\s+/g, ' '))
    else if (skill === 'vision') result = rows.map((r) => r.replace(/^\[image\]\s*/i, ''))
    else if (skill === 'unique') result = distinctLines(rows)
    else if (skill === 'filter') {
      const keys = clean(text)
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
      if (!keys.length) throw Error('Enter at least one keyword.')
      // A title can mention a deadline even when the notice itself is closed.
      const status = parents.length===1 && parents[0].data.skill==='apify' &&
        (parents[0].data.text||'board')==='board' && keys.length===1 && keys[0]==='due this week'
      result = status ? rows.filter(r=>clean(r.split(' | ')[2]??'')===keys[0])
        : rows.filter((r) => keys.some((k) => clean(r).includes(k)))
    } else if (skill === 'limit') {
      if (!/^(?:[1-9]\d?|100)$/.test(text)) throw Error('Choose a limit between 1 and 100.')
      result = rows.slice(0, Number(text))
    } else if (skill === 'analyze') {
      const known = new Set(
        clean(text)
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
      )
      const fresh = rows.filter((r) => !known.has(clean(r).trim()))
      result = fresh
      const format = model?.data.text
      if (format === 'Topics') {
        const groups = new Map<string, number>()
        for (const row of fresh) {
          const topic = row.includes('|') ? row.split('|')[0].trim() : 'General'
          groups.set(topic, (groups.get(topic) ?? 0) + 1)
        }
        result = [...groups].map(([topic, n]) => topic + ' · ' + n + ' items')
      } else if (format === 'Brief') {
        result = fresh.map((r) => r.replace(/\s*\|\s*/, ' — '))
      }
    }
    if (analyze) result=analyze(node,rows,result)
    if (skill === 'analyze' && model?.data.recipe) result = runRecipe(model.data.recipe, result)
    if (node.data.recipe?.base && skill !== 'model') result = runRecipe(node.data.recipe, result)
    if (result.length > 500) throw Error('Too many items. Add a limit before merging.')
    values[id] = result
    log?.end(result)
  }
  return { order, values, lines: values[order[order.length - 1]], ...(sheet?{sheet}:{}) }
}

// Factory, the graph editor and older drafts give approvals different IDs.
// Only the boundary being edited matters. A review further upstream is independent.
export function adjacentReviews(graph:Graph, task:Block):Block[] {
  const final=task.data.skill==='output'
  const neighbors=new Set(graph.edges.filter(e=>(final?e.target:e.source)===task.id)
    .map(e=>final?e.source:e.target))
  return graph.nodes.filter(n=>neighbors.has(n.id)&&n.data.skill==='hitl')
}

export function requireApproval(graph:Graph, source:string):Graph {
  const task=graph.nodes.find(n=>n.id===source)
  if(!task || task.data.skill==='hitl'||task.data.skill==='model') throw Error('Select a task that produces rows.')
  const terminal=task.data.skill==='output'
  const next=graph.edges.filter(e=>terminal?e.target===source:e.source===source)
  // On a partially reviewed fan-in/out, adding a gate across every wire
  // would also double-gate the reviewed branch. Target a single branch instead.
  if(adjacentReviews(graph,task).length)
    throw Error('This task already requires approval.')
  if(graph.nodes.length>=32 || graph.edges.length>=64) throw Error('Use up to 32 skills and 64 connections.')
  const {x,y}=task.position
  // An explicit request to insert a review needs its own column, including
  // when the review precedes the output. Manual additions use addLooseSkill.
  const gate=block('hitl',terminal?x:x+(task.data.skill==='analyze'?260:195),y)
  const nodes=graph.nodes.map(n=>n.position.x < (terminal?x:x+145) ? n :
    {...n,position:{...n.position,x:n.position.x+195}})
  gate.id=(terminal?'final-':'hitl-')+crypto.randomUUID()
  const edges=graph.edges.map(e=>!next.includes(e)?e:terminal?wire(e.source,gate.id):wire(gate.id,e.target))
  edges.push(terminal?wire(gate.id,source):wire(source,gate.id))
  return {nodes:[...nodes,gate],edges}
}

export function removeSkill(graph: Graph, id: string): Graph {
  if(!graph.nodes.some(n=>n.id===id))return graph
  const incoming = graph.edges.filter(
    (e) => e.target === id && graph.nodes.find((n) => n.id === e.source)?.data.skill !== 'model',
  )
  const outgoing = graph.edges.filter((e) => e.source === id)
  const edges = graph.edges.filter((e) => e.source !== id && e.target !== id)
  for (const before of incoming)
    for (const after of outgoing) {
      if (!edges.some((e) => e.source === before.source && e.target === after.target))
        edges.push(wire(before.source, after.target))
    }
  // Leave adjacent skills on the canvas for reconnection, including detached models.
  return {nodes:graph.nodes.filter(n=>n.id!==id),edges}
}

export function addSkill(
  graph: Graph,
  skill: Skill,
  position?: { x: number; y: number },
  text?: string,
  id?: string,
): Graph {
  if (graph.nodes.length >= 32) throw Error('This canvas supports 32 skills.')
  const source = isSource(skill)
  const near =
    graph.nodes.find((n) => n.data.skill === (source ? 'merge' : aiOutput(skill) ? 'output' : 'analyze')) ??
    graph.nodes.find((n) => !source && aiOutput(n.data.skill)) ??
    graph.nodes.find((n) => n.data.skill === 'output')!
  const target = skill === 'model' ? graph.nodes.find((n) => n.data.skill === 'analyze') : near
  const node = block(skill, 0, 0, undefined, text)
  node.id = id ?? skill + '-' + crypto.randomUUID()
  if (!target) {
    if(skill==='model')throw Error('Add an LLM agent before adding a model.')
    node.position=position??{x:0,y:graph.nodes.length?Math.max(...graph.nodes.map(n=>n.position.y))+158:0}
    return {...graph,nodes:[...graph.nodes,node]}
  }
  if (
    skill === 'model' &&
    graph.edges.some(
      (e) => e.target === target.id && graph.nodes.find((n) => n.id === e.source)?.data.skill === 'model',
    )
  ) {
    throw Error('This agent already has a model. Click AI model to change its output style.')
  }
  const { x, y } = target.position
  const lowest = Math.max(...graph.nodes.filter((n) => n.position.x < 150).map((n) => n.position.y), 0)
  node.position = position ?? (source ? { x: 0, y: lowest + 158 } : { x, y })
  const parents = graph.edges.filter(
    (e) => e.target === target.id && graph.nodes.find((n) => n.id === e.source)?.data.skill !== 'model',
  )
  // Two channel actions should receive the same flow result, never each other's draft.
  if (aiOutput(skill)) {
    const sibling = graph.nodes.find(n => aiOutput(n.data.skill) && parents.some(e => e.source === n.id))
    if (sibling) {
      const input = graph.edges.filter(e => e.target === sibling.id)
      const bottom = Math.max(...graph.nodes.map(n => n.position.y))
      node.position = position ?? { x: sibling.position.x, y: bottom + 182 }
      return {
        nodes: [...graph.nodes, node],
        edges: [...graph.edges, ...input.map(e => wire(e.source, node.id)), wire(node.id, target.id)],
      }
    }
  }
  const nodes = graph.nodes.map((n) =>
    !position && !source && n.position.x >= x
      ? { ...n, position: { x: n.position.x + 181, y: n.position.y } }
      : n,
  )
  const edges = graph.edges.map((e) => (!source && parents.includes(e) ? wire(e.source, node.id) : e))
  return { nodes: [...nodes, node], edges: [...edges, wire(node.id, target.id)] }
}

export function insertChoice(graph: Graph, choice: Choice, position?: { x: number; y: number }, id?: string): Graph {
  if (typeof choice === 'string') {
    if (choice === 'model' && !graph.nodes.some(n => n.data.skill === 'analyze')) {
      graph = addSkill(graph, 'analyze', undefined, undefined, id && id + '-analysis')
    }
    return addSkill(graph, choice, position, undefined, id)
  }
  if (!validRecipe(choice)) throw Error('Invalid factory skill.')
  // A model copy replaces the existing model input, preserving its edges and format.
  const model = choice.base === 'model' && graph.nodes.find(n => n.data.skill === 'model')
  if (model) {
    const replacement = { ...model, data: { ...model.data, label: choice.name, recipe: choice } }
    return { ...graph, nodes: [...graph.nodes.filter(n => n !== model), replacement] }
  }
  const next = choice.base ? insertChoice(graph, choice.base, position, id) : addSkill(graph, 'recipe', position, undefined, id)
  const node = next.nodes.at(-1)!
  const first = choice.steps[0]
  if ((choice.base === 'filter' && first?.op === 'keep') || (choice.base === 'limit' && first?.op === 'limit'))
    node.data.text = first.value
  node.data = { ...node.data, label: choice.name, recipe: choice }
  return next
}

export class UnknownGraphEdit extends Error {}
export function promptChange(graph: Graph, value: string): [Graph, string] {
  const key = clean(value.trim())
  if (/\b(hitl|human[ -]in[ -]the[ -]loop|human approval|phe duyet thu cong)\b/.test(key)) {
    const previous = graph.nodes.find(n => n.data.skill === 'hitl')
    if (/^(remove|delete|drop|bo |xoa)/.test(key)) {
      if (!previous) throw Error('That step is not on the canvas.')
      return [removeSkill(graph,previous.id),'Removed the approval step from this draft.']
    }
    const after=key.split(/\b(?:after|sau)\s+/)[1]?.replace(/\s*[.!?]$/,'').trim()
    const task=after && graph.nodes.find(n=>[n.id,n.data.skill,title(n)].some(name=>clean(name.toLowerCase())===after))
    if(after&&!task) throw Error('Choose a task on this canvas for human review.')
    return [task?requireApproval(graph,task.id):insertChoice(graph,'hitl'),'Added Human-in-the-loop. Run the workflow to review the preceding task.']
  }
  const format =
    key === 'show original text' || key === 'hien van ban goc'
      ? 'Original'
      : key === 'group by topic' || key === 'nhom theo chu de'
        ? 'Topics'
        : key === 'use brief format' || key === 'tom tat'
          ? 'Brief'
          : ''
  if (format) {
    if (!graph.nodes.some((n) => n.data.skill === 'model')) throw Error('Add a model to the workflow first.')
    const nodes = graph.nodes.map((n) =>
      n.data.skill === 'model' ? { ...n, data: { ...n.data, text: format } } : n,
    )
    return [
      { ...graph, nodes },
      'Changed the model output to ' + format + '. Run the workflow to see the result.',
    ]
  }
  const source = (
    ['linkedin', 'facebook', 'rss', 'x', 'vision', 'extract', 'unique', 'model', 'analyze'] as Skill[]
  ).find((s) => new RegExp('\\b' + s + '\\b').test(key))
  const remove = /remove|delete|drop|bo |xoa/.test(key)
  const topic = value.match(
    /(?:only|filter(?: by| for)?|keep only|chỉ giữ|lọc)\s+(.+?)(?:\s+(?:posts?|stories|items?|news))?[.!]?$/i,
  )?.[1]
  const limit = key.match(/(?:top|limit(?: to)?|first|toi da)\s+(\d+)/)?.[1]
  const skill =
    remove && /filter|bo loc/.test(key)
      ? 'filter'
      : remove && /limit|gioi han/.test(key)
        ? 'limit'
        : limit
          ? 'limit'
          : topic
            ? 'filter'
            : (source ??
              (/duplicates?|trung lap/.test(key) ? 'unique' : /kimi|qwen|deepseek|ai model/.test(key) ? 'model' : undefined))
  if (!skill) throw new UnknownGraphEdit('Try “Add LinkedIn”, “Keep only robotics”, “Limit to 3” or “Remove filter”.')
  const current = graph.nodes.find((n) => n.data.skill === skill)
  if (remove && (skill !== 'unique' || /\bunique\b/.test(key))) {
    if (!current) throw Error('That step is not on the canvas.')
    return [removeSkill(graph, current.id), 'Removed ' + title(current) + '.']
  }
  const text = limit || topic
  if (limit && (Number(limit) < 1 || Number(limit) > 100)) throw Error('Choose a limit between 1 and 100.')
  if (current && !text) throw Error(title(current) + ' is already connected.')
  const next = current
    ? { ...graph, nodes: graph.nodes.map((n) => (n === current ? { ...n, data: { ...n.data, text } } : n)) }
    : skill === 'model' ? insertChoice(graph, skill) : addSkill(graph, skill, undefined, text)
  return [
    next,
    (current ? 'Updated ' : 'Added ') +
      catalog[skill][0] +
      (text ? ' · ' + text : '') +
      '. Run the workflow to inspect the result.',
  ]
}
