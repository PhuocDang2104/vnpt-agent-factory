import { expect, it } from 'vitest'
import {prepareAnalysis,replayAnalysis} from '../src/features/studio/rankAnalysis'
import {supplierScore,callScore} from '../src/features/studio/scoreRules'
import {activeProfile,modelOptions,upgradeProfile} from '../src/features/studio/skillTasks'
import { needsConfirmation } from '../src/features/studio/collaboration/commands'
import { compileEdits, type Edit } from '../src/features/studio/canvasEdits'
import { selectFeed, readRank, rankRows, recordingLines, coachingExample } from '../src/features/studio/ranking'
import { block, wire, evaluate, requireApproval, checkGraph } from '../src/features/studio/pipeline'
import { procurementWorkflow } from '../src/features/studio/procurementWorkflows'
import { tenderLines, type Notice } from '../src/features/studio/tenderBoard'
import { decideReview, executeCanvas, initialRecord, type Desk } from '../src/features/studio/operations'
import { starter } from '../src/features/studio/factory'
import { resultLine } from '../src/features/studio/recordCopy'
import { summaryDocument } from '../src/features/studio/summaryDocument'

// The tender board remains selectable, including in legacy workflows and Pip builds.
const graph = {nodes:[block('apify',0,0),block('informationExtraction',180,0),
  block('filter',360,0,'Open','Due this week'),block('documentSummary',540,0),block('output',720,0)],
  edges:[wire('apify','informationExtraction'),wire('informationExtraction','filter'),
    wire('filter','documentSummary'),wire('documentSummary','output')]}
const notice = (reference:string, days:number, state='Open'):Notice => ({
  reference, days, state, title:'Logistics', action:'Confirm bid',
  source:'https://studio.example.invalid/tenders.html#notice-1',
})
const data = tenderLines([
  notice('IT-102',7),notice('IT-103',8),notice('IT-104',0,'Closed'),notice('IT-105',2,'Cancelled'),
  notice('IT-101',1),notice('IT-101',1),
])

it('ranks, deduplicates, excludes inactive or late bids and retains each source', () => {
  expect(data).toHaveLength(5)
  const result = evaluate(graph,[],undefined,[],data)
  expect(result.lines).toHaveLength(2)
  expect(result.lines[0]).toContain('IT-101')
  expect(result.lines[1]).toContain('IT-102')
  expect(result.lines.every(line=>line.includes('tenders.html#notice-1'))).toBe(true)
  expect(evaluate(graph,[],undefined,[],[]).lines).toEqual([])
})

const posts = [
  'X | IT-101 | Pine | Failed delivery | /tenders.html#post-1',
  'LinkedIn | IT-101 | Pine | Network pilot | /tenders.html#post-3',
  'Facebook | IT-203 | Ocean | Good service | /tenders.html#post-2',
]
const pulse=procurementWorkflow('acb-tenders')!
it('collects exactly one platform per Apify step and rejects unapproved sources',()=>{
  for(const source of ['x','linkedin','facebook'])expect(selectFeed([...data,...posts],source)).toHaveLength(1)
  expect(selectFeed([...data,...posts],'social')).toEqual(posts)
  expect(selectFeed([...data,...posts])).toEqual(data)
  expect(()=>selectFeed(posts,'https://example.org')).toThrow()
})
it('ranks distinct suppliers using both AI branches and matches the source after reordering',()=>{
  const result=evaluate(pulse,[],undefined,[],[...posts,...posts,...data])
  expect(result.values.unique).toHaveLength(3)
  const output=result.lines.map(readRank)
  expect(output.map(r=>[r?.name,r?.score])).toEqual([['Ocean',67],['Pine',38]])
  expect(readRank(result.lines[1].replace('Negative','Tiêu cực'))).toEqual(output[1])
  expect(output[1]).toMatchObject({mentions:[{summary:'Failed delivery',tone:'Negative'}, {summary:'Network pilot'}]})
  expect(rankRows([...result.values.unique,...[...result.values.sentiment].reverse(),...result.values.documentSummary],false)).toEqual(result.lines)
  expect(()=>rankRows([...result.values.unique,...result.values.sentiment],false)).toThrow(/Missing Brief/)
  expect(readRank(result.lines[1].replace('/tenders.html#post-1','https://example.org'))).toBeUndefined()
  expect(evaluate(pulse).lines).toEqual([])
})
it('changing one platform alters the actual report, repeated feeds do not inflate the score',()=>{
  const other=structuredClone(pulse)
  other.nodes[0].data.text='facebook'
  const result=evaluate(other,[],undefined,[],posts)
  expect(result.values.unique).toHaveLength(2)
  expect(readRank(result.lines[1])).toMatchObject({name:'Pine',score:50})
})
const calls=procurementWorkflow('acb-calls')!
it('allows switching one feed by ID through Query but rejects URLs and non-source nodes',()=>{
  const propose=(target:string,after:string)=>compileEdits({graph:pulse},[{op:'set_platform',target,after}],false)
  expect(propose('feed-b','x').after.graph?.nodes[1].data.text).toBe('x')
  expect(()=>propose('unique','x')).toThrow()
  expect(()=>propose('apify','https://other.example')).toThrow()
  expect(()=>propose('apify','board')).toThrow()
})

const cases = [
  ['rss','unique','hitl'], ['stt','sentiment','hitl'], ['facebook','extract','sentiment'],
  ['x','unique','sentiment'], ['apify','sentiment','hitl'], ['input','unique','documentSummary'],
] as const
for(const [source,middle,extra] of cases)it('compiles both benchmark edits for '+source,()=>{
  const draft={nodes:[block(source,0,0),block('output',200,0)],edges:[wire(source,'output')]}
  const changed=compileEdits({graph:draft},[{op:'add_step',target:middle,after:source}],false)
  const edit:Edit=extra==='hitl'?{op:'add_review',target:middle,after:''}:{op:'add_step',target:extra,after:middle}
  const upgraded=compileEdits(changed.after,[edit],false).after.graph!
  expect(checkGraph(upgraded)).toHaveLength(4)
  const run=evaluate(upgraded,[],undefined,[],data)
  expect(!!run.waiting).toBe(extra==='hitl')
})

const clips=recordingLines([
  {reference:'SR-118',topic:'Switch',transcript:'The test failed. I understand. I will call by noon. Does that work?',playable:true},
  {reference:'SR-120',topic:'Repair',transcript:'Good. Please wait.',playable:false},
])
it('matches the score examples and restricts each kind of task independently',()=>{
  expect(supplierScore(3,1,5)).toBe(64)
  expect(supplierScore(0,0,0)).toBe(50)
  expect(callScore('1101')).toBe(75)
  expect(modelOptions('merge','@rubric')).toEqual([])
  expect(modelOptions('merge','@pulse')).toEqual(['qwen-flash','nemotron-super'])
  expect(modelOptions('documentSummary','@posts')).toEqual(['qwen-plus','kimi-pro'])
  expect(modelOptions('stt')).toEqual(['qwen-asr'])
  expect(modelOptions('tts')).toEqual(['qwen-tts'])
  expect(modelOptions('ocr')).toEqual(['qwen-flash','qwen-plus'])
  expect(activeProfile('merge','@pulse')?.prompt).toContain('supplier')
  expect(upgradeProfile('sentiment','@posts',{model:'kimi-pro',prompt:'Keep me.'})).toEqual({model:'auto',prompt:'Keep me.'})
})
it('joins semantic answers by post, keeps scoring local and never shares source paths',async()=>{
  const inputs:string[]=[]
  const answers=await prepareAnalysis({graph:pulse,board:posts},async job=>{
    inputs.push(...job.rows)
    return {model:job.task==='summary'?'qwen-plus':'qwen-flash',
      values:job.rows.map(()=>job.task==='sentiment'?'Negative':'Check the delivery time.')}
  })
  expect(inputs.join(' ')).not.toMatch(/tenders.html|IT-101/)
  expect(Object.keys(answers!)).toHaveLength(3)
  const result=evaluate(pulse,[],undefined,[],posts,[],undefined,replayAnalysis(answers))
  expect(result.lines.map(l=>readRank(l)?.score).sort()).toEqual([25,33])
  expect(readRank(result.lines[0])?.insight).toBe('Check the delivery time.')
})
it('labels unavailable automatic analysis and stops if a pinned model fails',async()=>{
  const fail=async()=>{throw Error('unavailable')}
  const automatic=await prepareAnalysis({graph:pulse,board:posts},fail)
  const result=evaluate(pulse,[],undefined,[],posts,[],undefined,replayAnalysis(automatic))
  expect(readRank(result.lines[0])?.methods?.join(' ')).toContain('Sample rules')
  const graph=structuredClone(pulse)
  graph.nodes.find(n=>n.id==='ranking')!.data.profile={model:'nemotron-super',prompt:'Review opinions.'}
  await expect(prepareAnalysis({graph,board:posts},fail)).rejects.toThrow(/Nemotron/)
})
it('resumes from the reviewed analysis without changing evidence or making repeat calls',async()=>{
  const graph=requireApproval(calls,'ranking')
  const answers=await prepareAnalysis({graph,recordings:clips},async job=>({
    model:job.task==='summary'?'qwen-plus':'qwen-flash',
    values:job.rows.map(()=>job.task==='sentiment'?'Negative':'Review the next step.'),
  }))
  const desk:Desk={id:'acb-calls',version:1,session:{...starter,id:'acb-calls',kind:'agent'},index:1,title:'Call Review'}
  const state=initialRecord(desk)
  const held=executeCanvas(desk,state,graph,100,undefined,undefined,clips,answers)
  const pendingReview=held.pendingReview!
  let attempts=0
  const resumed=await prepareAnalysis({graph,recordings:clips,previous:pendingReview.analysis,approved:[pendingReview.node]},
    async()=>{attempts++;throw Error()})
  expect(attempts).toBe(0)
  expect(resumed).toEqual(answers)
  expect(()=>decideReview([desk],{[desk.id]:{...state,pendingReview}},desk.id,pendingReview.id,true,110,undefined,resumed)).not.toThrow()
})
it('suggests the first concrete missed step, with no corrective script for complete calls',()=>{
  expect(coachingExample('1111',false)).toBeUndefined()
  expect(coachingExample('0101',false)).toContain('understand')
  expect(coachingExample('1100',true)).toContain('15 giờ')
  expect(coachingExample('1110',false)).toContain('next step')
})
it('scores handling independently from sentiment and keeps call identities across all branches',()=>{
  expect(checkGraph(calls)).toHaveLength(9)
  const result=evaluate(calls,[],undefined,[],[],clips)
  expect(result.lines.map(readRank)).toMatchObject([
    {name:'SR-118',score:100,flags:'1111',tone:'Negative',playable:true},
    {name:'SR-120',score:0,flags:'0000',tone:'Positive',playable:false},
  ])
  expect(evaluate(calls,[],undefined,[],[],[...clips].reverse()).lines).toEqual(result.lines)
  expect(()=>evaluate(calls)).toThrow()
})
it('stops on conflicting post or call identities and rejects incomplete evidence',()=>{
  expect(checkGraph(pulse)).toHaveLength(10)
  expect(()=>evaluate(pulse,[],undefined,[],[...posts,posts[0].replace('Pine','Other')])).toThrow(/Conflicting/)
  expect(()=>evaluate(calls,[],undefined,[],[],[...clips,clips[0].replace('Switch','Deposit')])).toThrow(/Conflicting/)
  const {values}=evaluate(calls,[],undefined,[],[],clips)
  expect(()=>rankRows([...values.sentiment,...values.conversationSummary,...values.merge.slice(1)],true,
    values.verifyCalls)).toThrow(/Coaching/)
  const desk:Desk={id:'acb-calls',version:1,session:{...starter,id:'acb-calls',kind:'agent'},index:1,title:'Call Review'}
  const state=initialRecord(desk)
  const held=executeCanvas(desk,state,requireApproval(calls,'ranking'),100,undefined,undefined,clips)
  expect(held.result?.lines).toEqual([])
  const declined=decideReview([desk],{[desk.id]:{...state,pendingReview:held.pendingReview}},
    desk.id,held.pendingReview!.id,false,101)
  expect(declined.records[desk.id].pendingReview).toBeFalsy()
  expect(declined.records[desk.id].history[0].lines).toEqual([])
  expect(()=>decideReview([desk],declined.records,desk.id,held.pendingReview!.id,true,102)).toThrow()
})

it('keeps call inputs on a paused draft until the same approval is resumed',()=>{
  const desk:Desk={id:'acb-calls',version:1,session:{...starter,id:'acb-calls',kind:'agent'},index:1,title:'Call Review'}
  const state=initialRecord(desk)
  const result=executeCanvas(desk,state,requireApproval(calls,'unique'),100,undefined,undefined,clips)
  const pendingReview=result.pendingReview!
  expect(pendingReview.recordings).toEqual(clips)
  const resumed=decideReview([desk],{[desk.id]:{...state,pendingReview}},desk.id,pendingReview.id,true,101)
  expect(resumed.result?.lines).toHaveLength(2)
})

it('labels deadlines in the active language and preserves only approved source links in HTML', () => {
  const lines = evaluate(graph,[],undefined,[],data).lines
  const entry = {at:1000, version:1, trigger:'Run', action:'report' as const, next:'', lines,
    summary:'Apify · cached · 5 notices · Workflow output 2'}
  expect(resultLine(lines[0], 'report', true)).toContain('Còn 1 ngày')
  expect(resultLine(lines[0], 'report', false)).toContain('Due in 1 day —')
  const file = {entry,title:'Tender Radar',vi:false}
  const report = summaryDocument(file,'https://studio.example').html
  expect(report).toContain('href="https://studio.example/tenders.html#notice-1"')
  expect(report).not.toContain('Document · Case =')
  expect(resultLine(lines[0].replace('Document ·', 'Tài liệu ·'), 'report', false)).toBe(resultLine(lines[0], 'report', false))
  expect(summaryDocument({...file,vi:true},'https://studio.example').html).toContain('5 tin mời thầu')
  const unsafe = {...entry,lines:[lines[0].replace('studio.example.invalid','elsewhere.example')]}
  expect(summaryDocument({...file,entry:unsafe},'https://studio.example').html).not.toContain('<a href')
})

it('a review uses the captured Actor edition and subsequent runs use fresh rows', () => {
  const desk:Desk = {id:'acb-tenders', version:1, session:{...starter,id:'acb-tenders',kind:'agent'}, index:1, title:'Tender Radar'}
  const state = initialRecord(desk)
  const held = requireApproval(graph, 'filter')
  const result = executeCanvas(desk,state,held,100,undefined,{label:'Apify',lines:data})
  expect(result.receipt.status).toBe('REVIEW')
  const pendingReview = result.pendingReview!
  const approval = decideReview([desk], {[desk.id]:{...state,pendingReview}},desk.id,pendingReview.id,true,101)
  expect(approval.result?.lines).toHaveLength(2)
  const next = executeCanvas(desk,approval.records[desk.id],graph,102,undefined,{label:'Apify',lines:[]})
  expect(next.result?.lines).toEqual([])
})

it('previews a new text skill, requires confirmation and preserves the original input',()=>{
  const before={graph:{nodes:[block('rss',0,0,'RSS','beta\nalpha'),block('output',220,0)],edges:[wire('rss','output')]}}
  const add:Edit={op:'add_step',target:'recipe',after:'rss',
    recipe:{name:'Clean Feed',steps:[{op:'upper'},{op:'sort'}]}}
  expect(needsConfirmation([add],'Add Clean Feed')).toBe(true)
  const change=compileEdits(before,[add],false)
  expect(change.text).toContain('Clean Feed')
  expect(evaluate(change.after.graph!).lines).toEqual(['ALPHA','BETA'])
  expect(evaluate(before.graph).lines).toEqual(['beta','alpha'])
  expect(()=>compileEdits(before,[{...add,recipe:{name:'Bad',steps:[]}}],false)).toThrow()
  expect(()=>compileEdits({graph:pulse},[{...add,after:'unique'}],false)).toThrow()
})


it('checks the tender status field even if a closed notice mentions the due label',()=>{
  const filter={nodes:[block('apify',0,0,undefined,'board'),block('filter',200,0,'Due','Due this week'),block('output',400,0)],
    edges:[wire('apify','filter'),wire('filter','output')]}
  const lines=tenderLines([notice('IT-123',3),{...notice('IT-456',1,'Closed'),title:'Due this week'}])
  expect(evaluate(filter,[],undefined,[],lines).lines).toEqual([expect.stringContaining('IT-123')])
})
