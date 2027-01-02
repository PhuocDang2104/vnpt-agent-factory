import { useState } from 'react'
import { FileText, Pencil, Search } from 'lucide-react'
import { checks } from './ranking'
import { useLanguage } from './language'
import { CanvasWindow } from './RankSheet'
import './node-result.css'

type Editor = { onEdit?: () => void }

export function EditStep({onEdit}: Editor) {
  const {t}=useLanguage()
  return onEdit && <button type="button" className="edit-step" onClick={onEdit}>
    <Pencil/>{t('Chỉnh sửa','Edit')}
  </button>
}

type Result = Editor & {
  title: string
  rows?: string[]
  at?: number
  busy?: boolean
  waiting?: boolean
  rubric?: boolean
  close: () => void
}

// Undefined means the step has not produced a result. An empty array is a completed step.
function CheckResult({text}: {text:string}) {
  const {t,vi}=useLanguage()
  const [tag,id,flags]=text.split(' | ')
  if(tag!=='Checks' || !/^[01]{4}$/.test(flags))return text
  return <>
    <strong>{id}</strong>
    <div className="node-checks">{checks.map((check,i)=>
      <span key={check.name} data-met={flags[i]==='1'}>
        {vi?check.vi:check.name} · {flags[i]==='1'?t('Đạt','Pass'):t('Thiếu','Missed')}
      </span>)}</div>
    <details><summary>{t('Dữ liệu gốc','Raw result')}</summary>{text}</details>
  </>
}

export function NodeResult({title, rows, at, busy, waiting, rubric, onEdit, close}: Result) {
  const {t,vi}=useLanguage()
  const [query,search]=useState('')
  const filter=query.trim().toLowerCase()
  const matches=rows?.map((text,i)=>({text,i})).filter(row=>row.text.toLowerCase().includes(filter))
  const empty=rows===undefined
    ? busy ? t('Đang chờ kết quả của bước này…','Waiting for this step to finish…')
      : waiting ? t('Bước này chưa chạy. Quy trình đang chờ duyệt.','This step is waiting for approval upstream.')
      : t('Chưa có kết quả. Chạy agent để xem dữ liệu của bước này.', 'No result yet. Run the agent to see what this step returns.')
    : rows.length ? t('Không tìm thấy kết quả phù hợp.','No matching results.')
      : t('Đã chạy xong. Bước này không trả về dữ liệu.', 'This step finished without returning any records.')
  return <CanvasWindow title={title} close={close} icon={<FileText/>} actions={<EditStep onEdit={onEdit}/>}>
    <section className="node-result">
      <div className="node-result-meta">
        <strong>{t('Kết quả','Result')}{rows && ' · '+rows.length}</strong>
        {rows && at && <time>{new Date(at).toLocaleString(vi?'vi-VN':'en-GB')}</time>}
        {rows && rows.length>5 && <label><Search/><input type="search" value={query}
          placeholder={t('Tìm trong kết quả','Search results')} aria-label={t('Tìm trong kết quả','Search results')}
          onChange={e=>search(e.target.value)}/></label>}
      </div>
      {matches?.length ? <ol tabIndex={0}>
        {matches.map(({text,i})=><li key={i}><span>{i+1}</span><div>{rubric?<CheckResult text={text}/>:text}</div></li>)}
      </ol> : <p role="status">{empty}</p>}
    </section>
  </CanvasWindow>
}
