import { channelSkill, isChannel, type Channel } from './aiSkills'
import { catalog, type Skill, type Block } from './pipeline'
import { validRecipe, type Recipe } from './recipes'
import type { ReportRule } from './inputReport'
import { processors, type NodeId, type Config } from './supplier/types'
import { addLooseSkill } from './workflowConnections'

import { modelOptions, type SkillProfile } from './skillTasks'
export { modelNames, modelOptions, type SkillProfile, type ModelKey } from './skillTasks'
export type PresetData = {
  skill?: Skill
  tracker?: NodeId
  profile?: SkillProfile
  recipe?: Recipe
  channel?: Channel
  value?: string
  reportRules?: ReportRule[]
  filters?: Pick<Config, 'minDays' | 'limit' | 'activeOnly' | 'readyOnly' | 'sort'>
  reminder?: Pick<Config, 'reminderDays' | 'language'>
}
export type Preset = PresetData & { id: string; name: string }
export const presetMime = 'application/x-atoms-skill-preset'
const modes = new Set(['@posts','@calls','@recordings','@library','@rubric','@verify-posts','@verify-calls','@pulse','@call-rank'])
export const isBranchMode = (value?:string) => !!value && modes.has(value)
const textSettings = new Set(['filter','limit','apify','model','hitl','smartbotReply','smartbotNotify'])
const trackerSkills = new Set(['ariba','risk','suppliers','mail','join','filter','sheet','gmail','send',...processors])

export function portable(data: Block['data']): PresetData {
  const {skill, profile, channel, recipe, text, reportRules} = data
  return {skill, profile, channel, recipe, reportRules,
    value: textSettings.has(skill) || isBranchMode(text) ? text : undefined}
}

export function trackerPreset(node: NodeId | 'hitl', config: Config): PresetData {
  if (node === 'hitl') return {skill:'hitl'}
  if (node === 'extract' || node === 'summary')
    return {skill:node === 'extract' ? 'informationExtraction' : 'conversationSummary', profile:config.profiles?.[node]}
  const {minDays, limit, activeOnly, readyOnly, sort, reminderDays, language} = config
  if (node === 'filter') return {tracker:node, filters:{minDays, limit, activeOnly, readyOnly, sort}}
  if (node === 'gmail') return {tracker:node, reminder:{reminderDays, language}}
  return {tracker:node}
}

export function trackerTarget(item: Preset): NodeId | 'hitl' | undefined {
  if (item.recipe) return
  if (item.skill === 'informationExtraction') return 'extract'
  if (item.skill === 'conversationSummary') return 'summary'
  if (item.skill === 'hitl' && !item.value) return 'hitl'
  return item.tracker
}

export function applyTrackerPreset(config: Config, item: Preset): Config {
  const target = trackerTarget(item)
  if (target === 'summary' || target === 'extract') {
    const profiles = {...config.profiles}
    if (item.profile) profiles[target] = item.profile
    else delete profiles[target]
    return {...config, profiles}
  }
  if (target === 'filter' && item.filters) {
    const {minDays, limit, activeOnly, readyOnly, sort} = item.filters
    return {...config, minDays, limit, activeOnly, readyOnly, sort}
  }
  if (target === 'gmail' && item.reminder) {
    const {reminderDays, language} = item.reminder
    return {...config, reminderDays, language}
  }
  return config
}

export function validPreset(p: Preset): boolean {
  if (!p || typeof p.id !== 'string' || !/^[a-f0-9-]{36}$/.test(p.id) || typeof p.name !== 'string' ||
      !p.name.trim() || p.name.length > 48 || !!p.skill === !!p.tracker) return false
  if (p.tracker && !trackerSkills.has(p.tracker)) return false
  if (p.skill && !Object.hasOwn(catalog, p.skill)) return false
  if (p.recipe && (!validRecipe(p.recipe) || (p.recipe.base ?? 'recipe') !== p.skill)) return false
  if (p.skill === 'recipe' && !p.recipe) return false
  if (p.channel && (!channelSkill(p.skill) || !isChannel(p.channel))) return false
  if (p.reportRules && (p.skill !== 'tableReport' || !Array.isArray(p.reportRules))) return false
  if (p.value !== undefined && (typeof p.value !== 'string' || p.value.length > 6000 ||
      !p.skill || (!textSettings.has(p.skill) && !isBranchMode(p.value)))) return false
  if (p.profile && (!modelOptions(p.skill,p.value).length || typeof p.profile.prompt !== 'string' || p.profile.prompt.length > 2000 ||
      (p.profile.model !== 'auto' && !modelOptions(p.skill,p.value).includes(p.profile.model)))) return false
  return true
}

export function insertPreset(
  graph: Parameters<typeof addLooseSkill>[0], item: Preset,
  position?: Parameters<typeof addLooseSkill>[2], vertical = false,
) {
  if (!validPreset(item) || !item.skill || item.skill === 'recipe' && !item.recipe) throw Error('Invalid skill.')
  const base = item.skill === 'recipe' ? item.recipe! : item.skill
  const next = addLooseSkill(graph, item.recipe ?? base, position, vertical)
  const node = next.nodes.at(-1)!
  node.data.label = item.name
  if (item.value !== undefined) node.data.text = item.value
  if (item.profile) node.data.profile = {...item.profile}
  if (item.channel) node.data.channel = item.channel
  if (item.reportRules) node.data.reportRules = structuredClone(item.reportRules)
  return next
}
