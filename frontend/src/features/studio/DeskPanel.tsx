import { RunDocument } from './RunDocument'
import { guidePreview } from './deployment'
import { RegisterInfo, RegisterLink } from './RegisterControls'
import { registerOf } from './manualRegister'
import { stateLabel } from './factoryCopy'
import { builtInLabel, receiptSummary, sessionRequest } from './presets'
import { useLanguage } from './language'
import { needsInput } from './inputReport'
import { Repeat } from './ScheduleEditor'
import { sameDays, scheduleZone, validDays } from './scheduleDays'
import { scheduleLabel } from './AgentSchedule'
import { account } from './shared'
import { supplierId, type Tracker } from './supplier/types'
import { employeeSession } from './employee'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronRight,
  Clock3,
  Download,
  Layers,
  MessageSquare,
  Play,
  Plus,
  Search,
  Settings2,
  X,
} from 'lucide-react'
import { baySize, slots } from '@/plugins/office3d/atomix/Bays'
import { building, download, starter } from './factory'
import { bankAction, bankActions, editions, reportFor, reportLabelsFor } from './bank'
import {
  actions,
  initialRecord,
  nextTime,
  sampleFeed,
  type Desk,
  type RecordState,
  type Settings,
} from './operations'
import type { Operations } from './useOperations'
import { Portrait } from './Portrait'

export function deskNumber(index: number) {
  return String(index + 1).padStart(2, '0')
}
const stamp = (at: number, vi: boolean, timeZone?: string) =>
  new Date(at).toLocaleString(vi ? 'vi-VN' : 'en-GB', {
    timeZone,
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

function Face({ desk }: { desk: Desk }) {
  const slot = desk.index % baySize
  return <Portrait id={desk.id} robot={{ shirt: slots[slot].color, style: slot % 3 }} />
}

export function scheduled(id: string, record?: RecordState) {
  return id === supplierId ? !!account?.read<Tracker>('tracker')?.scheduled : !!record?.due
}

export function deskSchedule(id: string, record: RecordState | undefined, vi: boolean) {
  const tracker = id === supplierId && account?.read<Tracker>('tracker')
  if (tracker) return scheduleLabel(tracker)
  if (!record?.due) return vi ? 'Thủ công' : 'Manual'
  return (vi ? 'Lần chạy tới · ' : 'Next run · ') + stamp(record.due, vi, scheduleZone) + ' HKT'
}

export function deskStatus(desk: Desk, record?: RecordState, vi = false) {
  const latest = desk.session.versions.at(-1)
  if (desk.id !== starter.id && building(latest)) return vi ? 'Đang tạo' : 'Building'
  if (latest?.error) return desk.version ? (vi ? 'Lỗi cập nhật' : 'Update failed') : (vi ? 'Đã dừng' : 'Stopped')
  if (scheduled(desk.id, record)) return vi ? 'Đã đặt lịch' : 'Scheduled'
  return record?.history.length ? (vi ? 'Đã hoàn tất' : 'Completed') : (vi ? 'Sẵn sàng' : 'Ready')
}

type PanelProps = {
  configure?: boolean
  ops: Operations
  workflow: (id: string) => void
  selected: string
  choose: (id: string) => void
  query: (id?: string) => void
  close: () => void
}

export function DeskPanel(props: PanelProps) {
  const { vi, t } = useLanguage()
  const { ops, selected, choose, close, query } = props
  const [filter, search] = useState('')
  const current = ops.desks.find((d) => d.id === selected)
  const visible = ops.desks.filter((d) =>
    (d.title + ' ' + deskNumber(d.index)).toLowerCase().includes(filter.trim().toLowerCase()),
  )
  return (
    <aside className="work-drawer desk-panel" aria-label={t('Thư viện agent', 'Agent library')}>
      <div className="desk-heading">
        {current ? (
          <button onClick={() => choose('')} aria-label={t('Về danh sách agent', 'Back to agent list')}>
            <ArrowLeft />
          </button>
        ) : (
          <Layers />
        )}
        <strong>{current ? t('Chi tiết agent', 'Agent details') : t('Danh sách agent', 'Agents')}</strong>
        <span className="flex" />
        <button onClick={close} aria-label={t('Đóng bảng', 'Close panel')}>
          <X />
        </button>
      </div>
      {ops.problem && (
        <div className="desk-error" role="alert">
          {ops.problem}
          <button onClick={ops.dismiss} aria-label={t('Đóng thông báo lỗi', 'Dismiss error')}>
            <X />
          </button>
        </div>
      )}
      {current ? (
        <Inspector key={current.id} {...props} desk={current} />
      ) : (
        <div className="desk-scroll">
          <label className="desk-search">
            <Search />
            <input
              type="search"
              placeholder={t('Tìm agent', 'Find an agent')}
              aria-label={t('Tìm agent', 'Find an agent')}
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <div className="desk-totals">
            <span>{ops.desks.length} {t('agent', ops.desks.length === 1 ? 'agent' : 'agents')}</span>
            <span>{ops.desks.filter((d) => scheduled(d.id, ops.records[d.id])).length} {t('đã đặt lịch', 'scheduled')}</span>
          </div>
          {visible.map((d) => {
            const record = ops.records[d.id] ?? initialRecord(d)
            return (
              <button className="desk-item" key={d.id} onClick={() => props.workflow('desk:' + d.id)}>
                <Face desk={d} />
                <span>
                  <small>
                    {deskStatus(d, record, vi)}
                  </small>
                  <strong>{d.title}</strong>
                  <small>{deskSchedule(d.id, record, vi)}</small>
                </span>
                <ChevronRight />
              </button>
            )
          })}
          {!visible.length && <p>{t('Không tìm thấy agent phù hợp.', 'No matching agents.')}</p>}
          <button className="desk-primary" onClick={() => query()}>
            <Plus />
            {t('Tạo agent trong Query', 'Create agent in Query')}
          </button>
        </div>
      )}
    </aside>
  )
}

function Inspector({ desk, ops, choose, query, workflow, configure }: PanelProps & { desk: Desk }) {
  const profile = employeeSession()
  const { vi, t } = useLanguage()
  const [tab, switchTab] = useState<'Overview' | 'Configure' | 'History'>(configure ? 'Configure' : 'Overview')
  const record = ops.records[desk.id] ?? initialRecord(desk)
  const { settings, history, due } = record
  const rev = desk.session.versions[desk.version - 1]
  const latest = desk.session.versions.at(-1)!
  const target = ops.desks.find((d) => d.id === settings.next)
  const manualInput = needsInput(desk.session.skills)
  const open = () => {
    if (!rev) return
    download(rev.spec, desk.id, desk.version)
  }
  return (
    <div className="desk-scroll">
      <div className="desk-profile">
        <Face desk={desk} />
        <div>
          <small>
            Agent · {deskStatus(desk, record, vi)}
            {desk.version > 0 && ' · v' + desk.version}
          </small>
          <h2>{desk.title}</h2>
        </div>
      </div>
      {desk.version !== desk.session.versions.length && (
        <p role="status">
          {latest.error ||
            t('Đang tạo v', 'Building v') + desk.session.versions.length + ' · ' + latest.checkpoints.length + '/10'}
          {rev && t(' · Vẫn chạy v', ' · Runs still use v') + desk.version}.
        </p>
      )}
      <button className="desk-link" onClick={() => workflow('desk:' + desk.id)}>
        <Layers />
        {t('Mở workflow', 'Open workflow')}
        <ChevronRight />
      </button>
      <div className="desk-tabs">
        {(['Overview', 'Configure', 'History'] as const).map((name) => (
          <button key={name} aria-pressed={tab === name} onClick={() => switchTab(name)}>
            {vi ? { Overview: 'Tổng quan', Configure: 'Cài đặt', History: 'Lịch sử' }[name] : name}
          </button>
        ))}
      </div>
      {tab === 'Configure' ? (
        <Config desk={desk} ops={ops} record={record} done={() => switchTab('Overview')} />
      ) : tab === 'History' ? (
        <>
          <p>{t('15 lần chạy gần nhất', 'Last 15 runs')}</p>
          {!history.length && <p>{manualInput?t('Chọn Chạy trên Canvas để nhập dữ liệu.','Choose Run on Canvas to provide input.'):
            t('Chưa có lần chạy nào. Vào Tổng quan và chọn “Chạy ngay”.', 'No runs yet. Choose Run now in Overview to get started.')}</p>}
          {history.map((entry, i) => (
            <details key={entry.at + '-' + i} className="desk-receipt" open={i === 0}>
              <summary>
                {stateLabel(entry.trigger, vi)} · v{entry.version}
                <small>{stamp(entry.at, vi)}</small>
              </summary>
              <Result ops={ops} record={record} index={i} choose={choose} desk={desk} />
            </details>
          ))}
        </>
      ) : (
        <>
          <div className="desk-summary">
            <h3>
              <Bot />
              {t('Nhiệm vụ', 'Task')}
            </h3>
            <p>{sessionRequest(desk.session, vi, rev ?? latest)}</p>
            {(settings.action === 'summary' || settings.action === 'digest') && (
              <small>{t('Dữ liệu mẫu ·', 'Local sample ·')} {settings.keywords || t('Mọi chủ đề', 'All topics')}</small>
            )}
            <div>
              <Clock3 />
              {deskSchedule(desk.id, record, vi)}
            </div>
            {due > 0 && <small>{t('Giữ tab này mở để agent chạy đúng lịch.', 'Keep this tab open to run on schedule.')}</small>}
            {target && (
              <button className="desk-next" onClick={() => choose(target.id)}>
                <ArrowRight />
                {t('Chạy tiếp', 'Run next')} {target.title}
              </button>
            )}
          </div>
          {!manualInput&&<div className="desk-buttons">
            <button
              className="desk-primary"
              disabled={!ops.ready || !rev || !!ops.working}
              onClick={() => void ops.run(desk.id)}
            >
              <Play />
              {ops.working === desk.id ? t('Đang chạy…', 'Running…') : t('Chạy ngay', 'Run now')}
            </button>
            <button className="desk-settings" aria-label={t('Cài đặt agent', 'Configure agent')} onClick={() => switchTab('Configure')}>
              <Settings2 />
            </button>
          </div>}
          {rev && !rev.policy && !manualInput && (
            <a
              className="open-tool"
              target={desk.bank ? '_self' : '_blank'}
              rel="noopener noreferrer"
              href={'?tool=' + encodeURIComponent(desk.id) + '&version=' + desk.version + (profile ? '&profile='+profile : '')}
            >
              <ArrowUpRight />
              {t('Mở công cụ · v', 'Open tool · v')}{desk.version}
            </a>
          )}
          {history.length > 0 && (
            <section className="desk-receipt" aria-live="polite">
              <h3>
                <Check />
                {t('Lần chạy gần nhất', 'Latest run')}
              </h3>
              <small>
                {stateLabel(history[0].trigger, vi)} · v{history[0].version} · {stamp(history[0].at, vi)}
              </small>
              <Result ops={ops} record={record} index={0} choose={choose} desk={desk} />
            </section>
          )}
          <div className="desk-buttons">
            <button onClick={() => query(desk.id)}>
              <MessageSquare />
              Query
            </button>
            {!rev?.policy && !manualInput && <button disabled={!rev} onClick={open}>
              <Download />
              {t('Tải tệp HTML', 'Download HTML')}
            </button>}
          </div>
        </>
      )}
    </div>
  )
}

type ResultProps = Pick<PanelProps, 'ops' | 'choose'> & { desk: Desk; record: RecordState; index: number; inHistory?: boolean }
export function Result({ ops, desk, record, index, choose, inHistory }: ResultProps) {
  const { vi, t } = useLanguage()
  const item = record.history[index]
  const next = ops.desks.find((d) => d.id === item.next)
  return (
    <>
      <p>{inHistory && <span>{t('Tác vụ', 'Action')}</span>}{builtInLabel(actions[item.action], vi)}</p>
      {!inHistory && <strong>{receiptSummary(item.summary, vi)}</strong>}
      <RunDocument desk={desk} entry={item}/>
      {item.action === 'package' && desk.session.versions[item.version - 1] && (
        <button
          className="desk-next"
          onClick={() => download(desk.session.versions[item.version - 1].spec, desk.id, item.version)}
        >
          <Download />
          {t('Tải xuống v', 'Download v')}{item.version}
        </button>
      )}
      {next && (
        <button className="desk-next" onClick={() => choose(next.id)}>
          <ArrowRight />
          {t('Đã gửi đến', 'Sent to')} {next.title}
        </button>
      )}
    </>
  )
}

function Config({
  ops,
  desk,
  record,
  done,
}: {
  ops: Operations
  desk: Desk
  record: RecordState
  done: () => void
}) {
  const { vi, t } = useLanguage()
  const [edit] = useState(record.edit)
  const [draft, change] = useState(record.settings)
  const [openedAt] = useState(() => Date.now())
  const unchanged = draft.frequency === record.settings.frequency && draft.clock === record.settings.clock &&
    sameDays(draft.scheduleDays, record.settings.scheduleDays)
  const nextRun = unchanged ? record.due : nextTime(draft, openedAt)
  const policy=desk.session.versions.at(-1)?.policy
  const report = desk.bank && reportFor(desk.session.versions[0].request)
  const [saving, wait] = useState(false)
  const patch = (part: Partial<Settings>) => change((prev) => ({ ...prev, ...part }))
  const register=registerOf(desk.session.versions[desk.version-1]?.factory?.graph)
  if (register) return <div className="desk-summary">
    <h3>{t('Sổ nhập tay','Manual register')}</h3>
    <RegisterInfo program={register}/>
    <RegisterLink desk={desk}/>
  </div>
  if(needsInput(desk.session.skills)){
    const skills=desk.session.skills!
    return <div className="desk-summary">
      <h3>{t('Chạy thủ công','Manual runs')}</h3>
      <p>{t('Mỗi lần chạy cần dữ liệu mới. Mở workflow và chọn Chạy để kiểm tra văn bản trước khi lập báo cáo.',
        'Each run needs fresh input. Open the workflow and select Run to review the text before generating a report.')}</p>
      <strong>{[skills.includes('imageInput')?'PNG / JPEG':'',skills.includes('documentInput')?'PDF / Office':'',
        skills.includes('textInput')?t('Văn bản / TXT / CSV','Text / TXT / CSV'):''].filter(Boolean).join(' · ')}</strong>
      <p>{desk.session.versions.at(-1)?.spec.fields.map(f=>f.name).join(' · ')}</p>
    </div>
  }
  return (
    <form
      className="desk-form"
      onSubmit={async (event) => {
        event.preventDefault()
        wait(true)
        const ok = await ops.save(desk.id, edit, draft)
        wait(false)
        if (ok) done()
      }}
    >
      <label>
        {t('Công việc của agent', 'Operation')}
        <select
          value={draft.action}
          disabled={!!bankAction(desk.id)||!!policy}
          onChange={(e) => patch({ action: e.target.value as Settings['action'] })}
        >
          {Object.entries(actions)
            .filter(([key]) => bankAction(desk.id) ? key === bankAction(desk.id) : !Object.hasOwn(bankActions, key))
            .filter(([key]) => (key === 'radar') === (desk.id === starter.id))
            .map(([value, label]) => (
              <option key={value} value={value}>
                {builtInLabel(label, vi)}
              </option>
            ))}
        </select>
      </label>
      {policy ? <p>SPD Bank · {policy.codes.join(', ')} · HTML</p> : draft.action === 'sourcing' ? (
        <p>SPD Bank · PostgreSQL · {desk.bank?.profile[0].asOf}<br/>MS-01 · NCC-02 · KS-03 · DC-04</p>
      ) : draft.action === 'radar' ? (
        <p>
          {guidePreview ? 'Open Canvas to review the Teams messages and the Excel sheet.'
            : t('Để đổi nguồn tin hoặc bộ lọc, mở Canvas, chỉnh sửa rồi chọn “Áp dụng workflow”.', 'Edit sources and filters in Canvas, then choose “Apply workflow”.')}
        </p>
      ) : draft.action === 'report' && report ? (
        <p>SPD Bank · {reportLabelsFor(report, vi).join(' · ')} · {desk.bank?.profile[0].asOf}</p>
      ) : draft.action === 'report' ? (
        <p>
          {t('Đếm số bản ghi và tính tổng từng cột số. Chọn “Mở công cụ” để thêm dữ liệu mẫu. Mỗi bản tải xuống lưu dữ liệu riêng.', 'Count entries and total numeric fields for this version. Use Open tool to add synthetic records. Downloaded copies have separate storage.')}
        </p>
      ) : draft.action === 'package' ? (
        <p>{t('Tạo tệp HTML từ phiên bản mới nhất đã hoàn tất. Vào Lịch sử để tải tệp.', 'Build the latest successful version as standalone HTML. Download from the run history.')}</p>
      ) : (
        <>
          <label>
            {desk.bank && bankAction(desk.id) ? t('Nguồn tin riêng · RSS / Atom / HTML', 'Feed override · RSS / Atom / HTML') : t('Dữ liệu mẫu', 'Sample input')}
            <textarea
              rows={6}
              required={!bankAction(desk.id)}
              maxLength={32000}
              value={draft.source}
              onChange={(e) => patch({ source: e.target.value })}
            />
          </label>
          {bankAction(desk.id) ? <p>
            {t('Nếu để trống, agent sẽ tải', 'Leave blank to fetch the')} <a target="_blank" rel="noreferrer"
              href={draft.action === 'signals' ? editions.signals : editions.banking}>
              {draft.action === 'signals' ? t('bản tin AI', 'AI bulletin') : t('nguồn RSS ngân hàng', 'banking RSS feed')}
            </a> {t('mỗi lần chạy ·', 'on each run ·')} {desk.bank?.profile[0].asOf}{t('. Chỉ sử dụng dữ liệu được phép xuất.', '. Use authorised exports only.')}
            {draft.action === 'signals' && ' JSON: [{"channel":"X","date":"2026-12-22","text":"LLM news","visibility":"public","authorized":true}]'}
          </p> : <><p>
            {t('Dán RSS, Atom mẫu hoặc nhập mỗi dòng một “Chủ đề | Tiêu đề”. Tối đa 100 mục. Không truy cập mạng trực tiếp.', 'Paste synthetic RSS, Atom or one “Topic | Headline” per line. Up to 100 items. No live network access.')}
          </p>
          <button type="button" className="desk-next" onClick={() => patch({ source: sampleFeed })}>
            {t('Khôi phục tin mẫu', 'Restore sample headlines')}
          </button></>}
          <label>
            {t('Từ khóa', 'Keywords')}
            <input
              maxLength={160}
              value={draft.keywords}
              placeholder={bankAction(desk.id) ? 'LLM, RAG, SLA' : 'Robotics, energy'}
              onChange={(e) => patch({ keywords: e.target.value })}
            />
          </label>
          <p>
            {t('Phân cách từ khóa bằng dấu phẩy. Để trống để xem mọi chủ đề.', 'Match any comma-separated keyword. Leave empty for all topics.')}
            {draft.action === 'digest' && t(' Bỏ qua 300 tiêu đề khớp gần nhất.', ' Skip the last 300 matched headlines.')}
          </p>
        </>
      )}
      <section className="desk-schedule">
        <Repeat timing={draft} disabled={saving} label="Schedule" change={next => patch({
          ...next, clock: next.clock || record.settings.clock,
          scheduleDays: next.scheduleDays ?? record.settings.scheduleDays,
        })} />
        {draft.frequency === 'daily' && <>
          <label>Run at, Hong Kong (UTC+8)
            <input type="time" required step={60} value={draft.clock} onChange={(e) => patch({ clock: e.target.value })}/>
          </label>
        </>}
        {draft.frequency !== 'off' && <>
          <div className="desk-forecast" aria-live="polite">
            <small>{t('Lần chạy dự kiến', 'Next scheduled run')} · HKT</small>
            {nextRun > 0 && <strong>{unchanged || draft.frequency === 'daily'
              ? new Date(nextRun).toLocaleString(vi ? 'vi-VN' : 'en-GB', {timeZone:scheduleZone, weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})
              : draft.frequency === 'hourly' ? t('1 giờ sau khi lưu', '1 hour after saving') : t('5 phút sau khi lưu', '5 minutes after saving')}</strong>}
          </div>
          <p>{t('Giữ tab này mở để chạy đúng lịch.', 'Keep this tab open to run on schedule.')}</p>
        </>}
      </section>
      <label>
        {t('Agent tiếp theo', 'Run next on success')}
        <select value={draft.next} onChange={(e) => patch({ next: e.target.value })}>
          <option value="">{t('Dừng tại đây', 'End here')}</option>
          {ops.desks
            .filter((d) => d.id !== desk.id && d.version)
            .map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}{ops.desks.some(other => other.id !== d.id && other.title === d.title) ? ' · ' + (d.index + 1) : ''}
              </option>
            ))}
        </select>
      </label>
      <p>
        {t('Sau khi chạy thành công, agent sẽ chuyển kết quả cho agent tiếp theo. Agent SPD Bank và công cụ tạo báo cáo hoặc tệp HTML dùng dữ liệu riêng.', 'The next agent receives these results. SPD Bank agents, reports and HTML builders use their own data.')}
      </p>
      <button className="desk-primary" disabled={!ops.ready || !desk.version || saving || !validDays(draft.scheduleDays)}>
        <Check />
        {t('Lưu cài đặt', 'Save configuration')}
      </button>
    </form>
  )
}
