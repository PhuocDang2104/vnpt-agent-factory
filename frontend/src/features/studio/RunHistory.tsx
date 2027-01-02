import { CalendarClock, Check, ChevronRight, CircleAlert, Database, History, MousePointer2, Radio, Workflow, X } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import type { Actions } from './Panels'
import { useLanguage } from './language'
import { useServer } from './enterprise'
import { RunReport } from './EnterpriseDesks'
import { Result } from './DeskPanel'
import { historySummary, sessionTitle } from './presets'
import { stateLabel } from './factoryCopy'
import { mortgageId } from './mortgage/workflow'
import { supplierId } from './supplier/types'
import './run-history.css'

type HistoryEntry = {
  id: string
  date: Date
  label: string
  edition?: string
  trigger: string
  version?: number
  status?: string
  detail: ReactNode
}

function RunCard({ entry, day, time }: { entry: HistoryEntry; day: string; time: string }) {
  const { vi, t } = useLanguage()
  const { date, label, edition, trigger, version, status, detail } = entry
  const ok = !status || ['OK', 'COMPLETED'].includes(status)
  const failed = status === 'FAILED' || status === 'REJECTED' || status === 'STOPPED'
  const Icon = ok ? Check : failed ? X : CircleAlert
  const TriggerIcon = trigger === 'Scheduled' ? CalendarClock : trigger === 'Canvas' ? Workflow : MousePointer2
  const outcome = ok ? t('Hoàn thành', 'Completed')
    : status === 'REVIEW' ? t('Cần kiểm tra', 'Review')
    : status === 'STOPPED' ? t('Dừng kiểm tra', 'Review stopped')
    : status === 'REJECTED' ? t('Đã từ chối', 'Declined')
    : status === 'FAILED' ? t('Thất bại', 'Failed') : status
  return (
    <details className="run-card" data-status={ok ? 'success' : failed ? 'failed' : 'review'}>
      <summary>
        <Icon className="run-icon" aria-hidden="true" />
        <b className="run-title">
          {ok && label ? <><span className="run-status-text">{outcome} </span>{label}</> : outcome}
        </b>
        <time dateTime={date.toISOString()} aria-label={day + ', ' + time}>{time}</time>
        <ChevronRight className="run-chevron" aria-hidden="true" />
        {!ok && label && <span className="run-message">{label}</span>}
        <span className="run-meta">
          <span><TriggerIcon aria-hidden="true" />{stateLabel(trigger, vi)}</span>
          {edition === 'cached' && <span><Database aria-hidden="true" />{t('Dữ liệu đã lưu', 'Cached')}</span>}
          {edition === 'live' && <span><Radio aria-hidden="true" />{t('Trực tiếp', 'Live')}</span>}
        </span>
      </summary>
      <div className="run-detail">
        <p><span>{t('Trạng thái', 'Status')}</span>{outcome}</p>
        {version != null && <p><span>{t('Phiên bản', 'Version')}</span>v{version}</p>}
        {detail}
      </div>
    </details>
  )
}

export function RunHistory({ work, ops, openDesk }: Pick<Actions, 'work' | 'ops' | 'openDesk'>) {
  const { vi, t } = useLanguage()
  const locale = vi ? 'vi-VN' : 'en-GB'
  const { calendar, clock } = useMemo(() => ({
    calendar: new Intl.DateTimeFormat(locale, { dateStyle: 'long' }),
    clock: new Intl.DateTimeFormat(locale, { timeStyle: 'medium' }),
  }), [locale])
  const { active, job, data } = useServer()
  const { session, revision } = work.run
  const desk = ops.desks.find(d => d.id === session.id)
  const record = ops.records[session.id]
  const agent = active ? data?.desks.find(d => d.id === job?.desk_id) : undefined
  const title = active ? job?.title : sessionTitle(session, vi, revision)
  const entries: HistoryEntry[] = active
    ? (data?.runs ?? []).filter(run => run.desk_id === agent?.id).map(run => ({
      id: run.id, date: new Date(run.at), status: run.status,
      trigger: run.parent_id ? t('Chuyển tiếp', 'Handoff') : run.trigger === 'manual' ? 'Manual' : 'Scheduled',
      version: agent?.releases.find(r => r.id === run.release_id)?.version,
      label: (run.result.rows?.length ?? 0) + t(' bản ghi', ' records') + ' · ' + run.latency_ms + ' ms',
      detail: <div className="sv"><RunReport run={run} /></div>,
    }))
    : desk && record ? record.history.map((entry, index) => ({
      id: [desk.id, entry.at, entry.traceRun ?? record.history.length - index].join(':'),
      date: new Date(entry.at), status: desk.id===mortgageId && entry.status==='REJECTED'?'STOPPED':entry.status,
      trigger: entry.trigger, version: entry.version, ...historySummary(entry.summary, vi),
      detail: desk.id === mortgageId
        ? <div className="mh-history">{entry.lines.map((line,i)=><p key={i}>{line}</p>)}</div>
        : desk.id === supplierId
        ? <p>{entry.lines.join(' · ') || t('Mở các bước trên Canvas để xem chi tiết.', 'Open the nodes on the canvas to inspect the current run.')}</p>
        : <Result inHistory ops={ops} desk={desk} record={record} index={index} choose={openDesk} />,
    })) : []
  const days = new Map<string, HistoryEntry[]>()
  for (const entry of entries) {
    const day = calendar.format(entry.date)
    const group = days.get(day)
    if (group) group.push(entry)
    else days.set(day, [entry])
  }
  // React Flow's nokey keeps Space on the focused disclosure instead of panning the canvas.
  return (
    <section className="run-history nokey" aria-label={t('Lịch sử chạy', 'Run history')}>
      <h2>{t('Lịch sử chạy', 'Run history')} <small>{entries.length}</small></h2>
      {title && (active || title !== sessionTitle(session, vi)) && <p>{title}</p>}
      {entries.length ? Array.from(days, ([day, runs]) => (
        <section className="run-day" key={day}>
          <h3>{day}</h3>
          <div className="run-list">
            {runs.map(entry => <RunCard key={entry.id} entry={entry} day={day} time={clock.format(entry.date)} />)}
          </div>
        </section>
      )) : (
        <div className="run-empty">
          <History />
          <strong>{t('Chưa có lần chạy nào','No runs yet')}</strong>
          <p>{t('Kết quả sẽ xuất hiện ở đây sau khi agent chạy.', 'Results will appear here after the agent runs.')}</p>
        </div>
      )}
    </section>
  )
}
