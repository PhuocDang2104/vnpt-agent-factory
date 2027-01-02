import { lazy, Suspense, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { Pip } from '../recorder/workspace/Pip'
import { useLanguage } from '../language'
import { cutout, outline, place, type Box, type Size } from './place'
import type { WalkPage as Page } from './walkPath'
import { TourCover } from './TourCover'
import { MortgageLesson } from './MortgageLesson'
import { MirrorDemo } from './MirrorDemo'
import { PromptDemo } from './TourIllustrations'
import type { SampleRun } from './TourCanvas'
import './studio-walkthrough.css'

const loadCanvas = () => import('./TourCanvas')
const TourCanvas = lazy(loadCanvas)
type Action = 'skip' | 'own' | 'downloads'
type Props = { navigate: (page: Page) => void; close: (action: Action) => void }
type Lesson = {
  id:'request'|'show'|'ideas'|'library'
  page:Exclude<Page,'canvas'>
  area:string; target:string; compact?:string
  title:string; text:string; next:string
}
export type CanvasStep = 'build'|'canvas'|'pip'|'history'
type Stop = Lesson | {id:CanvasStep;page:'canvas'}

function lessons(t:ReturnType<typeof useLanguage>['t']):Stop[] {
  return [
    {
      id:'request', page:'assistant', area:t('Trợ lý › Nhập yêu cầu','Assistant › Write a Prompt'),
      target:'.pa-conversation .pip-chat-compose form',
      title:t('Mô tả công việc','Describe your task'),
      text:t('Cho Pip biết cần đọc gì, lấy thông tin nào và lưu kết quả ở đâu.',
        'Tell Pip what to read, what to capture and where to put the result.'),
      next:'Skill Recorder',
    },
    {
      id:'show', page:'assistant', area:t('Trợ lý › Làm mẫu','Assistant › Demonstration'),
      target:'.pa-conversation .pa-record', compact:'.pa-record .pa-open',
      title:'Skill Recorder',
      text:t('Nhập một dòng rồi xem Pip làm theo.','Enter one row and watch Pip repeat the steps.'),
      next:'Mirror',
    },
    {
      id:'ideas', page:'suggestions', area:t('Trợ lý › Gợi ý chủ động','Assistant › Proactive Suggestions'),
      target:'.pa-suggestions .pa-incoming', compact:'.pa-suggest-mode',
      title:t('Mirror phát hiện thao tác lặp lại','Mirror spots a routine'),
      text:t('Duyệt bản mẫu theo dõi hồ sơ vay mua nhà.','Approve a sample Mortgage Application Follow-up build.'),
      next:t('Duyệt bản mẫu','Approve build'),
    },
    {id:'build',page:'canvas'},
    {id:'canvas',page:'canvas'},
    {id:'pip',page:'canvas'},
    {id:'history',page:'canvas'},
    {
      id:'library', page:'agents', area:'',
      target:'.tool-grid .agent-card', compact:'.agent-dimensions button[aria-pressed="true"]',
      title:t('Quản lý tất cả agent','Manage all your agents'),
      text:t('Mở thẻ để chỉnh sửa quy trình. Chọn Chạy để chạy lại agent.',
        'Open a card to edit its workflow, or select Run to start it again.'),
      next:t('Tiện ích','Extensions'),
    },
  ]
}

type Frame = {
  view: Size
  lit?: Box
  card: { top: number; left: number }
  side?: 'top' | 'right' | 'bottom' | 'left'
  offset?: number
}

function layout(lit: Box | undefined, size: Size, view: Size): Frame {
  const card = place(lit,size,view)
  if (!lit) return { view,card }
  const side = card.top >= lit.top+lit.height ? 'top'
    : card.top+size.height <= lit.top ? 'bottom'
    : card.left >= lit.left+lit.width ? 'left'
    : card.left+size.width <= lit.left ? 'right' : undefined
  const vertical = side==='left'||side==='right'
  const at = vertical ? lit.top+lit.height/2-card.top : lit.left+lit.width/2-card.left
  const offset = Math.max(26, Math.min(at,(vertical?size.height:size.width)-26))
  return {view,card,lit,side,offset}
}

export function StudioWalkthrough(props:Props) {
  const {t}=useLanguage()
  const [started,start]=useState(()=>lessons(t).some(s=>s.id===history.state?.studioWalkthrough))
  const intro=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const dialog=intro.current
    if(!dialog) return
    dialog.showModal()
    dialog.querySelector('h1')?.focus({preventScroll:true})
    return ()=>dialog.close()
  },[started])
  if(started) return <TourSteps {...props}/>
  function skip(){
    const url=new URL(location.href)
    url.searchParams.delete('walk')
    history.replaceState(history.state,'',url)
    props.close('skip')
  }
  return <dialog ref={intro} className="tour-card tour-intro" aria-labelledby="tour-welcome"
    onCancel={e=>{e.preventDefault();skip()}} onKeyDown={e=>e.stopPropagation()}>
    <TourCover/>
    <h1 id="tour-welcome" tabIndex={-1}>{t('Chào mừng đến với ATOMS','Welcome to ATOMS')}</h1>
    <p>{t('Tạo agent AI để xử lý công việc lặp lại mà không cần viết mã.','Build AI agents that handle repetitive tasks for you. No code needed.')}</p>
    <button className="tc-blue" onClick={()=>start(true)}>{t('Bắt đầu hướng dẫn','Start tutorial')} <ArrowRight/></button>
    <button className="tc-close" aria-label={t('Bỏ qua hướng dẫn','Skip tutorial')} title={t('Bỏ qua hướng dẫn','Skip tutorial')} onClick={skip}><X/></button>
  </dialog>
}

function TourSteps({navigate,close}:Props) {
  const {t} = useLanguage()
  const [stops] = useState(()=>lessons(t))
  const [index,setIndex] = useState(()=>{
    const resume=stops.findIndex(s=>s.id===history.state?.studioWalkthrough)
    return Math.max(0,resume)
  })
  const step = stops[index]
  const last = index===stops.length-1
  const modal = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const currentPage = useRef<Page | null>(null)
  const [frame,setFrame] = useState<Frame>()
  const [form,setForm] = useState<HTMLElement|null>(null)
  const [runs,record] = useState<SampleRun[]>(()=>history.state?.studioRuns ?? [])
  const visit = useEffectEvent((page:Page) => navigate(page))
  const skip=t('Bỏ qua hướng dẫn','Skip tutorial')

  function leave(action:Action) {
    const url=new URL(location.href)
    url.searchParams.delete('walk')
    url.searchParams.delete('example')
    history.replaceState({...history.state,studioWalkthrough:undefined,studioRuns:undefined},'',url)
    modal.current?.close()
    close(action)
  }
  function go(to:number) {
    if(to<0 || to>=stops.length)return
    setIndex(to)
  }
  function finish(action:Exclude<Action,'skip'>) {
    navigate(action==='downloads'?'settings':'assistant')
    leave(action)
  }
  function forward() {
    if(last) finish('downloads')
    else go(index+1)
  }
  useLayoutEffect(()=>{
    const dialog=modal.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[])

  useLayoutEffect(()=>{
    const page=step.page
    if(step.id==='show'||step.id==='ideas') void loadCanvas()
    if(page && currentPage.current!==page) {
      currentPage.current=page
      visit(page)
    }
    const dialog=modal.current!
    const remember=()=>{
      if(history.state?.studioWalkthrough!==step.id || history.state?.studioRuns?.length!==runs.length)
        history.replaceState({...history.state,studioWalkthrough:step.id,studioRuns:runs},'')
    }
    remember()
    if(step.page==='canvas') {
      setFrame(undefined)
      setForm(null)
      return
    }
    const card=panel.current!
    card.scrollTop=0
    next.current?.focus({preventScroll:true})
    let raf=0, previous='', scrolled:HTMLElement | undefined
    const start=performance.now()
    const measure=()=>{
      if(!dialog.open) return
      raf=requestAnimationFrame(measure)
      remember()
      const view:Size={width:dialog.clientWidth,height:dialog.clientHeight}
      const size:Size={width:card.offsetWidth,height:card.offsetHeight}
      const find=(selector:string)=>document.querySelector<HTMLElement>(selector)
      const node=find(step.target)
      const pad=step.id==='request'||step.id==='library'?9:5
      if(step.id==='request' && node!==scrolled)setForm(node)
      let target=node
      let lit=node && outline(node.getBoundingClientRect(),view,pad)
      if(step.compact && (!node || step.id!=='library' && (!lit || !layout(lit,size,view).side))) {
        target=find(step.compact)??node
        if(step.id==='show' && target && !layout(outline(target.getBoundingClientRect(),view,pad),size,view).side)
          target=find('.pa-modes button[aria-pressed=true]')??target
      }
      if (target && target!==scrolled) {
        target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
        scrolled=target
      }
      lit=target && outline(target.getBoundingClientRect(),view,pad)
      // Highlight only cards that actually share the first row. The pointer
      // stays centred on the first agent, including after responsive reflow.
      if(step.id==='library' && node && lit) {
        const first=node.getBoundingClientRect()
        const row=Array.from(document.querySelectorAll(step.target)).slice(0,3)
          .map(item=>item.getBoundingClientRect()).filter(rect=>Math.abs(rect.top-first.top)<2)
        const right=Math.max(...row.map(rect=>rect.right))
        const bottom=Math.max(...row.map(rect=>rect.bottom))
        lit=outline({left:first.left,top:first.top,width:right-first.left,height:bottom-first.top},view,pad)
      }
      const measured=layout(lit??undefined,size,view)
      if(step.id==='library' && lit && node) {
        const first=node.getBoundingClientRect()
        const center=first.left+first.width/2
        const left=Math.max(12,Math.min(center-size.width/2,view.width-size.width-12))
        const top=lit.top+lit.height+16
        measured.card={left,top}
        measured.side='top'
        measured.offset=center-left
      }
      const value=JSON.stringify(measured)
      if(previous===value || !lit && performance.now()-start<220) return
      previous=value
      setFrame(measured)
    }
    measure()
    return ()=>cancelAnimationFrame(raf)
  },[step,runs])

  const anchor=frame && {...frame.card,...(last && {
    '--sg-room':`max(120px,calc(100dvh - ${frame.card.top+9}px))`,
  })}
  const side=frame?.side
  const pointer=side==='top'||side==='bottom'?{left:frame?.offset}:{top:frame?.offset}
  const count=<span className="sg-count" aria-label={t('Bước ','Step ')+(index+1)+t(' trên ',' of ')+stops.length}>
    <b>{index+1}</b> / {stops.length}
  </span>
  const back=<button className="sg-back" onClick={()=>go(index-1)} aria-label={t('Quay lại','Back')}>
    <ArrowLeft aria-hidden/><span>{t('Quay lại','Back')}</span>
  </button>
  const dismiss=<button className="sg-skip" aria-label={skip} title={skip} onClick={()=>leave('skip')}><X/></button>
  return <dialog ref={modal} className="studio-guide" data-stop={step.id}
    aria-labelledby="studio-guide-title"
    onCancel={e=>{e.preventDefault();leave('skip')}}
    onKeyDown={e=>{
      e.stopPropagation()
      if(e.ctrlKey||e.altKey||e.metaKey||e.repeat) return
      if(e.key==='ArrowLeft' && index>0) { e.preventDefault();go(index-1) }
      if(e.key==='ArrowRight' && !last) {
        e.preventDefault()
        if(step.page==='canvas'||step.id==='ideas')
          modal.current?.querySelector<HTMLButtonElement>('.sg-next:enabled')?.click()
        else forward()
      }
    }}>
    {step.page==='canvas' ?
      <Suspense fallback={<div className="sg-loading" id="studio-guide-title" role="status"><Pip motion="working"/>Canvas…{dismiss}</div>}>
        <TourCanvas step={step.id} count={count} back={back} dismiss={dismiss} forward={forward} runs={runs} record={record}/>
      </Suspense> : <>
      <div className="sg-shade" style={frame?.lit ? {clipPath:cutout(frame.view,frame.lit)} : undefined}/>
      {frame?.lit && <div className="sg-outline" style={frame.lit}/>}
      <div className="sg-anchor" key={step.id} style={anchor} data-ready={!!frame}>
        {side && <i className="sg-pointer" data-side={side} style={pointer}/>}
        <section className="sg-panel" ref={panel}>
          {step.area ? <header><span className="sg-path">{step.area}</span>{dismiss}</header> : dismiss}
          <h2 id="studio-guide-title">{step.title}</h2>
          <p id="studio-guide-description" className={step.id==='show'||step.id==='ideas'?'cp-sr':undefined}>{step.text}</p>
          {step.id==='request' && <PromptDemo form={form}/>}
          {step.id==='show' && <MortgageLesson/>}
          {step.id==='ideas' && <MirrorDemo askToBuild/>}
          <footer>
            {count}
            {index>0 && back}
            <button ref={next} className="sg-next" aria-describedby="studio-guide-title studio-guide-description" onClick={forward}>
              {step.id==='ideas' ? <Check aria-hidden/> : null}{step.next}{step.id!=='ideas' && <ArrowRight aria-hidden/>}
            </button>
          </footer>
          {last && <button className="sg-own" onClick={()=>finish('own')}>{t('Bắt đầu với việc của tôi','Start with my own task')}</button>}
        </section>
      </div>
    </>}
  </dialog>
}
