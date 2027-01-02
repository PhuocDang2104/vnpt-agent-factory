import { useEffect, useState, type ReactNode } from 'react'
import { CanvasWindow } from '../RankSheet'
import type { SheetOutput } from '../assistant/tableProject'
import { preference } from '../preference'
import { RequestBoard } from './RequestBoard'
import { requests } from './requests'

type Props={sheet:SheetOutput & {messages?:string[]};close:()=>void;actions?:ReactNode}

export function RequestSheet({sheet,close,actions}:Props){
  const [active,highlight]=useState(0)
  const [auto,follow]=useState(()=>preference('motion')!=='false' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const count=sheet.rows.length
  // Walk through one run once. Any manual selection takes over immediately.
  useEffect(()=>{
    if(!auto || active>=Math.min(count,4)-1) return
    const timer=setTimeout(()=>highlight(active+1),1350)
    return ()=>clearTimeout(timer)
  },[active,auto,count])
  function select(index:number){
    follow(false)
    highlight(index)
  }
  const rows=sheet.rows.map(({Item,Quantity},i)=>({
    item:String(Item),quantity:Quantity??'',
    message:sheet.messages?.[i] ?? requests.find(r=>r.item===Item && r.quantity===Quantity)?.message
      ?? (Quantity+' '+String(Item).toLowerCase()),
  }))
  return <CanvasWindow title={count+(count===1?' request logged':' requests logged')} close={close} actions={actions}>
    <RequestBoard rows={rows} active={active} motion={auto} select={select}/>
  </CanvasWindow>
}
