import { ArrowLeft, Search } from 'lucide-react'
import { useLanguage } from '../../language'
import type { SourceProps } from './types'

export type RecordRow = SourceProps['rows'][number]

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
}

export function matches(query: string, row: RecordRow, ...extra: string[]) {
  const fields = normalize([row.id, row.supplier, row.vendorId, row.title, ...extra].join(' '))
  return normalize(query.trim()).split(/\s+/).every(word => fields.includes(word))
}

export function SourceSearch({value, onChange, label}: {
  value:string; onChange:(input:string) => void; label:string
}) {
  return <label className="ss-search">
    <Search aria-hidden/>
    <input type="search" value={value} maxLength={100} spellCheck={false} autoComplete="off"
      aria-label={label} placeholder={label} onChange={event => onChange(event.target.value)}/>
  </label>
}

export function Empty({reset}: {reset:() => void}) {
  const {t} = useLanguage()
  return <p className="ss-empty" role="status">
    {t('Không có kết quả phù hợp.', 'No matching results.')}
    <button onClick={reset}>{t('Xóa bộ lọc', 'Clear filters')}</button>
  </p>
}

export function Back({label, back}: {label:string; back:() => void}) {
  return <button className="ss-back" data-back onClick={back}><ArrowLeft/>{label}</button>
}

export function Viewer() {
  return <div className="ss-viewer">
    <span>Evelyn Chan</span><b aria-hidden>EC</b>
  </div>
}
