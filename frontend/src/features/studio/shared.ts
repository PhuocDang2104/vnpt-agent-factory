import { mortgageId, type Mortgage, type MortgageAction } from './mortgage/workflow'
import { reportSupplier } from './supplier/trace'
import { employeeSession, forgetSession, staff, suggestionsKey } from './employee'
import type { Session } from './factory'
import type { canvasOutline } from './agentGuide'
import type { Receipt, Registry } from './operations'
import { defaults, supplierId, type Tracker, type Command, type NodePositions, type Config } from './supplier/types'
import { reconcileReceipt, type Proposal, type ProposalReply, type SaveResult } from './supplier/verifiedEdits'

type Items = Record<string, unknown>
type Snapshot = { version: number; items: Items; history: Record<string, Receipt[]>; editVersion?: number }
export type Outcome = {
  kind: 'proposed'|'intent_only'|'unsupported'|'policy_denied'|'needs_input'|'conflict'|
    'skipped'|'transient_error'|'no_change'|'stale'
  reasonCode: string
  nextAction: string
  retryable: boolean
  field?: string
  anchor?: string
  traceId?: string
}
type TrackerField = 'minDays'|'limit'|'activeOnly'|'readyOnly'|'sort'|'reminderDays'|'language'
export type ParameterEdit = { [K in TrackerField]: {target:K; value:Config[K]} }[TrackerField]
export type RunEntry = { desk: string; receipt: Receipt }
export const rowsKey = (desk: string, version: number) => 'rows:'+desk+':'+version
type Patch = { items: Items; runs: RunEntry[] }
type Listener = (changed: Set<string>) => void
type Status = 'saved' | 'saving' | 'offline' | 'conflict' | 'rejected' | 'expired'
const path = '/api/v1/studio/'
const headers = { 'X-Atoms-Client': 'studio', 'Content-Type': 'application/json' }

export async function signIn(username: string, password: string) {
  const res = await fetch(path+'login', {
    method: 'POST', headers, body: JSON.stringify({username,password}), signal: AbortSignal.timeout(10000),
  })
  if (res.status === 401) return false
  if (!res.ok) throw Error('Sign in failed')
  return true
}

// Undefined means this deployment does not offer Google sign-in.
export async function googleChallenge() {
  const res = await fetch(path+'google', {headers, cache:'no-store', signal: AbortSignal.timeout(10000)})
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) return
  return await res.json() as {clientId:string; nonce:string}
}

export async function googleSignIn(credential: string) {
  const res = await fetch(path+'google', {
    method:'POST', headers, body:JSON.stringify({credential}), signal:AbortSignal.timeout(15000),
  })
  if (!res.ok) throw Error('Google sign-in failed')
  return await res.json() as {username:string; name:string}
}

function canonical(value: unknown) {
  return JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k,v[k]])) : v)
}
export function equal(a: unknown, b: unknown) {
  return a === b || canonical(a) === canonical(b)
}

function apply(state: Snapshot, patch: Patch): Snapshot {
  const history = {...state.history}
  for (const {desk,receipt} of patch.runs)
    history[desk] = [receipt, ...(history[desk] ?? [])].slice(0,15)
  return {...state, items:{...state.items, ...patch.items}, history}
}

class ApiError extends Error {
  constructor(readonly code: number) { super('Studio request failed') }
}

type TrackerDraft = { supplierConfig:Config; supplierPositions:NodePositions }
type Pending = Patch & { id: string; resolve: (ok: boolean) => void; done: Promise<boolean> }

// Never mix an account snapshot with localStorage. Only unsent edits are optimistic.
// Polls and commits share one queue. A lost response retries the same mutation ID.
export class AccountStore {
  private base: Snapshot = {version:-1, items:{}, history:{}}
  private staged = this.base
  private pending: Pending[] = []
  private listeners = new Set<Listener>()
  private busy = false
  private unverifiedTracker = false
  // Per-tab stacks contain only editable data. A drop or deletion can affect
  // both topology and coordinates and must be reversible in a single mutation.
  private past:TrackerDraft[]=[]
  private future:TrackerDraft[]=[]
  get trackerUndo(){return this.past.length}
  get trackerRedo(){return this.future.length}
  private trackerDraft(): TrackerDraft {
    return {supplierConfig:this.read<Config>('supplierConfig')??defaults,
      supplierPositions:this.read<NodePositions>('supplierPositions')??{}}
  }
  canUndoTracker(config:Config){
    const prior=this.past.at(-1)
    return !!prior&&equal(prior.supplierConfig,config)
  }
  travelTracker(redo:boolean) {
    const from=redo?this.future:this.past
    const dest=redo?this.past:this.future
    const phase=this.read<Tracker>('tracker')?.phase
    if(!from.length || this.state==='expired'||this.read('deleted:'+supplierId)||
      (phase&&['checkpoint','review','drafts'].includes(phase)))return false
    dest.push(this.trackerDraft())
    void this.enqueue(from.pop()!,[],true)
    return true
  }
  private timer = 0
  private state: Status = 'saved'
  constructor(private username: string) {}
  get status() { return this.state }
  private notify(keys = new Set<string>()) {
    // Keyed notifications indicate a remote replacement or a rejected write.
    if(keys.has('supplierConfig')||keys.has('supplierPositions')||keys.has('deleted:'+supplierId)){
      this.past=[]
      this.future=[]
    }
    for (const fn of this.listeners) fn(keys)
  }
  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => { this.listeners.delete(fn) }
  }
  read<T>(key: string) { return this.staged.items[key] as T | undefined }
  sessions() {
    return Object.entries(this.staged.items).filter(([key]) => key.startsWith('session:'))
      .map(([,value]) => value as Session)
      .sort((a,b) => (b.messages.at(-1)?.time ?? 0) - (a.messages.at(-1)?.time ?? 0))
  }
  registry(): Registry {
    const records: Registry = {}
    for (const [key,value] of Object.entries(this.base.items)) {
      if (!key.startsWith('desk:')) continue
      const id = key.slice(5)
      records[id] = {...value as Registry[string], history:this.base.history[id] ?? []}
    }
    for (const id of [supplierId,mortgageId]) {
      const history = this.base.history[id]
      if (history && !records[id]) records[id] = {
      edit:0, history, due:0, seen:[],
      settings:{action:'report',keywords:'',source:'',next:'',frequency:'off',clock:'08:00'},
      }
    }
    return records
  }
  get revision(){ return this.base.version }
  get verifiedEdits(){ return this.base.editVersion === 2 }
  // Ephemeral per login. Turning off background suggestions never grants write permissions.
  private paused = false
  get trackerSuggestions(){
    try{return sessionStorage.getItem(suggestionsKey(this.username))!=='off'}
    catch{return !this.paused}
  }
  set trackerSuggestions(value:boolean){
    this.paused=!value
    try{sessionStorage.setItem(suggestionsKey(this.username),value?'on':'off')}
    catch{ /* Storage can be unavailable. Keep the in-memory switch working. */ }
  }
  get trackerNeedsRefresh(){return this.unverifiedTracker}
  async deleteDesk(desk:string,base:number) {
    // Opening a dialog can coincide with a background refresh. Wait for it,
    // but only delete the exact revision the user confirmed.
    for(let i=0;this.busy && !this.pending.length && i<25;i++)
      await new Promise(resolve=>window.setTimeout(resolve,40))
    if (this.pending.length || this.busy || this.state!=='saved'||base!==this.base.version) return false
    this.busy=true
    this.state='saving'
    this.notify()
    try {
      const body=JSON.stringify({base,id:crypto.randomUUID(),items:{},deleteDesk:desk})
      await this.request('workspace','PUT',body)
      await this.fetchState()
      return this.read('deleted:'+desk)===true
    } catch {
      // A lost acknowledgment can still mean the server committed the deletion.
      try { await this.fetchState() } catch { return false }
      return this.read('deleted:'+desk)===true
    } finally {
      this.busy=false
      this.state=this.pending.length?'saving':'saved'
      this.notify()
      if(this.pending.length)this.refresh()
    }
  }
  async assist(desk:string,prompt:string,lang:'en'|'vi',mode:'ask'|'scope'|'suggest'|'discover',canvas?:ReturnType<typeof canvasOutline>,
    partner?:{focus:string;signal:AbortSignal}, formEdits?:ParameterEdit[]) {
    // The model reads the previous turns from this account's committed thread.
    if(mode==='discover') {
      const writes=this.pending.filter(p=>Object.hasOwn(p.items,'session:'+desk))
      if((await Promise.all(writes.map(p=>p.done))).includes(false))throw Error('sync')
    }
    const editing = this.verifiedEdits && (mode==='ask'||mode==='suggest') && (desk===supplierId||!!canvas)
    if(editing && this.pending.length && !(await this.waitForWrites()))throw Error('sync')
    return this.request('assist','POST',JSON.stringify({desk,prompt,lang,mode,canvas,formEdits,
      ...(editing?{editVersion:2,baseRevision:this.revision}:{}),
      ...(editing&&desk===supplierId&&!this.trackerSuggestions?{proactive:false}:
        partner?{proactive:true,focus:partner.focus}:{})}),partner?.signal) as Promise<ProposalReply & {
      reply?:string|null; reason?:string; model?:string; edits?:import('./canvasEdits').Edit[]; codes?:string[]; depth?:'brief'|'detail'|'checklist'|null
      outcome?:Outcome; parameterEdits?:ParameterEdit[]; catalogVersion?:string
      clarification?:import('./canvasEdits').Edit
      requirement?:import('./intent').RevisionRequest
      reportRules?:import('./inputReport').ReportRule[]
      intake?:import('./policyBrief').Intake
    }>
  }
  async confirmTracker(proposal:Proposal):Promise<SaveResult>{
    // Never optimistically apply an executable edit or rebase it after a conflict.
    for(let i=0;this.busy&&!this.pending.length&&i<25;i++)
      await new Promise(resolve=>window.setTimeout(resolve,40))
    if(this.pending.length||this.busy||this.state!=='saved'||!this.verifiedEdits||this.unverifiedTracker||
      proposal.baseRevision!==this.revision)return 'stale'
    this.busy=true
    this.state='saving'
    this.notify()
    const body=JSON.stringify({id:proposal.id,base:proposal.baseRevision,items:{},
      editVersion:2,proposalRef:proposal.proposalRef})
    const checked=(status:SaveResult)=>{
      this.unverifiedTracker=status==='unverified'
      return status
    }
    try{
      for(let attempt=0;attempt<2;attempt++){
        let result
        try{
          result=await this.request('workspace','PUT',body)
        }catch(error){
          // A timeout could mean commit succeeded. Read before retrying the identical ID.
          await this.fetchState()
          if(error instanceof ApiError&&error.code<500)return 'stale'
          if(this.revision!==proposal.baseRevision)return checked(reconcileReceipt(proposal,this.revision,this.base.items))
          continue
        }
        await this.fetchState()
        if(!result?.effectProof||result.version!==this.revision)return checked('unverified')
        return checked(reconcileReceipt(proposal,this.revision,this.base.items,result.effectProof))
      }
      return checked('unverified')
    }catch{
      return checked('unverified')
    }finally{
      this.busy=false
      this.state=this.pending.length?'saving':'saved'
      this.notify()
      if(this.pending.length)this.refresh()
    }
  }
  async mortgage(command?: MortgageAction, revision?: number): Promise<Mortgage> {
    if (!command) return this.request('mortgage')
    if (this.state==='expired' || revision===undefined) throw Error('sync')
    try {
      return await this.request('mortgage','POST',JSON.stringify({...command,revision,mutation:crypto.randomUUID()}))
    } finally {
      this.refresh()
    }
  }
  async tracker(command: Command, revision: number): Promise<Tracker> {
    if (this.pending.length || this.state !== 'saved'||this.unverifiedTracker) throw Error('sync')
    const body = JSON.stringify({...command,revision,mutation:crypto.randomUUID()})
    try {
      const state:Tracker=await this.request('tracker','POST',body)
      reportSupplier(state,command)
      return state
    } finally {
      this.refresh()
    }
  }
  async report(desk:string,version:number,lang:'vi'|'en',text:string,signal:AbortSignal,
    reportRules?:import('./inputReport').ReportRule[],sourceKind:'text'|'ocr'='text') {
    const writes=this.pending.filter(p=>Object.hasOwn(p.items,'flow:'+desk))
    if((await Promise.all(writes.map(p=>p.done))).includes(false))throw Error('sync')
    return this.request('report','POST',JSON.stringify({desk,version,lang,text,reviewed:true,reportRules,sourceKind}),signal) as Promise<import('./inputReport').ReportTable>
  }
  pendingReport(desk:string,signal:AbortSignal) {
    return this.request('report/'+encodeURIComponent(desk),'GET',undefined,signal) as Promise<import('./inputReport').ReportTable|null>
  }
  reportReview(body:import('./inputReport').ReviewCells,signal:AbortSignal) {
    return this.request('report/review','POST',JSON.stringify(body),signal) as Promise<import('./inputReport').ReportTable|null>
  }
  mirror(summary: import('./mirror/analysis').Summary, signal: AbortSignal) {
    return this.request('mirror', 'POST', JSON.stringify(summary), signal) as Promise<import('./mirror/analysis').Analysis>
  }
  async tenders(): Promise<import('./tenderBoard').Board> {
    return this.request('apify','POST')
  }
  async calls():Promise<import('./ranking').Recording[]> {
    return this.request('calls')
  }
  async voice(reference:string, signal:AbortSignal) {
    if (!/^SR-\d{3}$/.test(reference)) throw Error('Invalid recording')
    const response=await fetch(path+'calls/'+reference,{headers:{...headers,'X-Atoms-Account':this.username},cache:'no-store',signal})
    if(!response.ok) throw Error('Recording unavailable')
    return response.blob()
  }
  private async request(url: string, method = 'GET', body?: string, cancel?:AbortSignal) {
    const timeout=AbortSignal.timeout(url === 'report'||url==='report/review' ? 58000 : url === 'tracker' ? 45000 : ['assist','mirror','apify'].includes(url) ? 29000 : 10000)
    const r = await fetch(path + url, {
      method, body, headers: {...headers, 'X-Atoms-Account':this.username},
      cache:'no-store', signal: cancel?AbortSignal.any([timeout,cancel]):timeout,
      keepalive: !url.startsWith('report') && url !== 'mirror' && !!body && body.length < 16000,
    })
    if (!r.ok) throw new ApiError(r.status)
    return r.status === 204 ? undefined : r.json()
  }
  private async fetchState() {
    const remote: Snapshot | undefined = await this.request('workspace?since=' + this.base.version)
    if (!remote) return
    const keys = new Set([...Object.keys(remote.items),...Object.keys(this.base.items)]
      .filter(key => !equal(this.base.items[key],remote.items[key])))
    if (!equal(this.base.history,remote.history)) keys.add('runs')
    // A request arriving during a poll must still be checked against its original base.
    // Reject dependent edits together, but keep unrelated work queued. Two manual
    // runs can initialize the same desk. A scheduled tick must never run twice.
    const rejected = new Set<string>()
    this.pending = this.pending.filter(p => {
      const conflict = Object.keys(p.items).some(key => rejected.has(key) || this.deleted(remote,key) ||
        (keys.has(key) && !equal(p.items[key],remote.items[key]))) ||
        p.runs.some(({desk,receipt}) => {
          const config = 'desk:'+desk
          return rejected.has(config) || keys.has('session:'+desk) ||
            (receipt.action === 'report' && keys.has(rowsKey(desk,receipt.version))) ||
            (keys.has(config) && (receipt.trigger === 'Scheduled' ||
              !!(this.base.items[config] as Registry[string] | undefined)?.pendingReview ||
              !equal(p.items[config],remote.items[config]))) ||
            (receipt.trigger === 'Canvas' && keys.has('flow:'+desk))
        })
      if (!conflict) return true
      for (const key of Object.keys(p.items)) {
        rejected.add(key)
        keys.add(key)
      }
      p.resolve(false)
      this.state = 'conflict'
      return false
    })
    const run=remote.history[supplierId]?.[0]
    const tracker=remote.items.tracker as Tracker|undefined
    if(tracker&&keys.has('tracker')&&run?.traceRun===tracker.runId.replaceAll('-','')&&
        (run.trigger==='Daily run'||run.trigger==='Scheduled run'))reportSupplier(tracker)
    this.base = remote
    this.staged = this.pending.reduce<Snapshot>(apply,remote)
    this.notify(keys)
  }
  private drop(status: Status, keys: Set<string>) {
    for (const change of this.pending) {
      for (const key of Object.keys(change.items)) keys.add(key)
      change.resolve(false)
    }
    this.pending = []
    this.staged = this.base
    this.state = status
  }
  private async drain() {
    if (this.busy || this.state === 'expired') return
    this.busy = true
    try {
      if (!this.pending.length) await this.fetchState()
      let attempts = 0
      while (this.pending.length) {
        const p = this.pending[0]
        const body = JSON.stringify({id:p.id,base:this.base.version,items:p.items,runs:p.runs,
          ...(this.verifiedEdits&&p.items.supplierConfig?{editVersion:2}:{})})
        try {
          const {version} = await this.request('workspace','PUT',body)
          this.base = {...apply(this.base,p),version}
          this.pending.shift()
          this.staged = this.pending.reduce<Snapshot>(apply,this.base)
          p.resolve(true)
          if (p.runs.length || Object.keys(p.items).some(key=>key.startsWith('desk:'))) this.notify(new Set(['runs']))
          attempts = 0
        } catch (e) {
          if (!(e instanceof ApiError)) throw e
          if (e.code === 409 && attempts++ < 3) {
            await this.fetchState()
            continue
          }
          if (![409,413,422].includes(e.code)) throw e
          const keys = new Set<string>()
          this.drop(e.code === 409 ? 'conflict' : 'rejected',keys)
          this.notify(keys)
          break
        }
      }
      if (this.state === 'saving' || this.state === 'offline') this.state = 'saved'
    } catch (e) {
      this.state = e instanceof ApiError && e.code === 401 ? 'expired' : 'offline'
      // Actions must never report success on a transport error. Keep edits for retry.
      for (const pending of this.pending) pending.resolve(false)
    } finally {
      this.busy = false
      this.notify()
    }
  }
  private deleted(snapshot:Snapshot,key:string) {
    const id=key==='supplierConfig'||key==='supplierPositions'?supplierId:key.split(':')[1]
    return !!id && snapshot.items['deleted:'+id]===true
  }
  hasPendingDesk(id: string) {
    return this.pending.some(p => Object.hasOwn(p.items, 'desk:' + id))
  }
  write(changes: Items, runs: RunEntry[] = []) {
    // Desk updates use the committed registry. Queuing a second snapshot now could
    // undo a schedule or review, or acknowledge an unconfirmed offline retry.
    if (Object.keys(changes).some(key => key.startsWith('desk:') && this.hasPendingDesk(key.slice(5))))
      return Promise.resolve(false)
    return this.enqueue(changes,runs,false)
  }
  private enqueue(changes:Items,runs:RunEntry[],replaying:boolean){
    if(this.unverifiedTracker&&changes.supplierConfig)return Promise.resolve(false)
    if(Object.keys(changes).some(key=>this.deleted(this.staged,key)))return Promise.resolve(false)
    const items = Object.fromEntries(Object.entries(changes).filter(([k,v])=>!equal(this.staged.items[k],v)))
    if (!Object.keys(items).length && !runs.length) return Promise.resolve(true)
    if (this.state === 'expired') return Promise.resolve(false)
    if(!replaying&&(items.supplierConfig||items.supplierPositions)){
      this.past=[...this.past.slice(-49),this.trackerDraft()]
      this.future=[]
    }
    let resolve!:(ok:boolean)=>void
    const result = new Promise<boolean>(done => {resolve=done})
    const patch = {items,runs,id:crypto.randomUUID(),resolve,done:result}
    this.staged = apply(this.staged,patch)
    this.pending.push(patch)
    this.state = 'saving'
    this.notify()
    queueMicrotask(this.refresh)
    return result
  }
  refresh = () => { void this.drain() }
  async waitForWrites() {
    return (await Promise.all(this.pending.map(change => change.done))).every(Boolean)
  }
  dismiss() { this.state = 'saved'; this.notify() }
  private onUnload = (e: BeforeUnloadEvent) => {
    if (this.pending.length) { e.preventDefault(); e.returnValue = true }
  }
  async start() {
    await this.fetchState()
    this.timer = window.setInterval(() => {
      if (!document.hidden || this.pending.length) this.refresh()
    },3500)
    window.addEventListener('focus',this.refresh)
    window.addEventListener('pageshow',this.refresh)
    window.addEventListener('beforeunload',this.onUnload)
  }
  async logout() {
    if (this.pending.length) {
      this.refresh()
      for (let i=0;i<100 && this.pending.length;i++) await new Promise(r=>setTimeout(r,50))
      if (this.pending.length && this.state !== 'expired') return false
    }
    if (this.state !== 'expired') await this.request('logout','POST')
    clearInterval(this.timer)
    return true
  }
}

export let account: AccountStore | undefined
let opening: Promise<void> | undefined
export async function connectAccount(role = employeeSession()) {
  if (!role || account) return
  if (!opening) {
    const store = new AccountStore(staff[role].username)
    opening = store.start().then(()=>{ account = store }).catch(e=>{
      opening = undefined
      if (e instanceof ApiError && e.code === 401) {
        forgetSession()
        location.replace('/login?role='+role)
      }
      throw e
    })
  }
  await opening
}
