import type { Application } from './mortgage/workflow'
import { purchaseChecks, vnd, type Bank } from './bank'
import { recordLabel, requestLabel } from './recordCopy'

// Questions are navigation aids. Always show requirements from the selected edition.
const questions: Record<string, [string, string]> = {
  'AI-08': ['Có thể dùng nguồn tin nào để thử nghiệm AI?', 'Which sources can I use for an AI trial?'],
  'DC-04': ['Cần đối chiếu những gì trước khi xử lý hóa đơn?', 'What needs to match before I process an invoice?'],
  'DL-06': ['Được phép đưa dữ liệu nào vào câu lệnh cho AI?', 'What data can I put in an AI prompt?'],
  'HT-05': ['Dịch vụ cần hoạt động trở lại trong bao lâu?', 'How quickly should a service recover?'],
  'KS-03': ['Ai có thể kiểm tra đề nghị của tôi?', 'Who can check my request?'],
  'LO-10': ['Làm sao phát hiện sai lệch trong một lô giao dịch?', 'How do I spot errors in a transaction batch?'],
  'MS-01': ['Cần bao nhiêu báo giá cho một đề nghị mua sắm?', 'How many quotes do I need for a purchase?'],
  'NCC-02': ['Cần kiểm tra gì trong hồ sơ nhà cung cấp?', 'Which supplier documents should I check?'],
  'QL-12': ['Khi nào cần rà soát lại quyền truy cập?', 'When should I review access permissions?'],
  'SC-11': ['Sự cố nào cần báo ngay cho đội trực?', 'Which outages need an urgent response?'],
  'TT-07': ['Tin nào được đưa vào bản tin tuần?', 'Which stories belong in the weekly briefing?'],
  'VH-09': ['Cần chuẩn bị gì trước khi thay đổi hạ tầng?', 'What do I need before an infrastructure change?'],
  'TM-13': ['Khi nào cần báo chênh lệch quỹ ATM?', 'When should I report an ATM cash discrepancy?'],
  'GD-14': ['Cần so sánh những số tiền nào khi kiểm tra giao dịch ATM?', 'Which amounts should match for an ATM withdrawal?'],
  'TS-15': ['Phiếu tra soát nào cần ưu tiên xử lý?', 'Which withdrawal disputes need attention first?'],
  'TQ-16': ['Dữ liệu nào dùng để dự báo nhu cầu tiền mặt?', 'Which cash counts can I use to forecast demand?'],
  'KN-17': ['Kiến nghị nào đã quá hạn xử lý?', 'When is an action overdue?'],
  'BC-18': ['Bằng chứng nào đủ điều kiện đóng hồ sơ?', 'What evidence is needed to close a finding?'],
  'PQ-19': ['Những quyền nào có thể xung đột với nhau?', 'Which access rights could conflict?'],
  'TL-20': ['Khi nào một lỗi được xem là tái diễn?', 'When does a finding count as recurring?'],
}

export type Policy = Bank['policies'][number]
export type RecordRow = {
  code: string
  title: string
  summary: string
  terms?: string
  policy?: Policy
  related?: string[]
  issues?: string[]
  fields?: [string, string | number][]
  quotes?: Bank['quotes']
  orders?: Bank['orders']
}

export function recordGroups(bank: Bank, vi: boolean, applications: Application[] = []) {
  const t = (vn: string, en: string) => vi ? vn : en
  const label = (value: string) => recordLabel(value, vi)
  const date = bank.profile[0].asOf
  const minutes = (n: number) => n + t(' phút', ' min')
  const group = (name: string, hint: string, rows: RecordRow[]) => ({ name, hint, rows })
  return {
    mortgages: group(t('Đơn vay','Mortgages'),t('SPD Bank Hong Kong · Hồ sơ vay mua nhà mẫu','SPD Bank Hong Kong · Synthetic applications'),
      applications.map(c=>({
        code:c.id, title:c.name, summary:c.district+' · HKD '+c.amount.toLocaleString('en-HK'),
        terms:c.branch+' '+c.income, fields:[
          [t('Chi nhánh','Branch'),c.branch],[t('Ngày nộp','Submitted'),c.opened],
          [t('Thu nhập','Income'),({spd:'SPD payroll',external:'Other bank',variable:'Variable income'})[c.income]],
          [t('Sao kê','Statements'),c.statements.join(' · ')||'—'],
          [t('Phiếu lương','Payslips'),c.slips.length],[t('Thuế','Tax notice'),c.tax?t('Đã nhận','Received'):'—'],
          [t('Bảng lương','Payroll'),c.payroll||'—'],[t('Cần kiểm tra','Review'),c.hold||c.pending.join(', ')||'—'],
          [t('Phụ trách','Specialist'),'Evelyn Chan'],[t('Phiên bản','Version'),c.sourceVersion],
        ],
      }))),
    policies: group(t('Quy định', 'Policies'),
      t('Xem vì sao agent đánh dấu hồ sơ cần kiểm tra.', 'Look up the rules behind an agent’s findings.'),
      bank.policies.map(p => ({
        code: p.code, title: vi ? p.title : p.en, policy: p,
        summary: questions[p.code]?.[vi ? 0 : 1] ?? p.owner, terms: p.terms,
      }))),
    requests: group(t('Mua sắm', 'Purchase requests'),
      t('So sánh đề nghị với ngân sách, báo giá và hóa đơn.', 'Compare each request with its budget, quotes and invoices.'),
      bank.requests.map((r): RecordRow => {
        const vendor = bank.vendors.find(v => v.code === r.vendor)
        const issues = purchaseChecks(bank, r, vi)
        return {
          code: r.code, title: requestLabel(r.title, vi), summary: vnd(r.amount) + ' · ' + (vendor?.name ?? r.vendor),
          related: [...new Set(issues.map(issue => issue.code))],
          issues: issues.map(issue => issue.explanation),
          terms: issues.map(issue => issue.message).join(' '),
          fields: [
            [t('Ngân sách', 'Budget'), vnd(r.budget)],
            [t('Loại chi phí', 'Expense type'), r.expense],
            [t('Trung tâm chi phí', 'Cost centre'), r.costCentre],
            [t('Nhà cung cấp', 'Supplier ID'), r.vendor],
            [t('Người lập', 'Requested by'), r.maker],
            [t('Người kiểm soát', 'Checker'), r.checker || t('Chưa phân công', 'Unassigned')],
          ],
          quotes: bank.quotes.filter(q => q.request === r.code),
          orders: bank.orders.filter(o => o.request === r.code),
        }
      })),
    terminals: group(t('Máy ATM', 'Terminals'),
      t('Tra khu vực và đội phụ trách từng máy ATM.', 'Find the location and team responsible for each ATM.'),
      (bank.terminals ?? []).map<RecordRow>(r => ({ code:r.code, title:t('Khu vực ', 'Zone ') + r.zone, summary:r.owner,
        related:[r.policy], fields:[[t('Đội phụ trách', 'Responsible team'), r.owner]] }))),
    balances: group(t('Cân quỹ', 'Cash balances'),
      t('So sánh số dư dự kiến với số tiền kiểm đếm tại máy.', 'Compare the expected balance with the cash counted at each ATM.'),
      (bank.balances ?? []).map<RecordRow>(r => ({ code:r.code, title:r.terminal, summary:r.date, related:[r.policy],
        fields:[[label('opening'),vnd(r.opening)], [label('load'),vnd(r.load)], [label('dispensed'),vnd(r.dispensed)],
          [t('Dự kiến', 'Expected'), vnd(r.opening+r.load-r.dispensed)],
          [label('counted'),r.counted === null ? t('Chưa kiểm đếm','Not recorded') : vnd(r.counted)]] }))),
    journals: group(t('Nhật ký', 'Journals'),
      t('Đối chiếu tiền máy chi với hệ thống chuyển mạch và sổ cái.', 'Compare ATM withdrawals with switch and ledger entries.'),
      (bank.journals ?? []).map<RecordRow>(r => ({ code:r.code, title:r.terminal, summary:r.date, related:[r.policy], terms:'GL',
        fields:[[t('Nhật ký ATM','ATM journal'),r.journal === null ? t('Thiếu nhật ký','Missing journal') : vnd(r.journal)],
          [t('Chuyển mạch','Switch'),vnd(r.switch)], [t('Ghi nợ','Ledger debit'),vnd(r.debit)],
          [t('Hoàn tiền','Reversed'),vnd(r.reversed)], [t('Sổ cái','Ledger'),r.postings + t(' bút toán',r.postings === 1 ? ' posting' : ' postings')]] }))),
    disputes: group(t('Tra soát', 'Disputes'),
      t('Kiểm tra người phụ trách và chứng từ của từng phiếu.', 'Check who owns each dispute and whether evidence is available.'),
      (bank.disputes ?? []).map<RecordRow>(r => ({ code:r.code, title:r.transaction, summary:r.opened+' · '+label(r.state), related:[r.policy],
        fields:[[t('Phụ trách','Owner'),r.owner], [t('Chứng từ','Evidence'),r.evidence ? t('Đã nhận','Received') : t('Còn thiếu','Missing')]] }))),
    findings: group(t('Phát hiện', 'Findings'),
      t('Xem mức độ của từng phát hiện và biện pháp khắc phục.', 'Review the severity and follow-up action for each finding.'),
      (bank.findings ?? []).map<RecordRow>(r => ({ code:r.code, title:r.unit+' · '+r.control, summary:r.cycle, related:[r.policy],
        fields:[[t('Mức độ','Severity'),label(r.severity)], [t('Biện pháp','Action'),bank.actions?.find(a=>a.finding===r.code)?.code ?? '—']] }))),
    actions: group(t('Khắc phục', 'Actions'),
      t('Xem ai phụ trách, hạn xử lý và bằng chứng đã nộp.', 'Check owners, due dates and submitted evidence.'),
      (bank.actions ?? []).map<RecordRow>(r => ({ code:r.code, title:r.finding, summary:r.owner+' · '+label(r.state), related:[r.policy],
        fields:[[t('Hạn xử lý','Due date'),r.due], [t('Phiên bản','Revision'),'v'+r.revision],
          [t('Bằng chứng','Evidence'),bank.proofs?.filter(p=>p.action===r.code).map(p=>p.code).join(', ') || '—']] }))),
    proofs: group(t('Bằng chứng', 'Evidence'),
      t('Đối chiếu người kiểm tra, phiên bản và hạn hiệu lực.', 'Check the reviewer, revision and expiry date for each action.'),
      (bank.proofs ?? []).map<RecordRow>(r => ({ code:r.code, title:r.action, summary:t('Người kiểm tra ','Reviewed by ')+r.reviewer, related:[r.policy],
        fields:[[t('Phiên bản','Revision'),'v'+r.revision], [t('Hiệu lực đến','Valid until'),r.validTo]] }))),
    grants: group(t('Quyền truy cập', 'Access grants'),
      t('Tra cứu quyền đã cấp cho từng nhân viên trên từng hệ thống.', 'See who has access to each system and in what role.'),
      (bank.grants ?? []).map<RecordRow>(r => ({ code:r.code, title:r.holder+' · '+r.system, summary:r.duty === 'maker' ? t('Người lập','Maker') : r.duty === 'checker' ? t('Người kiểm soát','Checker') : r.duty, related:[r.policy],
        fields:[[t('Đơn vị','Unit'),r.unit], [t('Phạm vi','Scope'),r.scope], [t('Hiệu lực đến','Valid until'),r.validTo],
          [t('Trạng thái','Status'),r.revoked ? t('Đã thu hồi','Revoked') : r.validTo < date ? t('Quá hạn','Expired') : t('Còn hạn','In date')]] }))),
    vendors: group(t('Nhà cung cấp', 'Suppliers'),
      t('Kiểm tra tình trạng đánh giá và phiên bản hợp đồng.', 'Check the risk review and contract version for each supplier.'),
      bank.vendors.map<RecordRow>(v => ({ code:v.code, title:v.name, summary:t('Đánh giá rủi ro · ','Risk review · ')+label(v.review),
        related:['NCC-02'], fields:[[t('Hợp đồng','Contract revision'),'v'+v.revision], [t('Hiệu lực đến','Valid until'),v.validTo]] }))),
    services: group(t('Dịch vụ', 'Services'),
      t('Xem thời gian khôi phục và độ trễ bản sao của mỗi dịch vụ.', 'Check recovery time and replication lag for each service.'),
      bank.services.map<RecordRow>(s => ({ code:s.code, title:s.title, summary:s.owner+' · '+t('Hạng ','Tier ')+s.tier, terms:'RTO RPO',
        related:['HT-05'], fields:[[t('Phục hồi','Recovery time'),minutes(s.recovery)], [t('Độ trễ bản sao','Replication lag'),minutes(s.lag)],
          [t('Nền tảng','Platform'),s.platform]] }))),
    incidents: group(t('Sự cố', 'Incidents'),
      t('Xem dịch vụ bị ảnh hưởng và thời gian phản hồi.', 'See which service was affected and how quickly the team responded.'),
      bank.incidents.map<RecordRow>(i => ({ code:i.code, title:bank.services.find(s=>s.code===i.service)?.title ?? i.service,
        summary:i.service+' · '+label(i.impact), terms:'SLA', related:['SC-11'],
        fields:[[t('Tiếp nhận sau','Acknowledged after'),minutes(i.acknowledged)]] }))),
    batches: group(t('Lô giao dịch', 'Batches'),
      t('Đối chiếu số dòng và tổng tiền với bảng kê.', 'Compare the row count and total with the batch register.'),
      bank.batches.map<RecordRow>(b => ({ code:b.code, title:vnd(b.amount), summary:t('Ngày giá trị · ','Value date · ')+b.valueDate,
        related:['LO-10'], fields:[[t('Số dòng','Actual rows'),b.rows], [t('Số dòng kê khai','Expected rows'),b.expectedRows],
          [t('Tổng kê khai','Declared amount'),vnd(b.declared)]] }))),
    feeds: group(t('Nguồn tin', 'Feeds'),
      t('Xem nguồn, ngày đăng và chủ đề của từng bản tin gốc.', 'Trace each original story to its publisher, date and topic.'),
      bank.feeds.map<RecordRow>(f => ({ code:f.code, title:f.title, summary:f.channel+' · '+f.date, related:[f.policy],
        fields:[[t('Chủ đề','Topic'),f.topic], [t('Đơn vị đăng','Publisher'),f.publisher]] }))),
  }
}

export type RecordGroup = keyof ReturnType<typeof recordGroups>
