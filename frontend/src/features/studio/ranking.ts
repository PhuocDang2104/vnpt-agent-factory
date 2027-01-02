// Evidence identifiers cross independent branches. Never pair sorted rows by array position.
import { localTenderSource } from './origins'
import { supplierScore, callScore } from './scoreRules'
import { previewAi } from './aiSkills'

export const platforms = {board:'Tender board', x:'X', facebook:'Facebook', linkedin:'LinkedIn', social:'X + Facebook + LinkedIn'}
export function platform(value = 'board') {
  if (!Object.hasOwn(platforms, value)) throw Error('Choose an Apify platform.')
  return value as keyof typeof platforms
}
export function selectFeed(lines:string[], source?:string) {
  const kind = platform(source)
  return lines.filter(row => kind === 'board' ? row.startsWith('Case | ') :
    kind === 'social' ? /^(X|Facebook|LinkedIn) \| /.test(row) : row.startsWith(platforms[kind] + ' | '))
}

export type Recording = {reference:string; topic:string; transcript:string; playable:boolean}
export const recordingLines = (rows:Recording[]) => rows.map(r =>
  [r.reference,r.topic,r.playable?'wav':'text',r.transcript].join(' | '))
const call = /^(SR-\d{3}) \| ([^|]+) \| (wav|text) \| (.+)$/
const post = /^(X|Facebook|LinkedIn) \| ([A-Z]{2,5}-\d{3}) \| ([^|]+) \| ([^|]+) \| (\/tenders\.html#post-\d{1,3})$/
// Stable identity across branches. Conflicting evidence must never be ranked by last-write wins.
export function verifiedRows(rows:string[], calls:boolean){
  const seen=new Map<string,string>()
  for(const row of rows){
    const canonical=calls?row:localTenderSource(row)
    const match=(calls?call:post).exec(canonical)
    if(!match || !match[4].trim() || !match[calls?2:3].trim())
      throw Error(calls?'Invalid call transcript or reference.':'Invalid supplier post or source link.')
    const key=match[calls?1:5]
    if(seen.has(key)&&seen.get(key)!==canonical)throw Error('Conflicting evidence for '+key)
    seen.set(key,canonical)
  }
  return [...seen.values()]
}

export function transcribe(ids:string[], recordings:string[]) {
  const index = new Set(ids)
  return recordings.filter(row=>index.has(row.split(' | ')[0]))
}

// Pass only the spoken words or post body into each AI preview. Reattach keys afterwards.
export function annotate(kind:'documentSummary'|'conversationSummary'|'sentiment',rows:string[]) {
  return rows.map(row=>{
    const p=post.exec(localTenderSource(row)), c=call.exec(row)
    if(!p && !c) throw Error('Connect a supplier post feed or Speech to text transcript.')
    const body = p ? p[4] : c![4]
    const [line] = previewAi(kind,[body],'')
    const [label,...rest]=line.split(' · ')
    const value=kind==='sentiment' ? label : rest.join(' · ').replaceAll(' / ',' ')
    return [kind==='sentiment'?'Tone':'Brief',p?p[5]:c![1],value].join(' | ')
  })
}

export const checks = [
  {name:'Acknowledgement',vi:'Ghi nhận', test:/\b(understand|thank you|sorry)\b/i,
    tip:'Acknowledge the concern before proposing a fix.',vn:'Ghi nhận khó khăn trước khi đề xuất cách xử lý.'},
  {name:'Ownership',vi:'Nhận trách nhiệm',test:/\bi will\b/i,
    tip:'Name the action you will take yourself.',vn:'Nói rõ việc bạn sẽ trực tiếp làm.'},
  {name:'Deadline',vi:'Hẹn thời gian',test:/\bby (noon|\d+ (?:am|pm))\b/i,
    tip:'Agree on a specific time for the next update.',vn:'Hẹn giờ cụ thể để cập nhật tiến độ.'},
  {name:'Confirmation',vi:'Xác nhận',test:/\b(is that correct|does that work)\?/i,
    tip:'Ask the caller to confirm the next step.',vn:'Hỏi lại xem người gọi có đồng ý với bước tiếp theo.'},
]
// Coach the first missed step with an example, never a promise made on behalf of the user.
const practice = [
  ['Tôi hiểu sự chậm trễ này ảnh hưởng đến công việc của anh/chị.', 'I understand how this delay affects your work.'],
  ['Tôi sẽ kiểm tra hồ sơ và trực tiếp báo lại cho anh/chị.', 'I will check the case and follow up with you myself.'],
  ['Tôi sẽ cập nhật tiến độ trước 15 giờ hôm nay.', 'I will update you by 3 PM today.'],
  ['Thời gian và bước tiếp theo như vậy có phù hợp với anh/chị không?', 'Does that time and next step work for you?'],
]
export function coachingExample(flags:string, vi:boolean) {
  return practice[flags.indexOf('0')]?.[vi?0:1]
}
export function scoreCalls(rows:string[]) {
  return rows.map(row=>{
    const match=call.exec(row)
    if(!match) throw Error('Connect Speech to text to the call rubric.')
    return ['Checks',match[1],checks.map(c=>Number(c.test.test(match[4]))).join(''),match[2],match[3]].join(' | ')
  })
}
function lookup(rows:string[], prefix:string) {
  const data=new Map<string,string>()
  for (const row of rows) {
    const [tag,key,value]=row.split(' | ')
    if(tag===prefix && key && value){
      if(data.has(key)&&data.get(key)!==value)throw Error('Conflicting '+prefix+' evidence for '+key)
      data.set(key,value)
    }
  }
  return (id:string)=>{
    const value=data.get(id)
    if (!value) throw Error('Missing '+prefix+' evidence for '+id+'. Check the connected branches.')
    return value
  }
}
type Mention = {platform:string; path:string; summary:string; tone:string; reference:string}
type SupplierRank = {type:'supplier'; name:string; mentions:Mention[]; score:number}
type CallRank = {type:'call'; name:string; topic:string; tone:string; summary:string; flags:string; playable:boolean; score:number}
export type Rank = (SupplierRank | CallRank) & {insight?:string; methods?:string[]}
// Old receipts and partially completed runs may contain the original tone labels.
function englishTone(tone:string) {
  if (tone==='Tích cực') return 'Positive'
  if (tone==='Tiêu cực') return 'Negative'
  return tone==='Trung lập' ? 'Neutral' : tone
}
export function rankRows(rows:string[], calls:boolean, verified?:string[]) {
  if(verified){
    const evidence=verifiedRows(verified,calls)
    const ids=new Set(evidence.map(row=>(calls?call:post).exec(row)![calls?1:5]))
    if(calls){
      const actual=new Set(rows)
      if(scoreCalls(evidence).some(check=>!actual.has(check)))
        throw Error('Coaching scores do not match the transcript evidence.')
    }
    for(const tag of calls?['Checks','Brief','Tone']:['Brief','Tone']){
      const keys=rows.filter(r=>r.startsWith(tag+' | ')).map(r=>r.split(' | ')[1])
      if(keys.length!==ids.size||new Set(keys).size!==ids.size||keys.some(id=>!ids.has(id)))
        throw Error('Check '+tag+' evidence before ranking.')
    }
  }
  const tone=lookup(rows,'Tone'), brief=lookup(rows,'Brief'), flags=lookup(rows,'Checks')
  const suppliers=new Map<string,SupplierRank>()
  const clips=new Map<string,CallRank>()
  for (const row of new Set(rows)) {
    const p=post.exec(localTenderSource(row)), c=/^Checks \| (SR-\d{3}) \| [01]{4} \| ([^|]+) \| (wav|text)$/.exec(row)
    if (!calls && p) {
      const [,platform,reference,name,,path]=p
      const item:SupplierRank=suppliers.get(name)??{type:'supplier',name,mentions:[],score:0}
      if(!item.mentions.some(m=>m.path===path))
        item.mentions.push({platform,path,reference,tone:englishTone(tone(path)),summary:brief(path)})
      suppliers.set(name,item)
    } else if(calls && c) {
      const [,name,topic,format]=c, bits=flags(name)
      if(!/^[01]{4}$/.test(bits)) throw Error('Invalid call rubric.')
      clips.set(name,{type:'call',name,topic,playable:format==='wav',tone:englishTone(tone(name)),flags:bits,
        summary:brief(name),score:callScore(bits)})
    }
  }
  // Neutral prior of two observations shrinks low-volume scores toward 50.
  for (const s of suppliers.values()) {
    const count=(tone:string)=>s.mentions.filter(m=>m.tone===tone).length
    s.score=supplierScore(count('Positive'),count('Negative'),s.mentions.length)
  }
  const result:Rank[]=calls?[...clips.values()]:[...suppliers.values()]
  if (rows.length && !result.length) throw Error('Connect the original evidence to the ranking node.')
  return result.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).map(row=>'Rank · '+JSON.stringify(row))
}

// Receipts are persisted and can also originate in editable text nodes. Validate before linking.
export function readRank(line:string):Rank|undefined {
  if(!line.startsWith('Rank · '))return
  try {
    const r=JSON.parse(line.slice(7))
    if(typeof r?.name!=='string'||!Number.isInteger(r.score)||r.score<0||r.score>100)return
    if(r.insight!==undefined && (typeof r.insight!=='string'||r.insight.length>360))return
    if(r.methods!==undefined && (!Array.isArray(r.methods)||r.methods.length>12||
       r.methods.some((v:unknown)=>typeof v!=='string'||v.length>60)))return
    if(r.type==='call' && /^SR-\d{3}$/.test(r.name) && typeof r.playable==='boolean' &&
      typeof r.flags==='string' && /^[01]{4}$/.test(r.flags) && [r.summary,r.tone,r.topic].every(v=>typeof v==='string')){
      r.tone=englishTone(r.tone)
      return r
    }
    if(r.type==='supplier' && Array.isArray(r.mentions) && r.mentions.length && r.mentions.every((m:Mention)=>
      typeof m?.path==='string' && /^\/tenders\.html#post-\d{1,3}$/.test(m.path) &&
      [m.platform,m.summary,m.tone,m.reference].every(v=>typeof v==='string'))){
      for(const mention of r.mentions) mention.tone=englishTone(mention.tone)
      return r
    }
  }catch {return}
}
