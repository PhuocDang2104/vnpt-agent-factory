import { requestLabel } from './recordCopy'
import { lessonCopy, positionLabel, roomCopy } from './factoryCopy'
import { useLanguage } from './language'
import { useState } from 'react'
import { Activity, ArrowLeft, CalendarClock, Database, Layers, Move, Server, X } from 'lucide-react'
import { baySize, racks, type RackId } from '@/plugins/office3d/atomix/Bays'
import type { Operations } from './useOperations'
import { deskNumber, deskSchedule, deskStatus, scheduled } from './DeskPanel'
import type { Studio } from './model'

type Props = {
  ops: Operations
  data: Studio
  connected: boolean
  sample: boolean
  open: (id: RackId) => void
}
export type Utility = RackId | 'arrange'

export function RackMarkers({ data, ops, sample, connected, open }: Props) {
  const { vi, t } = useLanguage()
  return racks.map(({ id, title }) => (
    <button key={id} className="tag rack-tag" data-anchor={id} onClick={() => open(id)}
      aria-label={t('Xem ', 'Inspect ') + (vi && id === 'database' ? 'CSDL công ty' : title)} aria-describedby={id + '-preview'}>
      {id === 'database' ? <Database /> : <Server />}
      <strong>{vi && id === 'database' ? 'CSDL công ty' : title}</strong>
      <span className="rack-tip" id={id + '-preview'} role="tooltip">
        {id === 'database'
          ? <>{sample ? t('Văn phòng mẫu', 'Sample office') : connected ? t('PostgreSQL · Chỉ đọc', 'PostgreSQL · Read only') : t('Ngoại tuyến · Dữ liệu gần nhất', 'Last snapshot · Offline')}
            <small>{data.rooms.length} {t('bộ phận ·', 'departments ·')} {data.agents.length} {t('nhân viên', 'workers')}</small></>
          : <>{t('Trạng thái hoạt động', 'Agent runtime')}<small>{ops.desks.length} {t('agent ·', 'agents ·')} {ops.desks.filter(d => scheduled(d.id, ops.records[d.id])).length} {t('đã đặt lịch', 'scheduled')}</small></>}
      </span>
    </button>
  ))
}

export function Infrastructure({ data, connected, sample, ops, active, initialAgent, open, back, close, move }: Props & {
  active: Utility
  initialAgent: string
  back: () => void
  close: () => void
  move: (id: string, index: number) => void
}) {
  const { vi, t } = useLanguage()
  const [agent, selectAgent] = useState(initialAgent || ops.desks[0]?.id)
  const [target, choose] = useState('')
  const [table, selectTable] = useState(0)
  const source = ops.desks.find(d => d.id === agent)
  const swap = target && ops.desks.find(d => d.index === Number(target))
  const tables = [
    { label: t('Bộ phận', 'Departments'), rows: data.rooms.map(r => roomCopy(r, vi)).map(r => [r.name, r.responsibility]) },
    { label: t('Nhân viên', 'Workers'), rows: data.agents.map(a => [a.name, positionLabel(a.role, vi)]) },
    { label: t('Công việc', 'Tasks'), rows: data.tasks.map(task => lessonCopy(task, vi)).map(task => [task.title, task.detail]) },
    ...(data.bank ? [
      { label: t('SPD Bank · Quy định', 'SPD Bank · Policies'), rows: data.bank.policies.map(p => [p.code + ' · ' + (vi ? p.title : p.en), vi ? p.rule : p.english]) },
      { label: 'Private VPC', rows: data.bank.services.map(s => [s.title, s.owner + ' · Tier ' + s.tier]) },
      { label: t('Mua sắm', 'Procurement'), rows: data.bank.requests.map(r => [r.code + ' · ' + requestLabel(r.title, vi), r.costCentre + ' · ' + r.vendor]) },
    ] : []),
  ]
  const assigned = ops.desks.filter(d => scheduled(d.id, ops.records[d.id]))
  const entries = ops.desks.reduce((sum, d) => sum + (ops.records[d.id]?.history.length ?? 0), 0)
  return (
    <aside className="work-drawer desk-panel" aria-label={t('Quản lý văn phòng', 'Floor controls')}>
      <div className="desk-heading">
        <button onClick={back} aria-label={t('Về danh sách agent', 'Back to agent list')}><ArrowLeft /></button>
        <strong>{active === 'arrange' ? t('Sắp xếp bàn', 'Arrange desks') : t('Hạ tầng', 'Infrastructure')}</strong>
        <span className="flex" />
        <button onClick={close} aria-label={t('Đóng bảng', 'Close panel')}><X /></button>
      </div>
      <div className="desk-scroll service-details">
        {active === 'arrange' ? (
          <>
            <h2><Move /> {t('Di chuyển agent', 'Move an agent')}</h2>
            <p>{t('Kéo agent đến bàn trống hoặc thả lên agent khác để đổi chỗ. Bạn cũng có thể chọn bàn bên dưới.', 'Drag an agent or its name to any desk. Drop it on another agent to swap places, or choose a desk below.')}</p>
            <label>Agent
              <select value={agent} onChange={e => { selectAgent(e.target.value); choose('') }}>
                {ops.desks.map(d => <option key={d.id} value={d.id}>{deskNumber(d.index)} · {d.title}</option>)}
              </select>
            </label>
            <label>{t('Chuyển đến bàn', 'Destination')}
              <select autoFocus value={target} onChange={e => choose(e.target.value)}>
                <option value="">{t('Chọn bàn', 'Choose a desk')}</option>
                {Array.from({ length: Math.ceil(ops.desks.length / baySize) }, (_, i) =>
                  <optgroup key={i} label={t('Khu ', 'Bay ') + (i + 1)}>
                    {Array.from({ length: baySize }, (_, j) => {
                      const index = i * baySize + j
                      const other = ops.desks.find(d => d.index === index)
                      return <option key={index} value={index} disabled={index === source?.index}>
                        {deskNumber(index)} · {other?.title ?? t('Sẵn sàng', 'Available')}
                      </option>
                    })}
                  </optgroup>)}
              </select>
            </label>
            <button className="desk-primary" disabled={!source || !target || source.index === Number(target)}
              onClick={() => { move(agent, Number(target)); choose('') }}>
              <Move /> {swap ? t('Đổi bàn', 'Swap desks') : t('Chuyển đến bàn', 'Move to desk')}
            </button>
            <p>{t('Đổi chỗ không ảnh hưởng đến lịch chạy, lịch sử hay workflow của agent.', 'Schedules, history and workflows stay with each agent.')}</p>
          </>
        ) : (
          <>
            <div className="desk-tabs">
              {racks.map(r => <button key={r.id} aria-pressed={r.id === active} onClick={() => open(r.id)}>
                {r.id === 'database' ? <Database /> : <Server />}{vi && r.id === 'database' ? 'CSDL công ty' : r.title}
              </button>)}
            </div>
            {active === 'database' ? (
              <>
                <h2><Database /> {t('Cơ sở dữ liệu công ty', 'Company database')}</h2>
                <p>{sample ? t('Không gian mẫu · Dữ liệu ngoại tuyến', 'Sample workspace · Offline data') : t('PostgreSQL · Dữ liệu văn phòng chỉ đọc', 'PostgreSQL · Read-only office data')}</p>
                <div className="service-stats">
                  <strong><Activity /> {sample ? t('Dữ liệu mẫu có sẵn', 'Bundled sample') : connected ? t('Đã kết nối Office API', 'Office API connected') : t('Ngoại tuyến · Bản lưu gần nhất', 'Offline · Last snapshot')}</strong>
                  {!sample && <small>{t('Đồng bộ gần nhất ·', 'Last sync ·')} {new Date(data.now * 1000).toLocaleTimeString('en-GB')}</small>}
                  <small>{data.bank ? 'SPD Bank · ' + data.bank.profile[0].asOf : t('Chỉ có dữ liệu mô phỏng', 'Simulation data only')}</small>
                </div>
                <h3>{t('Xem dữ liệu', 'Explore records')}</h3>
                <div className="service-tables">
                  {tables.map(({ label, rows }, i) => <button key={label} aria-pressed={table === i} onClick={() => selectTable(i)}>
                    <b>{rows.length}</b>{label}
                  </button>)}
                </div>
                {tables[table].rows.map(([name, description]) => (
                  <div className="service-row" key={name}><strong>{name}</strong><small>{description}</small></div>
                ))}
              </>
            ) : (
              <>
                <h2><Server /> {t('Trạng thái hoạt động', 'Agent runtime')}</h2>
                <p>{t('Giữ tab mở để chạy các agent dùng trình duyệt.', 'Keep this tab open for browser-based schedules. Run times use Hong Kong time (UTC+8).')}</p>
                <div className="service-stats">
                  <strong><CalendarClock /> {assigned.length} {t('đã đặt lịch ·', 'scheduled ·')} {entries} {t('lần chạy gần đây', 'recent runs')}</strong>
                  <small>IndexedDB · {ops.ready ? t('Sẵn sàng', 'Available') : t('Không khả dụng', 'Unavailable')}</small>
                </div>
                <h3><Layers /> {t('Danh sách agent', 'Assigned agents')}</h3>
                {ops.desks.map(d => {
                  const rec = ops.records[d.id]
                  return <div className="service-row" key={d.id}>
                    <strong>{deskNumber(d.index)} · {d.title}</strong>
                    <small>{deskStatus(d, rec, vi)} · {deskSchedule(d.id, rec, vi)}</small>
                  </div>
                })}
              </>
            )}
          </>
        )}
      </div>
    </aside>
  )
}
