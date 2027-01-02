import type { PolicyPlan } from './policyBrief'
import type { Receipt } from './operations'
import { procurementItem } from './recordCopy'
import { receiptSummary } from './presets'

export type BriefFile = {title:string; entry:Receipt; plan?:PolicyPlan; vi:boolean}
export const readable=(entry?:Receipt)=>!!entry?.lines.length && (!entry.status||entry.status==='COMPLETED') && entry.action!=='package'
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')

export function summaryDocument({title,entry,plan,vi}:BriefFile,origin:string) {
  if(!readable(entry))throw Error('A completed run is required.')
  const lang=plan?.lang??(vi?'vi':'en')
  const t=(vn:string,en:string)=>lang==='vi'?vn:en
  const base=new URL(origin)
  if(!['https:','http:'].includes(base.protocol))throw Error('Invalid document origin')
  const stamp=new Date(entry.at).toLocaleString(lang==='vi'?'vi-VN':'en-GB',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'})
  const name=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'summary'
  const filename=name+'-v'+entry.version+'-'+new Date(entry.at).toISOString().slice(0,19).replace(/[T:]/g,'-')+'.html'
  const sections=entry.lines.map((line,index)=>{
    const [meta,...body]=line.split('\n')
    const [id,subject,owner,version,date]=meta.split(' · ')
    const number=String(index+1).padStart(2,'0')
    const item = !plan && procurementItem(line, vi)
    if (item) {
      const link = item.source ? '<footer><a href="' + esc(base.origin + item.source) +
        '" target="_blank" rel="noopener noreferrer">' + t('Xem nguồn', 'View source') + ' ↗</a></footer>' : ''
      return '<section><span class="n">' + number + '</span><div><h2>' + esc(item.title) +
        '</h2><p>' + esc(item.detail) + '</p>' + link + '</div></section>'
    }
    if(!plan||!plan.codes.includes(id)||!body.length||!date||!/^[A-Z]{2,8}-\d{2,4}$/.test(id)){
      return '<section><span class="n">'+number+'</span><div><p>'+esc(line)+'</p></div></section>'
    }
    const source=esc(base.origin)+'/api/v1/acb/documents/'+id
    const link='<a href="'+source+'.pdf" target="_blank" rel="noopener noreferrer">'+id+' · PDF ↗</a>'
    return '<section><span class="n">'+number+'</span><div><h2>'+esc(subject)+'</h2><small>'+esc([id,version,owner,date].join(' · '))+
      '</small>'+body.map(row=>'<p>'+esc(row)+'</p>').join('')+'<footer>'+link+'</footer></div></section>'
  })
  const heading=plan?.depth==='checklist'?t('Danh sách kiểm tra','Checklist'):plan?.depth==='detail'?t('Báo cáo chi tiết','Detailed report'):t('Bản tóm tắt','Briefing')
  const intro=plan?t('Mỗi mục ghi rõ đơn vị phụ trách và phiên bản. Đối chiếu bản tiếng Việt (DOCX) hoặc tiếng Anh (PDF) trước khi áp dụng.',
    'Each section identifies the owner and version. Check the English PDF before applying a rule.'):receiptSummary(entry.summary,vi)
  const table=entry.table
  const data=table?'<div class="grid"><table><thead><tr>'+[...table.columns,t('Trích dẫn nguồn','Source excerpt')].map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+
    '</tr></thead><tbody>'+table.rows.map(row=>'<tr>'+[...row.cells,row.evidence].map(c=>'<td>'+esc(c||'—')+'</td>').join('')+'</tr>').join('')+
    '</tbody></table></div><small>'+esc(table.model)+' · '+t('Đối chiếu với nguồn trước khi sử dụng. Dấu — là ô thiếu dữ liệu.','Check the source before use. A dash marks missing data.')+'</small>':sections.join('')
  const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';base-uri \'none\';form-action \'none\'">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+
    'body{background:#eef2f9;color:#142a4c;margin:0;font:16px/1.66 system-ui,sans-serif;overflow-wrap:anywhere}main{max-width:720px;padding:clamp(22px,6vw,64px);background:white;margin:24px auto;box-shadow:0 3px 18px #19366410;border-top:5px solid #2452ea}'+
    'header{color:#2354df;display:flex;justify-content:space-between;font-size:13px;font-weight:650;gap:12px;flex-wrap:wrap}h1{font-size:clamp(26px,5vw,38px);line-height:1.22;letter-spacing:-.032em;margin:30px 0 10px}small{color:#60738d;font-size:13px}'+
    'aside{font-size:15px;background:#f1f6ff;border-left:3px solid #2452ea;padding:14px 20px;margin:24px 0;color:#324d74}h2,p{margin:0}h2{font-size:19px;line-height:1.35}p{white-space:pre-wrap}p+p,small+p{margin-top:10px}'+
    'section{display:grid;grid-template-columns:38px minmax(0,1fr);gap:12px;border-bottom:1px solid #dfe6f1;padding:22px 0;break-inside:avoid}.n{font-size:13px;font-weight:700;background:#eaf1ff;color:#2354df;border-radius:8px;line-height:32px;height:32px;text-align:center}'+
    'footer{display:flex;gap:16px;margin-top:15px;flex-wrap:wrap}a{color:#2150cb;font-weight:600;font-size:13px;text-underline-offset:4px}@media(max-width:620px),print{main{margin:0;box-shadow:none;padding:20px}section{grid-template-columns:26px 1fr;gap:9px}.n{line-height:26px;height:26px}}'+
    (table?'main{max-width:1080px;padding:clamp(18px,4vw,42px)}.grid{overflow:auto;margin:18px 0}table{border-collapse:collapse;width:100%;font-size:14px}td,th{min-width:90px;text-align:left;padding:12px 10px;vertical-align:top;border-bottom:1px solid #dfe6f1}th{background:#edf3ff;color:#193c90}tr:nth-child(even){background:#f7f9fe}td:last-child{min-width:154px;color:#526783}':'')+
    '</style></head><body><main><header><b>ATOMS'+(plan?' &nbsp; / &nbsp; SPD Bank':'')+'</b>'+heading+'</header><h1>'+esc(title)+'</h1><small>'+
    esc(stamp)+' ICT · v'+entry.version+' · '+sections.length+(plan?t(' chính sách',sections.length===1?' policy':' policies'):t(' mục',sections.length===1?' item':' items'))+'</small><aside>'+esc(table?.summary??intro)+'</aside>'+
    data+'<footer><small>ATOMS · '+t('Tài liệu nội bộ','Internal document')+'</small></footer></main></body></html>'
  return {html,filename}
}
