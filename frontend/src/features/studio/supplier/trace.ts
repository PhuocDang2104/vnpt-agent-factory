import { sourceDocs, systems } from './stepOutput'
import { NodeLog, publishTrace } from '../runtimeTrace'
import { resolveChain } from './flow'
import { supplierId, type Command, type Row, type Tracker } from './types'

// The supplier API returns its committed snapshot. Never re-evaluate a filter, send
// mail or infer a delivery from a draft. A scheduled snapshot arrives via polling.
export function reportSupplier(state:Tracker,command?:Command){
  if(!state.runId||command?.action==='pause'||command?.action==='schedule')return
  const {rows,config,drafts,evidence,phase}=state
  const action=command?.action??'automatic'
  const log=new NodeLog()
  const sheet=(entries:Row[])=>entries.map(({id,supplier,contract,risk,active,days,owner,status,ready,next})=>
    JSON.stringify({id,supplier,contract,risk,active,days,owner,status,ready,next}))
  const declined=action==='decline_step'||action==='reject'
  const result=phase==='stopped'?'REJECTED':phase==='complete'?'COMPLETED':'REVIEW'
  const runtime={agent_id:supplierId,agent_name:'Supplier Status Tracker',agent_version:1,
    run_id:state.runId.replaceAll('-',''),trigger:command?'Canvas' as const:'Scheduled' as const}
  if(action==='preview'||action==='automatic'){
    const joined=evidence?.join
    if(!joined)return
    const sources=Object.entries(systems).filter(([id])=>id!=='mail'||config.mail)
    const inputs:string[]=[],parents:string[]=[]
    for(const [node,system] of sources){
      const docs=sourceDocs(joined,system)
      const values=docs.map(({id,summary})=>id+' · '+summary)
      log.begin(node,'source',docs.map(s=>s.id),[],system)
      log.end(values)
      const op=node==='ariba'&&config.extract?'extract':node==='mail'&&config.mailSummary!==false?'summary':''
      if(op){
        log.begin(op,'supplier',values,[node],op,state.provider)
        log.end(op==='extract'?joined.map(row=>row.id+' · '+row.contract):docs.map(d=>d.summary))
      }
      parents.push(op||node)
      inputs.push(...log.steps.at(-1)!.outputs)
    }
    log.begin('join','supplier',inputs,parents,'Join')
    log.end(sheet(joined))
    let prev='join'
    for(const node of resolveChain(config)){
      if(node==='sheet'||node==='gmail'||node==='send')continue
      const out=evidence?.[node]
      if(!out)continue
      log.begin(node,'supplier',log.steps.at(-1)!.outputs,[prev],node,JSON.stringify(config))
      log.end(sheet(out))
      prev=node
    }
    log.begin('sheet','supplier',log.steps.at(-1)!.outputs,[prev],action)
    log.end(sheet(rows),'waiting')
  }else{
    const snapshot=sheet(rows)
    const draft=drafts.find(d=>d.id===command?.id)
    const values=draft?[draft.id,draft.subject,draft.body]:snapshot
    const deliver=action==='send'
    log.begin(command?.step??(deliver?'send':'review'),deliver?'supplier':'hitl',values,[],action)
    log.end(draft?[draft.id,draft.status]:[phase],declined?'rejected':deliver?'ok':'approved')
    if(!draft&&drafts.length){
      log.begin('gmail','supplier',snapshot,['sheet'],'Draft',String(config.reminderDays))
      log.end(drafts.map(d=>JSON.stringify({id:d.id,subject:d.subject,body:d.body,status:d.status})),'waiting')
    }
  }
  // Network timing does not measure the duration of remote operators.
  log.steps.forEach(step=>{step.duration_us=0})
  publishTrace({runtime,origin:'supplier',status:result,private:false,steps:log.steps,
    decision:declined?'rejected':action==='preview'||action==='automatic'?'':'approved'})
}
