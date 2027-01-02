import { clean } from './composer'
import { maskLocal } from './supplier/privacy'
import { reports, reportFor } from './bank'
import { defaultWorkflow, initialRecord, type Desk, type RecordState } from './operations'
import { isSource, type Block, type Graph } from './pipeline'
import { builtInLabel, sessionTitle } from './presets'
import { skillName, skillSummary } from './skillCatalog'
import type { Job } from './enterprise'

export type AgentView = {desk: Desk; record?: RecordState; graph?: Graph; version?: number} | {job: Job}

export function guideQuestion(prompt: string) {
  const q = clean(prompt).trim().replace(/[?!.]+$/, '')
  // A question must never be interpreted as "add RSS", "limit" or another edit.
  if (/^(?:please |hay )?(?:create|build|add|remove|delete|switch|change|update|tao|them|xoa|doi|sua)\b/.test(q)) return false
  if (/^(?:(?:can|could|would) you |please |hay |ban co the )?(?:please )?(?:explain|describe|walk me through|tell me about|giai thich|mo ta|dien giai)\b/.test(q))
    return /\b(agent|workflow|worker|flow|it|this|steps?|node|skills?|inputs?|outputs?|formula|quy trinh|cac buoc|cong thuc|dau vao|dau ra|tac tu|cach (chay|hoat dong))\b/.test(q) || /^(explain|giai thich)$/.test(q)
  return /^(?:what (?:does|is|are|can)|how (?:does|do|is)|which|why does|show|draw|list|give me|can you show|cho (?:toi|minh)|hien thi|ve|liet ke)\b.*\b(?:this agent|this workflow|this worker|it|inputs?|outputs?|this do|steps?|skills?|nodes?|diagram|flowchart|formula|agent nay|quy trinh|dau vao|dau ra|so do|cong thuc)\b/.test(q)
    || /^(?:agent|workflow|worker|quy trinh|tac tu)(?: nay)? (?:lam gi|la gi|hoat dong|co the|chay nhu|dung de|co nhung|dung nhung)/.test(q)
    || /^(?:inputs?|outputs?|diagram|flowchart|formula|so do|cong thuc|dau vao|dau ra|cac buoc)(?: (?:la gi|cua .+))?$/.test(q)
}

// All interpolated values are labels, never diagram syntax, HTML or source contents.
const literal = (s: string) => s.replace(/\s+/g,' ').replace(/[\\`*_~|[\]<>$&]/g, '\\$&')
const label = (node: Block, vi: boolean) => node.data.label
  ? builtInLabel(node.data.label, vi && !node.data.recipe) : skillName(node.data.skill, vi)

type Step = {id: string; name: string; detail: string}
type Edge = {source: string; target: string}

function drawing(nodes: Step[], edges: Edge[]) {
  const ids = new Map(nodes.map((n,i) => [n.id, 'n' + i]))
  const lines = nodes.map(n => ids.get(n.id) + '("' +
    n.name.replace(/[^\p{L}\p{M}\p{N} .·/-]/gu,' ').slice(0,42) + '")')
  for (const e of edges) if (ids.has(e.source) && ids.has(e.target))
    lines.push(ids.get(e.source) + ' --> ' + ids.get(e.target))
  return ['```mermaid', 'flowchart TD', ...lines, '```'].join('\n')
}

function grid(head: [string,string], rows: string[][]) {
  return [head, ['---','---'], ...rows].map(r => '| ' + r.map(literal).join(' | ') + ' |').join('\n')
}

const calculations = {
  Sum: '\\sum_{i=1}^{n} x_i', Product: '\\prod_{i=1}^{n} x_i',
  Difference: 'x_1 - \\sum_{i=2}^{n} x_i', Average: '\\frac{1}{n}\\sum_{i=1}^{n} x_i',
  Percentage: '\\frac{x_1}{x_2}\\times 100\\%',
}

// A new or edited canvas may not yet have a saved graph. Send the visible
// labels and topology, never node text, recipe bodies, records or results.
export function canvasOutline(view:AgentView|undefined, deskId:string, vi:boolean, proactive=false) {
  if (!view || !('desk' in view) || view.desk.id!==deskId) return
  const {nodes,edges,purpose,source,output}=describeView(view,vi)
  const ids=new Map(nodes.slice(0,40).map((node,i)=>[node.id,i+1]))
  const label=(value:string)=>maskLocal(value).slice(0,240)
  const blocks=(view.graph??view.record?.workflow)?.nodes.filter(n=>ids.has(n.id))??[]
  const rules=blocks.find(n=>n.data.skill==='tableReport')?.data.reportRules
  const operators=Object.fromEntries(blocks.filter(n=>n.data.recipe).map(n=>
    [n.id,n.data.recipe!.steps.map(rule=>rule.op)]))
  const typed=blocks.filter(n=>n.data.text?.startsWith('@')||
    n.data.skill==='apify'&&n.data.text&&n.data.text!=='board').map(n=>n.id)
  return {
    purpose:label(purpose),source:label(source),output:label(output),
    ...(rules?.length?{reportRules:rules}:{}),
    ...(proactive?{ids:[...ids.keys()],skills:nodes.slice(0,40).map(n=>n.skill),
      ...(typed.length?{typed}:{}),...(Object.keys(operators).length?{operators}:{})}:{}),
    steps:nodes.slice(0,40).map(node=>maskLocal(node.name).slice(0,80)),
    links:edges.filter(e=>ids.has(e.source)&&ids.has(e.target)).slice(0,64)
      .map(e=>[ids.get(e.source)!,ids.get(e.target)!]),
  }
}

export function describeView(view: AgentView, vi: boolean) {
  const t = (vn: string, en: string) => vi ? vn : en
  if ('job' in view) {
    const {job} = view
    const nodes = (job.workflow?.nodes ?? []).map(n => ({id:n.id, name:n.skill, skill:n.skill, detail:n.id}))
    return {
      name: job.title, purpose: String(job.persona.goal ?? job.title), nodes, edges: job.workflow?.edges ?? [],
      source: nodes.filter(n => !job.workflow?.edges.some(e => e.target===n.id)).map(n=>n.name).join(', '),
      output: nodes.filter(n => !job.workflow?.edges.some(e => e.source===n.id)).map(n=>n.name).join(', '),
      note: job.phase + ' · v' + job.version, formula: '', meaning: '',
    }
  }
  const {desk, version = desk.version} = view
  const rev = desk.session.versions[version - 1] ?? desk.session.versions.at(-1)!
  const record = view.record ?? initialRecord(desk)
  const graph = view.graph ?? record.workflow ?? defaultWorkflow(desk, record)
  const {action} = record.settings
  const hasOperation = graph.nodes.some(n => n.data.skill === 'operation')
  const report = hasOperation && desk.bank && action === 'report' && reportFor(desk.session.versions[0].request)
  const policy = report && desk.bank?.policies.find(p => p.code === reports[report][0])
  const sources = graph.nodes.filter(n => isSource(n.data.skill) && n.data.skill !== 'model' && n.data.text!=='@recordings')
  const outputs = graph.nodes.filter(n=>n.data.skill === 'output')
  const nodes = graph.nodes.map(n => {
    const {skill, text, recipe} = n.data
    const name = skill==='apify' ? 'Apify · '+(text||'board') : label(n,vi)
    const detail = skill === 'tableStep' ? text??name
      : skill === 'operation' ? t('Lấy kết quả tác vụ tại bàn.', 'Read the task result for this desk.')
      : skill === 'output' ? t('Trả về các dòng đã xử lý.', 'Return the processed rows.')
      : skill === 'context' ? t('Đọc nhiệm vụ hiện tại.', 'Read the current assignment.')
      : skill === 'recipe' ? recipe ? skillSummary(recipe, vi) : name
      : skill === 'limit' ? t('Giữ tối đa ', 'Keep up to ') + text + t(' dòng.', ' rows.')
      : skill === 'filter' ? t('Lọc theo ', 'Match ') + text : skillSummary(skill, vi)
    return {id:n.id, name, skill, detail}
  })
  const names = (items:Block[]) => items.map(n=>label(n,vi)).join(', ')
  let source = names(sources)
  let purpose = t('Xử lý dữ liệu từ các nguồn đã nối trên Canvas.', 'Process the connected inputs on the canvas.')
  let note = ''
  let formula = ''
  let meaning = ''
  if(graph.nodes.some(n=>n.data.text==='@pulse')){
    purpose=t('Xếp hạng cảm xúc về nhà cung cấp từ bài đăng mô phỏng. Không quyết định mua sắm.',
      'Rank suppliers using sample posts. Score = 50 + 50 × (positive − negative) / (mentions + 2). No procurement decision.')
    source=nodes.filter(n=>n.name.startsWith('Apify')).map(n=>n.name).join(', ')
  }else if(graph.nodes.some(n=>n.data.text==='@call-rank')){
    purpose=t('Chấm cách xử lý cuộc gọi theo 4 dấu hiệu. Cảm xúc không tính điểm.',
      'Score my training calls. 25 points each for acknowledgement, ownership, deadline and confirmation. Tone does not affect scoring.')
    source=t('Kho bản ghi âm cá nhân mô phỏng','My synthetic call library, transcript via AI preview')
  }else if(rev.policy){
    purpose=t('Tổng hợp chính sách theo phạm vi đã xác nhận thành tài liệu HTML có nguồn đối chiếu.',
      'Summarise the confirmed policy scope as an HTML document with links to the original sources.')
    source='SPD Bank · '+rev.policy.codes.join(', ')
    note=t('Chỉ đọc tài liệu được cấp quyền. Chọn Chạy để mở tệp hoặc tải lại từ Hoạt động.',
      'Only authorised records are read. Select Run to open the file or reopen it in Activity.')
  } else if (hasOperation && action === 'sourcing') {
    purpose = t('Kiểm tra từng đề nghị mua sắm và chuyển các ngoại lệ cho kiểm soát viên rà soát.',
      'Checks purchase requests and flags exceptions for an independent reviewer.')
    source = t('Đề nghị, báo giá, hợp đồng, đơn mua, biên nhận và hóa đơn.',
      'Requests, quotes, contracts, purchase orders, goods receipts and invoices.')
    note = t('MS-01 kiểm tra ngân sách và báo giá. NCC-02 kiểm tra nhà cung cấp. KS-03 tách người lập và duyệt. DC-04 đối chiếu chứng từ.',
      'MS-01 checks budgets and quotes. NCC-02 verifies suppliers. KS-03 separates maker and checker. DC-04 matches the order, receipt and invoice.')
    formula = 'N_{\\min}=\\begin{cases}1 & A < 10^8 \\\\ 3 & A \\ge 10^8\\end{cases}'
    meaning = t('A là giá trị mua bằng VND. N là số nhà cung cấp khác nhau tối thiểu có báo giá còn hạn.',
      'A is the request amount in VND. N counts the minimum distinct suppliers with valid quotes.')
  } else if (hasOperation && action === 'banking') {
    purpose = t('Chọn tin ngân hàng, tài chính và mua sắm từ nguồn được duyệt, lọc trùng và ghi nguồn.',
      'Filters approved feeds for banking, finance and procurement news, removes duplicates and cites sources.')
    formula = '0 \\leq N_{brief} \\leq N_{feed}'
    meaning = t('Số tin còn lại sau khi lọc và loại trùng không vượt quá số tin đầu vào.',
      'Filtering and deduplication leave at most one story per input headline.')
  } else if (hasOperation && action === 'signals') {
    purpose = t('Theo dõi Agentic AI, LLM, RAG và MCP. Đánh dấu thông tin mạng xã hội cần xác minh.',
      'Tracks agentic AI, LLMs, RAG and MCP. Flags social posts for verification.')
  } else if (policy) {
    purpose = t(policy.title,policy.en) + ' · ' + policy.code
    note = t(policy.rule,policy.english)
    if (report === 'cash') {
      formula = 'B_{end} = B_{start} + L - W'
      meaning = t('Tồn cuối dự kiến bằng tồn đầu cộng tiền tiếp quỹ, trừ tiền máy chi.',
        'Expected closing cash equals opening cash plus loads minus withdrawals.')
    }
    if (report === 'journal') {
      formula = 'D_{net} = D - R'
      meaning = t('Ghi nợ ròng bằng tổng ghi nợ trừ tiền hoàn.', 'Net debit equals debits minus refunds.')
    }
  } else if (hasOperation && action === 'report') {
    purpose = t('Tổng hợp bản ghi đã lưu trong trình duyệt, tính tổng các cột số và đếm theo trạng thái.',
      'Summarizes browser records, totals numeric fields and counts entries by status.')
    source = rev.spec.fields.map(f=>f.name).join(', ')
    if (rev.spec.layout === 'Calculator') {
      formula = calculations[rev.spec.formula]
      meaning = t('Các biến theo thứ tự cột số trong công cụ.', 'Variables follow the numeric field order in the tool.')
    }
  } else if (hasOperation && action === 'package') {
    purpose = t('Đóng gói công cụ HTML ngoại tuyến và liệt kê nội dung.', 'Packages an offline HTML tool and lists its contents.')
  } else if (hasOperation && action === 'summary') {
    purpose = t('Gom các dòng theo chủ đề và đếm số mục.', 'Groups rows by topic and counts entries.')
  } else if (hasOperation && action === 'digest') {
    purpose = t('Lọc tin theo từ khóa và chỉ giữ tin chưa gặp.', 'Filters headlines by keyword and retains unseen stories.')
  } else if (graph.nodes.some(n=>n.data.skill==='analyze')) {
    purpose = t('So sánh tin đầu vào với các mục đã biết và giữ lại tin mới cho bản tin.',
      'Compares incoming stories against known items and keeps new ones for a brief.')
  }
  const extra = graph.nodes.filter(n=>['filter','limit','recipe'].includes(n.data.skill))
  const constraints = extra.map(n=>nodes.find(step=>step.id===n.id)?.detail).join(' ')
  if (constraints) note = [note,constraints].filter(Boolean).join(' ')
  const output = names(outputs)
  return {name: sessionTitle(desk.session,vi,rev), purpose, nodes, edges:graph.edges, source, output, note, formula, meaning}
}

export function agentGuide(prompt: string, view: AgentView | undefined, vi: boolean) {
  if (!guideQuestion(prompt)) return
  const q = clean(prompt)
  if (/\b(explain|what does|how does|describe|this agent|show me)\b/.test(q)) vi = false
  if (/\b(giai thich|mo ta|so do|cong thuc|agent nay|hoat dong|dau vao|dau ra)\b/.test(q)) vi = true
  const t = (vn: string, en: string) => vi ? vn : en
  if (!view) return t('Mở một agent trong **Agents** rồi hỏi lại để mình giải thích đúng workflow.',
    'Open an agent in **Agents** first so I can explain its workflow.')
  const {name,purpose,nodes,edges,source,output,note,formula,meaning} = describeView(view,vi)
  const parts = ['### ' + literal(name)]
  if (!nodes.length) return parts[0] + '\n\n' + t('Chưa có workflow để giải thích.', 'There is no workflow to explain yet.')
  const diagram = drawing(nodes,edges)
  const math = formula && '$$\n' + formula + '\n$$\n\n' + meaning
  if (/\b(formula|cong thuc|latex)\b/.test(q))
    parts.push(math || note || t('Workflow này không có công thức số học riêng.', 'This workflow has no separate numerical formula.'))
  else if (/\b(diagram|so do|flowchart)\b/.test(q)) parts.push(diagram)
  else if (/\b(steps|nodes|skills|table|cac buoc|tung buoc|bang|cac node)\b/.test(q))
    parts.push(grid([t('Bước','Step'),t('Vai trò','What it does')], nodes.map(n=>[n.name,n.detail])))
  else {
    parts.push(literal(purpose), grid([t('Luồng','Stage'),t('Nội dung','Details')], [
      [t('Đầu vào','Input'), source || t('Chưa nối nguồn','No input connected')],
      [t('Đầu ra','Output'), output || t('Chưa nối đầu ra','No output connected')],
    ]))
    if (note) parts.push(literal(note))
    if (math) parts.push(math)
    parts.push(diagram)
  }
  return parts.join('\n\n')
}
