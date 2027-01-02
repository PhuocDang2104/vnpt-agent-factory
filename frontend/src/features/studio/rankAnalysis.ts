import { evaluate, type AnalyzeStep, type Graph } from './pipeline'
import { recorderEnabled } from './deployment'
import { request } from './recorder/flow'
import { readRank } from './ranking'
import { localTenderSource } from './origins'
import { activeProfile, modelNames, modelOptions, skillTask, type ModelKey, type SkillProfile } from './skillTasks'
import type { Bank } from './bank'

type Batch = {model:ModelKey|'sample'; values:string[]}
export type Analysis = Record<string,Batch>
type Job = {task:string; profile:SkillProfile; rows:string[]}
type Sender = (body:Job)=>Promise<Batch>
class Needed {
  constructor(readonly id:string, readonly job:Job, readonly options:ModelKey[]) {}
}

function valid(batch:Batch,job:Job,options:ModelKey[]) {
  return options.includes(batch.model as ModelKey) && (job.profile.model==='auto'||batch.model===job.profile.model)
    && Array.isArray(batch.values) && batch.values.length===job.rows.length
    && batch.values.every(v=>typeof v==='string' && !!v.trim() && v.length<=360 && !/[|<>\r\n]/.test(v)
      && (job.task!=='sentiment'||['Positive','Neutral','Negative'].includes(v)))
}

// Reattach source IDs locally. No model response can supply a score, row key, link or approval.
export function replayAnalysis(saved?:Analysis, prepare=false):AnalyzeStep|undefined {
  if(!saved)return
  const methods=new Set<string>()
  return (node,rows,preview)=>{
    const {skill,text}=node.data
    const task=skillTask(skill,text)?.analysis
    if(!task||!preview.length)return preview
    const ranking=task==='supplier'||task==='coaching'
    const at=ranking ? preview.map(line=>readRank(line)!) : []
    const samples=ranking ? at.map(row=>JSON.stringify(row.type==='call'
      ? {summary:row.summary,tone:row.tone,passed:row.flags,order:['acknowledgement','ownership','deadline','confirmation']}
      : row.mentions.map(m=>({tone:m.tone,summary:m.summary.slice(0,Math.max(10,Math.floor(1450/row.mentions.length)-40))}))))
      : rows.map(row=>row.split(' | ').slice(3,text==='@posts'?4:undefined).join(' | '))
    const profile=activeProfile(skill,text,node.data.profile)!
    const job={task,profile,rows:samples}
    const options=modelOptions(skill,text)
    const batch=Object.hasOwn(saved,node.id)?saved[node.id]:undefined
    if(!batch && prepare) throw new Needed(node.id,job,options)
    if(!batch || (batch.model==='sample' ? profile.model!=='auto' : !valid(batch,job,options)))
      throw Error('Check the skill settings and run again.')
    const model=batch.model==='sample' ? 'Sample rules' : modelNames[batch.model]
    const role=task==='summary'?'Summary':task==='sentiment'?'Sentiment':'Insight'
    methods.add(role+' · '+model)
    if(ranking)return at.map((r,i)=>'Rank · '+JSON.stringify({...r,methods:[...methods],
      ...(batch.model==='sample'?{}:{insight:batch.values[i]})}))
    if(batch.model==='sample')return preview
    return preview.map((line,i)=>[...line.split(' | ').slice(0,2),batch.values[i]].join(' | '))
  }
}

export class AnalysisError extends Error {}
type Input = {graph:Graph; board?:string[]; recordings?:string[]; context?:string[]; policies?:Bank['policies'];
  approved?:string[]; previous?:Analysis}
const send:Sender=job=>request<Batch>('learn/skill-analysis',job,AbortSignal.timeout(27000))

// Resolve only the prefix that can run. Replaying the prefix is pure and never calls a model twice.
export async function prepareAnalysis(input:Input, analyze:Sender=send):Promise<Analysis|undefined> {
  const {graph,board,recordings,context,policies,approved,previous}=input
  if((!recorderEnabled && analyze===send) || !graph.nodes.some(n=>skillTask(n.data.skill,n.data.text)?.analysis))return
  const saved:Analysis=Object.assign(Object.create(null),previous)
  const resolve=replayAnalysis(saved,true)!
  const permitted=new Set([...(board??[]).map(localTenderSource),...(recordings??[])])
  const derived = new Set<string>()
  const collect:AnalyzeStep=(node,rows,preview)=>{
    // Only the public sample board and the session's assigned training calls can enter this route.
    const kind=skillTask(node.data.skill,node.data.text)?.analysis
    if((kind==='summary'||kind==='sentiment'||node.data.text==='@rubric') && rows.some(row=>!permitted.has(localTenderSource(row))))
      throw new AnalysisError('Connect the sample board or training call library.')
    if((kind==='supplier'||kind==='coaching') && (rows.some(row=>!derived.has(row)&&!permitted.has(localTenderSource(row))) ||
      !graph.edges.some(e=>e.target===node.id &&
        graph.nodes.some(n=>n.id===e.source && n.data.skill==='merge' && n.data.text===(kind==='supplier'?'@verify-posts':'@verify-calls')))))
      throw new AnalysisError('Connect the evidence verification step before ranking.')
    const values=resolve(node,rows,preview)
    if(kind==='summary'||kind==='sentiment'||(node.data.skill==='merge' && node.data.text==='@rubric'))
      values.forEach(value=>derived.add(value))
    return values
  }
  for(;;){
    try {
      evaluate(graph,context,policies,approved,board,recordings,undefined,collect)
      return saved
    } catch (e) {
      if(e instanceof AnalysisError)throw e
      if(!(e instanceof Needed))throw new AnalysisError(e instanceof Error ? e.message : 'Check the connected steps.')
      if(Object.keys(saved).length>=12) throw new AnalysisError('Use at most 12 analysis steps per run.')
      const {job,id,options}=e
      try {
        const result=await analyze(job)
        if(!valid(result,job,options))throw Error()
        saved[id]=result
      } catch {
        if(job.profile.model!=='auto')
          throw new AnalysisError(modelNames[job.profile.model]+' could not complete this step. Retry or choose Auto.')
        saved[id]={model:'sample',values:[]}
      }
    }
  }
}
