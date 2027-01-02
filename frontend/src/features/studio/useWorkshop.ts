import type { RefObject } from 'react'
import type { WorkflowDraft } from './Workflows'
import { effects, observeIntent, revise, trackIntent, withIntent, type Intent } from './intent'
import { directEdit, compileEdits, mentionsReview, type Canvas, type ChangeSet } from './canvasEdits'
import { quickPlan, verbalConfirmation } from './collaboration/commands'
import type { Tracker, NodePositions } from './supplier/types'
import { scoped } from './employee'
import { hostedTour, paQueryEnabled } from './deployment'
import { finishTransfer, resolveCanvasRoute, type QueryProject, type PipRequest } from './assistant/queryProject'
import {readRecipes} from './assistant/recipeLibrary'
import { buildPipProject, projectAnswer } from './assistant/pipProject'
import { attachProjectChats, conversationKey, currentPreview, projectChat, retirePreview, watchChatExpiry } from './conversation'
import { messageFor } from './recorder/learn/contracts'
import {useRecordingQuery} from './recorder/learn/useRecordingQuery'
import { account, equal } from './shared'
import { supplierId, defaults, type Config } from './supplier/types'
import { mortgageId, mortgageName } from './mortgage/workflow'
import { supplierQuery } from './supplier/query'
import { directParameters } from './supplier/queryEdits'
import { describeChanges, toProposal, trackerMessage } from './supplier/verifiedEdits'
import { cancelIntake, intakeChoices, policyRequest, policySpec, policyTurn, type Intake, type PolicyPlan } from './policyBrief'
import { maskLocal } from './supplier/privacy'
import { useLanguage } from './language'
import { useEffect, useState, useRef } from 'react'
import { craftRecipe, recipeKey, skillRequest, validRecipe, type Recipe } from './recipes'
import { sameChoice, setKey, skillLimit, updateLibrary, validSet, type SkillSet } from './skillCatalog'
import type { Choice } from './pipeline'
import { clean, issue, modules, query, template, type Definition } from './composer'
import { reportFor, reports } from './bank'
import { configureReport, inputKinds, needsInput, inputSkills, reportRules } from './inputReport'
import { confirmBuild, directCommand, disconnected, policyAction } from './discovery'
import { deskPresets, supplierTitle } from './presets'
import { agentGuide, canvasOutline, type AgentView } from './agentGuide'
import { duties, type Extra } from './bfsi'
import {
  advance,
  chatExample,
  count,
  building,
  loadWorkspace,
  newSession,
  routeRequest,
  project,
  starter,
  storageKey,
  type Message,
  type Session,
} from './factory'
import type { Studio } from './model'
function readItems<T>(key: string, validate: (item: T) => boolean): T[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter(validate) : []
  } catch {
    return []
  }
}
const readSets = () => account ? account.read<SkillSet[]>('sets') ?? [] : readItems<SkillSet>(setKey, validSet)

function saveItems<T>(key: string, current: T[], next: T[], read: () => T[], store: (items: T[]) => void) {
  const latest = read()
  if (!equal(latest,current)) {
    store(latest)
    throw Error('The library changed in another tab. Check your changes and try again.')
  }
  try {
    if (account) void account.write({[key === recipeKey ? 'recipes' : 'sets']:next})
    else localStorage.setItem(key, JSON.stringify(next))
  } catch {
    throw Error('The library could not be saved in this browser.')
  }
  store(next)
}
// Pre-unification drafts kept a second thread beside the graph. Import it once,
// within the same employee scope. The old format has no per-turn timestamps.
export function withLegacyChat(s: Session): Session {
  if (s.importedChat) return s
  try {
    const id = s.id === 'industry-radar' ? 'radar' : 'desk:' + s.id
    const saved = JSON.parse(localStorage.getItem(scoped('atomix.flow.v1.' + id)) || 'null')
    if (!Array.isArray(saved?.messages)) return s
    const version = s.versions.length
    const time = s.messages.at(-1)?.time ?? 0
    const messages = [...s.messages]
    for (const turn of saved.messages) {
      if (typeof turn?.question !== 'string' || typeof turn.reply !== 'string') continue
      messages.push({role:'You', text:turn.question, version, time}, {role:'Query', text:turn.reply, version, time})
    }
    return { ...s, messages, importedChat: true }
  } catch {
    return s
  }
}
const exampleKey = storageKey + (starter.id==='industry-radar'?'.radar':'.'+starter.id)
const chatKey = storageKey+'.'+chatExample.id
function exampleRemoved(key=exampleKey){
  try { return localStorage.getItem(key+'.removed')==='1' } catch { return false }
}
function readExample() {
  const saved = readItems<Message>(exampleKey, m => !!m && ['Query','You'].includes(m.role) && typeof m.text === 'string')
  return saved.length ? saved : withLegacyChat(starter).messages
}
function emptyDraft(sessions: Session[], drafts: Record<string,string> = {}) {
  return sessions.find(s => !s.versions.length && !s.messages.length && !s.skills?.length && !drafts[s.id]?.trim())
}
function provision(sessions: Session[], tasks: readonly Extra[]) {
  // Retire only the old built-in desk. Retain receipts and user-built workflows.
  const retired = sessions.findIndex(s => s.id === 'acb-sourcing')
  if (retired >= 0) sessions.splice(retired, 1)
  for (const [i, { action, title, request }] of deskPresets(tasks).entries()) {
    const id = 'acb-' + action
    if (account?.read('deleted:'+id)||sessions.some(s => s.id === id)) continue
    const spec = { ...template(request), title }
    const started = tasks.length ? Date.now() / 1000 - 3600 + i * 60 : 1797984060 + i * 60
    let s: Session = { id, kind: 'agent', deskSince: i + 1,
      messages: [{ role: 'You', text: request, version: 1, time: started }],
      versions: [{ request, spec, started, checkpoints: [] }] }
    for (let step = 1; step <= count; step++) s = advance(s, started + step)
    sessions.push(s)
  }
  if (account && !tasks.length && !account.read('deleted:'+mortgageId) && !sessions.some(s=>s.id===mortgageId)) {
    const request = 'Check mortgage documents by application ID and prepare follow-ups for review'
    const spec = { ...template('Application,Applicant,Income,Status,Owner,Days'), title:mortgageName }
    const started = 1797984070
    sessions.unshift({id:mortgageId,kind:'agent',deskSince:4,messages:[],
      versions:[{spec,request,started,checkpoints:Array.from({length:count},(_,i)=>started+i+1)}]})
  }
  if (account && !account.read('deleted:'+supplierId) && !tasks.length && !sessions.some(s => s.id === supplierId)) {
    const request = 'Track supplier status and prepare reminders for human review'
    const spec = { ...template('Supplier,Contract,Risk,Owner,Status'), title:supplierTitle.en }
    // Identical initial revision even if two employees open the account at once.
    const started = 1797984000
    sessions.push({id:supplierId,kind:'agent',deskSince:3,messages:[],
      versions:[{spec,request,started,checkpoints:Array.from({length:count},(_,i)=>started+i+1)}]})
  }
}
// Called after account synchronization and loading the role-specific catalog.
export function openWorkshop(data: Studio) {
  const startBlank = new URLSearchParams(location.search).get('view') === 'canvas'
  const sessions = account ? loadWorkspace().sessions : loadWorkspace().sessions.map(withLegacyChat)
  if (data.bank) provision(sessions, duties(data.bank))
  // Leave Industry Radar and its existing schedules intact. The extra example
  // is a completed guest agent and never provisions a shared account.
  if (hostedTour && !account && !data.bank && !exampleRemoved(chatKey) && !sessions.some(s=>s.id===chatExample.id)) {
    sessions.push({...chatExample, kind:'agent', deskSince:1,
      versions:chatExample.versions.map(v=>({...v,checkpoints:Array(count).fill(v.started)}))})
  }
  const hideDemo = !account && exampleRemoved()
  const ids = sessions.map(s => s.id)
  if (!data.bank && !hideDemo) ids.push(starter.id)
  const route = startBlank && paQueryEnabled ? resolveCanvasRoute(ids) : {kind:'blank'} as const
  if (route.kind === 'unavailable') return null
  const project:QueryProject|undefined = route.kind === 'existing' ? {id:route.id}
    : route.kind === 'transfer' ? route.project : undefined
  return {sessions, startBlank, project, hideDemo}
}

export function useWorkshop(data: Studio, now: number, initial: NonNullable<ReturnType<typeof openWorkshop>>,
  canvas?:RefObject<WorkflowDraft|undefined>) {
  const { vi } = useLanguage()
  const tasks = data.bank ? duties(data.bank) : []
  const firstDesk = tasks.length ? 'acb-' + tasks[0] : mortgageId
  const assembly = useRef('')
  const [hideDemo,hide]=useState(initial.hideDemo)
  const firstAvailable=(sessions:Session[])=>{
    if(!sessions.length)sessions.push(newSession())
    const target=sessions.find(s=>s.id===firstDesk)??sessions[0]
    return {sessions,current:target.id,version:target.versions.length}
  }
  const [projectEntry, setProjectEntry] = useState(initial.project)
  const [w, set] = useState(() => {
    const sessions = initial.sessions.slice()
    if (!initial.startBlank) return data.bank || hideDemo ? firstAvailable(sessions) : {sessions,current:starter.id,version:1}
    if (!data.bank && !hideDemo && projectEntry?.id === starter.id) return {sessions,current:starter.id,version:1}
    // A PA transfer has its own identity. Never borrow another session's empty draft.
    if (projectEntry) {
      const selected = sessions.find(s => s.id === projectEntry.id)
      if (selected) return {sessions, current: selected.id, version: selected.versions.length}
      if (projectEntry.brief) {
        const draft: Session = {id:projectEntry.id,kind:'agent',messages:[],versions:[]}
        return {sessions:[draft,...sessions],current:draft.id,version:0}
      }
    }
    const draft = emptyDraft(sessions) ?? newSession()
    return {
      sessions: sessions.includes(draft) ? sessions : [draft, ...sessions],
      current: draft.id,
      version: 0,
    }
  })
  const [recipes, storeRecipes] = useState<Recipe[]>(readRecipes)
  const [buildError, setBuildError]=useState('')
  const [staleBuild, setStaleBuild]=useState<typeof projectEntry>()
  const [attempt,retryBuild]=useState(0)
  const [skillSets, storeSets] = useState<SkillSet[]>(readSets)
  function saveRecipe(next?: Recipe, previous?: Recipe) {
    if (next && !validRecipe(next)) throw Error('Enter a skill name and a supported rule.')
    saveItems(recipeKey, recipes, updateLibrary(recipes, next, previous), readRecipes, storeRecipes)
  }
  function craft(description: string, name?: string, previous?: Recipe) {
    const recipe = craftRecipe(description, name)
    const existing = recipes.find(item => sameChoice(item, recipe))
    if (existing && !previous) return existing
    saveRecipe(recipe, previous)
    return recipe
  }
  function saveSet(next?: SkillSet, previous?: SkillSet) {
    if (next && !validSet(next)) throw Error('Name the set and choose 1–16 distinct skills.')
    saveItems(setKey, skillSets, updateLibrary(skillSets, next, previous), readSets, storeSets)
  }
  const [drafts, draft] = useState<Record<string, string>>({})
  const [example, chat] = useState<Message[]>(readExample)
  useEffect(() => {
    if (data.bank || !example.length) return
    try { localStorage.setItem(exampleKey, JSON.stringify(example)) } catch { persist(false) }
  }, [example, data.bank])
  const [saved, persist] = useState(true)
  const sessions = data.bank || hideDemo ? w.sessions : [...w.sessions, { ...starter, messages: example }]
  const session = sessions.find((s) => s.id === w.current) ?? sessions[sessions.length - 1]
  const run = project(data, session, w.version, session.id === starter.id ? now : Date.now() / 1000, vi)
  const pending = w.sessions.some((s) => building(s.versions.at(-1)))
  const [thinking,wait]=useState<Record<string,string>>({})
  const confirming=useRef(false)
  const answering=thinking[session.id]
  const pipBuild=projectEntry?.turn && projectEntry.id===session.id && !run.revision ? projectEntry : undefined
  const busy = (building(session.versions.at(-1)) && !run.demo) || !!answering || !!pipBuild
  const last = useRef<string | undefined>(undefined)
  const previous = useRef(new Map<string,Session>())
  useEffect(()=>{
    if(!paQueryEnabled)return
    attachProjectChats(new Set(loadWorkspace().sessions.filter(s=>s.versions.length).map(s=>s.id)))
    return watchChatExpiry()
  },[])
  useEffect(() => {
    if (account) {
      const changes: Record<string,Session> = {}
      for (const s of w.sessions) {
        if (previous.current.get(s.id) === s) continue
        previous.current.set(s.id,s)
        if (s.versions.length || s.messages.length || s.skills?.length || account.read('session:'+s.id))
          changes['session:'+s.id] = s
      }
      if (Object.keys(changes).length) void account.write(changes).then(persist)
      return
    }
    try {
      // A failed or abandoned request stays a personal chat, never an empty saved agent.
      const raw = JSON.stringify(pipBuild?{...w,sessions:w.sessions.filter(s=>s.id!==pipBuild.id)}:w)
      if (last.current !== raw) localStorage.setItem(storageKey, raw)
      last.current = raw
      persist(true)
    } catch {
      persist(false)
    }
  }, [w,pipBuild])
  useEffect(() => {
    if (account) return account.subscribe(keys => {
      if (keys.has('recipes')) storeRecipes(readRecipes())
      if (keys.has('sets')) storeSets(readSets())
      if (![...keys].some(key => key.startsWith('session:'))) return
      const incoming = loadWorkspace().sessions
      provision(incoming,tasks)
      set(old => {
        const sessions = [...incoming,...old.sessions.filter(s => !keys.has('session:'+s.id)
          && !incoming.some(next=>next.id===s.id))]
        const selected = sessions.find(s=>s.id===old.current)
        const previous = old.sessions.find(s=>s.id===old.current)
        const version = selected && old.version === previous?.versions.length
          ? selected.versions.length : Math.min(old.version,selected?.versions.length ?? 1)
        return selected ? {sessions,current:selected.id,version} : firstAvailable(sessions)
      })
    })
    const sync = (e: StorageEvent) => {
      if(e.key===exampleKey+'.removed' && e.newValue==='1'){
        set(old=>old.current===starter.id?firstAvailable([...old.sessions]):old)
        hide(true)
      }
      if (e.key === recipeKey) storeRecipes(readRecipes())
      if (e.key === setKey) storeSets(readSets())
      if (e.key !== storageKey || !e.newValue) return
      const newer = loadWorkspace()
      set((old) => {
        const selected = newer.sessions.find((s) => s.id === old.current)
        if(!selected && exampleRemoved())return firstAvailable(newer.sessions)
        // Keep a second tab on its chosen version while refreshing its thread.
        const copy = {
          sessions: newer.sessions,
          current: selected?.id ?? (data.bank ? firstDesk : starter.id),
          version: selected ? Math.min(selected.versions.length, Math.max(old.version, 1)) : 1,
        }
        last.current = JSON.stringify(copy)
        return copy
      })
    }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [data.bank])
  useEffect(() => {
    if (!pending) return
    const tick = setInterval(() => {
      const time = Date.now() / 1000
      set((old) => ({ ...old, sessions: old.sessions.map((s) => {
        const v = s.versions.at(-1)
        // Replicas advancing the same synthetic checkpoint produce identical data.
        return advance(s, account && v ? v.started + .7 * (v.checkpoints.length + 1) : time,data.bank)
      }) }))
    }, 700)
    return () => clearInterval(tick)
  }, [pending])
  function pick(id: string, version?: number) {
    const next = sessions.find((s) => s.id === id)
    if (next) set((old) => ({ ...old, current: id, version: version ?? next.versions.length }))
  }
  function restoreDesk(id: string) {
    const deskSince = Date.now() / 1000
    set((old) => ({
      ...old,
      sessions: old.sessions.map((s) => (s.id === id && s.deskSince === undefined ? { ...s, deskSince } : s)),
    }))
  }
  function push(s: Session) {
    set((old) => ({
      current: s.id,
      version: s.versions.length,
      sessions: [s, ...old.sessions.filter((x) => x.id !== s.id)],
    }))
  }
  function create() {
    push(emptyDraft(w.sessions, drafts) ?? newSession())
  }
  function startPipProject(project:PipRequest){
    const existing=w.sessions.find(s=>s.id===project.id)
    setBuildError('')
    setStaleBuild(undefined)
    assembly.current = project.id
    setProjectEntry(project)
    retryBuild(n=>n+1)
    push(existing??{id:project.id,kind:'agent',versions:[],messages:[]})
  }
  const nextBuild = run.revision || run.demo ? emptyDraft(w.sessions, drafts) : session
  function planSkills(skills: Choice[]) {
    if (skills.length <= skillLimit) push({ ...(nextBuild ?? newSession()), skills })
  }
  function selectSkill(choice: Choice) {
    if (run.revision || run.demo) return
    const current = session.skills ?? []
    const matches = (s: Choice) => sameChoice(s, choice)
    const skills = current.some(matches) ? current.filter(s => !matches(s)) : [...current, choice]
    planSkills(skills)
  }
  function build(spec: Definition, request: string, text: string, base: Session, policy?:PolicyPlan, answer=request) {
    if (issue(spec) || busy) return
    const time = Date.now() / 1000
    const seed = base.id === starter.id ? newSession() : base
    const s = needsInput(seed.skills) ? {...seed,skills:inputSkills(seed.skills),kind:'agent' as const,automatic:true}
      : seed.versions.length ? seed : { ...seed, ...routeRequest(request, seed.skills) }
    const version = s.versions.length + 1
    if (version === 1) {
      assembly.current = s.id
      const title = spec.title.replace(/^(?:(?:cho|tôi|hãy|giúp|làm|tạo|muốn|một|con|agent|để|automate|please|create|build|an?|me)\s+)+/i,'')
      const concise = title.split(/\s+/).reduce((name,word) => name.length+word.length < 18 ? (name+' '+word).trim() : name, '')
      spec = {...spec, title: concise ? concise[0].toUpperCase()+concise.slice(1) : (vi ? 'Sổ công việc' : 'Task Tracker')}
    }
    push({
      ...s,
      intake:undefined,
      ...(policy ? {kind:'agent' as const,automatic:true} : {}),
      deskSince: s.versions.length ? (s.deskSince ?? time) : time,
      versions: [...s.versions, { spec, request, policy, started: time, checkpoints: [] }],
      messages: [
        ...s.messages,
        { role: 'You', text: answer, version, time },
        { role: 'Query', text: policy ? text : 'Building v' + version + '. ' + text, version, time },
      ],
    })
  }
  const [offers,offer]=useState<Record<string,ChangeSet|undefined>>({})
  const [undos,remember]=useState<Record<string,(ChangeSet & {intent?:Intent})|undefined>>({})
  const id=session.id
  const t=(v:string,e:string)=>vi?v:e
  const stale=t('Canvas đã thay đổi. Hãy kiểm tra lại trước khi sửa.','The canvas changed. Review the current draft and try again.')
  const clearOffer=()=>offer(old=>({...old,[id]:undefined}))
  function readCanvas():Canvas|undefined{
    if(account && id===supplierId)return {config:account.read<Config>('supplierConfig')??defaults,
      positions:account.read<NodePositions>('supplierPositions')??{}}
    const graph=canvas?.current
    if(graph?.id===id)return {graph:graph.graph}
  }
  function updateIntent(intent:Intent){
    if(run.demo||w.version!==session.versions.length)return
    set(old=>{
      const latest=old.sessions.find(s=>s.id===id)
      if(!latest||latest.versions.length!==w.version||old.current!==id||
        !equal(latest.versions.at(-1)?.intent,session.versions.at(-1)?.intent)||
        equal(latest.versions.at(-1)?.intent,intent))return old
      return {...old,sessions:old.sessions.map(s=>s===latest?withIntent(s,intent):s)}
    })
  }
  // The node inspector can replace the chat panel. Capture manual edits at the
  // editor boundary even if no assistant is mounted.
  function manualEdit(desk:string,version:number,before:Canvas,after:Canvas){
    if(equal(effects(before),effects(after)))return
    set(old=>{
      const target=old.sessions.find(s=>s.id===desk)
      if(!target||!version||target.versions.length!==version)return old
      const current=target.versions[version-1].intent
      const updated=withIntent(target,trackIntent(current,after,before))
      return {...old,sessions:old.sessions.map(s=>s===target?updated:s)}
    })
  }
  function recordTurn(prompt:string,text:string,changes:Record<string,unknown>={},updated=session){
    const time=Date.now()/1000,version=session.versions.length
    const next:Session={...updated,messages:[...session.messages,
      {role:'You',text:maskLocal(prompt),time,version},{role:'Query',text,version,time}]}
    const saved=account?.write({...changes,['session:'+id]:next})
    if(saved)void saved.then(persist)
    if(run.demo)chat(next.messages)
    else push(next)
    draft(old=>maskLocal((old[id]??'').trim())===prompt?{...old,[id]:''}:old)
    return saved??Promise.resolve(true)
  }
  function applyDraft(change:ChangeSet,prompt:string,reply?:string){
    if(busy||change.notice||confirming.current)return Promise.resolve(false)
    const {before,after,text}=change
    if(change.verified){
      if(!account||!before.config||!equal(before,readCanvas()))return Promise.resolve(false)
      confirming.current=true
      wait(previous=>({...previous,[id]:t('Đang xác nhận…','Confirming…')}))
      return account.confirmTracker(change.verified).then(result=>{
        const current=readCanvas()??before
        offer(previous=>({...previous,[id]:{
          before:current,after:current,text:trackerMessage(result,vi),prompt:change.prompt,
          notice:result==='verified'?'verified':'unverified',
        }}))
        return result==='verified'
      }).finally(()=>{
        confirming.current=false
        wait(previous=>{const next={...previous};delete next[id];return next})
      })
    }
    clearOffer()
    try{
      if(!equal(before,readCanvas()))throw Error(stale)
      if(change.requirement){
        const revision=session.versions.at(-1)
        if(!revision||w.version!==session.versions.length||!equal(change.priorIntent,revision.intent))throw Error(stale)
        const next=revise(observeIntent(revision,before),change.requirement)
        remember(old=>({...old,[id]:undefined}))
        return recordTurn(prompt,t('Đã cập nhật yêu cầu. Sơ đồ giữ nguyên.','Requirement updated. The workflow is unchanged.'),
          {},withIntent(session,next))
      }
      const store=account
      const changes:Record<string,unknown>={}
      if(after.config){
        const phase=store?.read<Tracker>('tracker')?.phase
        if(phase&&['checkpoint','review','drafts'].includes(phase))
          throw Error(t('Hoàn tất lượt duyệt trước khi sửa bản nháp.','Finish the current review before editing the draft.'))
        changes.supplierConfig=after.config
        if(after.positions)changes.supplierPositions=after.positions
      }else{
        if(!canvas?.current||canvas.current.id!==id)throw Error(stale)
        // A report whose session requires HITL must still lead through it
        // after a batch edit, including node deletion or rewiring.
        if(store?.verifiedEdits&&session.skills?.includes('hitl')&&needsInput(session.skills)){
          if(!after.graph.nodes.some(n=>n.data.skill==='hitl'))throw Error(trackerMessage('manual_action_required',vi))
          inputKinds(after.graph)
        }
        const recipe=change.edits?.find(e=>e.recipe)?.recipe
        if(recipe){
          const library=readRecipes()
          const duplicate=library.find(item=>!item.base&&equal(item.steps,recipe.steps))
          if(duplicate){
            for(const n of after.graph.nodes)if(n.data.recipe===recipe)n.data={...n.data,label:duplicate.name,recipe:duplicate}
          }else{
            changes.recipes=updateLibrary(library,recipe)
          }
        }
        canvas.current.apply(after.graph)
        if(!store&&changes.recipes){
          localStorage.setItem(recipeKey,JSON.stringify(changes.recipes))
          storeRecipes(changes.recipes as Recipe[])
        }
        changes['flow:'+id]=after.graph
      }
      const intent=session.versions.at(-1)?.intent
      const updated=withIntent(session,trackIntent(intent,after,before,true))
      const saved=recordTurn(prompt,reply??(t('Đã sửa bản nháp','Draft updated')+' · **'+text+'**.'),changes,updated)
      remember(old=>({...old,[id]:{before:after,after:before,text,intent:trackIntent(intent,before,before)}}))
      return saved
    }catch(error){void recordTurn(prompt,(error as Error).message);return Promise.resolve(false)}
  }
  // Keep pending choices in memory. Recording a chat turn here would advance
  // the workspace revision and invalidate the user's unconfirmed proposal.
  async function askTracker(prompt:string,before:Canvas,focus=''){
    const store=account
    if(!store?.verifiedEdits||!before.config||busy)return
    const safe=maskLocal(prompt.trim())
    if(!safe)return
    clearOffer()
    draft(old=>({...old,[id]:''}))
    wait(previous=>({...previous,[id]:safe}))
    const present=(change:ChangeSet)=>offer(previous=>({...previous,[id]:{...change,prompt:safe}}))
    const notice=(text:string)=>present({before,after:before,text,notice:'blocked'})
    try{
      const response=await store.assist(id,safe,vi?'vi':'en','ask',undefined,
        focus?{focus,signal:new AbortController().signal}:undefined,directParameters(safe))
      if(store!==account||!equal(before,readCanvas()))return notice(stale)
      const outcome=response?.outcome
      if(outcome?.kind==='proposed'){
        const proposal=toProposal(response,before.config,store.revision)
        if(!proposal)return notice(stale)
        const config={...before.config,...Object.fromEntries(proposal.changes.map(c=>[c.field,c.after]))}
        return present({before,after:{...before,config},verified:proposal,text:describeChanges(proposal.changes,vi)})
      }
      if(outcome?.kind==='intent_only'&&response.requirement&&safe.includes(response.requirement.detail)){
        return present({before,after:before,requirement:response.requirement,
          priorIntent:session.versions.at(-1)?.intent,text:response.requirement.detail})
      }
      if(outcome)return notice(trackerMessage(outcome.reasonCode,vi,outcome.field))
      if(response?.edits?.length){
        if(response.edits.some(e=>e.op==='remove_review'))return notice(trackerMessage('manual_action_required',vi))
        if(response.edits.some(e=>e.op==='limit'))return notice(trackerMessage('edit_upgrade_required',vi))
        const plan=compileEdits(before,response.edits,vi)
        if(plan.edits?.every(e=>e.op==='focus_step'))return notice(plan.text)
        return present(plan)
      }
      if(response?.reply){
        if(!equal(store.read<Session>('session:'+id)?.messages,session.messages))return notice(stale)
        await recordTurn(safe,response.reply)
        return
      }
      notice(trackerMessage('advisor_unavailable',vi))
    }catch{
      notice(trackerMessage('advisor_unavailable',vi))
    }finally{
      wait(previous=>{const next={...previous};delete next[id];return next})
    }
  }
  function undoEdit(prompt=t('Hoàn tác','Undo')){
    const change=undos[id]
    if(!change)return
    if(equal(change.before,readCanvas()) && (change.before.config
        ? change.after.config && account?.canUndoTracker(change.after.config) && account.travelTracker(false)
        : canvas?.current?.id===id && canvas.current.undo())){
      clearOffer()
      remember(old=>({...old,[id]:undefined}))
      recordTurn(prompt,t('Đã hoàn tác','Undone')+' · **'+change.text+'**.',{},withIntent(session,change.intent))
      return
    }
    clearOffer()
    remember(old=>({...old,[id]:undefined}))
    recordTurn(prompt,stale)
  }
  function suggestEdit(desk:string,change:ChangeSet,prompt:string){
    offer(prev=>({...prev,[desk]:{...change,prompt:maskLocal(prompt)}}))
    return t('Mình đề xuất','Proposed change')+' · **'+change.text+'**. '+t('Bấm Áp dụng để sửa bản nháp.','Select Apply to update the draft.')
  }
  // A slow answer belongs to the originating conversation, even after changing tabs.
  function consult(base:Session,prompt:string,text:string,intake?:Intake,view?:AgentView,discover=false) {
    const store=account
    const id=base.id
    const safe=maskLocal(prompt)
    const version=base.versions.length
    const scope=!discover && intake?.kind==='policy'
    const before=scope||discover?undefined:readCanvas()
    const initial=store?.read<Session>('session:'+id)
    draft(prev=>({...prev,[session.id]:''}))
    if(id!==session.id)push(base)
    wait(previous=>({...previous,[id]:safe}))
    void (async()=>{
      try {
        const lang=scope && intake ? intake.lang : vi?'vi':'en'
        const response=await projectAnswer(base,id,safe,lang,discover?'discover':scope?'scope':'ask',
          discover?undefined:canvasOutline(view,id,vi))
        if((response?.edits||response?.reportRules) && before && !scope){
          if(!equal(readCanvas(),before)||!equal(initial?.messages,store?.read<Session>('session:'+id)?.messages))text=stale
          else try{
            if(response.reportRules&&before.graph){
              text=equal(reportRules(before.graph),response.reportRules)
                ?t('Bảng đã dùng các quy tắc này.','These table rules are already active.')
                :suggestEdit(id,configureReport(before.graph,response.reportRules,vi),safe)
            }else if(response.edits)text=suggestEdit(id,compileEdits(before,response.edits,vi),safe)
          }catch(e){text=(e as Error).message}
        }else if(response?.reply){
          if(discover)intake=response.intake??base.intake
          if(scope&&intake&&response.codes){
            intake={...intake,codes:response.codes.length?response.codes:undefined,depth:response.depth??undefined}
          }
          text=response.reply
        }
      } catch { /* The local explanation remains available on a disconnected Studio. */ }
      const time=Date.now()/1000
      wait(previous=>{const next={...previous};delete next[id];return next})
      set(old=>{
        const latest=old.sessions.find(s=>s.id===id)
        if(!latest || latest.versions.length!==version || !equal(latest.messages,base.messages))return old
        if(discover && (!equal(latest.skills,base.skills)||!equal(latest.intake,base.intake)))return old
        if(initial && !equal(initial,store?.read<Session>('session:'+id)))return old
        const updated:Session={...latest,intake,messages:[...latest.messages,
          {role:'You',text:safe,version,time},{role:'Query',text,version,time}]}
        return {...old,sessions:old.sessions.map(s=>s.id===id?updated:s)}
      })
    })()
  }
  function send(value: string, view?: AgentView, editGraph?: WorkflowDraft['editGraph'], fromPA=false) {
    const prompt = value.trim()
    if (!prompt || busy) return
    const key = clean(prompt)
    const before=run.revision?readCanvas():undefined
    if(offers[id]&&(before?.graph||account?.verifiedEdits)&&verbalConfirmation(prompt)){
      draft(old=>({...old,[id]:''}))
      return
    }
    clearOffer()
    if(offers[id]&&/^(cancel|huy|bo qua)[.!]?$/.test(key))return
    if(before?.config&&account?.verifiedEdits)return askTracker(prompt,before)
    if(before&&!session.intake){
      if(undos[id]&&/^(undo|hoan tac)[.!]?$/.test(key))return undoEdit(prompt)
      if(before.config&&offers[id]&&/^(apply|apply changes|ap dung|dong y)[.!]?$/.test(key))return applyDraft(offers[id],prompt)
      const op=directEdit(prompt,!!before.config)
      const edits=op?[op]:before.graph?quickPlan(before,prompt,''):undefined
      if(edits){
        try {
          const change=compileEdits(before,edits,vi)
          if(edits.every(e=>e.op==='focus_step'))return recordTurn(prompt,change.text)
          return before.config?applyDraft(change,prompt):recordTurn(prompt,suggestEdit(id,change,prompt))
        }catch(error){
          if(!account||before.config)return recordTurn(prompt,(error as Error).message)
          return consult(session,prompt,(error as Error).message,undefined,view)
        }
      }
      if((account || session.versions[0]?.factory) && mentionsReview(prompt))return consult(session,prompt,
        t('Hãy nêu bước cần chỉnh, ví dụ “Thêm HITL vào Send”.','Name the step to edit, for example “Add HITL to Send”.'),undefined,view)
    }
    if (account && before?.config) {
      const safe=maskLocal(prompt)
      const result=supplierQuery(safe,before.config,vi)
      if(!result.config)return consult(session,safe,result.reply)
      return applyDraft({before,after:{...before,config:result.config},text:safe},safe,result.reply)
    }
    if(before?.graph && session.versions[0]?.factory){
      const change=editGraph?.(maskLocal(prompt))
      if(change)return recordTurn(prompt,typeof change==='string'?change:suggestEdit(id,change,prompt))
      return consult(session,prompt,t('Mình chưa xử lý được yêu cầu này. Thử lại nhé.',
        'I couldn’t process that request. Please try again.'),undefined,view)
    }
    const start = /^(?:please )?(?:create|build|make|tao|lam)\b/.test(key)
    const requested = /\b(service worker|worker|agent)\b/.exec(key)?.[1]
    const rulesOnly = /\b(?:no |without |khong (?:can |dung )?)(?:an? )?llm\b/.test(key)
    const fresh =
      !!run.revision &&
      ((start && (run.demo || !!requested || rulesOnly)) ||
        /^(?:new |a |an )?(?:agent|worker|service worker|tool)\b/.test(key))

    const current = run.revision?.policy
    const pending = session.intake
    const clarify = (text:string, intake?:Intake, base=session) => {
      const time=Date.now()/1000, version=base.versions.length
      push({...base,intake,messages:[...base.messages,{role:'You',text:maskLocal(prompt),version,time},{role:'Query',text,version,time}]})
      draft(prev=>({...prev,[session.id]:''}))
    }
    if (!run.revision && (pending?.kind==='proposal' || (account && data.bank))) {
      if(pending && cancelIntake(prompt))return clarify(t('Đã hủy đề xuất. Chưa tạo agent.','Proposal cancelled. No agent was created.'))
      if(pending?.kind==='proposal' && pending.spec && confirmBuild(prompt)){
        const problem=issue(pending.spec)
        if(problem)return clarify(problem)
        const skills=[...(session.skills??[]),...(pending.skills??[]).filter(skill=>!session.skills?.includes(skill))]
        if(skills.length>skillLimit)return clarify(t('Hãy bớt kỹ năng trước khi tạo agent.','Remove a skill before building.'),pending)
        const report=!needsInput(skills)&&reportFor(pending.request)
        if(report && data.bank && !data.bank.policies.some(p=>p.code===reports[report][0]))
          return clarify(t('Tài khoản chưa có quyền xem nguồn này.','This register is outside your current workspace.'))
        build(pending.spec,pending.request,pending.spec.title,{...session,skills},undefined,maskLocal(prompt))
        draft(prev=>({...prev,[session.id]:''}))
        return
      }
    }
    if (account && data.bank && !run.revision) {
      const shortcut=!fromPA && !pending && !session.messages.length && directCommand(prompt,!!session.skills?.length)
      if(!shortcut && !policyAction(prompt,data.bank,pending)){
        const offline=disconnected(prompt,data.bank,vi,pending)
        return consult(session,prompt,offline.text,offline.intake,undefined,true)
      }
    }
    if (!account && !run.revision && (fromPA || pending?.kind==='proposal')) {
      // Guest Query previews a local definition. It has no access to shared Studio data.
      // The local composer reads one short message. A longer brief starts with its goal and steps.
      const plan = query(prompt,pending?.spec)
      if (!plan.draft) return clarify(plan.text,pending)
      return clarify(t('Đây là bản xem trước trên dữ liệu mẫu. Bạn muốn đổi gì trước khi tạo agent?',
        'Here is a local preview with sample data. Would you like to change anything before building?'),
        {kind:'proposal',lang:vi?'vi':'en',request:pending?.request??prompt,spec:plan.draft})
    }
    const launching = policyRequest(prompt) && (!run.revision || fresh || start)
    const revise = current && /^(?:doi|chi lay|chi giu|chuyen|cap nhat|thay doi|change|switch|use|only|include|exclude)\b/.test(key)
    if (pending?.kind==='policy'||launching||revise) {
      const base=launching&&fresh&&!pending?newSession():session
      const prior=pending?.kind==='policy'?pending:revise
        ? {...current,kind:'policy' as const,request:run.revision!.request,lang:current!.lang}:undefined
      const turn=policyTurn(prompt,data.bank?.policies??[],vi,prior)
      if(turn.plan && prior){
        build(policySpec(turn.plan),prior.request,turn.text,base,turn.plan,maskLocal(prompt))
        draft(prev=>({...prev,[session.id]:''}))
      } else if(account && turn.intake && !/\b[a-z]{2,8}-\d+\b/.test(key) &&
        !(prior&&intakeChoices(prior,data.bank?.policies??[]).includes(prompt))){
        consult(base,prompt,turn.text,turn.intake)
      } else clarify(turn.text,turn.intake,base)
      return
    }
    if(pending?.kind==='fields'&&!fresh&&!start){
      const vn=pending.lang==='vi'
      if(cancelIntake(prompt))return clarify(vn?'Đã hủy yêu cầu.':'Request cancelled.')
      const fields=prompt.replace(/^(?:các )?(?:trường|cột|fields?|columns?)\s*[:=]?\s*/i,'')
      if(!/[,;]/.test(fields))return clarify(vn?'Hãy cho mình ít nhất hai cột, cách nhau bằng dấu phẩy. Hoặc nhập “hủy”.':'List at least two fields separated by commas, or type “cancel”.',pending)
      const result=query(pending.request+' with fields: '+maskLocal(fields))
      if(!result.draft)return clarify(result.text,pending)
      build(result.draft,pending.request,result.text,session,undefined,maskLocal(prompt))
      draft(prev=>({...prev,[session.id]:''}))
      return
    }
    const explanation=agentGuide(prompt,view,vi)
    const guide = explanation || (!fresh && editGraph?.(maskLocal(prompt)))
    if(guide&&typeof guide!=='string')return recordTurn(prompt,suggestEdit(id,guide,prompt))
    const reply = guide ? { text: guide } : skillRequest(prompt) ? { text: '', draft: undefined } : query(prompt, fresh ? undefined : run.revision?.spec)
    let created: Recipe | undefined
    if (!guide && skillRequest(prompt)) {
      try {
        created = craft(prompt)
        const link = !run.revision && (session.skills?.length ?? 0) < skillLimit
        reply.text = 'Saved “' + created.name + '” in Skills. ' + (link
          ? 'It will run in the next workflow you build here.'
          : 'Open Add skill to insert it into a workflow.')
      } catch (error) { reply.text = (error as Error).message }
    }
    const spec = reply.draft
    let text = reply.text
    const report = data.bank && spec && (!run.revision || fresh) && reportFor(prompt)
    if(account && !fresh && run.revision && !created && (explanation || (!guide&&!spec))) {
      return consult(session,prompt,text,undefined,view)
    }
    if (current && !fresh && !guide && !created) {
      return clarify(current.lang==='vi'
        ? 'Agent tổng hợp '+current.codes.join(', ')+'. Bạn có thể nhập “Đổi sang checklist” hoặc “Chỉ lấy MS-01” rồi xác nhận kế hoạch mới.'
        : 'This agent covers '+current.codes.join(', ')+'. Try “Switch to checklist” or “Only MS-01” and confirm the new plan.')
    }
    if (spec && (!run.revision||fresh) && !report && !session.skills?.length &&
      spec.fields.map(f=>f.name).join(',')==='Name,Owner,Date,Status,Notes' &&
      !/\b(fields?|columns?|cot|truong|table|board|kanban|tracker|by topic|theo chu de)\b/.test(key)) {
      const lang=vi?'vi':'en'
      return clarify(lang==='vi'
        ? 'Mình chưa xác định được nguồn cho tác vụ này. Nếu muốn quản lý bằng bảng nhập liệu, bạn cần những cột nào? Ví dụ “Mã hồ sơ, Hạn xử lý, Người phụ trách”. Bạn cũng có thể mô tả lại yêu cầu hoặc nhập “hủy”.'
        : 'I could not identify a data source. If you want a manual register, which fields should it have? For example “Case ID, Due date, Owner”. You can also rephrase the request or type “cancel”.',
        {kind:'fields',request:maskLocal(prompt),lang},fresh?newSession():session)
    }
    if (report && data.bank && !data.bank.policies.some(p=>p.code===reports[report][0])) {
      const time = Date.now()/1000
      const version = session.versions.length
      push({ ...session, messages:[...session.messages, {role:'You',text:maskLocal(prompt),time,version},
        {role:'Query',text:'This register is outside your current workspace.',time,version}] })
      draft((prev) => ({ ...prev, [session.id]: '' }))
      return
    }
    if (report && spec) {
      const [code, name, source] = reports[report]
      spec.title = name
      text += ' SPD Bank · ' + code + ' · ' + source + '.'
    }
    if (!guide && !spec && run.revision && !skillRequest(prompt)) {
      if (/progress|working|who is|tien do|ai dang|trang thai/.test(key)) {
        const current = run.active.map((agent) => agent.name + ' · ' + agent.task?.title).join('\n')
        text =
          run.done +
          ' of 10 tasks complete for ' +
          run.revision.spec.title +
          '. ' +
          (current || 'The package is ready to download.')
      } else if (/changed|difference|compare|thay doi|khac gi/.test(key)) {
        const last = session.versions[w.version - 2]?.spec
        if (!last) text = 'This is the first version of this workflow.'
        else {
          const before = last.fields.map((f) => f.name)
          const after = run.revision.spec.fields.map((f) => f.name)
          const changes = [
            ...after.filter((f) => !before.includes(f)).map((f) => 'Added ' + f),
            ...before.filter((f) => !after.includes(f)).map((f) => 'Removed ' + f),
            ...(['title', 'layout', 'formula', 'accent', 'search', 'csv', 'summary'] as const)
              .filter((k) => last[k] !== run.revision.spec[k])
              .map((k) => k + ' · ' + last[k] + ' → ' + run.revision.spec[k]),
          ]
          text =
            'Compared with v' +
            (w.version - 1) +
            '\n' +
            (changes.join('\n') || 'No changes to the field list or modules.')
        }
      }
    }
    draft((prev) => ({ ...prev, [session.id]: '' }))
    if (spec) {
      if (!run.revision || fresh) {
        text += ' Select Run or open Agent settings to schedule it.'
        if (/news|headlines?|novelty|rss|tin tuc|tin moi|diem tin|scrape/.test(key)) {
          text +=
            ' It compares sample RSS, Atom or pasted headlines locally.'
        }
      }
      const base = fresh ? newSession() : session
      build(spec, prompt, text, base)
    } else {
      const time = Date.now() / 1000
      const messages: Message[] = [
        ...session.messages,
        { role: 'You', text: prompt, version: w.version, time },
        { role: 'Query', text, version: w.version, time },
      ]
      const skills = session.skills ?? []
      if (created && !run.revision && skills.length < skillLimit) {
        push({ ...session, messages, skills: [...skills.filter(s => typeof s === 'string' || s.name !== created!.name), created] })
      } else if (run.demo) chat(messages)
      else
        set((old) => ({
          ...old,
          sessions: old.sessions.map((s) => (s.id === session.id ? { ...s, messages } : s)),
        }))
    }
  }
  const recording=useRecordingQuery(projectEntry,session.id)
  const submitted = useRef(false)
  useEffect(()=>{
    if(!pipBuild?.turn||!pipBuild.brief||pipBuild===staleBuild)return
    const request:PipRequest={id:pipBuild.id,brief:pipBuild.brief,turn:pipBuild.turn,ticket:pipBuild.ticket}
    const {id,turn}=request
    const key=conversationKey()
    const controller=new AbortController()
    const {signal}=controller
    const current=()=>!signal.aborted&&key===conversationKey()
    const t=(vn:string,en:string)=>vi?vn:en
    async function submit(){
      if(!currentPreview(request))throw Error('409')
      const library=readRecipes()
      const result=await buildPipProject(request,vi,signal)
      if(!current())return
      if('clarify' in result){setBuildError(result.clarify);return}
      if(projectChat(id).at(-1)?.id!==turn)throw Error('409')
      const saved=loadWorkspace()
      const prior=saved.sessions.find(s=>s.id===id&&s.versions.length)
      const next=prior??result.session
      if(!prior){
        if(result.created.length&&!equal(library,readRecipes()))throw Error('409')
        const updated=result.created.reduce((items,recipe)=>updateLibrary(items,recipe),library)
        if(account){
          if(!await account.write({['session:'+id]:next,...(result.created.length?{recipes:updated}:{})}))throw Error('409')
        }else{
          if(result.created.length)localStorage.setItem(recipeKey,JSON.stringify(updated))
          localStorage.setItem(storageKey,JSON.stringify({
            sessions:[next,...saved.sessions.filter(s=>s.id!==id)],current:id,version:1,
          }))
        }
        if(result.created.length&&current())storeRecipes(updated)
      }
      if(key!==conversationKey())return
      attachProjectChats(new Set([id]))
      finishTransfer(id)
      if(!current())return
      previous.current.set(id,next)
      set(old=>({...old,version:old.current===id?next.versions.length:old.version,
        sessions:[next,...old.sessions.filter(s=>s.id!==id)]}))
    }
    void submit().catch(error=>{
      if(!current())return
      if(error instanceof Error&&error.message==='409'){
        const restored=retirePreview(request)
        setStaleBuild(pipBuild)
        setBuildError(restored?t('Bản xem trước đã hết hiệu lực. Mở lại yêu cầu với Pip để kiểm tra và duyệt bản mới.',
          'This preview is no longer valid. Return to Pip to recheck the brief and approve a new preview.'):
          t('Cuộc trò chuyện đã thay đổi. Mở Pip để xem phiên bản mới nhất.',
            'The conversation changed. Open Pip to review the latest version.'))
      }else setBuildError(messageFor(t,error))
    })
    return ()=>controller.abort()
  },[pipBuild,attempt,vi,staleBuild])
  useEffect(() => {
    if (!projectEntry || session.id!==projectEntry.id) return
    if(!projectEntry.brief||projectEntry.turn){
      if(session.versions.length)finishTransfer(session.id)
      return
    }
    if (session.messages.length || session.versions.length) {
      finishTransfer(projectEntry.id)
      return
    }
    if (submitted.current) return
    if(projectEntry.recording){
      if(!recording?.job)return
      submitted.current=true
      void recordTurn(projectEntry.brief,t('Factory đã nhận các bước làm mẫu. Xem lại quy trình trước khi xác nhận.',
        'Factory received the recorded steps. Review the workflow before confirming.'))
      return
    }
    submitted.current = true
    send(projectEntry.brief, undefined, undefined, true)
  }, [projectEntry, session, recording?.job])
  return {
    recording,
    assembly,
    startPipProject,
    pipBuild:pipBuild&&{brief:pipBuild.brief,error:buildError,retry:pipBuild===staleBuild?undefined:()=>{
      setBuildError('')
      retryBuild(n=>n+1)
    }},
    bank: data.bank,
    firstDesk,
    sessions,
    run,
    busy,
    answering,
    assistant:{readCanvas,applyDraft,askTracker,undoEdit,clearOffer,offer:offers[id],undo:undos[id],recordTurn,updateIntent,manualEdit,
      reviewBlocked:()=>canvas?.current?.id===id&&!!canvas.current.blocked,
      getView:undefined as (()=>AgentView|undefined)|undefined,
      travel:(redo:boolean)=>id===supplierId?account?.travelTracker(redo):
        canvas?.current?.id===id&&(redo?canvas.current.redo():canvas.current.undo()),
      propose:(change:ChangeSet)=>offer(old=>({...old,[id]:change}))},
    // Signed-in users get the live status and retry controls from AccountSync.
    saved: !!account || saved,
    pick,
    restoreDesk,
    forgetLocalAgent(id:string) {
      if(account)return
      if(hostedTour && id===chatExample.id){
        try { localStorage.setItem(chatKey+'.removed','1') } catch { persist(false) }
      }
      if(id===starter.id){
        try {
          localStorage.setItem(exampleKey+'.removed','1')
          localStorage.removeItem(exampleKey)
        } catch { persist(false) }
        hide(true)
      }
      set(old=>{
        const sessions=old.sessions.filter(s=>s.id!==id)
        return old.current===id?firstAvailable(sessions):{...old,sessions}
      })
    },
    recipes,
    saveRecipe,
    craft,
    forget: (recipe: Recipe) => saveRecipe(undefined, recipe),
    skillSets,
    saveSet,
    nextSkills: nextBuild?.skills ?? [],
    planSkills,
    selectSkill,
    create,
    send,
    compose: (spec: Definition) =>
      build(
        spec,
        (run.revision ? 'Edit ' : 'Create ') + spec.title + ' · ' + spec.fields.map((f) => f.name).join(', '),
        modules(spec),
        session,
      ),
    draft: drafts[session.id] ?? '',
    write: (value: string) => draft((prev) => ({ ...prev, [session.id]: value })),
  }
}
export type Workshop = ReturnType<typeof useWorkshop>
