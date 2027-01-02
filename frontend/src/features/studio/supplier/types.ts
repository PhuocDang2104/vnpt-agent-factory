import { allDays } from '../scheduleDays'

// Public Studio contract. Only the server advances a run. No external delivery.
export const supplierId = 'acb-supplier'
export const processors = ['active','waiting','oldest','byName','dedupe','top3'] as const
export type Processor = typeof processors[number]
export type Removable='ariba'|'risk'|'suppliers'|'join'|'filter'|'sheet'|'mail'|'gmail'|'send'
export type ReviewStep = Processor| 'ariba'|'risk'|'suppliers'|'mail'|'extract'|'summary'|'join'|'filter'
export type NodeId = ReviewStep|'sheet'|'gmail'|'send'
export type Link = [NodeId,NodeId]
export type Config = {
  profiles?: Partial<Record<'summary'|'extract', import('../skillPresets').SkillProfile>>
  minDays:number; limit:number; activeOnly:boolean; owner:string; readyOnly:boolean
  reminderDays:number; language:'en'|'vi'; hour:number; sort:'age'|'supplier'
  removed?:Removable[]; tools?:Processor[]; wires?:Link[]|null; verifySend?:boolean; reviewDraft?:boolean; reviewSheet?:boolean
  mail:boolean; extract:boolean; gmail:boolean; minute?:number; scheduleDays?:number[]; checks?:ReviewStep[]; mailSummary?:boolean
}
export const defaults:Config = {minDays:0,limit:50,activeOnly:false,owner:'',readyOnly:false,reminderDays:7,language:'en',hour:8,sort:'age',mail:true,extract:true,gmail:true,minute:0,scheduleDays:allDays,removed:[],tools:[],wires:null,verifySend:false,reviewDraft:true,reviewSheet:true,checks:[],mailSummary:true}
export type Source = {system:string; id:string; url:string; summary:string}
export type Row = {
  id:string; supplier:string; contract:string; risk:string; active:boolean; days:number; owner:string
  status:string; ready:boolean; next:string; sources:Source[]
}
export type Draft = {id:string; released?:boolean; to:string; subject:string; body:string; status:'pending'|'approved'|'sent'|'rejected'}
export type Tracker = {
  revision:number; runId:string; phase:'idle'|'preview'|'checkpoint'|'review'|'drafts'|'complete'|'stopped'
  evidence?:Partial<Record<ReviewStep,Row[]>>
  scheduleTime?:string; scheduleDays?:number[]; holding?:ReviewStep|null; accepted?:ReviewStep[]
  config:Config; scheduled:boolean; rows:Row[]; drafts:Draft[]; at:number; provider:string
}
export type Command = {
  action:'preview'|'run'|'review'|'approve'|'release'|'reject'|'send'|'schedule'|'pause'|'accept_step'|'decline_step'
  time?:string; scheduleDays?:number[]; step?:ReviewStep
  config?:Config; id?:string; body?:string
}
export type ReviewId = `hitl-${NodeId}` | `hitl-free-${number}`
export type CanvasId = NodeId | ReviewId
export type NodePositions = Partial<Record<CanvasId,{x:number;y:number}>>
