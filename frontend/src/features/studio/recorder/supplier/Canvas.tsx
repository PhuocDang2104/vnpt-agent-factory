import {useEffect,useRef,useState} from 'react'
import {Activity,Bot,ChevronRight,LogOut,Maximize,MessageSquare,Moon,PanelRightClose,
  Search,Shapes,Sheet,SlidersHorizontal,Sparkles,Sun} from 'lucide-react'
import {Wordmark} from '../../Brand'
import {useLanguage} from '../../language'
import {preference} from '../../preference'
import {SupplierCanvas} from '../../supplier/SupplierCanvas'
import {SupplierToolbar} from '../../supplier/SupplierToolbar'
import {supplierBlocks,supplierLayout} from '../../supplier/flow'
import {SymbolIcon} from '../../supplier/SymbolIcon'
import {Pip} from '../workspace/Pip'
import {AssistantThread,useAssistantWalkthrough,type Conversation,type Drawer} from './AssistantWalkthrough'
import type {App} from './types'

// Mount the actual Studio theme only while on Canvas. Its global header, nav and
// button selectors would otherwise affect the standalone browser on the way back.
import office from '../../office.css?inline'
import flow from '../../flow.css?inline'
import drawer from '../../drawer.css?inline'
import workspace from '../../workspace.css?inline'
import shell from '../../shell.css?inline'
import editor from '../../supplier/editor.css?inline'
import nodes from '../../supplier/SupplierCanvas.css?inline'
import coach from '../../canvas-coach.css?inline'
import nav from '../../workspace-navigation.css?inline'
import theme from '../../factory-ui.css?inline'
import skin from './canvas.css?inline'

const studioStyles=[office,flow,workspace,drawer,shell,editor,nodes,coach,nav,theme,skin].join('\n')
const noop=()=>{}
type Props=Conversation & {go:(app:App)=>void;run:()=>void;error:string;recover:()=>void}

export default function Canvas(props:Props){
  const {session,go,busy,run,error,recover}=props
  const {tracker,activity}=session
  const {t,language}=useLanguage()
  const [dark,night]=useState(()=>preference('theme')==='dark')
  const demo=useAssistantWalkthrough(props)
  const panel=demo.panel
  const config=demo.frame?.config??tracker.config
  const [find,search]=useState('')
  const input=useRef<HTMLInputElement>(null)
  const labels=supplierBlocks(config,t)
  labels.mail={title:'Teams',subtitle:t('Tin nhắn','Messages'),detail:t('Đối chiếu trao đổi theo mã hợp đồng.','Match messages by contract ID.')}
  labels.summary={...labels.summary,subtitle:t('Tóm tắt Teams','Teams summary')}
  const matches=supplierLayout(config).spots.map(n=>n.id).filter(id=>
    (labels[id].title+' '+labels[id].subtitle).toLowerCase().includes(find.toLowerCase()))
  const show=(tab:Drawer)=>{if(!busy)demo.select(tab)}
  const sheet=()=>go('sheet')
  const back=t('Về bảng trạng thái','Back to status sheet')
  const skills=t('Kỹ năng','Skills')
  const log=t('Hoạt động','Activity')
  const close=t('Đóng bảng','Close panel')
  const latest=demo.turns.at(-1)
  const focusChanged=!!latest?.version&&latest.version===tracker.revision&&tracker.phase==='preview'
  useEffect(()=>{
    const keyboard=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&demo.interrupt){
        event.preventDefault()
        demo.interrupt()
        return
      }
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
        event.preventDefault();input.current?.focus()
      }
      if(event.key==='Escape'&&!event.defaultPrevented&&!busy&&panel){
        if(event.target instanceof HTMLInputElement&&event.target.value)return
        demo.select('')
      }
    }
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  },[panel,busy,demo])
  const status=demo.frame?null:demo.step==='sheet'?t('Đã học đến bước cập nhật Bảng trạng thái.','The recorded workflow ends at Status sheet.'):
    demo.active?t('Người dùng nhờ Pip thêm bước gửi thư cho Nếp.','The user asks Pip to add email follow-up to Nếp’s workflow.'):
    !config.gmail&&panel!=='query'?t('Mở Trợ lý workflow để thêm thư nhắc.','Open Workflow Assistant to add reminders.'):
    focusChanged?t('Đã thêm Gmail và Gửi. Duyệt chạy để kiểm tra bảng.','Gmail and Send added. Approve the run to review the sheet.'):null
  return <div className={'studio sc-demo'+(panel?' with-drawer':'')+(dark?' evening':'')}
    data-editing={!!demo.frame} data-step={demo.step} data-paused={demo.paused} data-updated={focusChanged} data-version={tracker.revision}
    data-plan-id={tracker.runId} data-active="canvas">
    <style>{studioStyles}</style>
    <header>
      <button className="brand" title={back} onClick={sheet}><Wordmark/></button>
      <div className="finder sc-search">
        <label><Search/><input type="search" ref={input} placeholder={t('Tìm bước trong Canvas','Search workflow')}
          aria-label={t('Tìm bước','Find a step')} value={find} onFocus={()=>{if(demo.active)demo.pause(true)}}
          onChange={event=>{search(event.target.value);show('skills')}}/><kbd>Ctrl K</kbd>
        </label>
      </div>
      <span className="flex"/>
      {demo.guide}
      <button className="sc-dark" aria-label={dark?t('Chế độ sáng','Light mode'):t('Chế độ tối','Dark mode')} onClick={()=>night(!dark)}>{dark?<Sun/>:<Moon/>}</button>
      {document.fullscreenEnabled&&<button className="fullscreen" aria-label={t('Toàn màn hình','Full screen')}
        onClick={()=>void (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(noop)}><Maximize/></button>}
      <button className="query-trigger primary" aria-label={t('Xem bảng','View sheet')} onClick={sheet}><Sheet/><span>{t('Xem bảng','View sheet')}</span></button>
    </header>
    <main>
      <nav className="rail" aria-label="Studio">
        <button data-page="Agents" aria-current="page" onClick={sheet} title={back}><Bot/><span>Agent</span></button>
        <button data-page="Skills/Tools" onClick={()=>show('skills')}><Shapes/><span>{skills}</span></button>
        <button data-page="Assistant" onClick={demo.openAssistant}><Pip motion={busy?'thinking':'idle'}/><span>{t('Trợ lý','Assistant')}</span></button>
        <span className="flex"/>
        <button aria-label={log} onClick={()=>show('activity')}><Activity/><span>{log}</span></button>
        <span className="account-face" role="img" aria-label="Evelyn Chan">EC</span>
        <button title={back} onClick={sheet}><LogOut/><span>Workspace</span></button>
      </nav>
      <div className="work-window">
        <section className="workflow-editor supplier-editor">
          <SupplierToolbar back={{go:sheet,label:back,short:'Workspace'}} history={{}} skills={panel==='skills'}
            showSkills={enabled=>show(enabled?'skills':'')} hiddenPanel={!!panel} openQuery={demo.openAssistant} demo/>
          <SupplierCanvas state={tracker} config={config} labels={labels} fixed locked busy={demo.locked}
            staging={demo.frame?.staging}
            positions={{}} history={{}} onPositions={noop} onConfig={noop} skills={false} closeSkills={noop}
            addSkill={()=>show('skills')} onTask={sheet} onSheet={sheet} onGmail={()=>go('gmail')}
            onCommand={command=>{if(command.action==='run'&&config.gmail)run()}} reading={busy}
            onActivity={()=>show('activity')} onSettings={()=>show('skills')}
            primary={demo.frame?false:config.gmail?undefined:(!demo.active&&!panel&&<button className="supplier-primary" disabled={busy} onClick={demo.replay}>
              <Sparkles/>{t('Xem nhập mẫu','Play example')}</button>)}/>
          {status&&<p className="sc-caption" role="status">{status}</p>}
        </section>
      </div>
      {panel&&<aside className="work-drawer" aria-label={t('Bảng làm việc','Workspace panel')}>
        <div className="side-tabs">
          <button title={log} aria-pressed={panel==='activity'} aria-label={t('Bảng Hoạt động','Activity panel')}
            onClick={()=>show('activity')}><Activity/>{panel==='activity'&&log}</button>
          <button title="Query" aria-label={t('Bảng Query','Query panel')} aria-pressed={panel==='query'}
            onClick={()=>show('query')}><MessageSquare/>{panel==='query'&&'Query'}</button>
          <span className="flex"/>
          <button title={skills} aria-label={skills} aria-pressed={panel==='skills'} onClick={()=>show('skills')}><SlidersHorizontal/>{panel==='skills'&&skills}</button>
          <button title={close} aria-label={close} onClick={()=>show('')}><PanelRightClose/></button>
        </div>
        {panel==='query'?<AssistantThread demo={demo}/>:panel==='activity'?
          <ol className="sc-log">{activity.map((entry,index)=><li key={index}>
            <time>{new Date(entry.at).toLocaleTimeString(language,{timeZone:'Asia/Ho_Chi_Minh'})} ICT</time>
            {entry.summary}
          </li>)}</ol>:
          <div className="sc-skills">
            <h2>{t('Các bước trên Canvas','Workflow steps')}</h2>
            {matches.map(id=><details key={id}>
              <summary><SymbolIcon id={id}/>{labels[id].title}<ChevronRight size={17}/></summary>
              <p>{labels[id].detail}</p>
            </details>)}
            {!matches.length&&<p>{t('Không có kết quả.','No matching steps.')}</p>}
            <button onClick={demo.takeOver}><Sparkles/>{t('Trợ lý workflow','Workflow Assistant')}</button>
          </div>}
      </aside>}
    </main>
    {demo.pointer}
    {error&&<div className="sc-retry" role="alert">{error}<button onClick={recover}>{t('Thử lại','Retry')}</button></div>}
  </div>
}
