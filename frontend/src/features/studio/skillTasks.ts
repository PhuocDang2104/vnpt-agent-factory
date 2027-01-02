import type { Skill } from './pipeline'

export const modelNames = {
  'qwen-plus': 'Qwen 3.7 Plus',
  'qwen-flash': 'Qwen 3.8 Flash',
  'qwen-asr': 'Qwen ASR Flash',
  'qwen-tts': 'Qwen TTS Flash',
  'kimi-pro': 'Kimi K3.1 Pro',
  'nemotron-super': 'NVIDIA Nemotron 3 Super',
}
export type ModelKey = keyof typeof modelNames
export type SkillProfile = { model: ModelKey | 'auto'; prompt: string }
const options = {
  reasoning:['qwen-plus','kimi-pro'],
  decision:['qwen-flash','nemotron-super'],
  vision:['qwen-flash','qwen-plus'],
  transcription:['qwen-asr'],
  synthesis:['qwen-tts'],
} as const
export const labels = {
  reasoning:['Reasoning','Suy luận'], decision:['Decision','Phân loại'],
  vision:['Vision & OCR','Thị giác và OCR'], transcription:['Speech recognition','Nhận dạng giọng nói'],
  synthesis:['Speech synthesis','Tổng hợp giọng nói'],
}

type Task = {kind:keyof typeof options; prompt:string; analysis?:'summary'|'sentiment'|'supplier'|'coaching'}
const reasoning = (prompt:string):Task => ({kind:'reasoning',prompt})
const vision = (prompt:string):Task => ({kind:'vision',prompt})
const defaults:Partial<Record<Skill, Task>> = {
  stt:{kind:'transcription',prompt:'Transcribe each speaker in order. Preserve names, reference numbers and dates. Mark inaudible speech.'},
  tts:{kind:'synthesis',prompt:'Read the supplied text in a clear, measured voice. Pause between items and pronounce reference numbers digit by digit.'},
  vision:vision('Describe the visible image and read its caption. Flag unclear details and keep the source reference.'),
  ocr:vision('Transcribe visible text in reading order. Preserve line breaks, numbers and punctuation. Mark unreadable fields.'),
  imageInput:vision('Read the visible fields in each image. Preserve amounts and dates exactly and flag unclear values.'),
  documentInput:vision('Read each page in order. Keep headings, table rows and source page references together.'),
  model:reasoning('Prepare a concise brief from the input rows, following the selected output format. Keep source references.'),
  analyze:reasoning('Compare each story with the reading history. Keep new developments and group related items by topic.'),
  tableReport:reasoning('Build a table using the requested columns. Keep one row per record and cite the source for each field.'),
  conversationSummary:reasoning('Summarize the request, agreed actions, owner and deadline. Flag unresolved questions and preserve case IDs.'),
  documentSummary:reasoning('Summarize the main findings, obligations and deadlines. Cite the supplied evidence and flag missing information.'),
  informationExtraction:reasoning('Extract reference IDs, parties and dates from each record. Preserve the original values and flag missing fields.'),
  sentiment:{kind:'decision',prompt:'Classify each message as Positive, Neutral or Negative. Account for negation and mixed language. Use Neutral for ambiguous evidence.'},
  smartbotRag:reasoning('Answer the question using only the retrieved passages. Cite each source and identify any missing evidence.'),
  smartbotReply:reasoning('Draft a concise reply grounded in the incoming message. Flag unresolved requests for review. Do not send it.'),
  smartbotNotify:reasoning('Draft a team update with the result, owner and next action. Omit sensitive details and leave delivery for review.'),
}
export function skillTask(skill?:Skill, mode?:string):Task|undefined {
  if(!skill)return
  if(skill==='merge'){
    if(mode==='@pulse')return {kind:'decision', analysis:'supplier',
      prompt:'Explain the sentiment behind each supplier’s rank. Cite a specific issue or strength. Flag mixed or limited evidence. Do not recommend a purchase.'}
    if(mode==='@call-rank')return {kind:'decision', analysis:'coaching',
      prompt:'Give one practical coaching tip for the first missed check. If all four passed, identify a strength. Keep the score unchanged.'}
  }
  if(mode==='@posts'||mode==='@calls'){
    const calls=mode==='@calls'
    if(skill==='sentiment')return {kind:'decision',analysis:'sentiment',prompt:calls
      ? 'Classify the caller’s tone as Positive, Neutral or Negative. Separate frustration about an issue from the quality of the agent’s response.'
      : 'Classify the author’s sentiment toward the supplier as Positive, Neutral or Negative. Resolve negation and use Neutral for mixed or unclear opinions.'}
    if(skill==='documentSummary'||skill==='conversationSummary')return {kind:'reasoning',analysis:'summary',prompt:calls
      ? 'Summarize each call in one sentence. Include the issue, the promised next step and any deadline stated by the agent.'
      : 'Summarize each post in one sentence. Keep the specific product or service, the reported experience and any unresolved issue.'}
  }
  return defaults[skill]
}
export function modelOptions(skill?:Skill,mode?:string): ModelKey[] {
  const task=skillTask(skill,mode)
  return task ? [...options[task.kind]] : []
}

// Presets created before task-specific routing used one pool for text models.
export function upgradeProfile(skill?:Skill,mode?:string,saved?:SkillProfile) {
  if(!saved || saved.model==='auto'||!['qwen-plus','kimi-pro','qwen-flash','nemotron-super'].includes(saved.model))return saved
  const kind=skillTask(skill,mode)?.kind
  if((kind==='reasoning'||kind==='decision') && !modelOptions(skill,mode).includes(saved.model))
    return {...saved,model:'auto' as const}
  return saved
}

export function activeProfile(skill?:Skill,mode?:string,saved?:SkillProfile):SkillProfile|undefined {
  const task=skillTask(skill,mode)
  if(!task)return
  const model = saved && saved.model!=='auto' && modelOptions(skill,mode).includes(saved.model) ? saved.model : 'auto'
  return {model,prompt:saved?.prompt?.trim() ? saved.prompt : task.prompt}
}
