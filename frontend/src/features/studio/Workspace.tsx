import { systemCopy } from './systemCopy'
import { stateLabel, teamLabel } from './factoryCopy'
import { sessionMessage, sessionRequest, sessionTitle } from './presets'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  ClipboardList,
  CodeXml,
  Compass,
  LoaderCircle,
  MessageSquare,
  MonitorCog,
  Radio,
  ShieldCheck,
} from 'lucide-react'
import { mascots } from '@/plugins/office3d/atomix/Mascots'
import { Portrait } from './Portrait'
import { starter, type Run, type Person } from './factory'
import type { Workshop } from './useWorkshop'
import { useLanguage } from './language'
import { stamp } from './model'

const departments = {
  product: [ClipboardList, '#b55b06', 'Product', 'Scope'],
  architecture: [Compass, '#2458db', 'Architecture', 'Design'],
  engineering: [CodeXml, '#7746c3', 'Engineering', 'Build'],
  quality: [ShieldCheck, '#00826f', 'Risk', 'Validate'],
  operations: [MonitorCog, '#ac456c', 'Operations', 'Release'],
} as const
export function info(id: string) {
  return departments[id as keyof typeof departments]
}
export function RoomIcon({ id }: { id: string }) {
  const [Symbol, color] = info(id)
  return (
    <span className="room-icon" style={{ color, background: color + '12' }}>
      <Symbol />
    </span>
  )
}
export type Page = 'Office' | 'Agents' | 'Skills/Tools' | 'Mirror' | 'Archive' | 'Settings'
export function Status({ state }: { state: string }) {
  const { vi } = useLanguage()
  const Symbol = state === 'Done' ? BadgeCheck : state === 'Working' ? LoaderCircle : CircleDashed
  return (
    <span className={'phase ' + state.toLowerCase()}>
      <Symbol />
      {stateLabel(state, vi)}
    </span>
  )
}
export function SessionSelect({ work, compact = false }: { work: Workshop; compact?: boolean }) {
  const { vi, t } = useLanguage()
  const { sessions, run, pick } = work
  return (
    <div className="session-select">
      <label>
        <Bot />
        <select aria-label={t('Phiên làm việc', 'Build session')} value={run.session.id} onChange={(e) => pick(e.target.value)}>
          <option disabled value="">
            {t('Chọn phiên làm việc', 'Choose a session')}
          </option>
          {sessions.map((s, i) => (
            <option key={s.id} value={s.id}>
              {s.versions.length ? sessionTitle(s, vi) : s.intake?.kind==='policy' ? t('Chính sách SPD Bank · Nháp','SPD Bank policies · Draft')
                : s.intake?.spec?.title || s.intake?.request.slice(0,45) || s.messages[0]?.text.slice(0,45) || t('Agent mới', 'New agent')}
              {s.id === starter.id
                ? ' · Demo'
                : sessions.some((other, j) => j !== i && sessionTitle(other, vi) === sessionTitle(s, vi))
                  ? ' · ' + (i + 1)
                  : ''}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      {!compact && !!run.version && (
        <label className="version">
          <select
            aria-label={t('Phiên bản', 'Version')}
            value={run.version}
            onChange={(e) => pick(run.session.id, Number(e.target.value))}
          >
            {run.session.versions.map((_, i) => (
              <option value={i + 1} key={i}>
                v{i + 1}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
      )}
    </div>
  )
}
function timeFor(run: Run, t: number) {
  return run.demo ? stamp(t) : new Date(t * 1000).toLocaleTimeString('en-GB', { hour12: false })
}
export function RunSummary({ run }: { run: Run }) {
  const { vi, t } = useLanguage()
  return (
    <div className="run-summary">
      <div className="row">
        <b>{sessionTitle(run.session, vi)}</b>
        <span>{run.done * 10}%</span>
      </div>
      <div
        className="segments"
        role="progressbar"
        aria-label={t('Tiến độ công việc', 'Task completion')}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={run.done}
      >
        {run.people.map((a) => (
          <i key={a.id} className={a.state.toLowerCase()} />
        ))}
      </div>
      <small>
        {run.done}/10 {t('việc đã xong ·', 'tasks complete ·')} {run.active.length} {t('đang làm', 'in progress')}{run.demo ? ' · Demo' : ''}
      </small>
    </div>
  )
}
type Focus = (id: string) => void
export function TaskRow({ person, onAgent, run }: { person: Person; onAgent: Focus; run: Run }) {
  const { vi, t } = useLanguage()
  const task = person.task
  return (
    <details className="work-row">
      <summary>
        <ChevronRight className="caret" />
        <span className="task-number">{task?.id.toUpperCase()}</span>
        <strong>{task?.title ?? t('Chưa được giao việc', 'No assignment')}</strong>
        <span className="assignment">
          <Portrait id={person.id} />
          {person.name}
        </span>
        <Status state={person.state} />
      </summary>
      <div className="row-detail">
        <p>{task?.detail ?? t('Bắt đầu một phiên để giao việc.', 'Start a session to assign this worker.')}</p>
        <small>
          {person.role} · {sessionTitle(run.session, vi, run.revision)} · v{run.version}
        </small>
        <button onClick={() => onAgent(person.id)}>
          {t('Tìm trong 3D', 'Locate')} {person.name}
          <ArrowUpRight />
        </button>
      </div>
    </details>
  )
}
export function Stream({ run, full = false, onAgent }: { run: Run; full?: boolean; onAgent: Focus }) {
  const { vi, t } = useLanguage()
  const [filter, change] = useState('All')
  const events = run.events.filter(
    (e) => filter === 'All' || (filter === 'Completed' ? e.verb === 'completed' : e.verb === 'started'),
  )
  return (
    <div className={'stream' + (full ? ' history' : '')}>
      <div className="stream-bar">
        <strong>
          <Radio /> {full ? t('Hoạt động', 'Activity') : t('Tiến độ tạo phiên bản', 'Build log')}
        </strong>
        <span className="log-count">{events.length}</span>
        <div className="filters">
          {['All', 'Started', 'Completed'].map((item) => (
            <button aria-pressed={filter === item} key={item} onClick={() => change(item)}>
              {stateLabel(item, vi)}
            </button>
          ))}
        </div>
      </div>
      <div className="stream-body">
        {run.revision?.error && <p role="alert">{systemCopy(run.revision.error, vi)}</p>}
        {full &&
          run.session.messages
            .filter(
              (m) =>
                m.version === run.version &&
                m.time >= (run.events[0]?.time ?? 0) &&
                m.text !== run.revision?.request,
            )
            .slice()
            .reverse()
            .map((m, i) => (
              <div key={i} className="entry chat-line">
                <code>{timeFor(run, m.time)}</code>
                <MessageSquare />
                <span>
                  <b>{m.role === 'You' ? t('Bạn', 'You') : m.role}</b> {sessionMessage(run.session, m, vi)}
                </span>
              </div>
            ))}
        {events.map(({ task, time, verb }) => {
          const person = run.people.find((a) => a.id === task.agent)!
          const Symbol = verb === 'completed' ? Check : ArrowRight
          return (
            <button className={'entry ' + verb} key={task.id + verb} onClick={() => onAgent(person.id)}>
              <code>{timeFor(run, time)}</code>
              <span className="event-dot">
                <Symbol />
              </span>
              <span>
                <b>{person.name}</b> {stateLabel(verb, vi)} <strong>{task.title}</strong>
                {full && (
                  <small>
                    {teamLabel(person.room, 1, info(person.room)[2], vi)} · {person.role} · {task.id.toUpperCase()}
                  </small>
                )}
              </span>
              <ArrowUpRight className="out" />
            </button>
          )
        })}
        {!events.length && <p className="muted">{t('Chưa có bước phù hợp.', 'No matching steps yet.')}</p>}
        {full &&
          run.session.messages
            .filter(
              (m) =>
                m.version === run.version &&
                m.time < (run.events[0]?.time ?? 0) &&
                m.text !== run.revision?.request,
            )
            .slice()
            .reverse()
            .map((m, i) => (
              <div key={i} className="entry chat-line">
                <code>{timeFor(run, m.time)}</code>
                <MessageSquare />
                <span>
                  <b>{m.role === 'You' ? t('Bạn', 'You') : m.role}</b> {sessionMessage(run.session, m, vi)}
                </span>
              </div>
            ))}
        {full && run.revision && (
          <div className="entry chat-line">
            <code>{timeFor(run, run.revision.started)}</code>
            <MessageSquare />
            <span>
              <b>{t('Yêu cầu', 'Request')}</b> {sessionRequest(run.session, vi, run.revision)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
export function Team({ run, onAgent }: { run: Run; onAgent: Focus }) {
  const { vi, t } = useLanguage()
  const [find, search] = useState('')
  const [stage, filter] = useState('')
  const agents = run.people.filter(
    (a) =>
      (!stage || stage === a.room) &&
      [a.name, a.role, a.task?.title, stateLabel(mascots[a.id]?.animal ?? '', vi)].join(' ').toLowerCase().includes(find.toLowerCase()),
  )
  return (
    <div className="team-page">
      <div className="team-controls">
        <input
          type="search"
          placeholder={t('Tìm nhân sự', 'Search workers')}
          aria-label={t('Tìm nhân sự hoặc công việc', 'Search workers or tasks')}
          value={find}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label={t('Bộ phận', 'Department')} value={stage} onChange={(e) => filter(e.target.value)}>
          <option value="">{t('Tất cả bộ phận', 'All departments')}</option>
          {run.stages.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      {run.stages.map((room) => {
        const members = agents.filter((person) => person.room === room.id)
        if (!members.length) return null
        return (
          <section className="team-list" key={room.id} aria-label={room.name}>
            <h3 className="team-department">
              <RoomIcon id={room.id} />
              {room.name}
              <small>{teamLabel(room.id, 2, info(room.id)[3], vi)}</small>
            </h3>
            {members.map((a) => (
              <details className="agent-record" key={a.id}>
                <summary className="team-member">
                  <span className="assignment">
                    <Portrait id={a.id} />
                    <span>
                      <b>{a.name}</b>
                      <small>{stateLabel(mascots[a.id]?.animal ?? '', vi)}<span className="compact-role"> · {a.role}</span></small>
                    </span>
                  </span>
                  <span className="department">{a.role}</span>
                  <span className="task-label">{a.task?.title ?? t('Chưa được giao việc', 'No task assigned')}</span>
                  <Status state={a.state} />
                  <ChevronDown className="out" />
                </summary>
                <div className="agent-history">
                  <AgentLog person={a} run={run} />
                  <button className="light-button" onClick={() => onAgent(a.id)}>
                    {t('Xem hồ sơ', 'View profile')} <ArrowUpRight />
                  </button>
                </div>
              </details>
            ))}
          </section>
        )
      })}
      {!agents.length && <p className="muted">{t('Không tìm thấy nhân sự phù hợp.', 'No matching workers.')}</p>}
    </div>
  )
}

export function AgentLog({ person, run }: { person: Person; run: Run }) {
  const { t } = useLanguage()
  const events = run.events.filter((item) => item.task.agent === person.id)
  return (
    <div className="agent-log">
      <strong>{person.task?.title ?? t('Chưa được giao việc', 'No assigned task')}</strong>
      <p>{person.task?.detail ?? t('Chọn phiên để xem công việc của nhân sự này.', 'Choose a session to see this worker’s tasks.')}</p>
      {events.map((item) => (
        <div key={item.verb}>
          <code>{timeFor(run, item.time)}</code>
          {item.verb === 'completed' ? <Check /> : <Radio />}
          {item.verb === 'completed' ? t('Đã hoàn tất công việc', 'Task completed') : t('Đã bắt đầu công việc', 'Task started')} · {item.task.id.toUpperCase()}
        </div>
      ))}
      {!events.length && (
        <small>
          {person.state === 'Queued' ? t('Đang chờ bước trước.', 'Waiting for the previous step.') : t('Chưa có hoạt động trong phiên này.', 'No events for this session.')}
        </small>
      )}
    </div>
  )
}
