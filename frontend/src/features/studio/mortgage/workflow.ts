export const mortgageId='spd-mortgage'
export const mortgageName='Mortgage Application Follow-up'

export type Application = {
  id:string; name:string; branch:string; district:string; amount:number; opened:string; since:string
  income:'spd'|'external'|'variable'; sourceVersion:number; email:string; hold:string
  payroll:string|null; tax:boolean; statements:string[]; slips:string[]
  identity:boolean; agreement:boolean; pending:string[]
}
export const statuses = {
  'Ready for assessment':'Sẵn sàng thẩm định', 'Missing documents':'Thiếu giấy tờ',
  'Awaiting review':'Chờ xác minh', 'On hold':'Tạm giữ',
}
export type Row = Application & {
  status:keyof typeof statuses; owner:string; days:number; checks:string[]; missing:string[]; incomeLabel:string
}
export type Message = {
  id:string; channel:'Gmail'|'Teams'; to:string; subject:string; body:string; sourceVersion:number
  status:'pending'|'recorded'|'skipped'; receipt?:string; at?:number
}
export type Mortgage = {
  revision:number; phase:'idle'|'review'|'complete'|'drafts'|'changed'|'stopped'
  cases:Application[]; rows:Row[]; sheet:Row[]; drafts:Message[]; receipts:Message[]
  runId:string; at:number; scheduled:boolean; followUp:boolean; days:number; approved:boolean
}
export type MortgageAction =
  | {action:'run'|'approveSheet'|'stop'|'schedule'|'pause'}
  | {action:'receive'|'verify'|'skipDraft'; applicationId:string}
  | {action:'approveDraft'; applicationId:string; body:string}
  | {action:'configure'; days:number; followUp:boolean}

export const stages = [
  ['applications','documents','payroll','verification'], ['profile','ocr'], ['match'],
  ['spd','external','variable'], ['sheet'], ['review'],
  ['overdue'], ['gmail','teams'], ['approve'], ['log'],
] as const
export const order=stages.flat()
export type NodeId = typeof order[number]
type T=(vi:string,en:string)=>string
export function labelsFor(t:T,days:number) {
  return {
    applications:[t('Đơn vay','Applications'),'SPD Bank'],
    documents:[t('Kho hồ sơ','Branch scans'),'DMS'],
    payroll:[t('Bảng lương','Payroll'),'SPD Bank'],
    verification:[t('Xác minh','Verification'),t('Nội bộ','Document desk')],
    profile:[t('Thu nhập','Income type'),t('Phân loại','Salary profile')],
    ocr:[t('Đọc bản quét','Scan fields'),'OCR'],
    match:[t('Ghép hồ sơ','Match records'),t('Mã đơn vay','Application ID')],
    spd:[t('Lương SPD','SPD salary'),t('Đối soát lương','Payroll match')],
    external:[t('NH khác','Other bank'),t('3 sao kê','3 statements')],
    variable:[t('Không cố định','Variable pay'),t('6 tháng + thuế/lương','6 mo + tax / slips')],
    sheet:[t('Trạng thái','Status sheet'),'Google Sheets'],
    review:[t('Duyệt bảng','Review sheet'),t('Chuyên viên','Specialist')],
    overdue:[t('Thời gian chờ','Follow up'),'> '+days+t(' ngày',' days')],
    gmail:['Gmail',t('Thiếu giấy tờ','Missing items')],
    teams:['Teams',t('Chờ xác minh','Pending checks')],
    approve:[t('Duyệt từng tin','Review drafts'),t('Từng người nhận','Per recipient')],
    log:[t('Hộp thư thử','Test outbox'),t('Biên nhận','Receipts')],
  } satisfies Record<NodeId,string[]>
}

// The same graph drives the editor and the offline tutorial. Keep both review gates in the topology.
export const plan:Record<NodeId,[number,number,...NodeId[]]>={
  applications:[0,0], documents:[0,1], payroll:[0,2], verification:[0,3],
  profile:[1,0,'applications'], ocr:[1,1,'documents'],
  match:[2,1.5,'profile','ocr','payroll','verification'],
  spd:[3,.25,'match'], external:[3,1.5,'match'], variable:[3,2.75,'match'],
  sheet:[4,1.5,'spd','external','variable'], review:[5,1.5,'sheet'],
  overdue:[6,1.5,'review'], gmail:[7,.7,'overdue'], teams:[7,2.3,'overdue'],
  approve:[8,1.5,'gmail','teams'], log:[9,1.5,'approve'],
}
export const nodesFor=(followUp:boolean)=>order.filter(id=>plan[id][0]<(followUp?10:6))

// Synthetic exemplars shared by the recorder, Mirror and tutorial playback.
export const samples = [
  {id:'MH-4821',name:'Chloe Lau',days:12,status:'Missing documents',channel:'Gmail',item:'1 statement'},
  {id:'MH-4835',name:'Adrian Ng',days:10,status:'Awaiting review',channel:'Teams',item:'Tax notice'},
  {id:'MH-4852',name:'Tiffany Yip',days:4,status:'Ready for assessment',channel:'',item:'SPD payroll'},
] as const
