import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { SupplierToolbar } from './SupplierToolbar'
import type { WorkflowBack } from '../WorkflowLayout'
import { account, equal } from '../shared'
import { effects, trackIntent, withIntent } from '../intent'
import type { Session } from '../factory'
import { useLanguage } from '../language'
import { supplierId, type Command, type Config, type NodePositions } from './types'
import { retarget } from './flow'
import { SupplierCanvas } from './SupplierCanvas'
import { TrackerSchedule, useTrackerState } from './Schedule'
import { TaskReview } from './TaskReview'
import { Sheet, Gmail } from './Review'
import { maskLocal } from './privacy'
import { describeChanges, describeImpact, formParameters, toProposal, trackerMessage, type Proposal } from './verifiedEdits'
import './editor.css'

const emptyPositions:NodePositions = {}
const subscribe = (listener:()=>void) => account!.subscribe(listener)
type Panel = 'task'|'sheet'|'gmail'|'settings'|'replace'|''
type Props = {
  launch: {current:string}
  back:WorkflowBack; showActivity:()=>void; hiddenPanel:boolean; openQuery:()=>void
}

function Window({name, title, close, children, busy}:{
  name:Panel; title:string; close:()=>void; children:ReactNode; busy:boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const {t} = useLanguage()
  // Put the inbox in the browser's top layer before mounting the nested draft.
  const [shown,setShown]=useState(false)
  useLayoutEffect(()=>{
    const box = dialog.current!
    box.showModal()
    setShown(true)
    return ()=>box.close()
  },[])
  return <dialog ref={dialog} aria-label={title} className={'supplier-dialog sd-'+name}
    onCancel={e=>{e.preventDefault(); if(!busy) close()}}
    onKeyDown={e=>e.stopPropagation()}>
    <button className="sd-close" disabled={busy} onClick={close} aria-label={t('Đóng','Close')}><X /></button>
    {shown && children}
  </dialog>
}

export function SupplierEditor({launch,back,showActivity,hiddenPanel,openQuery}:Props) {
  const { t } = useLanguage()
  const store = account!
  const tracker = useTrackerState()
  const { state, setLocal, config, status, locked, pending } = tracker
  const positions = useSyncExternalStore(subscribe,()=>store.read<NodePositions>('supplierPositions') ?? emptyPositions)
  const undo = useSyncExternalStore(subscribe,()=>store.trackerUndo)
  const redo = useSyncExternalStore(subscribe,()=>store.trackerRedo)
  const [modal,setModal] = useState<{name:Panel;revision:number;edit?:()=>void}>({name:'',revision:0})
  const open = (name:Panel,edit?:()=>void)=>setModal({name,revision:state.revision,edit})
  const panel = modal.name
  const [skills,showSkills]=useState(false)
  const [action,change] = useState<Command['action']>()
  const [confirming,confirm] = useState(false)
  const working = !!action||confirming
  const [error,warn] = useState('')
  const refreshNeeded=useSyncExternalStore(subscribe,()=>store.trackerNeedsRefresh)
  const busy = working || status === 'saving'||refreshNeeded
  const close = () => open('')
  useEffect(() => {
    if (launch.current !== supplierId || busy) return
    launch.current = ''
    if (state.phase === 'checkpoint') return open('task')
    if (state.phase === 'drafts') return open('gmail')
    if (state.phase === 'preview' || state.phase === 'review') return open('sheet')
    void command({action: 'preview'})
  }, [launch, busy, state.phase])
  useEffect(()=>{
    const settings = () => setModal({name:'settings',revision:state.revision})
    window.addEventListener('atoms:supplier-settings',settings)
    return ()=>{
      window.removeEventListener('atoms:supplier-settings',settings)
    }
  },[state.revision])
  // A modal is an approval of the exact revision that was opened. Never carry a
  // stale edit over to a new run or a decision taken by a second browser.
  useEffect(()=>{
    if (!working && state.revision > modal.revision && panel && panel !== 'settings') {
      setModal({name:'',revision:0})
      warn(t('Hồ sơ vừa thay đổi. Hãy mở lại để kiểm tra.', 'This run changed. Reopen the node to review the latest version.'))
    }
  },[state.revision,modal.revision,working,panel,t])

  const save = (next:Config, layout?:NodePositions) => {
    if(pending||working)return
    const supplierConfig=retarget(config,next)
    const sessionKey='session:'+supplierId
    const session=store.read<Session>(sessionKey)
    const before={config},after={config:supplierConfig}
    const changed=session&&!equal(effects(before),effects(after))
      ? withIntent(session,trackIntent(session.versions.at(-1)?.intent,after,before)):undefined
    void store.write({supplierConfig,...(layout?{supplierPositions:layout}:{}),
      ...(changed?{[sessionKey]:changed}:{})})
  }
  const command = async (c:Command) => {
    if (busy || (panel && modal.revision !== state.revision)) return
    if (c.action === 'preview' && (pending || state.scheduled) && panel !== 'replace') return open('replace')
    if (c.action === 'run' && !locked) return
    warn('')
    change(c.action)
    try {
      const next = await store.tracker(['preview','run'].includes(c.action) ? {...c,config} : c,state.revision)
      setLocal(next)
      const showDraft=state.phase!=='drafts' && next.phase==='drafts'
      setModal({name:showDraft||panel==='gmail'?'gmail':'',revision:next.revision})
    } catch {
      close()
      warn(t('Chưa xác nhận được. Kiểm tra kết nối và tải lại trạng thái trước khi thử lại.',
        'Could not confirm this change. Check sync and reload the latest state before retrying.'))
    } finally { change(undefined) }
  }
  useEffect(()=>{
    const preview=()=>{if(!panel&&!pending)void command({action:'preview'})}
    window.addEventListener('atoms:supplier-preview',preview)
    return ()=>window.removeEventListener('atoms:supplier-preview',preview)
  })
  const labels = {
    task:t('Duyệt tác vụ','Task review'), sheet:t('Bảng trạng thái','Supplier status'), gmail:'Gmail', settings:t('Cài đặt quy trình','Workflow settings'),
    replace:t('Chạy thử lại?','Start another preview?'),
  }
  const review = {state,busy,locked,onCommand:command}
  const editStep = modal.edit && !pending && !busy && state.revision===modal.revision
    ? () => { close(); modal.edit?.() } : undefined
  const history={
    undo:!undo||working||pending?undefined:()=>store.travelTracker(false),
    redo:!redo||working||pending?undefined:()=>store.travelTracker(true)
  }
  return <section className="workflow-editor supplier-editor">
    <SupplierToolbar back={back} history={history} skills={skills} showSkills={showSkills}
      hiddenPanel={hiddenPanel} openQuery={openQuery} />
    {error && <div className="sd-warning" role="alert">{error}<button onClick={()=>warn('')}><X/></button></div>}
    {refreshNeeded&&<div className="sd-warning" role="alert">
      {t('Chưa xác minh được bản đã lưu.','Save could not be verified.')}
      <button type="button" onClick={()=>location.reload()}>{t('Tải lại','Reload')}</button>
    </div>}
    <SupplierCanvas {...review} history={history} addSkill={()=>showSkills(true)} reading={action==='preview'||action==='run'} config={config} positions={positions} onConfig={save}
      skills={skills} closeSkills={()=>showSkills(false)} onTask={()=>open('task')}
      onPositions={p=>void store.write({supplierPositions:p})} onActivity={showActivity}
      schedule={<TrackerSchedule tracker={tracker} canvas disabled={working} />}
      onSheet={edit=>open('sheet',edit)} onGmail={edit=>open('gmail',edit)} onSettings={()=>open('settings')}/>
    {panel && <Window name={panel} title={labels[panel]} close={close} busy={working}>
      {panel === 'task' && <TaskReview {...review}/>}
      {panel === 'settings' && <Settings config={config} save={c=>{save(c);close()}}
        pending={pending} busy={busy} confirm={confirm} close={close}/>}
      {panel === 'sheet' && <Sheet {...review} onEdit={editStep} close={close}/>}
      {panel === 'gmail' && <Gmail key={state.runId} {...review} onEdit={editStep}/>}
      {panel === 'replace' && <div className="sd-pad">
        <h2>{labels.replace}</h2>
        <p>{t('Lần chạy thử mới sẽ thay thế bảng và các thư chưa gửi, đồng thời tắt lịch hiện tại. Lịch sử và thư đã gửi vẫn được giữ.',
          'A new preview replaces this sheet and unsent drafts and pauses the schedule. Activity and sent messages are retained.')}</p>
        <button className="sd-blue" disabled={busy} onClick={()=>command({action:'preview'})}>{t('Chạy thử lại','Replace & preview')}</button>
      </div>}
      {working && <LoaderCircle className="sd-spin"/>}
    </Window>}
  </section>
}

function Settings({config,save,pending,busy,confirm,close}:{config:Config;save:(c:Config)=>void
  pending:boolean;busy:boolean;confirm:(saving:boolean)=>void;close:()=>void}) {
  const {t,vi} = useLanguage()
  const store=account!
  const [base]=useState(()=>({config,revision:store.revision}))
  const revision=useSyncExternalStore(subscribe,()=>store.revision)
  const [next,set] = useState(config)
  const [error,warn]=useState('')
  const [offer,propose]=useState<{config:Config;proposal:Proposal}>()
  const verified=store.verifiedEdits
  const stale=base.revision!==revision||!equal(config,base.config)
  const edits=verified?formParameters(base.config,next):[]
  const mixed=edits.length>0&&(['owner','mail','mailSummary','extract','gmail'] as const).some(k=>base.config[k]!==next[k])
  const proposal=offer?.config===next?offer.proposal:undefined
  const blocked=pending||stale||mixed||edits.length>6
  useEffect(()=>{
    warn('')
    propose(undefined)
    const changes=formParameters(base.config,next)
    if(!verified||!changes.length||blocked||changes.some(c=>Number.isNaN(c.value)))return
    const controller=new AbortController()
    const timer=window.setTimeout(async()=>{
      try{
        const response=await store.assist(supplierId,vi?'Cài đặt quy trình':'Workflow settings',vi?'vi':'en',
          'ask',undefined,{signal:controller.signal,focus:''},changes)
        if(controller.signal.aborted)return
        const proposal=toProposal(response,base.config,base.revision)
        if(!proposal||proposal.changes.length!==changes.length||
          !proposal.changes.every(c=>c.after===next[c.field])){
          warn(trackerMessage(response.outcome?.reasonCode??'unverified',vi,response.outcome?.field))
          return
        }
        propose({config:next,proposal})
      }catch{
        if(!controller.signal.aborted)warn(trackerMessage('advisor_unavailable',vi))
      }
    },250)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[store,verified,base,next,vi,blocked])
  const submit=async()=>{
    if(busy||blocked)return
    if(!edits.length)return save({...next,owner:maskLocal(next.owner.trim())})
    if(!proposal)return
    confirm(true)
    try{
      const result=await store.confirmTracker(proposal)
      if(result==='verified')close()
      else warn(trackerMessage(result,vi))
    }finally{confirm(false)}
  }
  const numeric = (key:'minDays'|'limit'|'hour'|'reminderDays',label:string,min=0,max=365) =>
    <label>{label}<input type="number" required min={min} max={max} defaultValue={next[key]}
      onChange={e=>set({...next,[key]:e.target.valueAsNumber})}/></label>
  const toggle = (key:'mail'|'extract'|'mailSummary'|'gmail'|'readyOnly'|'activeOnly',label:string) =>
    <label><input type="checkbox" checked={next[key]??true} onChange={e=>set({...next,[key]:e.target.checked})}/>{label}</label>
  return <form className="sd-pad" onSubmit={e=>{e.preventDefault();void submit()}}>
    <h2>{t('Cài đặt quy trình','Workflow settings')}</h2>
    <p>{t('Thay đổi có hiệu lực sau khi chạy thử và duyệt lại.', 'Preview and approve changes before they take effect.')}</p>
    <div className="sd-fields">
      <label>{t('Người phụ trách','Owner')}<input maxLength={40} value={next.owner} placeholder="Risk, Linh…" onChange={e=>set({...next,owner:e.target.value})}/></label>
      <label>{t('Sắp xếp','Sort by')}<select value={next.sort} onChange={e=>set({...next,sort:e.target.value as Config['sort']})}>
        <option value="age">{t('Chờ lâu nhất','Longest wait')}</option><option value="supplier">{t('Nhà cung cấp','Supplier')}</option>
      </select></label>
      {numeric('minDays',t('Thời gian chờ tối thiểu (ngày)','Min. days waiting'))}
      {numeric('limit',t('Số dòng tối đa','Row limit'),1,100)}
      {numeric('reminderDays',t('Nhắc sau (ngày)','Remind after (days)'))}
      {verified&&<label>{t('Ngôn ngữ thư','Draft language')}
        <select value={next.language} disabled={!next.gmail}
          onChange={e=>set({...next,language:e.target.value as Config['language']})}>
          <option value="en">{t('Tiếng Anh','English')}</option>
          <option value="vi">{t('Tiếng Việt','Vietnamese')}</option>
        </select>
      </label>}
    </div>
    <div className="sd-checks">
      {toggle('activeOnly',t('Chỉ đang hoạt động','Active suppliers only'))}
      {toggle('readyOnly',t('Chỉ sẵn sàng ký','Ready to sign only'))}
      {toggle('mail',t('Đọc luồng email','Read email threads'))}
      {toggle('extract','AI Extract')}
      {toggle('mailSummary','AI Summary')}
      {toggle('gmail',t('Soạn thư nhắc','Draft reminders'))}
    </div>
    <div aria-live="polite" className="sd-changes">
      {error|| (pending?trackerMessage('review_locked',vi):stale?trackerMessage('stale',vi):
        mixed?t('Hãy lưu thay đổi nguồn hoặc người phụ trách riêng với bộ lọc và thư nhắc.',
          'Save source and owner changes separately from filters and reminders.'):
        edits.length>6?t('Mỗi lần có thể sửa tối đa 6 trường.','Change up to six fields at once.'):
        proposal?describeChanges(proposal.changes,vi)+'\n'+describeImpact(proposal.preview,vi):
        edits.length?t('Đang kiểm tra…','Checking changes…'):'')}
    </div>
    <button disabled={busy||blocked||!!edits.length&&!proposal} className="sd-blue">{t('Lưu thay đổi','Save changes')}</button>
  </form>
}
