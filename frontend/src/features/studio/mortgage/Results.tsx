import { useState } from 'react'
import { ArrowUpRight, Check, ChevronLeft, ClipboardCheck, FileCheck2, FolderOpen, History, Inbox, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../language'
import { Mark } from './Graph'
import { statuses, type Application, type Message, type Mortgage, type MortgageAction, type NodeId, type Row } from './workflow'

type Actions={state:Mortgage; send:(action:MortgageAction)=>void; open:(id:NodeId)=>void}
const formatHK=(stamp:number)=>new Date(stamp).toLocaleString('en-GB',{timeZone:'Asia/Hong_Kong',hour12:false})
const income={spd:'SPD payroll',external:'Other bank',variable:'Variable pay'}

function Evidence({record,row,send,back}:{record:Application;row?:Row;send:Actions['send'];back:()=>void}) {
  const {t}=useLanguage()
  const present=(yes:boolean)=>yes?t('Đã nhận','Received'):t('Còn thiếu','Missing')
  return <>
    <button className="mh-link" onClick={back}><ChevronLeft/>{t('Quay lại','Back to results')}</button>
    <div className="mh-profile">
      <span>{record.id} · {record.branch} · {record.opened}</span><h3>{record.name}</h3>
      <span>{record.district} · HKD {record.amount.toLocaleString('en-HK')} · {income[record.income]}</span>
    </div>
    <div className="mh-files">
      <section><b><FolderOpen/> {t('Hồ sơ chi nhánh','Branch file')} · v{record.sourceVersion}</b>
        <p>{t('Giấy tờ tùy thân','Identity document')} · {present(record.identity)}</p>
        <p>{t('Hợp đồng mua bán','Purchase agreement')} · {present(record.agreement)}</p>
        <p>{t('Mã hồ sơ OCR','OCR reference')} · {record.id}</p>
      </section>
      <section><b><FileCheck2/> {t('Chứng từ thu nhập','Income evidence')}</b>
        {record.payroll ? <p>SPD Bank · {record.payroll}</p> : <>
          <p>{t('Sao kê','Statements')} · {record.statements.join(' · ')||'—'}</p>
          {record.income==='variable' && <>
            <p>{t('Thông báo thuế','Tax notice')} · {present(record.tax)}</p>
            <p>{t('Phiếu lương','Payslips')} · {record.slips.length}/6</p>
          </>}
        </>}
      </section>
    </div>
    {row && <section className="mh-checks">
      <b className="mh-chip" data-status={row.status}>{t(statuses[row.status],row.status)}</b>
      <p>{row.checks.join(' · ')}</p>
      {row.hold && <p>{row.hold}</p>}
      {!!row.missing.length && <p>{t('Còn thiếu','Missing')} · {row.missing.join(' + ')}</p>}
      {!!row.pending.length && <p>{t('Đang xác minh','Pending verification')} · {row.pending.join(' + ')}</p>}
      {['Missing documents','Awaiting review'].includes(row.status)&& <>
        <p>{t('Cập nhật dữ liệu mẫu sẽ dừng lượt duyệt hiện tại. Chạy lại để kiểm tra.',
          'Updating this sample file stops the current review. Run again to refresh the sheet.')}</p>
        <button className="mh-action" onClick={()=>send({action:row.status==='Missing documents'?'receive':'verify',applicationId:record.id})}>
          <Check/>{row.status==='Missing documents'?t('Mô phỏng nhận đủ giấy tờ','Simulate documents received'):t('Mô phỏng xác minh xong','Simulate verification')}
        </button>
      </>}
    </section>}
  </>
}

function Messages({items,send,open,review}:{items:Message[];review:boolean}&Pick<Actions,'send'|'open'>) {
  const {t}=useLanguage()
  const [id,select]=useState('')
  const [changes,edit]=useState<Record<string,string>>({})
  const current=items.find(d=>d.id===id)??items.find(d=>d.status==='pending')??items[0]
  const [expanded,expand]=useState(false)
  if(!current)return <div className="mh-empty"><Inbox/><p>{review?t('Không có bản nháp ở kênh này.','No drafts in this channel.'):
    t('Duyệt bảng trước. Mỗi tin cần được duyệt riêng.','Review the status sheet first. Each follow-up needs separate approval.')}</p>
    <button className="mh-action" onClick={()=>open(review?'approve':'sheet')}>{review?t('Tất cả bản nháp','All drafts'):t('Xem bảng','View sheet')}</button></div>
  const body=changes[current.id]??current.body
  const resolve=(approve:boolean)=>{
    select('')
    send(approve?{action:'approveDraft',applicationId:current.id,body}:{action:'skipDraft',applicationId:current.id})
  }
  return <div className="mh-mail">
    <nav>{items.map(d=><button key={d.receipt??d.id} aria-pressed={current===d} onClick={()=>{select(d.id);expand(false)}}>
      <Mark id={d.channel==='Gmail'?'gmail':'teams'}/><span>{d.id}<small>{d.channel}</small></span>
      {d.status==='recorded'?<Check/>:d.status==='skipped'?'—':null}
    </button>)}</nav>
    <section>
      <b>{current.subject}</b>
      <p>{t('Đến','To')} · {current.to}</p>
      {review && current.status==='pending' ? <>
        <textarea value={body} onChange={e=>edit({...changes,[current.id]:e.target.value})} aria-label={t('Nội dung','Message')} maxLength={1600}/>
        <small>{t('Chỉ lưu biên nhận thử. Không gửi ra ngoài.','Approval creates a test receipt only. Nothing leaves this workspace.')}</small>
        <footer>
          <button onClick={()=>open('sheet')}>{t('Xem bảng','View sheet')}</button>
          <button onClick={()=>resolve(false)}>{t('Bỏ qua','Skip')}</button>
          <button className="mh-action" disabled={!body.trim()} onClick={()=>resolve(true)}><ShieldCheck/>{t('Duyệt bản nháp','Approve draft')}</button>
        </footer>
      </> : <>
        <p className="mh-body">{current.body}</p>
        {current.receipt&&current.at ? <details open={expanded} onToggle={e=>expand(e.currentTarget.open)}>
          <summary>{t('Biên nhận thử','Test receipt')} · {formatHK(current.at)} HKT</summary>{current.receipt}</details>:
          <small>{current.status==='skipped'?t('Đã bỏ qua','Skipped'):t('Đã dừng','Stopped')}</small>}
      </>}
    </section>
  </div>
}

export function Results({state,id,send,open}:Actions&{id:NodeId}){
  const {t}=useLanguage()
  const [focus,select]=useState('')
  const [filter,setFilter]=useState<string>('')
  const [search,setSearch]=useState('')
  if(id==='log'){
    return state.receipts.length?<Messages review={false} items={state.receipts} send={send} open={open}/>:<div className="mh-empty"><History/>{t('Chưa có biên nhận thử.','No test receipts yet.')}</div>
  }
  if(['gmail','teams','approve'].includes(id)){
    const items=state.drafts.filter(d=>id==='approve'||d.channel.toLowerCase()===id)
    return <Messages items={items} review={state.phase==='drafts'} open={open} send={send}/>
  }
  const rowById=new Map(state.rows.map(row=>[row.id,row]))
  const selected=state.cases.find(c=>c.id===focus)
  if(selected)return <Evidence record={selected} row={rowById.get(focus)} send={send} back={()=>select('')}/>
  const sheet=id==='sheet'||id==='review'
  const previous=sheet&&!state.rows.length&&state.sheet.length>0
  const source=previous?state.sheet:state.cases
  const cases=source.filter(c=>{
    if(['spd','external','variable'].includes(id))return c.income===id
    if(id==='payroll')return !!c.payroll
    if(id==='overdue')return state.drafts.some(d=>d.id===c.id)
    return true
  })
  const rows=previous?state.sheet:state.rows
  const visible=cases.filter(c=>(!filter||rows.find(r=>r.id===c.id)?.status===filter)
    && [c.id,c.name,c.branch,c.district].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  const evidence=(c:Application,r?:Row)=>{
    if(id==='ocr'||id==='documents')return [c.identity?'ID':'',c.agreement?'Agreement':'',c.statements.length?c.statements.length+' statements':'',c.tax?'Tax notice':'',c.slips.length?c.slips.length+' payslips':''].filter(Boolean).join(' · ')
    if(id==='payroll')return c.payroll
    if(id==='verification')return r?.pending.join(', ')||c.pending.join(', ')||c.hold||'—'
    if(id==='overdue')return state.drafts.find(d=>d.id===c.id)?.channel
    if(id==='profile'||id==='applications')return c.district+' · HKD '+c.amount.toLocaleString('en-HK')
    return r?.hold||r?.missing.join(' + ')||r?.pending.join(', ')||r?.checks.join(' · ')||c.branch
  }
  return <>
    {sheet&&<div className="mh-stats">{Object.entries(statuses).map(([key,vi])=><button key={key} aria-pressed={filter===key}
      data-status={key} onClick={()=>setFilter(filter===key?'':key)}>
      <b>{rows.filter(r=>r.status===key).length}</b>{t(vi,key)}</button>)}</div>}
    <div className="mh-search">
      <b>{previous?t('Bản đã duyệt trước đó','Last approved sheet'):id==='overdue'?t('Bản nháp sau duyệt bảng','Drafts after sheet review'):
        rows.length?t('Kết quả','Results'):t('Dữ liệu đầu vào','Source register')} · {visible.length}/{cases.length}</b>
      <input type="search" placeholder={t('Tìm mã, tên, chi nhánh','Search ID, name or branch')} aria-label={t('Tìm hồ sơ','Find application')}
        value={search} onChange={e=>setSearch(e.target.value)}/>
    </div>
    <div className="mh-scroll"><table><thead><tr>
      <th>{t('Đơn vay','Application')}</th><th>{t('Thu nhập','Income')}</th>
      <th>{t('Trạng thái','Status')}</th><th>{t('Ngày','Days')}</th><th>{t('Phụ trách','Owner')}</th><th>{t('Căn cứ','Evidence')}</th>
    </tr></thead><tbody>
      {visible.map(c=>{
        const r=rows.find(row=>row.id===c.id)
        return <tr key={c.id}>
          <td><button className="mh-link" aria-label={c.id} onClick={()=>select(c.id)}>{c.id}<ArrowUpRight/></button><small>{c.name}</small></td>
          <td>{income[c.income]}<small>{c.branch}</small></td>
          <td>{r?<span className="mh-chip" data-status={r.status}>{t(statuses[r.status],r.status)}</span>:'—'}</td>
          <td>{r?.days??'—'}</td><td>{r?.owner??'—'}</td><td>{evidence(c,r)}</td>
        </tr>
      })}
    </tbody></table></div>
    {!rows.length&&<p>{t('Chạy agent để xem kết quả đối chiếu.','Run the agent to check these applications.')}</p>}
    {sheet&&<footer>
      <small>{t('Mở mã đơn để xem chứng từ. Không quyết định tín dụng.','Select an ID to check the source. Document review only.')}</small>
      {state.phase==='review'?<button className="mh-action" onClick={()=>send({action:'approveSheet'})}>
        <ClipboardCheck/>{t('Duyệt bảng','Approve sheet')} · {state.rows.length}</button>
        :state.drafts.length>0&&<button className="mh-action" onClick={()=>open('approve')}>{t('Xem bản nháp','View drafts')}</button>}
    </footer>}
  </>
}
