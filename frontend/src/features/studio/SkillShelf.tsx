import { systemCopy } from './systemCopy'
import { useState } from 'react'
import {
  Globe, Blocks, Bot, Check, CodeXml, Copy, FileText, Filter, GitMerge, Layers, ListFilter, Plus, Image, FileSpreadsheet, Table2,
  Rss, ScanEye, Search, Sparkles, Trash2, Workflow, X,
  AudioLines, Volume2, MessagesSquare, ScanText, FileSearch, FileCheck2, TrendingUp,
  ChartNoAxesCombined, Inbox, Reply, BellRing, BookOpenText, UserRoundCheck, TextCursorInput, TextSelect, Files,
} from 'lucide-react'
import { usePresets } from './usePresets'
import { presetMime, type Preset } from './skillPresets'
import { clean } from './composer'
import { catalog, modelSkill, type Skill, type Choice } from './pipeline'
import { craftRecipe, recipePrompt, runRecipe, type Recipe } from './recipes'
import { glyphName, groupLabel, libraryName, pickName, sameChoice, skillGroups, skillLimit, skillSummary, aiNote, type Tool } from './skillCatalog'
import { skillGuide } from './skillGuides'
import type { Workshop } from './useWorkshop'
import { useLanguage } from './language'
import facebookLogo from './logos/facebook.png'
import linkedinLogo from './logos/linkedin.png'
import xLogo from './logos/x.svg'
import './skills.css'
export { glyphName, pickName } from './skillCatalog'

const icons = {
  x: xLogo, facebook: facebookLogo, linkedin: linkedinLogo,
  stt: AudioLines, tts: Volume2, conversationSummary: MessagesSquare, ocr: ScanText,
  informationExtraction: FileSearch, documentSummary: FileCheck2, vnSocial: TrendingUp,
  sentiment: ChartNoAxesCombined, smartbotIn: Inbox, smartbotRag: BookOpenText, smartbotReply: Reply, smartbotNotify: BellRing,
  apify: Globe, rss: Rss, parse: TextSelect, vision: ScanEye, extract: CodeXml, unique: Copy, merge: GitMerge,
  filter: Filter, input: TextCursorInput, analyze: Bot, output: FileText, limit: ListFilter,
  imageInput: Image, documentInput: Files, textInput: FileSpreadsheet, tableReport: Table2,
  tableStep: Table2, operation: Layers, context: Workflow, model: Sparkles, recipe: Blocks, hitl: UserRoundCheck,
}
export function Glyph({ skill }: { skill: Skill }) {
  const Icon = icons[skill]
  if (typeof Icon === 'string') {
    return <img className="network-logo" data-network={skill} src={Icon} alt="" draggable={false} />
  }
  return <Icon aria-hidden="true" strokeWidth={1.8} style={{ color: catalog[skill][2] }} />
}

export function available(work: Workshop, rulesOnly: boolean) {
  return skillGroups(work.recipes, rulesOnly).flatMap(group => group.items)
}

export function SkillForm({ work, previous, submit, saved, preview = false }: {
  work: Workshop
  previous?: Recipe
  submit: string
  saved: (item: Recipe) => void
  preview?: boolean
}) {
  const { vi, t } = useLanguage()
  const [request, describe] = useState(() => previous ? recipePrompt(previous) : '')
  const [name, rename] = useState(previous?.name ?? '')
  const [error, fail] = useState('')
  const [sample, change] = useState('#Robotics  demo\nEnergy | team@example.test\nRobotics demo')
  let output = ''
  if (preview && request.trim()) {
    try {
      output = runRecipe(craftRecipe(request, name), sample.split('\n')).join('\n') || t('Không có kết quả', 'No matches')
    } catch (e) { output = systemCopy((e as Error).message, vi) }
  }
  return (
    <form className="skill-maker" onSubmit={e => {
      e.preventDefault()
      try { saved(work.craft(request, name, previous)) }
      catch (e) { fail((e as Error).message) }
    }}>
      {!preview && <strong><Sparkles /> {t('Mô tả kỹ năng', 'Ask Factory')}</strong>}
      <input placeholder={t('Tên kỹ năng (không bắt buộc)', 'Skill name (optional)')} aria-label={t('Tên kỹ năng', 'Skill name')} value={name}
        maxLength={48} onChange={e => rename(e.target.value)} />
      <textarea aria-label={t('Mô tả kỹ năng', 'Describe a skill')} required rows={3} maxLength={420} value={request}
        placeholder={t('Chỉ giữ robotics, xóa trùng, lấy 3 dòng', 'Keep only robotics, remove duplicates, then limit to 3')}
        onChange={e => describe(e.target.value)} />
      <small>{t('Kết hợp lọc, giới hạn, sắp xếp, xóa trùng, làm sạch văn bản hoặc trích xuất email.',
        'Combine filters, limits, sorting, deduplication, text cleanup or email extraction.')}</small>
      {preview && <details>
        <summary>{t('Thử với dữ liệu mẫu', 'Test with sample rows')}</summary>
        <textarea aria-label={t('Dữ liệu mẫu', 'Sample rows')} rows={3} maxLength={1200} value={sample}
          onChange={e => change(e.target.value)} />
        <output>{output || t('Mô tả kỹ năng để xem trước kết quả.', 'Describe the skill to preview its output.')}</output>
      </details>}
      {previous && <small>{t('Các bộ kỹ năng và workflow đã lưu vẫn dùng phiên bản cũ.', 'Saved sets and existing workflows keep their copies.')}</small>}
      {error && <p role="alert">{systemCopy(error, vi)}</p>}
      <button disabled={!request.trim()} className="primary">{submit}</button>
    </form>
  )
}

export function SkillShelf({ work, rulesOnly = false, add, addPreset, planning = false, importFile }: {
  work: Workshop
  importFile?: () => void
  rulesOnly?: boolean
  add: (choice: Choice) => void
  addPreset?: (preset:Preset) => void
  planning?: boolean
}) {
  const { vi, t } = useLanguage()
  const [search, find] = useState('')
  const [tip, highlight] = useState<Tool>()
  const [creating, toggle] = useState(false)
  const [error, fail] = useState('')
  const {items} = usePresets()
  const saved = items.filter(item => item.skill && !(rulesOnly && modelSkill(item.skill)) &&
    clean(item.name).includes(clean(search.trim())))
  const options = available(work, rulesOnly)
  const hintFor = (item: Tool) => planning ? skillGuide(item, vi).summary : skillSummary(item, vi)
  const selected = work.run.session.skills ?? []
  const hint = planning
    ? t('Chọn kỹ năng cho agent. Factory sẽ kết nối chúng khi bạn gửi yêu cầu.',
      'Select skills for the next build. The factory connects them when you send your goal.')
    : t('Bấm hoặc kéo kỹ năng vào canvas. Bạn có thể nối dây sau.', 'Click or drag a skill onto the canvas. Connect it when you’re ready.')
  function group(title: string, items: Tool[]) {
    if (!items.length) return null
    return (
      <section key={title}>
        <h3>{groupLabel(title, vi)}</h3>
        {title === 'Intelligence' && <p className="ai-note">{aiNote(vi)}</p>}
        {title === 'Intelligence' && importFile && (
          <button type="button" className="light-button" aria-haspopup="dialog" onClick={importFile}>
            <FileText />{t('Nhập âm thanh hoặc tài liệu', 'Import audio or document')}
          </button>
        )}
        <div className="skill-tiles">
          {items.map(item => {
            const label = planning ? libraryName(item, vi) : pickName(item, vi)
            const picked = planning && selected.some(s => sameChoice(s, item))
            return (
              <div key={typeof item === 'string' ? item : item.name} className="skill-choice">
                <button
                  className="flow-library-item"
                  draggable={!planning}
                  aria-label={label}
                  aria-description={hintFor(item)}
                  aria-pressed={planning ? picked : undefined}
                  disabled={planning && !picked && selected.length >= skillLimit}
                  onPointerEnter={() => highlight(item)}
                  onFocus={() => highlight(item)}
                  onBlur={() => highlight(undefined)}
                  onPointerLeave={() => highlight(undefined)}
                  onDragStart={e => {
                    e.dataTransfer.setData('application/atomix', String(options.indexOf(item)))
                    e.dataTransfer.effectAllowed = 'copy'
                  }}
                  onClick={() => add(item)}
                >
                  <Glyph skill={glyphName(item)} />
                  <span>{label}</span>
                  {picked && <Check className="skill-tick" />}
                </button>
                {typeof item !== 'string' && (
                  <button className="forget-skill" aria-label={t('Xóa ' + label + ' khỏi thư viện', 'Remove ' + label + ' from library')}
                    title={t('Xóa khỏi thư viện. Các quy trình hiện tại vẫn giữ bản sao.', 'Remove from library. Existing workflows keep their copy.')}
                    onClick={() => {
                      try { work.forget(item); highlight(undefined) }
                      catch { fail(t('Không thể cập nhật thư viện trong trình duyệt này.', 'The library could not be updated in this browser.')) }
                    }}><Trash2 /></button>
                )}
              </div>
            )
          })}
        </div>
      </section>
    )
  }
  const groups = skillGroups(work.recipes, rulesOnly, search).map(({ name, items }) => group(name, items))
  return (
    <div className="skill-shelf">
      <div className="skill-controls">
        <label><Search /><input aria-label={t('Tìm kỹ năng', 'Find a skill')} placeholder={t('Tìm kỹ năng', 'Search skills')} type="search"
          value={search} onChange={e => find(e.target.value)} /></label>
        <button aria-label={t('Tạo kỹ năng', 'Create skill')} aria-expanded={creating} disabled={planning && selected.length >= skillLimit}
          onClick={() => { toggle(!creating); fail('') }}>
          {creating ? <X /> : <Plus />} {creating ? t('Đóng', 'Close') : t('Tạo', 'Create')}
        </button>
      </div>
      <div className="skill-list">
        {planning && work.skillSets.length > 0 && (
          <select className="skill-presets" aria-label={t('Mở bộ kỹ năng', 'Load skill set')} value="" onChange={event => {
            const set = work.skillSets.find(item => item.name === event.target.value)
            if (set) work.planSkills(set.skills)
          }}>
            <option value="" disabled>{t('Mở bộ đã lưu', 'Load saved set')}</option>
            {work.skillSets.map(set => <option key={set.name}>{set.name}</option>)}
          </select>
        )}
        {creating && (
          <SkillForm work={work} submit={t('Tạo và thêm', 'Create and add')} saved={recipe => {
            fail(''); toggle(false); find(''); highlight(undefined)
            if (!planning || !selected.some(item => sameChoice(item, recipe))) add(recipe)
          }} />
        )}
        {error && <p role="alert">{systemCopy(error, vi)}</p>}
        {addPreset && saved.length > 0 && <section>
          <h3>{t('Kỹ năng đã lưu','Saved skills')}</h3>
          <div className="skill-tiles">{saved.map(item =>
            <div className="skill-choice" key={item.id}>
              <button className="flow-library-item" aria-label={item.name} draggable
                onDragStart={event => {
                  event.dataTransfer.setData(presetMime, item.id)
                  event.dataTransfer.effectAllowed = 'copy'
                }} onClick={() => addPreset(item)}>
                <Glyph skill={item.skill!}/><span>{item.name}</span>
              </button>
            </div>)}</div>
        </section>}
        {groups.some(Boolean) ? groups : addPreset && saved.length ? null : <p>{t('Không tìm thấy kỹ năng phù hợp. Bạn có thể tạo kỹ năng mới.', 'No matches. Ask Factory to create a skill.')}</p>}
      </div>
      <div className="skill-explanation" role="status">{tip ? hintFor(tip) : hint}</div>
    </div>
  )
}
