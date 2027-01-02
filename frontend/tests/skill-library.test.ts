import { describe, expect, it } from 'vitest'
import { craftRecipe } from '../src/features/studio/recipes'
import { skillGuide } from '../src/features/studio/skillGuides'
import { aiKeys } from '../src/features/studio/aiSkills'
import { block, radar, catalog, evaluate, insertChoice, type Choice } from '../src/features/studio/pipeline'
import { routeRequest } from '../src/features/studio/factory'
import {
  libraryName, pickName, sameChoice, skillGroups, skillLimit, updateLibrary, validSet, type SkillSet,
} from '../src/features/studio/skillCatalog'

describe('Skills/Tools and Query', () => {
  const recipe = craftRecipe('Keep only robotics, sort, limit to 2', 'Tin nổi bật')
  const set: SkillSet = { name: 'Brief', skills: ['rss', 'unique', recipe, 'model'] }

  it('reserves bound table operations for the verified Factory runner', () => {
    const graph = radar()
    graph.nodes.find(n=>n.data.skill==='unique')!.data.skill='tableStep'
    expect(()=>evaluate(graph,[])).toThrow(/verified Factory/)
  })

  it('uses the same categories for planning and rules-only tools', () => {
    const groups = skillGroups([recipe])
    expect(groups.map(group => group.name)).toEqual(['Sources', 'Processing', 'Intelligence'])
    const items = groups.flatMap(group => group.items)
    expect(items.filter(item => typeof item !== 'string')).toEqual([recipe])
    expect(items.filter(item => typeof item === 'string').sort()).toEqual(
      Object.keys(catalog).filter(key => !['recipe', 'context', 'operation', 'output', 'tableStep'].includes(key)).sort(),
    )
    expect(skillGroups([recipe], true)[2].items).toEqual(['vision'])
    expect(skillGroups([recipe], true)[0].items).toContain('smartbotIn')
    expect(skillGroups([recipe], true)[1].items).toEqual(expect.arrayContaining(['smartbotReply','smartbotNotify']))
    expect(skillGroups([recipe], false, 'tin noi bat')[1].items).toEqual([recipe])
    expect(skillGroups([recipe], false, 'repeated rows')[1].items).toEqual(['unique'])
  })

  it('explains every skill in both languages and still finds the original names', () => {
    const all = skillGroups([]).flatMap(group => group.items)
    for (const vi of [true, false]) {
      const titles = new Set<string>()
      for (const item of all) {
        const { title, summary, explanation } = skillGuide(item, vi)
        titles.add(title)
        expect(summary).toBeTruthy()
        expect(explanation).not.toMatch(/→|UTF-8|^\d+\./)
        expect(skillGroups([], false, title).flatMap(group => group.items)).toContain(item)
      }
      expect(titles.size).toBe(all.length)
    }
    expect(skillGroups([], false, 'Text / CSV')[0].items).toContain('textInput')
    expect(skillGroups([], false, 'OCR').at(-1)?.items).toContain('ocr')
    expect(skillGroups([], false, 'doc van ban va tep')[0].items).toContain('textInput')
  })

  it('asks for a topic when reading social posts or news in either language', () => {
    for (const skill of ['x', 'facebook', 'linkedin', 'rss', 'vnSocial'] as const) {
      for (const vi of [false, true]) {
        const { summary, explanation } = skillGuide(skill, vi)
        expect(summary + ' ' + explanation).not.toMatch(/sample|paste|mẫu|dán/i)
        expect(explanation).toMatch(vi ? /chủ đề|mô tả/ : /topic|describe/i)
      }
    }
    expect(skillGroups([], false, 'Read news headlines')[0].items).toContain('rss')
    expect(skillGroups([], false, 'Format headlines')[1].items).toContain('parse')
  })

  it('puts both voice abbreviations in parentheses in both languages', () => {
    for (const vi of [false, true]) {
      expect(libraryName('stt', vi)).toMatch(/\(STT\)$/)
      expect(libraryName('tts', vi)).toMatch(/\(TTS\)$/)
    }
  })

  it('includes saved actions in order and explains what a copy does', () => {
    expect(skillGuide(recipe, true).explanation).toBe('Agent giữ các dòng chứa “robotics”, sắp xếp các dòng từ A đến Z rồi giữ 2 dòng đầu tiên.')
    const base = 'ocr' as const
    const copy = { name: 'Scan', base, steps: [] }
    expect(skillGuide(copy)).toEqual({ ...skillGuide(base), title: 'Scan' })
    expect(skillGuide({ ...craftRecipe('limit to 1', 'Scan'), base }).explanation).toContain('keeps the first line')
  })

  it('keeps the original AI names in the guide, skill sets and Query', () => {
    for (const vi of [true, false]) {
      for (const skill of aiKeys) {
        expect(skillGuide(skill, vi).title).toBe(pickName(skill, vi))
        expect(libraryName(skill, vi)).toBe(pickName(skill, vi))
      }
    }
  })

  it('rejects stale changes, conflicting names and invalid stored sets', () => {
    const other = craftRecipe('clean text', 'Cleanup')
    expect(() => updateLibrary([recipe], { ...other, name: recipe.name.toUpperCase() })).toThrow(/name/)
    expect(() => updateLibrary([recipe], other, { ...recipe })).toThrow(/changed/)
    for (const skills of [[], ['output'], ['context'], ['operation'], ['recipe'], ['bogus'], [null],
      [{ ...recipe, steps: [] }], ['rss', 'rss'], [recipe, { ...recipe }],
      Array.from({ length: skillLimit + 1 }, (_, i) => ({ ...recipe, name: 'Skill ' + i }))]) {
      expect(validSet({ name: 'Invalid', skills: skills as Choice[] })).toBe(false)
    }
    expect(validSet({ ...set, name: '  ' })).toBe(false)
  })

  it('copies a source with its data and executes new rules without bypassing model restrictions', () => {
    const copy = { ...craftRecipe('limit to 1', 'One line'), base: 'ocr' as const }
    expect(skillGroups([copy], false, 'one line').at(-1)?.items).toEqual([copy])
    expect(skillGroups([copy], true).flatMap(group => group.items)).not.toContain(copy)
    const output = block('output', 400, 0)
    const original = { nodes: [output], edges: [] }
    const graph = insertChoice(original, copy, undefined, 'scan')
    expect(graph.nodes[1].data.skill).toBe('ocr')
    expect(evaluate(graph, []).lines).toEqual(evaluate(insertChoice(original, 'ocr', undefined, 'scan'), []).lines.slice(0, 1))
    expect(routeRequest('Read without a model', [copy]).skills).toEqual([])
    expect(validSet({ name: 'Scan', skills: [{ ...copy, steps: [] }] })).toBe(true)
    expect(validSet({ name: 'Bad', skills: [{ ...copy, base: 'output' } as unknown as Choice] })).toBe(false)
    expect(original.nodes).toHaveLength(1)
  })

  it('uses the existing model connection for a copy of the model', () => {
    const copy = { ...craftRecipe('uppercase', 'Capital brief'), base: 'model' as const }
    const graph = radar()
    const changed = insertChoice(graph, copy)
    expect(changed.nodes.filter(node => node.data.skill === 'model')).toHaveLength(1)
    expect(evaluate(changed).lines).toEqual(evaluate(graph).lines.map(row => row.toUpperCase()))
    expect(evaluate(graph).lines[0]).toContain('Robotics')
  })

  it('keeps a snapshot after edits or deletion and respects a rules-only build', () => {
    const archived: SkillSet = JSON.parse(JSON.stringify(set))
    const revision = craftRecipe('uppercase', recipe.name)
    const updated = updateLibrary([recipe], revision, recipe)
    expect(sameChoice(archived.skills[2], recipe)).toBe(true)
    expect(sameChoice(archived.skills[2], revision)).toBe(false)
    expect(updateLibrary(updated, undefined, revision)).toEqual([])
    expect(validSet(archived)).toBe(true)
    expect(routeRequest('Summarize without an LLM', archived.skills).skills).toEqual(['rss', 'unique', recipe])
    expect(routeRequest('Read news', archived.skills).skills).toEqual(set.skills)
  })
})
