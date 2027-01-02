import { describe, expect, it } from 'vitest'
import { policySpec,policyTurn,policyInput } from '../src/features/studio/policyBrief'
import { type Bank } from '../src/features/studio/bank'
import { advance,count,type Session } from '../src/features/studio/factory'
import { executeCanvas,initialRecord,defaultWorkflow,desksFor,execute } from '../src/features/studio/operations'
import { summaryDocument,readable } from '../src/features/studio/summaryDocument'
import { canvasOutline } from '../src/features/studio/agentGuide'
import { requireApproval } from '../src/features/studio/pipeline'
import { supplierQuery } from '../src/features/studio/supplier/query'
import { defaults } from '../src/features/studio/supplier/types'
const policies=['MS-01','NCC-02','HT-05'].map(code=>({code,title:'Quy định '+code,owner:'Procurement',version:1,
  terms:'RFQ, SLA',rule:'Đối chiếu chứng từ. Kiểm tra phiên bản.',english:'Read the record. Check the version.',en:'Policy '+code}))
const bank={policies,profile:[{asOf:'2026-12-22'}]} as Bank
const request='tạo tôi 1 con agent tổng hợp chính sách ACB'
const first=policyTurn(request,policies,false)
const second=policyTurn('mua sắm',policies,false,first.intake)
const third=policyTurn('checklist',policies,false,second.intake)
const plan=policyTurn('Xác nhận tạo agent',policies,false,third.intake).plan!
function build(){
  let session:Session={id:'demo',messages:[],kind:'agent',versions:[
    {request,spec:policySpec(plan),started:10,checkpoints:[],policy:plan},
  ]}
  for(let i=0;i<count;i++)session=advance(session,11+i,bank)
  const desk={...desksFor([session])[0],bank}
  const state=initialRecord(desk)
  const graph=defaultWorkflow(desk,state)
  return {desk,state,graph}
}
describe('Policy intake and output',()=>{
  it('accepts a Vietnamese request in English and waits for explicit confirmation',()=>{
    expect(first.intake).toEqual({kind:'policy',request,lang:'en'})
    expect(first.text).toContain('SPD Bank policies')
    expect(second.intake?.codes).toEqual(['MS-01','NCC-02'])
    expect(third.plan).toBeUndefined()
    expect(plan).toEqual({codes:['MS-01','NCC-02'],depth:'checklist',lang:'en'})
    expect(policyTurn('hủy',policies,true,third.intake).intake).toBeUndefined()
  })
  it('can collect all choices in one turn, revise the scope and decline unknown codes',()=>{
    const one=policyTurn('Build a detailed agent for all ACB policies',policies,false)
    expect(one.intake?.codes).toHaveLength(3)
    expect(one.plan).toBeUndefined()
    const edit=policyTurn('Only HT-05',policies,false,one.intake)
    expect(edit.intake?.codes).toEqual(['HT-05'])
    expect(policyTurn('remove HT-05',policies,false,edit.intake).intake?.codes).toBeUndefined()
    expect(policyTurn('ZZ-98',policies,false,one.intake).intake?.codes).toBeUndefined()
    expect(policyTurn('ok',[],false,one.intake).plan).toBeUndefined()
    expect(()=>policyInput({...bank,policies:policies.slice(1)},plan)).toThrow()
  })
  it('describes only the visible draft topology without leaking inputs or another desk',()=>{
    const {desk,graph}=build()
    graph.nodes[0].data.text='private source contents'
    graph.nodes[0].data.label='Draft source'
    const outline=canvasOutline({desk,graph},desk.id,false)!
    expect(outline.steps).toContain('Draft source')
    expect(outline.links).toHaveLength(graph.edges.length)
    expect(JSON.stringify(outline)).not.toContain('private source contents')
    expect(canvasOutline({desk,graph},'other',false)).toBeUndefined()
  })
  it('runs scoped policies from the bank in Canvas and the agent list, with a human gate',()=>{
    const {desk,state,graph}=build()
    expect(desk.version).toBe(1)
    const {receipt}=executeCanvas(desk,state,graph,1000)
    expect(receipt.lines).toHaveLength(2)
    expect(receipt.lines[0]).toContain('☐ Check the version.')
    expect(execute([desk],{},desk.id,1100,false)[desk.id].history[0].lines).toEqual(receipt.lines)
    const paused=executeCanvas(desk,state,requireApproval(graph,'unique'),1200)
    expect(readable(paused.receipt)).toBe(false)
    expect(readable(executeCanvas({...desk,bank:undefined},state,graph,1400).receipt)).toBe(false)
  })
  it('exports only the completed receipt, escaped data and fixed document links',()=>{
    const {desk,state,graph}=build()
    const {receipt}=executeCanvas(desk,state,graph,1000)
    const doc=summaryDocument({entry:receipt,title:'<script>agent</script>',plan,vi:false},'https://studio.example')
    expect(doc.filename).toMatch(/\.html$/)
    expect(doc.html).toContain('https://studio.example/api/v1/acb/documents/MS-01.pdf')
    expect(doc.html).toContain('NCC-02.pdf')
    expect(doc.html).not.toContain('.docx')
    expect(doc.html).not.toContain('HT-05')
    expect(doc.html).not.toContain('<script>')
    const text=summaryDocument({entry:{...receipt,lines:['<img src=x>']},title:'Brief',vi:false},'https://studio.example')
    expect(text.html).toContain('&lt;img src=x&gt;')
    expect(()=>summaryDocument({entry:{...receipt,status:'REVIEW'},title:'Brief',vi:false},'https://studio.example')).toThrow()
  })
  it('distinguishes provenance from purpose even while offline',()=>{
    const input='what are the data inputs? and where does the agent get it'
    const first=supplierQuery('what does this agent do',defaults,false)
    const second=supplierQuery(input,defaults,false)
    expect(second.reply).not.toBe(first.reply)
    for(const name of ['SAP Ariba','Risk platform','Supplier list','Mail inbox'])expect(second.reply).toContain(name)
    expect(supplierQuery(input,{...defaults,mail:false},false).reply).toContain('disabled')
  })
})
