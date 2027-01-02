import { describe, expect, it } from 'vitest'
import { trackerOutput } from '../src/features/studio/supplier/stepOutput'
import type { Row } from '../src/features/studio/supplier/types'

const row: Row = {
  id:'AR-123', supplier:'Example', contract:'Hosting', risk:'Pending', active:true,
  days:8, owner:'Procurement', status:'Open', ready:false, next:'Review',
  sources:[
    {system:'SAP Ariba', id:'AR-123', summary:'Hosting contract', url:''},
    {system:'Email', id:'EM-123', summary:'Waiting for approval', url:''},
  ],
}
describe('Tracker node results',()=>{
  const evidence={join:[row], filter:[]}
  it('restricts each source and AI task to its own fields',()=>{
    expect(trackerOutput({evidence},'ariba')).toEqual(['AR-123 · Hosting contract'])
    expect(trackerOutput({evidence},'mail')).toEqual(['EM-123 · Waiting for approval'])
    expect(trackerOutput({evidence},'summary')).toEqual(['Waiting for approval'])
    expect(trackerOutput({evidence},'extract')).toEqual(['AR-123 · Hosting'])
  })
  it('keeps zero rows distinct from missing or later steps',()=>{
    expect(trackerOutput({evidence},'join')?.[0]).toContain('AR-123')
    expect(trackerOutput({evidence},'filter')).toEqual([])
    expect(trackerOutput({evidence},'active')).toBeUndefined()
    expect(trackerOutput({evidence},'send')).toBeUndefined()
    expect(trackerOutput({},'join')).toBeUndefined()
  })
})
