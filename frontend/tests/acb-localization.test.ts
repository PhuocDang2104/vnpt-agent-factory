import { describe, expect, it } from 'vitest'
import { reportFor, reportLabelsFor, reports, type Report } from '../src/features/studio/bank'
import { templates } from '../src/features/studio/bfsi'
import { fieldsFor, template } from '../src/features/studio/composer'
import type { Session } from '../src/features/studio/factory'
import { agentName, runNotice, serverNotice } from '../src/features/studio/notificationCopy'
import { supplierId } from '../src/features/studio/supplier/types'
import { defaultWorkflow, initialRecord, type Desk } from '../src/features/studio/operations'
import { builtInLabel, deskPresets, historySummary, presetIO, receiptSummary, sessionMessage, sessionRequest, sessionTitle } from '../src/features/studio/presets'
import { requestLabel, resultLine, trackingDescription } from '../src/features/studio/recordCopy'
import { staff } from '../src/features/studio/employee'
import { systemCopy } from '../src/features/studio/systemCopy'
import { promptChange, radar } from '../src/features/studio/pipeline'

function seed({ action, title, request }: ReturnType<typeof deskPresets>[number]): Session {
  const spec = { ...template(request), title }
  return { id: 'acb-' + action, kind: 'agent',
    messages: [{ text: request, role: 'You', time: 1, version: 1 }],
    versions: [{ request, started: 1, checkpoints: [], spec }] }
}

const personas = [
  { role: 'procurement', tasks: [], names: ['Góc nhìn nhà cung cấp', 'Rà soát cuộc gọi'] },
  { role: 'atm', tasks: templates.atm, names: ['Cân quỹ ATM', 'Đối chiếu nhật ký ATM', 'Tra soát giao dịch rút tiền'] },
  { role: 'compliance', tasks: templates.compliance, names: ['Theo dõi hạn khắc phục', 'Kiểm tra bằng chứng khắc phục', 'Rà soát quyền truy cập'] },
] as const

describe('SPD Bank workspace localization', () => {
  it('switches the saved register description without renaming the fields', () => {
    const fields = fieldsFor('Mã hồ sơ, Hạn xử lý')
    const original = structuredClone(fields)
    expect(trackingDescription(fields, false)).toBe('Tracks case IDs and due dates.')
    expect(trackingDescription(fields, true)).toBe('Theo dõi mã hồ sơ và hạn xử lý.')
    expect(fields).toEqual(original)
  })

  it('recognizes the English prompt and preserves custom labels and the three-field limit', () => {
    expect(trackingDescription(fieldsFor('Case ID, Due date, Owner'), true))
      .toBe('Theo dõi mã hồ sơ, hạn xử lý và người phụ trách.')
    const fields = fieldsFor('Người phụ trách, SLA, Mã hồ sơ ACB, Ghi chú')
    expect(trackingDescription(fields, false)).toBe('Tracks owners, SLA, and Mã hồ sơ ACB.')
  })

  for (const { role, tasks, names } of personas) {
    it(role + ' localizes all saved defaults and switches back without rewriting the session', () => {
      const presets = deskPresets(tasks)
      expect(presets).toHaveLength(names.length)
      const sessions: Session[] = JSON.parse(JSON.stringify(presets.map(seed)))
      const snapshot = structuredClone(sessions)
      for (const [i, s] of sessions.entries()) {
        const v = s.versions[0]
        const vi = sessionRequest(s, true, v)
        expect(vi).not.toBe(v.request)
        expect(sessionMessage(s, s.messages[0], true)).toBe(vi)
        expect(sessionTitle(s, true)).toBe(names[i])
        expect(presetIO(s, true)).toHaveLength(2)
        expect(presetIO(s, false)).toHaveLength(2)
        expect(sessionTitle(s, false)).toBe(presets[i].title)
        expect(sessionRequest(s, false, v)).toBe(presets[i].request)
        if (role !== 'procurement') {
          expect(reportFor(v.request)).toBe(presets[i].action)
          expect(reportFor(vi)).toBe(presets[i].action)
          const desk: Desk = { id: s.id, version: 1, session: s, title: v.spec.title, index: i, bank: {} as Desk['bank'] }
          const graph = defaultWorkflow(desk, initialRecord(desk))
          const label = graph.nodes.find(n => n.id === 'output')!.data.label!
          expect(builtInLabel(label, true)).toBe(names[i])
          expect(builtInLabel(label, false)).toBe(presets[i].title)
        }
      }
      expect(sessions).toEqual(snapshot)
    })
  }

  it('keeps specialist terms and report codes in both languages', () => {
    expect(staff.procurement.vi).toBe('Chuyên viên vay mua nhà')
    expect(staff.procurement.en).toBe('Mortgage Specialist')
    expect(staff.compliance.vi).toBe('Giám sát tuân thủ')
    const s = deskPresets([]).map(seed)
    const text = s.map(item => sessionRequest(item, true, item.versions[0])).join(' ')
    for (const word of ['Apify', 'ASR', 'phân tích cảm xúc']) expect(text).toContain(word)
    for (const key of Object.keys(reports) as Report[]) {
      const [code, title] = reports[key]
      const [id, vi] = reportLabelsFor(key, true)
      expect(id).toBe(code)
      const english = code + ' · ' + title + ' · Workflow output 4'
      const localized = receiptSummary(english, true)
      expect(localized).toBe(id + ' · ' + vi + ' · 4 kết quả')
      expect(receiptSummary(id + ' · ' + vi + ' · Workflow output 4', false)).toBe(english)
    }
  })

  it('separates board results from source details in Activity without changing the saved receipt', () => {
    const cached = 'Apify · cached · Workflow output 6'
    expect(historySummary(cached, false)).toEqual({ label: '6 results from Apify', edition: 'cached' })
    expect(historySummary(cached, true)).toEqual({ label: '6 kết quả từ Apify', edition: 'cached' })
    expect(historySummary('Apify · live · Workflow output 1', false)).toEqual({ label: '1 result from Apify', edition: 'live' })
    expect(historySummary('Sample board · Workflow output 0', false).label).toBe('0 results from the sample board')
    expect(historySummary('Human review declined', true).label).toBe('Đã từ chối phê duyệt')
    expect(receiptSummary(cached, false)).toBe(cached)
  })

  it('translates a saved message before formatting its workflow count', () => {
    const saved = 'No entries yet. Open tool to add sample data. · Workflow output 1'
    expect(receiptSummary(saved, true)).toBe('Chưa có bản ghi. Mở công cụ để thêm dữ liệu mẫu. · 1 kết quả')
    expect(receiptSummary(saved, false)).toBe(saved)
    expect(runNotice({summary:saved})).toEqual({
      vi:'Bạn có thể thêm dữ liệu mẫu vào công cụ để chạy thử agent.', en:'Add sample data to the tool to try out your agent.',
    })
  })

  it('shows both languages for supplier counts, schedules and approvals without changing saved text', () => {
    const summary = 'Sent to local outbox · 0 reminders open · 5 in local outbox'
    expect(runNotice({summary})).toEqual({
      vi:'Đã chuyển cả 5 thư nhắc vào hộp thư đi nội bộ.',
      en:'All 5 reminders are in the internal outbox.',
    })
    expect(runNotice({summary:'Sent to local outbox · 1 reminders open · 2 in local outbox'}).vi).toContain('còn 1 thư chờ xử lý')
    expect(runNotice({summary:'Schedule enabled · 08:15 ICT · 10 contracts · 3 ready'}).vi).toContain('08:15 hằng ngày theo giờ Việt Nam')
    expect(runNotice({summary:'Schedule enabled · 08:15 HKT · Mon, Wed · 10 contracts · 3 ready'}).en).toBe('Mon, Wed at 08:15 HKT.')
    expect(runNotice({summary:'Schedule enabled · 09:15 HKT · 10 contracts · 3 ready'}).en).toBe('Daily at 09:15 HKT.')
    expect(runNotice({summary:'Task approved · suppliers · 10 contracts · 3 ready'}).vi).toBe('Bước “Nhà cung cấp” đã được duyệt.')
    expect(runNotice({summary:'Human approval required · 1 items', status:'REVIEW'}).en).toBe('1 item needs your approval.')
  })

  it('preserves agent names chosen by users, even when they match a built-in name', () => {
    const s = seed(deskPresets([])[0])
    s.id = supplierId
    s.versions[0].spec.title = 'Supplier Status Tracker'
    expect(sessionTitle(s, true)).toBe('Theo dõi nhà cung cấp')
    expect(sessionTitle(s, false)).toBe('Supplier Status Tracker')
    expect(agentName(s)).toEqual({vi:'Theo dõi nhà cung cấp', en:'Supplier Status Tracker'})
    expect(agentName({...s,id:'custom'}).vi).toBe('Supplier Status Tracker')
    s.versions[0].spec.title = 'Theo dõi đơn hàng'
    expect(sessionTitle(s, true)).toBe('Theo dõi đơn hàng')
    expect(agentName(s).en).toBe('Theo dõi đơn hàng')
  })

  it('never echoes unrecognized technical messages into the bell', () => {
    const summary = 'NEXT_PROVIDER_UNKNOWN_CODE'
    expect(runNotice({summary, status:'REVIEW'}).vi).toBe('Kết quả đang chờ bạn kiểm tra.')
    expect(runNotice({summary, status:'FAILED'}).en).toContain('couldn’t finish')
    expect(runNotice({summary})).toEqual({vi:'Bấm để xem cập nhật mới của agent.', en:'Open this notification to see what’s new.'})
    expect(serverNotice(summary)).toEqual(runNotice({summary}))
    expect(serverNotice('WAITING','quality_risk','Quality & Risk').vi).toContain('Chất lượng và rủi ro')
    expect(runNotice({summary:'8/11 tin · 7 ngày đến 2026-12-22'}).en).toContain('8 of 11 stories')
  })

  it('keeps edits, later requests and matching user-authored content untouched', () => {
    const s = seed(deskPresets([])[0])
    const first = s.versions[0]
    const custom = { ...s, id: 'custom' }
    expect(sessionTitle(custom, true)).toBe(first.spec.title)
    expect(sessionRequest(custom, true, first)).toBe(first.request)
    s.versions.push({ ...first, spec: { ...first.spec, title: 'My team · quý 4' } })
    expect(sessionTitle(s, true)).toBe('My team · quý 4')
    expect(sessionRequest(s, true, s.versions[1])).toBe(first.request)
    expect(sessionMessage(s, { ...s.messages[0] }, true)).toBe(first.request)
    first.request = 'My own wording'
    expect(sessionRequest(s, true, first)).toBe('My own wording')
    expect(requestLabel('Custom record', false)).toBe('Custom record')
  })

  it('updates old Query guidance without changing user text or saved messages', () => {
    const s = seed(deskPresets([])[0])
    const text = 'Version 1 is ready. Open the desk to run it or set a schedule.'
    const reply = { ...s.messages[0], role: 'Query' as const, text }
    expect(sessionMessage(s, reply, true)).toBe('Phiên bản 1 đã sẵn sàng. Chọn Chạy hoặc mở Cài đặt agent để đặt lịch.')
    expect(sessionMessage(s, reply, false)).toBe('Version 1 is ready. Select Run or open Agent settings to schedule it.')
    expect(sessionMessage(s, { ...reply, role: 'You' }, true)).toBe(text)
    expect(reply.text).toBe(text)
  })

  it('accepts the localized Canvas suggestions', () => {
    for (const prompt of ['Hiện văn bản gốc', 'Nhóm theo chủ đề', 'Tối đa 3 dòng', 'Chỉ giữ MS-01', 'Chỉ giữ GRN', 'Thêm LinkedIn', 'Chỉ giữ robotics']) {
      expect(() => promptChange(radar(), prompt)).not.toThrow()
    }
  })

  it('uses localized feedback when a filter is added, updated or removed', () => {
    const [graph, added] = promptChange(radar(), 'Chỉ giữ MS-01')
    expect(systemCopy(added, true)).toContain('Lọc theo từ khóa · MS-01')
    const [, changed] = promptChange(graph, 'Chỉ giữ GRN')
    expect(systemCopy(changed, true)).toContain('Đã cập nhật bước “Lọc theo từ khóa · GRN”')
    expect(systemCopy(changed, false)).toContain('Updated Keyword filter · GRN')
    const [, removed] = promptChange(graph, 'Xóa bộ lọc')
    expect(systemCopy(removed, true)).toBe('Đã xóa bước “Lọc theo từ khóa”.')
    const [, limit] = promptChange(graph, 'Tối đa 3 dòng')
    expect(systemCopy(limit, true)).toContain('Giới hạn số dòng · 3')
  })

  it('explains preset jobs in both languages and renders build updates without rewriting the data', () => {
    for (const { tasks } of personas) {
      const s = seed(deskPresets(tasks)[0])
      const rev = s.versions[0]
      const reply = { ...s.messages[0], role: 'Query' as const, text: rev.spec.title + ' uses Table. Its fields are Name.' }
      expect(sessionMessage(s, reply, true)).toBe(sessionRequest(s, true, rev))
      expect(sessionMessage(s, reply, false)).toBe(rev.request)
      const build = { ...reply, text: 'Building v1. ' + rev.spec.title + ' · Name. Table · Search · CSV · Summary.' }
      expect(sessionMessage(s, build, true)).toContain('Đang tạo phiên bản 1 cho ' + sessionTitle(s, true))
      expect(sessionMessage(s, build, false)).toBe(build.text)
    }
  })

  it('renders saved ACB results in either language without recalculating historical values', () => {
    for (const [action, source, local] of [
      ['sourcing', 'PR-26-001 | S3 storage expansion | 186.000 VND | MS-01 · Check budget', 'PR-26-001 | Mở rộng lưu trữ S3 | 186.000 VND | MS-01 · Kiểm tra ngân sách'],
      ['report', 'CASH-08-3 · TMN-08 · Missing count', 'CASH-08-3 · TMN-08 · Thiếu kiểm đếm'],
      ['report', 'ACT-01 · FND-01 · high · OPS-01 · 3 days overdue', 'ACT-01 · FND-01 · Cao · OPS-01 · 3 ngày trễ'],
      ['report', 'GRT-01-1 · Expired · SoD · IT', 'GRT-01-1 · Quá hạn · SoD · IT'],
      ['report', 'ACT-01 · Expired', 'ACT-01 · Hết hiệu lực'],
      ['signals', 'X | Keep this headline · Verify', 'X | Keep this headline · Cần xác minh'],
      ['report', 'Custom | Missing count', 'Custom | Missing count'],
    ]) {
      expect(resultLine(source, action, true)).toBe(local)
      expect(resultLine(local, action, false)).toBe(source)
    }
  })
})
