import { useEffect, useLayoutEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import { useLanguage } from '../language'
import { Mark as SymbolIcon } from '../mortgage/Graph'
import type { NodeId } from '../mortgage/workflow'
import { DemoControl } from './DemoControl'
import { useDemoClock } from './useDemoClock'

type Stage = { nodes:NodeId[]; title:string; output:string }

// The first node anchors the result. Parallel inputs light up together.
// The sample stops at sheet review, before any draft or delivery.
export function useRunStages() {
  const {t}=useLanguage()
  const stages:Stage[]=[
    {nodes:['applications','documents','payroll','verification'],title:t('Đã đọc 4 nguồn','4 sources loaded'),
      output:t('SPD Bank · 3 hồ sơ','SPD Bank · 3 applications')},
    {nodes:['ocr','profile'],title:t('Đọc hồ sơ','Scan fields extracted'),output:'MH-4821 · Chloe Lau'},
    {nodes:['match'],title:t('Đã khớp mã','Application IDs matched'),output:t('3 hồ sơ · 3 mã','3 records · 3 matches')},
    {nodes:['external','spd','variable'],title:t('Kiểm tra thu nhập','Income checks complete'),
      output:t('MH-4821 · Thiếu 1 sao kê','MH-4821 · 1 statement missing')},
    {nodes:['sheet'],title:t('Đã tạo bảng trạng thái','Status sheet created'),
      output:t('Chờ bạn kiểm tra','Waiting for your review')},
  ]
  return stages
}

// Keep the graph off the animation clock. Only publish phase boundaries.
export function RunProgress({count,advance}:{count:number;advance:(step:number)=>void}) {
  const {t}=useLanguage()
  const duration=count*1440
  const clock=useDemoClock(duration)
  const step=Math.floor(clock.time/1440)
  useEffect(()=>{advance(step)},[advance,step])
  return <div className="sg-progress" data-paused={!clock.playing}>
    <progress aria-label={t('Tiến độ chạy','Run progress')} value={clock.time} max={duration}/>
    <span>{Math.min(step+1,count)}/{count}</span>
    {!clock.still && <DemoControl {...clock}/>}
  </div>
}

export function RunPreview({stage}:{stage:Stage}) {
  const ref=useRef<HTMLDivElement>(null)
  const node=stage.nodes[0]
  useLayoutEffect(()=>{
    const el=ref.current!
    const board=el.parentElement!
    // React Flow fits by transforming its viewport, without resizing the tiles.
    const align=()=>{
      const tile=board.querySelector('[data-node="'+node+'"]')
      if(!tile)return
      const area=board.getBoundingClientRect(), box=tile.getBoundingClientRect()
      const x=box.left-area.left+box.width/2
      const left=Math.max(9,Math.min(area.width-el.offsetWidth-9,x-el.offsetWidth/2))
      const above=box.top-area.top>el.offsetHeight+24
      const top=above ? box.top-area.top-el.offsetHeight-16 : box.bottom-area.top+16
      el.style.left=left+'px'
      el.style.top=Math.max(8,Math.min(area.height-el.offsetHeight-8,top))+'px'
      el.style.setProperty('--tip',Math.max(20,Math.min(el.offsetWidth-20,x-left))+'px')
      el.dataset.side=above?'above':'below'
    }
    const resize=new ResizeObserver(align)
    resize.observe(board)
    resize.observe(el)
    const viewport=board.querySelector('.react-flow__viewport')
    const movement=new MutationObserver(align)
    if(viewport)movement.observe(viewport,{attributes:true,attributeFilter:['style']})
    align()
    return ()=>{resize.disconnect();movement.disconnect()}
  },[node])
  return <div className="sg-preview" ref={ref} role="status" data-output={node}>
    <div><SymbolIcon id={node}/></div>
    <section><b>{stage.title}</b><span>{stage.output}</span></section>
    <Check/>
  </div>
}
