import { describe, it, expect } from 'vitest'
import { block, catalog, evaluate, wire, type Skill } from '../src/features/studio/pipeline'
import { defaults } from '../src/features/studio/supplier/types'
import {
  applyTrackerPreset, insertPreset, modelOptions, portable, trackerPreset, trackerTarget, validPreset,
  type Preset, type PresetData,
} from '../src/features/studio/skillPresets'

const saved = (data:PresetData):Preset => ({...data, id:crypto.randomUUID(),name:'Saved step'})

describe('Canvas skills', () => {
  it('copies a single node, with compatible settings and fresh ports', () => {
    for (const key of Object.keys(catalog) as Skill[]) {
      if (['operation','context','output','tableStep'].includes(key)) continue
      const {data} = block(key,0,0)
      if (key === 'recipe') data.recipe = {name:'Clean',steps:[{op:'clean'}]}
      const template = saved(portable(data))
      const one = insertPreset({nodes:[],edges:[]}, template)
      const two = insertPreset(one,template)
      expect(two.nodes).toHaveLength(2)
      expect(two.nodes[0].id).not.toBe(two.nodes[1].id)
      expect(two.nodes[1].data.skill).toBe(key)
      expect(two.edges).toEqual([])
    }
  })
  it('reuses settings in a new graph, without copying source or output data', () => {
    const source = block('input',0,0,undefined,'Blue\nRed\nBlue')
    expect(portable(source.data).value).toBeUndefined()
    expect(validPreset(saved({skill:'input',value:'private rows'}))).toBe(false)
    const item = saved(portable(block('filter',0,0,undefined,'Blue').data))
    const graph = insertPreset({nodes:[source,block('output',500,0)],edges:[]},item)
    const node = graph.nodes[2]
    graph.edges.push(wire('input',node.id),wire(node.id,'output'))
    expect(evaluate(graph,[]).values[node.id]).toEqual(['Blue','Blue'])
    node.data.text = 'Red'
    expect(item.value).toBe('Blue')
  })
  it('keeps voice and vision routes distinct and retains branch modes', () => {
    expect(modelOptions('stt')).toEqual(['qwen-asr'])
    expect(modelOptions('tts')).toEqual(['qwen-tts'])
    expect(modelOptions('ocr')).not.toContain('nemotron-super')
    expect(modelOptions('sentiment')).toContain('nemotron-super')
    expect(validPreset(saved({skill:'stt',profile:{prompt:'',model:'qwen-tts'}}))).toBe(false)
    expect(portable({skill:'sentiment',text:'@posts'}).value).toBe('@posts')
    expect(portable({skill:'smartbotIn',channel:'Telegram',text:'Synthetic chat'})).toEqual({skill:'smartbotIn',channel:'Telegram'})
  })
  it('shares extraction and summary profiles with Tracker without carrying review state', () => {
    const profile = {model:'kimi-pro' as const,prompt:'Keep each order ID.'}
    const template = saved(trackerPreset('extract',{...defaults,profiles:{extract:profile}}))
    expect(trackerTarget(template)).toBe('extract')
    expect(insertPreset({nodes:[],edges:[]},template).nodes[0].data.profile).toEqual(profile)
    expect(applyTrackerPreset(defaults,template).profiles?.extract).toEqual(profile)
    const filter = saved(trackerPreset('filter',{...defaults,limit:7,reviewSheet:false,owner:'test'}))
    expect(applyTrackerPreset(defaults,filter)).toEqual({...defaults,limit:7})
    expect(trackerPreset('hitl',defaults)).toEqual({skill:'hitl'})
  })
})
