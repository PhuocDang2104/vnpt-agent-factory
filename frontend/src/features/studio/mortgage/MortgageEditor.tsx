import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { Activity, ArrowLeft, CalendarClock, ChevronRight, CirclePlay, House, LoaderCircle, Pencil, Square, X } from 'lucide-react'
import { account } from '../shared'
import { useLanguage } from '../language'
import type { WorkflowBack } from '../WorkflowLayout'
import { Pip } from '../recorder/workspace/Pip'
import { Mark, MortgageGraph } from './Graph'
import { labelsFor, mortgageId, mortgageName, stages, type Mortgage, type MortgageAction, type NodeId } from './workflow'
import { Results } from './Results'

type Props={launch:RefObject<string>;back:WorkflowBack;showActivity:()=>void;queryOpen:boolean;openQuery:()=>void;dismissPanel:()=>void}
const subscribe=(listener:()=>void)=>account!.subscribe(listener)
const snapshot=()=>account!.read<Mortgage>('mortgage')
type Send=(command:MortgageAction)=>void
const reviewing=(state:Mortgage)=>['review','drafts'].includes(state.phase)

function FollowUp({state,send,close,busy}:{state:Mortgage;send:Send;close:()=>void;busy:boolean}){
  const {t}=useLanguage()
  const [days,setDays]=useState(state.days)
  const [enabled,setEnabled]=useState(state.followUp)
  const [query,type]=useState('')
  const [answer,reply]=useState('')
  const changed=days!==state.days||enabled!==state.followUp
  function interpret(){
    const threshold=query.match(/\b(\d+)\s*(days?|ngày)/i)
    if(threshold&&+threshold[1]>=1&&+threshold[1]<=90){
      setDays(+threshold[1]);setEnabled(true)
      reply(t('Tôi sẽ chỉ soạn lời nhắc khi vượt số ngày này.','I’ll draft follow-ups only after this many full days.'))
    }else if(/(disable|remove|turn off|tắt|bỏ).*(follow|remind|nhắc)/i.test(query)){
      setEnabled(false)
      reply(t('Dừng sau khi duyệt bảng.','Stop after the sheet is approved.'))
    }else{
      reply(t('Tôi có thể đổi số ngày hoặc tắt nhắc việc. Không được bỏ qua duyệt.',
        'I can change the waiting period or turn off reminders. Both review steps are required for any message.'))
    }
  }
  return <aside className="mh-pip">
    <header><Pip motion="idle"/><b>Pip · {t('Nhắc hồ sơ','Follow-up rules')}</b><button onClick={close} aria-label={t('Đóng','Close')}><X/></button></header>
    <p>{t('Sau khi duyệt bảng, Gmail chỉ nhắc giấy tờ còn thiếu. Teams nhắc nhân viên xác minh giấy tờ đã nhận.',
      'After sheet approval, Gmail requests only missing documents. Teams asks staff to verify items already received.')}</p>
    <form onSubmit={e=>{e.preventDefault();interpret()}}>
      <textarea aria-label={t('Đề xuất thay đổi','Request a change')} value={query} onChange={e=>type(e.target.value)}
        placeholder={t('Nhắc sau 5 ngày','Add follow-ups after 5 days')}/>
      <button disabled={!query.trim()}>Pip <ChevronRight/></button>
    </form>
    {answer && <p role="status">{answer}</p>}
    <label><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> {t('Soạn lời nhắc','Draft follow-ups')}</label>
    <label>{t('Quá','More than')} <input type="number" disabled={!enabled} value={days||''} min="1" max="90" onChange={e=>setDays(Number(e.target.value))}/> {t('ngày','days')}</label>
    <p>{reviewing(state)?t('Hoàn tất hoặc dừng lượt duyệt trước khi chỉnh sửa.','Finish or stop the active review before editing.'):
      t('Chỉnh sửa sẽ tạm tắt lịch. Duyệt bảng mới để đặt lịch lại.','Editing pauses the schedule. Approve the new sheet before scheduling again.')}</p>
    <button className="mh-action" disabled={busy||!changed||reviewing(state)||!Number.isInteger(days)||days<1||days>90}
      onClick={()=>send({action:'configure',days,followUp:enabled})}>{t('Áp dụng','Apply change')}</button>
  </aside>
}

function Preview({state,id,open,send,busy,close,edit}:{state:Mortgage;id:NodeId;open:(id:NodeId)=>void;send:Send;busy:boolean;close:()=>void;edit:()=>void}){
  const {t}=useLanguage()
  const modal=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const element=modal.current!
    element.showModal()
    return ()=>element.close()
  },[])
  const [title,sub]=labelsFor(t,state.days)[id]
  return <dialog className="mh-dialog" ref={modal} onCancel={close} aria-label={title}>
    <header>
      <Mark id={id}/><div><b>{title}</b><small>SPD Bank Hong Kong · {sub} · {t('Mẫu','Synthetic')}</small></div>
      <button onClick={edit}><Pencil/>{t('Chỉnh quy tắc','Edit rules')}</button>
      <button onClick={close} aria-label={t('Đóng','Close')}><X/></button>
    </header>
    <fieldset disabled={busy}>
      <Results key={id} state={state} id={id} open={open} send={send}/>
    </fieldset>
  </dialog>
}

export function MortgageEditor({launch,back,queryOpen,openQuery,dismissPanel,showActivity}:Props) {
  const {t}=useLanguage()
  const remote=useSyncExternalStore(subscribe,snapshot)
  const [state,update]=useState(remote)
  const [detail,open]=useState<NodeId>()
  const [busy,setBusy]=useState(false)
  const lock=useRef(false)
  const [notice,note]=useState<'stale'|'error'|'changed'|'complete'>()
  const [step,play]=useState<number>()
  const [calendar,schedule]=useState(false)
  const mounted=useRef(false)
  const running=step!==undefined

  useEffect(()=>{
    mounted.current=true
    let current=true
    if(!remote)account!.mortgage().then(data=>{
      if(current)update(old=>old&&old.revision>=data.revision?old:data)
    }).catch(()=>{if(current)note('error')})
    return ()=>{mounted.current=false;current=false}
  },[remote])
  useEffect(()=>{
    if(remote&&!busy&&(!state||remote.revision>state.revision)){
      update(remote);open(undefined);play(undefined);schedule(false)
      if(state)note('stale')
    }
  },[busy,remote,state])
  useEffect(()=>{
    if(step===undefined)return
    if(step===6){play(undefined);open('sheet');return}
    const timer=setTimeout(()=>play(step+1),480)
    return ()=>clearTimeout(timer)
  },[step])

  async function send(command:MortgageAction){
    if(!state||lock.current||running)return
    lock.current=true
    setBusy(true);note(undefined);schedule(false)
    try{
      const next=await account!.mortgage(command,state.revision)
      if(!mounted.current)return
      update(next)
      if(command.action==='run'){
        if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('.studio.still'))open('sheet')
        else play(0)
      }else if(command.action==='approveSheet'||command.action==='approveDraft'||command.action==='skipDraft'){
        open(next.phase==='drafts'?'approve':undefined)
        if(next.phase==='complete')note('complete')
      }else{
        open(undefined)
        if(command.action==='configure')dismissPanel()
        if(next.phase==='changed')note('changed')
      }
    }catch{
      if(!mounted.current)return
      open(undefined);note('error')
      account!.mortgage().then(s=>{if(mounted.current){update(s);note('stale')}}).catch(()=>{})
    }finally{
      lock.current=false
      if(mounted.current)setBusy(false)
    }
  }
  function run(){
    if(!state)return
    if(reviewing(state))open(state.phase==='review'?'sheet':'approve')
    else void send({action:'run'})
  }
  useEffect(()=>{
    if(state&&launch.current===mortgageId){
      launch.current=''
      run()
    }
  })
  const feedback=notice==='error'?t('Không tải được hồ sơ. Vui lòng tải lại.','Could not load the register. Please reload.'):
    notice==='stale'?t('Đã tải lại hồ sơ. Kiểm tra bản hiện tại trước khi duyệt.','Workspace refreshed. Check the current version before approval.'):
    notice==='complete'?t('Đã hoàn tất. Xem biên nhận ở Hộp thư thử.','Review complete. Check the test outbox for receipts.'):
    notice==='changed'?t('Hồ sơ đã thay đổi. Chạy lại để cập nhật.','Source updated. Run again to refresh the sheet.'):''
  const pending=state&&reviewing(state)
  const done=stages.slice(0,step??(!state?.rows.length?0:state.phase==='review'?5:state.phase==='drafts'?8:state.phase==='complete'&&state.followUp?10:6)).flat()
  const edit=()=>{open(undefined);schedule(false);openQuery()}
  return <section aria-label={mortgageName} className="workflow-editor mh-editor">
    <header className="mh-bar">
      <button aria-label={back.label} onClick={back.go}><ArrowLeft/></button>
      <House/><b title={mortgageName}>{mortgageName}</b>
      <button onClick={showActivity}><Activity/><span>{t('Hoạt động','Activity')}</span></button>
      <button className="mh-talk" aria-expanded={queryOpen} onClick={queryOpen?dismissPanel:edit}><Pip motion="idle"/>Pip</button>
    </header>
    {!state?<p role="status">{feedback||t('Đang tải hồ sơ…','Opening applications…')}</p>:
      <div className="mh-body">
        <div className="mh-main">
          <div className="mh-ribbon">
            <button aria-expanded={calendar} onClick={()=>schedule(!calendar)}><CalendarClock/>{state.scheduled?'08:00 HKT':t('Thủ công','Manual')}</button>
            <span className="mh-byline">Evelyn Chan · {t('Chuyên viên vay mua nhà','Mortgage Specialist')}</span>
            <span>SPD Bank Hong Kong · {t('Dữ liệu mẫu','Synthetic data')}</span>
            <button className="mh-link" onClick={()=>open('applications')}>{state.cases.length} {t('hồ sơ','applications')}</button>
            {!!state.receipts.length&&<button onClick={()=>open('log')}>{t('Biên nhận','Receipts')} · {state.receipts.length}</button>}
          </div>
          {calendar&&<div className="mh-calendar"><b>{t('Hàng ngày','Daily')} · 08:00 HKT</b>
            <p>{state.approved?t('Mỗi lượt sẽ dừng để duyệt bảng.','Every run pauses for sheet review.'):
              t('Duyệt bảng đầu tiên để bật lịch.','Approve a sheet to enable daily runs.')}</p>
            <button className="mh-action" disabled={busy||!state.approved} onClick={()=>send({action:state.scheduled?'pause':'schedule'})}>
              {state.scheduled?t('Tắt lịch','Pause schedule'):t('Bật lịch','Enable schedule')}</button>
          </div>}
          <MortgageGraph days={state.days} followUp={state.followUp} done={done} active={step!==undefined?stages[step]:state.phase==='review'?['review']:state.phase==='drafts'?['approve']:[]}
            inspect={id=>{if(!busy&&!running){schedule(false);open(id)}}} edit={edit}/>
          <div className="mh-actions">
            {feedback&&<button role="status" onClick={()=>note(undefined)}>{feedback}<X/></button>}
            {pending&&!running&&<button disabled={busy} onClick={()=>send({action:'stop'})}><Square/>{t('Dừng','Stop')}</button>}
            <button className="mh-action" disabled={busy||running} onClick={run}>
              {running||busy?<LoaderCircle className="supplier-spinner"/>:<CirclePlay/>}
              {running||busy?t('Đang xử lý','Running…'):state.phase==='review'?t('Duyệt bảng','Review sheet'):state.phase==='drafts'?
                t('Duyệt tin','Review drafts')+' · '+state.drafts.filter(d=>d.status==='pending').length:t('Chạy','Run')}
            </button>
          </div>
        </div>
        {queryOpen&&<FollowUp key={state.revision} state={state} send={send} close={dismissPanel} busy={busy||running}/>}
        {detail&&<Preview state={state} busy={busy} id={detail} send={send} open={open} close={()=>open(undefined)} edit={edit}/>}
      </div>}
  </section>
}
