import { account } from './shared'
import type { Mortgage } from './mortgage/workflow'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  House, BookOpen, Building2, Database, ChevronDown, CircleAlert, ClipboardCheck, CreditCard, Download,
  FileCheck2, FileSearch, KeyRound, Layers, ListChecks, Logs, MessagesSquare, Rss, Search, SearchX,
  Server, ShoppingCart, Wallet, X,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { BankVault } from './BankVault'
import { staff, roles } from './employee'
import { useLanguage } from './language'
import { clean } from './composer'
import { vnd, type Bank } from './bank'
import { recordGroups, type RecordGroup, type RecordRow, type Policy } from './bankRecords'
import bankLogo from './logos/spd.svg'
import './bank.css'

const icons = {
  mortgages:House, policies:BookOpen, requests:ShoppingCart, vendors:Building2, services:Server, incidents:CircleAlert,
  batches:Layers, feeds:Rss, terminals:CreditCard, balances:Wallet, journals:Logs, disputes:MessagesSquare,
  findings:FileSearch, actions:ListChecks, proofs:FileCheck2, grants:KeyRound,
}

function PolicyDetail({ policy }: { policy: Policy }) {
  const rules = policy.english.trim().split(/(?<=[.!?])\s+/)
  return <>
    <ul className="bank-rules">
      {rules.map((rule, index) => <li key={index}>{rule}</li>)}
    </ul>
    <div className="bank-documents">
      <span>{policy.owner} · v{policy.version}</span>
      <a href={'/api/v1/acb/documents/' + policy.code + '.pdf'} download
        aria-label={'Download ' + policy.code + ' pdf English'} title={'Download ' + policy.code + '.pdf'}>
        <Download aria-hidden="true"/>English PDF
      </a>
    </div>
  </>
}

function RecordDetail({ row, bank }: { row: RecordRow; bank: Bank }) {
  const { vi, t } = useLanguage()
  if (row.policy) return <PolicyDetail policy={row.policy}/>
  return <>
    {row.issues && <div className={'bank-check ' + (row.issues.length ? 'flagged' : '')}>
      {row.issues.length ? <CircleAlert/> : <ClipboardCheck/>}
      <div>{row.issues.length ? <><strong>{t('Cần kiểm tra', 'Needs review')}</strong>
        {row.issues.map((message,i) => <p key={i}>{message}</p>)}</> :
        t('Chờ kiểm soát viên', 'Ready for checker')}</div>
    </div>}
    {row.related?.map(code => {
      const policy = bank.policies.find(p => p.code === code)
      return policy ? <details className="bank-related" key={code}>
        <summary><BookOpen/>{code} · {vi ? policy.title : policy.en}<ChevronDown/></summary>
        <PolicyDetail policy={policy}/>
      </details> : <span key={code}>{code}</span>
    })}
    <dl className="bank-fields">
      {row.fields?.map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>
    {row.quotes && <div className="bank-quotes">
      <strong>{t('Báo giá', 'Quotes')} ({row.quotes.length})</strong>
      {row.quotes.map(q => <div key={q.code}>
        <span>{bank.vendors.find(v => v.code === q.vendor)?.name ?? q.vendor}
          <span>{q.code} · {q.vendor}</span></span>
        <span>{vnd(q.amount)}<span>{t('Hạn ', 'Valid until ')}{q.validTo}</span></span>
      </div>)}
    </div>}
    {row.orders?.map(o => <dl className="bank-fields" key={o.code}>
      <div><dt>{t('Đơn hàng', 'Order')}</dt><dd>{o.code}</dd></div>
      <div><dt>{t('Nghiệm thu', 'Acceptance record')}</dt><dd>{o.receipt || t('Còn thiếu', 'Missing')}</dd></div>
      <div><dt>{t('Hóa đơn', 'Invoice')}</dt><dd>{o.invoice || t('Còn thiếu', 'Missing')}</dd></div>
      <div><dt>{t('Tiền trên hóa đơn', 'Billed amount')}</dt><dd>{vnd(o.billed)}</dd></div>
    </dl>)}
  </>
}

function RecordList({ rows, name, bank, reset }: { rows: RecordRow[]; name: string; bank: Bank; reset: () => void }) {
  const { t } = useLanguage()
  const [expanded, expand] = useState<string | null>(rows.length === 1 ? rows[0].code : null)
  const active = useRef<HTMLLIElement>(null)
  useLayoutEffect(() => {
    const item = active.current
    const list = item?.closest<HTMLElement>('.bank-list')
    if (!item || !list) return
    const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top
    if (top < 0 || top + item.offsetHeight > list.clientHeight) list.scrollTop += top
  }, [expanded])
  return <div className="bank-list" tabIndex={0} role="region" aria-label={name}>
    {!rows.length && <div className="bank-empty">
      <SearchX/><strong>{t('Không tìm thấy hồ sơ.', 'No matching records.')}</strong>
      <button onClick={reset}>{t('Xóa tìm kiếm', 'Clear search')}</button>
    </div>}
    {!!rows.length && <ul>{rows.map(row => {
      const open = row.code === expanded
      return <li className="bank-entry" key={row.code} ref={open ? active : null}>
        <button className="bank-summary" aria-expanded={open} onClick={() => expand(open ? null : row.code)}>
          <span>
            <b>{row.code}</b> {row.title}
            <span className="bank-description">{row.summary}</span>
          </span>
          <ChevronDown aria-hidden="true"/>
        </button>
        {open && <div className="bank-detail"><RecordDetail row={row} bank={bank}/></div>}
      </li>
    })}</ul>}
  </div>
}

function matches(row: RecordRow, term: string) {
  if (!term) return true
  return clean([row.code, row.title, row.summary, row.terms, ...Object.values(row.policy ?? {}),
    ...(row.related ?? []), ...(row.issues ?? []), ...(row.fields?.flat() ?? []),
    ...(row.quotes?.flatMap(q => [q.code, q.vendor, q.validTo, vnd(q.amount)]) ?? []),
    ...(row.orders?.flatMap(o => [o.code, o.receipt ?? 'GRN', o.invoice, vnd(o.billed)]) ?? []),
  ].join(' ')).includes(term)
}

function BankWordmark() {
  return <img className="acb-word" src={bankLogo} alt="SPD Bank" width={150} height={48}/>
}

export function BankGraph({ bank, onClose }: { bank: Bank, onClose: () => void }) {
  const { t, vi } = useLanguage()
  const modal = useRef<HTMLDialogElement>(null)
  const title = useId()
  const input = useRef<HTMLInputElement>(null)
  const [register,update]=useState<Mortgage>()
  useEffect(()=>{
    const store=account
    if(!store||bank.profile[0].code!==staff.procurement.id)return
    let active=true
    const read=()=>store.read<Mortgage>('mortgage')
    if(read())update(read())
    else store.mortgage().then(result=>{if(active)update(read()??result)}).catch(()=>{})
    const stop=store.subscribe(()=>{if(read())update(read())})
    return ()=>{active=false;stop()}
  },[bank])
  const tables = useMemo(() => recordGroups(bank, vi, register?.cases), [bank, vi, register])
  const groups = (Object.keys(tables) as RecordGroup[]).filter(key => tables[key].rows.length)
  const [selected, select] = useState<RecordGroup>('policies')
  const [query, type] = useState('')
  const tab = tables[selected].rows.length ? selected : groups[0] ?? 'policies'
  const Icon = icons[tab]
  const { name, hint, rows } = tables[tab]
  const reset = () => { type(''); input.current?.focus() }
  const term = clean(query.trim())
  const filtered = rows.filter(row => matches(row, term))
  const nodes = groups.map((key, i) => {
    const angle = i * Math.PI * 2 / groups.length
    return { key, Glyph: icons[key], x: 50 + 35 * Math.sin(angle), y: 50 - 36 * Math.cos(angle) }
  })
  useLayoutEffect(() => {
    const dialog = modal.current!
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(<dialog className="bank-dialog" ref={modal} aria-labelledby={title}
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => {
      event.stopPropagation()
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="bank-title">
      <BankWordmark/>
      <div>
        <h2 id={title}>{t('Cơ sở dữ liệu và hạ tầng', 'Database and infrastructure')}</h2>
        <small>{bank.profile[0].platform} · {bank.profile[0].asOf}</small>
      </div>
      <button className="bank-close" onClick={onClose} aria-label={t('Đóng', 'Close')}><X/></button>
    </div>
    <div className="bank-body">
      <div className="bank-groups" role="group" aria-label={t('Danh mục', 'Categories')}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="bank-links">
          {nodes.map(({ key, x, y }) => <line key={key} x1="50" y1="50" x2={x} y2={y}
            vectorEffect="non-scaling-stroke" className={key === tab ? 'selected' : ''}/>)}
        </svg>
        <BankVault/>
        {nodes.map(({ key, Glyph, x, y }) =>
          <button key={key} data-group={key} aria-pressed={key === tab} style={{ left: x + '%', top: y + '%' }}
            onClick={() => { select(key); type('') }}>
            <span><Glyph aria-hidden="true"/><small>{tables[key].rows.length}</small></span>
            <strong>{tables[key].name}</strong>
          </button>)}
      </div>
      <div className="bank-browser">
        <div>
          <h3 aria-live="polite"><Icon aria-hidden="true"/>{name}<small>{term ? filtered.length + ' / ' : ''}{rows.length}</small></h3>
          <p className="bank-hint">{hint}</p>
        </div>
        <label><Search aria-hidden="true"/><input ref={input} type="search" value={query} onChange={e => type(e.target.value)}
          placeholder={t('Tìm theo tên, mã hoặc từ khóa', 'Search by name, code or keyword')}
          aria-label={t('Tìm hồ sơ', 'Search records')} /></label>
        <RecordList key={tab + ':' + term} rows={filtered} name={name} bank={bank} reset={reset}/>
      </div>
    </div>
  </dialog>, document.querySelector('.studio') ?? document.body)
}

export function BankLibrary({ bank }: { bank: Bank }) {
  const { t, vi } = useLanguage()
  const [open, toggle] = useState(false)
  const profile = bank.profile[0]
  const role = roles.find(key => staff[key].id === profile.code)
  const label = t('Cơ sở dữ liệu và hạ tầng', 'Database and infrastructure')
  return <section className="bank-library">
    <button className="bank-toggle" aria-expanded={open} aria-haspopup="dialog" aria-label={label} title={label}
      onClick={() => toggle(true)}>
      <BankWordmark/>
      <span><strong>{profile.name}</strong><small>{role ? staff[role][vi ? 'vi' : 'en'] : vi ? profile.team : profile.role} · {profile.platform}</small></span>
      <span className="bank-open">{label}<small>{profile.asOf}</small></span>
      <Database aria-hidden="true"/>
    </button>
    {open && <BankGraph bank={bank} onClose={() => toggle(false)}/>}
  </section>
}
