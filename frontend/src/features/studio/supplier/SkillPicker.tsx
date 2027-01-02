import { useState } from 'react'
import { Check, GripVertical, Plus, Search, UserRoundCheck, X } from 'lucide-react'
import { useLanguage } from '../language'
import { supplierBlocks, supplierLayout } from './flow'
import { processors, type Config, type NodeId } from './types'
import { trackerTarget, presetMime, type Preset } from '../skillPresets'
import { SymbolIcon } from './SymbolIcon'

export const toolType='application/x-atoms-tracker-skill'
export const optionalTools=['mail','extract','summary','gmail','ariba','risk','suppliers','join','filter','sheet','send',...processors] as const
export type Tool = typeof optionalTools[number]
export type Choice = Tool|'hitl'

export function SkillPicker({config,close,select,blocked,presets}:{
  config:Config; close:()=>void; presets:Preset[]; select:(choice:Choice,at?:undefined,preset?:Preset)=>void; blocked:boolean
}){
  const {t}=useLanguage()
  const [search,find]=useState('')
  const [tip,highlight]=useState<Choice>()
  const blocks=supplierBlocks(config,t)
  const present=new Set<NodeId>(supplierLayout(config).spots.map(n=>n.id))
  const groups:[string,Choice[]][]=[
    [t('Khôi phục bước','Restore steps'),config.removed??[]],
    [t('Kiểm soát','Approval'),['hitl']],
    [t('Xử lý dữ liệu','Processing'),['extract','summary',...processors]],
    [t('Email','Email'),(['mail','gmail'] as const).filter(k=>!config.removed?.includes(k))],
  ]
  const description = (id:Choice)=>id==='hitl'
    ?t('Thêm bước HITL riêng, rồi nối với bước cần duyệt.','Add a separate HITL step, then connect it to the task to review.')
    :blocks[id].detail
  const title=(id:Choice)=>id==='hitl'?'Human-in-the-loop':blocks[id].title
  const norm=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const query=norm(search.trim())
  const saved = presets.flatMap(item=>{
    const id=trackerTarget(item)
    return id && norm(item.name).includes(query) ? [{item,id}] : []
  })
  const matches=groups.map(([name,items])=>({name,items:items.filter(id=>norm([title(id),id,name,description(id)].join(' ')).includes(query))}))
  return <aside className="tracker-skills" aria-label={t('Kỹ năng cho Tracker','Tracker skills')}>
    <header><strong>{t('Thêm kỹ năng','Add skill')}</strong><button onClick={close} aria-label={t('Đóng','Close')}><X/></button></header>
    <label><Search/><input type="search" value={search} placeholder={t('Tìm kỹ năng','Search skills')} aria-label={t('Tìm kỹ năng','Search skills')} onChange={e=>find(e.target.value)}/></label>
    <div className="tracker-catalog">
      {!!saved.length && <section>
        <h3>{t('Kỹ năng đã lưu','Saved skills')}</h3>
        <div>{saved.map(({item,id})=>{
          const active=id!=='hitl'&&present.has(id)
          return <button key={item.id} disabled={blocked} draggable={!blocked&&!active}
            title={active?t('Áp dụng cho bước hiện có','Apply to existing step'):description(id)}
            aria-label={item.name} onClick={()=>select(id,undefined,item)}
            onDragStart={e=>{e.dataTransfer.setData(presetMime,item.id);e.dataTransfer.effectAllowed='copy'}}>
            <span>{id==='hitl'?<UserRoundCheck/>:<SymbolIcon id={id}/>}</span>
            <b>{item.name}</b>{active?<Check/>:<GripVertical/>}
          </button>
        })}</div>
      </section>}
      {!saved.length&&matches.every(group=>!group.items.length)&&<p>{t('Không tìm thấy kỹ năng','No matching skills')}</p>}
      {matches.map(({name,items})=>items.length>0&&<section key={name}>
        <h3>{name}</h3>
        <div>{items.map(id=>{
          const active=id!=='hitl'&&present.has(id)
          return <button key={id} className={id==='hitl'?'drag-check':''} draggable={!active&&!blocked} disabled={active||blocked}
            aria-label={title(id)} title={description(id)}
            onPointerEnter={()=>highlight(id)} onFocus={()=>highlight(id)} onBlur={()=>highlight(undefined)} onPointerLeave={()=>highlight(undefined)}
            onClick={()=>select(id)} onDragStart={e=>{
              e.dataTransfer.setData(toolType,id)
              e.dataTransfer.effectAllowed='copy'
            }}>
            <span>{id==='hitl'?<UserRoundCheck/>:<SymbolIcon id={id}/>}
            </span>
            <b>{title(id)}</b>
            {id==='hitl'?<Plus/>:active?<Check/>:<GripVertical/>}
          </button>
        })}</div>
      </section>)}
    </div>
    <footer>{blocked?t('Hoàn tất lượt duyệt trước khi sửa.', 'Finish the current review before editing.'):tip?description(tip):
      t('Bấm hoặc kéo kỹ năng vào canvas. Bạn có thể nối dây sau.','Click or drag a skill onto the canvas. Connect it when you’re ready.')}</footer>
  </aside>
}
