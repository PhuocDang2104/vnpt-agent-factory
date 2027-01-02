import type { Bank } from './bank'
import { clean, fieldsFor, template, type Definition } from './composer'
import { maskLocal } from './supplier/privacy'
import type { Choice } from './pipeline'

type Depth = 'brief'|'detail'|'checklist'
export type PolicyPlan = { codes:string[]; depth:Depth; lang:'vi'|'en' }
export type Intake = Partial<PolicyPlan> & {
  kind:'policy'|'fields'|'proposal'; request:string; lang:PolicyPlan['lang']
  spec?:Definition; skills?:Extract<Choice,string>[]
}
type Turn = { intake?:Intake; text:string; plan?:PolicyPlan }
type Policies = Bank['policies']

const groups = [
  {vi:'Mua sắm', en:'Procurement', match:/\b(mua sam|mua hang|dau thau|procurement|sourcing|purchasing)\b/,ids:['MS-01','NCC-02','KS-03','DC-04']},
  {vi:'Hạ tầng', en:'Infrastructure', match:/\b(ha tang|infrastructure|it ops)\b/,ids:['HT-05','VH-09','SC-11']},
  {vi:'Bảo mật dữ liệu', en:'Data security', match:/\b(bao mat|an toan du lieu|data security|privacy|security)\b/,ids:['DL-06','QL-12']},
  {vi:'Nhà cung cấp', en:'Suppliers', match:/\b(nha cung cap|ncc|supplier[s]?|vendor[s]?)\b/,ids:['NCC-02']},
  {vi:'Đối soát', en:'Reconciliation', match:/\b(doi soat|reconciliation)\b/,ids:['DC-04','LO-10']},
]
const modes = {
  brief:{vi:'Tóm tắt ngắn',en:'Brief summary'},
  detail:{vi:'Chi tiết',en:'Detailed report'},
  checklist:{vi:'Checklist',en:'Checklist'},
}
const policyWord = /\b(policies|policy|chinh sach|quy dinh|quy che|noi quy)\b/
const summaryWord = /\b(tong hop|tom tat|he thong hoa|ra soat|tra cuu|liet ke|bao cao|summari[sz]\w*|compile|brief|digest|consolidate|review)\b/
export const policyRequest = (text:string) => {
  const key=clean(text)
  return policyWord.test(key) && (summaryWord.test(key)||/\b(agent|tao|create|build)\b/.test(key))
}
export const policyTitle = (lang:PolicyPlan['lang']) => lang==='vi'?'Tổng hợp chính sách SPD Bank':'SPD Bank policy brief'
export function policySpec(plan:PolicyPlan):Definition {
  return {...template('SPD Bank'),title:policyTitle(plan.lang),search:false,csv:false,
    fields:fieldsFor('Policy ID,Title,Version,Owner,Rule:note,Source')}
}
export function intakeChoices(state:Intake,policies:Policies) {
  const lang=state.lang
  if(state.kind==='fields')return []
  if(state.kind==='proposal')return lang==='vi'?['Xác nhận tạo agent','Hủy']:['Confirm build','Cancel']
  if(!state.codes)return [lang==='vi'?'Tất cả':'All available',...groups.filter(g=>policies.some(p=>g.ids.includes(p.code))).slice(0,3).map(g=>g[lang])]
  if(!state.depth)return Object.values(modes).map(d=>d[lang])
  return lang==='vi'?['Xác nhận tạo agent','Đổi phạm vi','Hủy']:['Confirm build','Change scope','Cancel']
}
const affirm=/^(?:ok(?:ay)?|yes|confirm(?: build)?|build(?: it)?|create(?: it)?|go ahead|dong y|duoc|dung roi|xac nhan(?: tao(?: agent)?)?|tao(?: di| luon| agent)?|trien khai|chot)[.! ]*$/
export const cancelIntake=(q:string)=>/^(?:huy(?: bo)?|thoi|dung lai|bo qua|cancel|stop|never mind|start over)[.! ]*$/.test(clean(q.trim()))
export function policyTurn(input:string,policies:Policies,vi:boolean,previous?:Intake):Turn {
  const q=clean(input.trim())
  const lang=vi?'vi':'en'
  const t=(vn:string,en:string)=>lang==='vi'?vn:en
  if(cancelIntake(input))return {text:t('Đã hủy yêu cầu. Chưa tạo agent.','Request cancelled. No agent was created.')}
  if(!policies.length)return {text:t('Tài khoản hiện tại chưa có nguồn chính sách SPD Bank. Hãy đăng nhập vào workspace được cấp quyền.','No SPD Bank policy library is available. Sign in to an authorised workspace.')}
  const intake:Intake={...previous,kind:'policy',lang,request:previous?.request??maskLocal(input)}
  const retry=(text:string):Turn=>({intake,text})
  const codes=policies.map(p=>p.code)
  const list=(keys:string[])=>policies.filter(p=>keys.includes(p.code)).map(p=>p.code+' · '+t(p.title,p.en)).join('\n- ')
  const selected=[...new Set(q.match(/\b[a-z]{2,8}-\d{1,4}\b/g)?.map(s=>s.toUpperCase())??[])]
  const outside=selected.filter(c=>!codes.includes(c))
  if(outside.length || intake.codes?.some(c=>!codes.includes(c))){
    delete intake.codes
    return retry(t('Không tìm thấy mã này trong phạm vi được cấp. Chọn lại hoặc nhập một mã như ','That code is outside this library. Choose another scope or enter a code such as ')+codes[0]+'.')
  }
  if(/\b(gui mail|gui email|tu gui|tu ky|giai ngan|send (mail|email)|auto.?send|sign contracts|bo qua quyen|bypass)\b/.test(q)){
    return retry(t('Agent này chỉ đọc và tạo tài liệu nội bộ. Không tự gửi, ký hay cấp quyền. Bạn có thể chọn phạm vi để tiếp tục.','This agent only reads policies and produces an internal document. It cannot send, sign or grant access. Choose a scope to continue.'))
  }
  if(previous && affirm.test(q) && intake.codes?.length && intake.depth){
    return {plan:{codes:intake.codes,depth:intake.depth,lang},text:t(
      'Đang tạo agent từ '+intake.codes.length+' chính sách đã chọn. Đầu ra là tài liệu HTML có nguồn đối chiếu.',
      'Building from '+intake.codes.length+' selected policies. The output will be an HTML document with source links.')}
  }
  if(/\b(doi pham vi|change scope|chon lai)\b/.test(q))delete intake.codes
  if(/\b(doi dinh dang|change format)\b/.test(q))delete intake.depth
  const explicitAll=/\b(tat ca|toan bo|het cac|all|every|everything)\b/.test(q)
  const remove=previous && /\b(loai tru|ngoai tru|bo ma|tru|exclude|except|remove)\b/.test(q)
  const matches = groups.filter(g=>g.match.test(q)).flatMap(g=>g.ids)
  const related = policies.filter(p=>[p.title,p.en,p.owner,...p.terms.split(',')].some(x=>{
    const term=clean(x.trim())
    return term.length>=3 && (' '+q.replace(/[.,?!]/g,' ')+' ').includes(' '+term+' ')
  })).map(p=>p.code)
  const wanted=selected.length?selected:matches.length?matches:related
  if(remove && (explicitAll||previous?.codes)){
    intake.codes=(explicitAll?codes:previous?.codes??[]).filter(c=>!wanted.includes(c))
  } else if(explicitAll)intake.codes=codes
  else if(wanted.length){
    const plus=previous && /\b(them|kem|also|add|include)\b/.test(q)
    intake.codes=codes.filter(c=>wanted.includes(c)||plus&&previous?.codes?.includes(c))
  }
  if(!intake.codes?.length)delete intake.codes
  if(/\b(checklist|check list|danh sach kiem tra|bang kiem|viec can lam)\b/.test(q))intake.depth='checklist'
  else if(/\b(chi tiet|day du|detail\w*|full|in depth)\b/.test(q))intake.depth='detail'
  else if(/\b(ngan(?! hang)|tom luoc|nhanh|co dong|lanh dao|mot trang|1 trang|brief|short|concise|executive|one page)\b/.test(q))intake.depth='brief'
  if(/\b(co nhung|danh sach ma|liet ke ma|ma nao|what policies|which policies|list codes|available codes)\b/.test(q))
    return retry(t('Các chính sách có thể chọn','Available policies')+'\n\n- '+list(codes))
  if(!intake.codes){
    return retry(t('Mình tìm thấy **'+codes.length+' chính sách SPD Bank** bạn được phép đọc. Bạn muốn tổng hợp tất cả, một nhóm nghiệp vụ hay một số mã cụ thể?',
      'You have access to **'+codes.length+' SPD Bank policies**. Should I cover all of them, one area, or specific policy IDs?')+
      '\n\n'+t('Ví dụ, nhập ','For example, enter ')+codes.slice(0,2).join(', ')+t(' hoặc “liệt kê mã”.',' or “list codes”.'))
  }
  const scope=intake.codes.length===codes.length?t('Tất cả','All available'):intake.codes.join(', ')
  if(!intake.depth)return retry(t('Đã chọn **'+scope+'**. Bạn muốn đọc nhanh các điểm chính, xem chi tiết từng quy định hay dùng checklist để rà soát?',
    'Selected **'+scope+'**. Would you like the key points, a detailed report, or a review checklist?')+
    '\n\n'+t('File HTML sẽ có mã, phiên bản và liên kết tài liệu gốc.','The HTML file will include policy IDs, versions and links to source documents.'))
  return retry(t('**Kế hoạch tạo agent**','**Agent plan**')+'\n\n- SPD Bank · '+intake.codes.length+t(' chính sách · ',' policies · ')+scope+
    '\n- '+t('Đọc theo quyền → loại trùng → tổng hợp','Read authorised policies → deduplicate → summarise')+
    '\n- '+modes[intake.depth][lang]+' · HTML · '+t('Tiếng Việt','English')+' · PDF\n- '+t('Chạy thủ công, không gửi ra ngoài.','Manual runs, no external delivery.')+
    '\n\n'+t('Xác nhận để tạo hoặc nhập thay đổi.','Confirm to build or type a change.'))
}

// Resolve the confirmed scope afresh on every run. Never widen it to replace a missing source.
export function policyInput(bank:Bank|undefined,plan:PolicyPlan) {
  const vi=plan.lang==='vi'
  const items=[...new Set(plan.codes)].map(c=>bank?.policies.find(p=>p.code===c))
  const lines=items.map(p=>{
    if(!p)throw Error(vi?'Phạm vi chính sách đã thay đổi. Hãy chọn lại nguồn.':'Policy scope changed. Review the selected sources.')
    return [p.code,vi?p.title:p.en,p.owner,'v'+p.version,bank?.profile[0]?.asOf].join(' · ')+'\n'+(vi?p.rule:p.english)
  })
  return {lines,summary:policyTitle(plan.lang)+' · '+lines.length}
}
export function policyDigest(rows:string[],depth:string,policies?:Policies) {
  return rows.map(row=>{
    const [meta,body]=row.split('\n')
    const [code,,,version]=meta.split(' · ')
    const p=policies?.find(p=>p.code===code)
    if(!p||'v'+p.version!==version||!body||![p.rule,p.english].includes(body))
      throw Error('Policy evidence changed. Refresh the sources before running again.')
    const sentences=body.split(/(?<=[.!?])\s+/)
    const content=depth==='brief'?sentences[0]:depth==='checklist'?sentences.map(x=>'☐ '+x).join('\n'):body
    return meta+'\n'+content
  })
}
