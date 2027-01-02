import { EditStep } from '../NodeResult'
import './gmail.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownUp, BadgeCheck, ChevronLeft, ChevronRight, CircleX, File, Menu, Minus, Pencil, Search, SlidersHorizontal, Star, X, ArrowUpRight, Check, CheckCheck, CircleCheck, Inbox, Link2, LockKeyhole, Send, ShieldCheck, Trash2 } from 'lucide-react'
import { useLanguage } from '../language'
import { scheduleZone } from '../scheduleDays'
import { SheetWindow } from './SheetWindow'
import { SymbolIcon } from './SymbolIcon'
import { maskLocal } from './privacy'
import type { Command, Row, Tracker } from './types'

type Props = { onEdit?:()=>void; state:Tracker; busy:boolean; locked:boolean; onCommand:(c:Command)=>void }
function Links({row}:{row:Row}) {
  const {t} = useLanguage()
  return <div className="sd-sources">
    <h3><Link2/>{row.id} · {row.next}</h3>
    {row.sources.map(s=><a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">
      <span><b>{s.system}</b> · {s.id}<ArrowUpRight/></span>
      <small>{s.summary}</small>
    </a>)}
    <span className="sd-protect"><LockKeyhole/>{t('Chỉ đọc','Read only')}</span>
  </div>
}

export function SheetTable({state,label,sample=false}:{
  state:Pick<Tracker,'rows'|'at'>; label:string; sample?:boolean
}) {
  return <SheetWindow state={state} label={label} sample={sample} sources={row=><Links row={row}/>}/>
}

export function Sheet({state,busy,locked,onCommand,close,onEdit}:Props & {close:()=>void}) {
  const {t} = useLanguage()
  const review = state.phase === 'review'
  const preview = state.phase === 'preview'
  const draftCount = state.rows.filter(row=>!row.ready && row.days >= state.config.reminderDays && state.config.gmail).length
  return <>
    <SheetTable state={state} label={preview?t('Chạy thử','Preview'):t('Đã chạy','Run')}/>
    <footer>
      <span><ShieldCheck/>{t('Xác nhận toàn bộ bảng. Việc ký vẫn do người có thẩm quyền thực hiện.', 'Review covers the full sheet. Signing remains a human decision.')}</span>
      <EditStep onEdit={onEdit}/>
      {locked && (preview || review) ? <button className="sd-blue" disabled={busy} onClick={()=>onCommand({action:preview?'run':'review'})}>
        <CheckCheck/>{preview?t('Duyệt và chạy','Approve & run'):draftCount
          ? t('Xác nhận và soạn '+draftCount+' thư','Confirm & draft '+draftCount+' emails')
          : t('Hoàn tất kiểm tra','Finish review')}</button>
        : <button className="sd-alt" onClick={close}>{t('Về Canvas','Back to canvas')}</button>}
    </footer>
  </>
}

export function Gmail({state,busy,locked,onCommand,onEdit}:Props) {
  const {t,vi} = useLanguage()
  const [id,select] = useState(()=>state.drafts.find(d=>d.status==='pending'||d.status==='approved')?.id ?? '')
  const composer = useRef<HTMLDialogElement>(null)
  const [edits,write] = useState<Record<string,string>>({})
  const [query,search] = useState('')
  const [starred,star] = useState<string[]>([])
  const [read,mark] = useState<string[]>([])
  const [folder,show] = useState('all')
  const [compact,collapse] = useState(false)
  const [minimized,minimize] = useState(false)
  const [reverse,sort] = useState(false)
  useLayoutEffect(()=>{
    const box=composer.current
    if (!box) return
    if (minimized) box.show()
    else box.showModal()
    return ()=>box.close()
  },[id,minimized])
  const labels = {pending:t('Thư nháp','Draft'),approved:t('Đã duyệt','Approved'),rejected:t('Từ chối','Declined'),sent:t('Đã gửi nội bộ','Sent internally')}
  const folders = [
    ['all',Inbox,t('Hộp thư đến','Inbox')], ['starred',Star,t('Có gắn dấu sao','Starred')],
    ['sent',Send,t('Đã gửi','Sent')], ['pending',File,t('Thư nháp','Drafts')],
    ['approved',BadgeCheck,labels.approved], ['rejected',CircleX,labels.rejected],
  ] as const
  const rowFor=(key:string)=>state.rows.find(r=>r.id===key)!
  const match=(key:string)=>state.drafts.filter(d=>key==='all'||(key==='starred'?starred.includes(d.id):key===d.status))
  const list=match(folder).filter(d=>[d.subject,edits[d.id]??d.body,d.to,d.id,rowFor(d.id).supplier,labels[d.status]]
    .join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  if(reverse) list.reverse()
  const draft=state.drafts.find(d=>d.id===id)
  const first=match('pending')[0]
  const index=list.findIndex(d=>d.id===id)
  const pending=draft?.status==='pending'
  const approved=draft?.status==='approved'
  const body=(pending ? edits[id] : undefined) ?? draft?.body ?? ''
  const safe=maskLocal(body)
  const open=(key:string)=>{
    select(key)
    minimize(false)
    mark(prev=>prev.includes(key)?prev:[...prev,key])
  }
  const switchTo=(key:string)=>{show(key);select('');search('')}
  const at=new Intl.DateTimeFormat(vi?'vi-VN':'en-US',{hour:'numeric',minute:'2-digit',timeZone:scheduleZone}).format(state.at)
  const count=list.length
  const toggleStar=(key:string)=>star(prev=>prev.includes(key)?prev.filter(k=>k!==key):[...prev,key])
  return <div className="gm-app" data-compact={compact}>
    <div className="gm-top">
      <div className="gm-brand">
        <button onClick={()=>collapse(!compact)} aria-label={t('Thu gọn menu','Toggle navigation')}><Menu/></button>
        <SymbolIcon id="gmail"/>Gmail
      </div>
      <label className="gm-search"><Search/>
        <input type="search" value={query} placeholder={t('Tìm trong thư','Search mail')} aria-label={t('Tìm trong thư','Search mail')}
          onChange={e=>{search(e.target.value);select('')}}/>
        <button type="button" aria-label={t('Chỉ xem thư nháp','Filter drafts')} aria-pressed={folder==='pending'}
          onClick={()=>show(folder==='pending'?'all':'pending')}><SlidersHorizontal/></button>
      </label>
      <EditStep onEdit={onEdit}/>
      <div className="gm-avatar" aria-label="Procurement">EC</div>
    </div>
    <div className="gm-body">
      <aside className="gm-side">
        <button className="gm-compose" disabled={!first} onClick={()=>{if(first){switchTo('all');open(first.id)}}}
          aria-label={t('Soạn thư nhắc','Compose reminder')}><Pencil/><span>{t('Soạn thư','Compose')}</span></button>
        {folders.map(([key,Icon,name])=><button key={key} aria-pressed={folder===key} aria-label={name} onClick={()=>switchTo(key)}>
          <Icon/><span>{name}</span><small>{match(key).length||''}</small>
        </button>)}
        <h3>{t('Nhãn','Labels')}</h3>
        <span className="gm-label"><i/>Procurement</span>
      </aside>
      <section className="gm-list">
        <div className="gm-tools">
          <button title={t('Đảo thứ tự','Reverse order')} aria-pressed={reverse} onClick={()=>sort(!reverse)}><ArrowDownUp/></button>
          <span>{count?'1–'+count:'0'} {t('trong','of')} {state.drafts.length}</span>
          <button disabled={!count} aria-label={t('Thư trước','Previous reminder')} onClick={()=>open(list[index<=0?count-1:index-1].id)}><ChevronLeft/></button>
          <button disabled={!count} aria-label={t('Thư tiếp','Next reminder')} onClick={()=>open(list[(index+1)%count].id)}><ChevronRight/></button>
        </div>
        <div className="gm-tabs">
          {folders.filter(([key])=>['all','pending','approved','sent'].includes(key)).map(([key,Icon,name])=>
            <button key={key} aria-pressed={folder===key} onClick={()=>switchTo(key)}><Icon/>
              {key==='all'?t('Chính','Primary'):name}
              {key!=='all' && match(key).length>0 && <b>{match(key).length}</b>}
            </button>)}
        </div>
        <div className="gm-rows" aria-label={t('Thư nhắc','Reminders')}>
          {list.map(d=>{
            const row=rowFor(d.id)
            const favorite=starred.includes(d.id)
            return <div className="gm-row" key={d.id} data-selected={id===d.id}
              data-unread={d.status==='pending'&&!read.includes(d.id)}>
              <button className="gm-star" aria-pressed={favorite} aria-label={t('Gắn sao ','Star ')+d.id}
                onClick={()=>toggleStar(d.id)}><Star fill={favorite?'currentColor':'none'}/></button>
              <button className="gm-letter" onClick={()=>open(d.id)} aria-pressed={id===d.id}>
                <strong>{row.supplier}</strong>
                <span className="gm-subject"><small data-status={d.status}>{labels[d.status]}</small>
                  <b>{d.subject}</b> <span>– {d.status==='pending' && edits[d.id] ? maskLocal(edits[d.id]) : d.body}</span></span>
                <time>{at}</time>
              </button>
            </div>
          })}
          {!count&&<p>{t('Không có thư phù hợp.', 'No matching messages.')}</p>}
        </div>
      </section>
    </div>
    {draft && <dialog ref={composer} key={id} className="gm-draft" data-mini={minimized}
      aria-label={draft.subject} onCancel={e=>{e.preventDefault();e.stopPropagation();if(!busy)select('')}}>
      <div className="gm-title"><strong>{labels[draft.status]} · {rowFor(id).supplier}</strong>
        {!minimized && count>1 && <>
          <span>{index+1} / {count}</span>
          <button disabled={busy} aria-label={t('Bản nháp trước','Previous draft')} onClick={()=>open(list[(index+count-1)%count].id)}><ChevronLeft/></button>
          <button disabled={busy} aria-label={t('Bản nháp tiếp','Next draft')} onClick={()=>open(list[(index+1)%count].id)}><ChevronRight/></button>
        </>}
        <button onClick={()=>minimize(!minimized)} aria-label={minimized?t('Mở rộng','Restore draft'):t('Thu nhỏ','Minimize draft')}><Minus/></button>
        <button onClick={()=>select('')} aria-label={t('Đóng thư','Close draft')}><X/></button>
      </div>
      {!minimized && <>
        <div className="sd-to"><span>{t('Tới','To')}</span><b>{draft.to}</b><LockKeyhole/></div>
        <h3>{draft.subject}</h3>
        <textarea value={body} aria-label={t('Nội dung thư','Email body')} maxLength={4000} readOnly={!pending||busy||!locked}
          onChange={e=>write({...edits,[id]:e.target.value})} onBlur={()=>{if(pending&&body!==safe) write({...edits,[id]:safe})}}/>
        <details>
          <summary><Link2/>{t('Xem nguồn','Review sources')} · {rowFor(id).sources.length}</summary>
          <Links row={rowFor(id)}/>
        </details>
        <small className="gm-safe"><LockKeyhole/>{t('Chỉ gửi nội bộ sau khi duyệt từng thư.', 'Internal delivery only. Each draft needs approval.')}</small>
        <div className="sd-decisions">
          {pending ? <button disabled={busy||!safe.trim()||!locked} className="sd-blue" onClick={()=>onCommand({action:'approve',id,body:safe})}>
            <Check/>{state.config.verifySend&&state.config.reviewDraft===false?t('Duyệt tại bước Gửi','Approve at Send'):t('Duyệt thư','Approve draft')}</button>
            : approved && state.config.verifySend && !draft.released
              ? <button disabled={busy||!locked} className="sd-blue" onClick={()=>onCommand({action:'release',id})}>
                <Check/>{t('Duyệt chuyển thư','Approve delivery')}</button>
            : approved ? <button disabled={busy||!locked} className="sd-blue" onClick={()=>onCommand({action:'send',id})}>
              <Send/>{t('Gửi','Send')}</button>
            : <span data-tone={draft.status==='sent'?'green':'red'} className="sd-tag"><CircleCheck/>{labels[draft.status]}</span>}
          {(pending||approved) && <button className="sd-alt" disabled={busy||!locked} onClick={()=>onCommand({action:'reject',id})}>
            <Trash2/>{t('Từ chối','Decline')}</button>}
        </div>
      </>}
    </dialog>}
    <div className="gm-outbox"><LockKeyhole/>{t('Hộp thư nội bộ. Duyệt và gửi riêng từng thư.', 'Internal outbox only. Approve and send each reminder separately.')}</div>
  </div>
}
