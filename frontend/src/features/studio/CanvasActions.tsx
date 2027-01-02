import { useEffect, useRef, useState, type RefObject } from 'react'
import { Eye, Maximize, Pencil, Redo2, RotateCcw, Shapes, Undo2, Unplug } from 'lucide-react'
import { useLanguage } from './language'
import './canvas-actions.css'

export type CanvasHistory={undo?:()=>void;redo?:()=>void}

export function HistoryControls({undo,redo}:CanvasHistory){
  const {t}=useLanguage()
  const back=t('Hoàn tác','Undo'), forward=t('Làm lại','Redo')
  return <div className="canvas-history" role="group" aria-label={t('Lịch sử chỉnh sửa','Edit history')}>
    <button type="button" aria-label={back} title={back+' (Ctrl+Z)'} disabled={!undo}
      aria-keyshortcuts="Control+z Meta+z" onClick={undo}><Undo2/></button>
    <button type="button" aria-label={forward} title={forward+' (Ctrl+Shift+Z)'} disabled={!redo}
      aria-keyshortcuts="Control+Shift+z Meta+Shift+z Control+y" onClick={redo}><Redo2/></button>
  </div>
}

type Actions=CanvasHistory & {
  add?:()=>void; fit:()=>void; restore?:()=>void; remove?:()=>void; clear:()=>void
  disconnect?:(id:string)=>void
  result?:(id:string)=>void
  edit?:(id:string)=>void
  shortcut?:(event:KeyboardEvent)=>void
}

export function useCanvasActions(stage:RefObject<HTMLDivElement|null>,actions:Actions){
  const {t}=useLanguage()
  const menu=useRef<HTMLDivElement>(null)
  const [point,setPoint]=useState<{x:number;y:number;wire?:string;node?:string}>()
  const close=()=>setPoint(undefined)
  function show(e:{clientX:number;clientY:number;preventDefault:()=>void},wire?:string){
    e.preventDefault()
    actions.clear()
    const rect=stage.current?.getBoundingClientRect()
    if(rect)setPoint({x:e.clientX-rect.left,y:e.clientY-rect.top,wire})
  }
  const wire=point?.wire
  const node=point?.node
  function showNode(target:Element,id:string){
    const rect=stage.current?.getBoundingClientRect()
    const tile=target.getBoundingClientRect()
    actions.clear()
    if(rect)setPoint({x:tile.right-rect.left+6,y:tile.top-rect.top,node:id})
  }
  useEffect(()=>{
    if(node)menu.current?.querySelector('button')?.focus({preventScroll:true})
  },[node])
  const remove=wire ? ()=>actions.disconnect?.(wire) : actions.remove
  // Touchscreens without a secondary button use a stationary long press.
  useEffect(()=>{
    const root=stage.current
    if(!root)return
    let timer:number|undefined, start:PointerEvent|undefined
    let suppressClick=false
    const cancel=()=>{window.clearTimeout(timer);start=undefined}
    const down=(event:PointerEvent)=>{
      cancel()
      suppressClick=false
      const target=event.target
      if(event.pointerType!=='touch'||!event.isPrimary||!(target instanceof Element)
        ||!target.closest('.react-flow__node,.react-flow__edge,.react-flow__pane'))return
      start=event
      timer=window.setTimeout(()=>{
        if(!target.isConnected)return
        suppressClick=true
        target.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,
          button:2,clientX:event.clientX,clientY:event.clientY,view:window}))
      },520)
    }
    const move=(e:PointerEvent)=>{
      if(start&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>8)cancel()
    }
    const click=(event:MouseEvent)=>{
      if(suppressClick){event.preventDefault();event.stopPropagation();suppressClick=false}
    }
    root.addEventListener('pointerdown',down,true)
    root.addEventListener('pointermove',move,true)
    root.addEventListener('pointercancel',cancel,true)
    root.addEventListener('pointerup',cancel,true)
    root.addEventListener('contextmenu',cancel,true)
    root.addEventListener('click',click,true)
    return ()=>{
      cancel()
      root.removeEventListener('pointerdown',down,true)
      root.removeEventListener('pointermove',move,true)
      root.removeEventListener('pointercancel',cancel,true)
      root.removeEventListener('pointerup',cancel,true)
      root.removeEventListener('contextmenu',cancel,true)
      root.removeEventListener('click',click,true)
    }
  },[stage])
  useEffect(()=>{
    const onKey=(e:KeyboardEvent)=>{
      if(!stage.current?.getClientRects().length||e.defaultPrevented||e.isComposing||e.altKey||
        document.querySelector('dialog[open], [aria-modal="true"]:not([aria-hidden="true"])'))return
      if(e.target instanceof Element&&e.target.closest('input, textarea, select, [contenteditable], [role="textbox"]'))return
      const key=e.key.toLowerCase()
      if(e.ctrlKey||e.metaKey){
        if(key!=='z'&&key!=='y')return
        e.preventDefault()
        close()
        const change=key==='y'||e.shiftKey?actions.redo:actions.undo
        change?.()
      }else if(key==='escape'){
        close()
        actions.clear()
      }else if((key==='delete'||key==='backspace')&&!e.repeat&&remove){
        if(e.target instanceof Element&&e.target!==document.body&&!e.target.closest('.workflow-editor'))return
        e.preventDefault()
        close()
        remove()
      }else if(!point && (e.target===document.body || (e.target instanceof Element && stage.current.contains(e.target)))){
        actions.shortcut?.(e)
      }
    }
    const outside=(e:PointerEvent)=>{
      if(menu.current&&!menu.current.contains(e.target as Node))close()
    }
    window.addEventListener('keydown',onKey,true)
    if(point)window.addEventListener('pointerdown',outside,true)
    return ()=>{
      window.removeEventListener('keydown',onKey,true)
      window.removeEventListener('pointerdown',outside,true)
    }
  })
  const items=node?[
    [Eye,t('Xem kết quả','View result'),()=>actions.result?.(node),''],
    [Pencil,t('Chỉnh sửa','Edit'),actions.edit?()=>actions.edit?.(node):undefined,''],
  ] as const:point?.wire?[
    [Unplug,t('Gỡ kết nối','Disconnect'),remove,'Del']
  ] as const:[
    [Shapes,t('Thêm kỹ năng','Add skill'),actions.add,''],
    [Undo2,t('Hoàn tác','Undo'),actions.undo,'Ctrl Z'],
    [Redo2,t('Làm lại','Redo'),actions.redo,'Ctrl ⇧ Z'],
    [Maximize,t('Vừa màn hình','Fit workflow'),actions.fit,''],
    [RotateCcw,t('Khôi phục mặc định','Restore defaults'),actions.restore,'']
  ] as const
  const popup=point&&<div ref={menu} role="group" aria-label={t('Tác vụ Canvas','Canvas actions')}
    className="canvas-actions" style={{left:'clamp(6px,'+point.x+'px,100% - 220px)',top:'clamp(6px,'+point.y+'px,100% - 206px)'}}>
    {items.map(([Icon,label,action,shortcut])=>
      <button type="button" key={label} disabled={!action} onClick={()=>{close();action?.()}}>
        <Icon size={16}/>{label}{shortcut&&<kbd>{shortcut}</kbd>}
      </button>)}
  </div>
  return {show,showNode,close,popup}
}
