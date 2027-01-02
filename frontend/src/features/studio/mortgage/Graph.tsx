import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Background, Controls, Handle, MarkerType, Position, ReactFlow, applyNodeChanges,
  type Node, type NodeProps, type XYPosition } from '@xyflow/react'
import { BadgeCheck, Banknote, BriefcaseBusiness, Building2, Check, ClipboardCheck, FileStack, GitMerge,
  House, Landmark, ListFilter, ReceiptText, ScanText, ScrollText, UserRoundCheck } from 'lucide-react'
import { SymbolIcon } from '../supplier/SymbolIcon'
import { TeamsMark } from '../tour/RequestApps'
import { useLanguage } from '../language'
import { labelsFor, plan, nodesFor, type NodeId } from './workflow'
import '@xyflow/react/dist/style.css'
import '../supplier/SupplierCanvas.css'
import './mortgage.css'

const glyphs = {applications:House,documents:FileStack,payroll:Landmark,verification:BadgeCheck,
  profile:BriefcaseBusiness,ocr:ScanText,match:GitMerge,spd:Banknote,external:Building2,variable:ReceiptText,
  review:ClipboardCheck,overdue:ListFilter,approve:UserRoundCheck,log:ScrollText}
export function Mark({id}:{id:NodeId}) {
  if(id==='gmail'||id==='sheet')return <SymbolIcon id={id}/>
  if(id==='teams')return <TeamsMark/>
  const Icon=glyphs[id]
  return <Icon/>
}

type Tile=Node<{key:NodeId; title:string; sub:string; active:boolean; done:boolean; hidden:boolean
  end:boolean; vertical:boolean; inspect?: (id:NodeId)=>void},'supplier'>
function Block({data,dragging}:NodeProps<Tile>) {
  const {key:id,title,sub,hidden,vertical}=data
  const inputs=plan[id].slice(2)
  const tint=['approve','review'].includes(id)?'#bf6506':id==='match'||id==='spd'?'#009787':
    ['verification','variable','teams'].includes(id)?'#704bd8':'#2166ef'
  return <div role="button" tabIndex={hidden?-1:0} aria-label={title+' · '+sub}
    data-node={hidden?undefined:id} data-pending={hidden?id:undefined}
    style={{'--tint':tint} as CSSProperties}
    className={'supplier-tile'+(dragging?' dragging':'')+(data.done?' done':'')+(data.active?' current':'')}
    onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault(); data.inspect?.(id)}}}>
    {inputs.map((source,i)=>{
      const offset=(i+1)*100/(inputs.length+1)+'%'
      return <Handle key={source} type="target" id={String(source)} position={vertical?Position.Top:Position.Left}
        style={vertical?{left:offset}:{top:offset}}/>
    })}
    <span className="supplier-symbol"><Mark id={id}/></span>
    <span className="supplier-caption"><strong>{title}</strong><small>{sub}</small></span>
    {data.done && <span className="supplier-tick"><Check/></span>}
    {!data.end && <Handle type="source" position={vertical?Position.Bottom:Position.Right} style={vertical?{bottom:-36}:undefined}/>}
  </div>
}
const types={supplier:Block}
type Props={followUp:boolean;days:number;pending?:NodeId[];active?:readonly NodeId[];done?:readonly NodeId[]
  inspect?:(id:NodeId)=>void; edit?:(id:NodeId)=>void}
export function MortgageGraph({followUp,days,pending=[],active=[],done=[],inspect,edit}:Props) {
  const {t}=useLanguage()
  const board=useRef<HTMLDivElement>(null)
  const [{width,height},resize]=useState({width:0,height:0})
  const [moves,move]=useState<Partial<Record<NodeId,XYPosition>>>({})
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>resize({width:entry.contentRect.width,height:entry.contentRect.height}))
    observer.observe(board.current!)
    return ()=>observer.disconnect()
  },[])
  const labels=labelsFor(t,days)
  const vertical=height>width
  const cols=followUp?10:6
  const ids=nodesFor(followUp)
  const nodes:Tile[]=ids.map(id=>{
    const [x,y]=plan[id]
    const [title,sub]=labels[id]
    return {id,type:'supplier',width:80,height:80,
      position:vertical?{x:y*184,y:x*140}:moves[id]??{x:x*153,y:y*166},
      className:active.includes(id)?'supplier-playing':'',
      data:{key:id,title,sub,hidden:pending.includes(id),active:active.includes(id),done:done.includes(id),vertical,end:x===cols-1,inspect}}
  })
  const edges=ids.flatMap(target=>{
    const [,,...inputs]=plan[target]
    return inputs.filter(id=>!pending.includes(target)&&!pending.includes(id)).map(source=>{
      const stroke=active.includes(target)?'#205afa':done.includes(target)?'#27a88b':'#93a8c6'
      return {source,target,targetHandle:source,id:source+target,animated:active.includes(target),
        style:{stroke,strokeWidth:active.includes(target)?3:1.9},markerEnd:{type:MarkerType.ArrowClosed,color:stroke}}
    })
  })
  const w=vertical?748:(cols-1)*153+184, h=vertical?(cols-1)*140+145:686
  const zoom=Math.min(1.2,width/w,height/h)
  const viewport={x:(width-(vertical?632:w-104)*zoom)/2,y:(height-(h-40)*zoom)/2,zoom}
  return <div className="supplier-canvas mh-canvas" data-stacked={vertical}>
    <div className="supplier-board" ref={board}>
      {width>0&&height>0&&<ReactFlow<Tile> key={[width,height,cols].join('-')} nodes={nodes} edges={edges}
        nodeTypes={types} minZoom={Math.min(.12,zoom)} maxZoom={2.3} defaultViewport={viewport}
        onNodesChange={changes=>{
          if(!changes.some(c=>c.type==='position'))return
          const next=applyNodeChanges(changes,nodes)
          move(Object.fromEntries(next.map(n=>[n.id,n.position])))
        }}
        onNodeClick={(_,n)=>inspect?.(n.data.key)}
        onNodeContextMenu={(e,n)=>{e.preventDefault();edit?.(n.data.key)}}
        deleteKeyCode={null} nodesDraggable={!!inspect&&!vertical} nodesConnectable={false}
        nodesFocusable={false} edgesFocusable={false} elementsSelectable={false} zoomOnDoubleClick={false}
        zoomOnScroll={!!inspect} panOnDrag={!!inspect}>
        <Background gap={24} size={1.25} color="var(--flow-dot,#c2ccdf)"/>
        {inspect&&<Controls orientation="horizontal" showInteractive={false} fitViewOptions={{padding:.2}}/>}
      </ReactFlow>}
    </div>
  </div>
}
