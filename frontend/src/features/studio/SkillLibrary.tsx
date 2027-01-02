import { systemCopy } from './systemCopy'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { dismissDialog } from './factoryMotion'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronDown, ClipboardList, Copy,
  Layers, Lightbulb, MessageSquare, Plus, Search, SlidersHorizontal, Trash2, X,
} from 'lucide-react'
import { clean } from './composer'
import { type Choice } from './pipeline'
import { craftRecipe, recipePrompt, type Recipe } from './recipes'
import {
  glyphName, groupLabel, libraryName, pickName, sameChoice, skillFamily, skillGroups, skillLimit,
  type SkillSet, type Tool,
} from './skillCatalog'
import { Glyph, SkillForm } from './SkillShelf'
import { RegistryView, useRegistry, type PipSelection } from './assistant/RegistryView'
import { Pip } from './recorder/workspace/Pip'
import { guidePreview, paQueryEnabled } from './deployment'
import { skillGuide } from './skillGuides'
import type { Workshop } from './useWorkshop'
import { isAi } from './aiSkills'
import { useLanguage } from './language'
import { enterpriseEnabled } from './deployment'
import { EnterpriseSkills } from './EnterpriseSkills'
import { usePresets } from './usePresets'
import { modelNames, type Preset } from './skillPresets'
import { supplierBlocks } from './supplier/flow'
import { defaults } from './supplier/types'
import { SymbolIcon } from './supplier/SymbolIcon'
import { skillName } from './skillCatalog'
import { RagPreview } from './RagPreview'

type Props = {
  work: Workshop
  search: string
  clear: () => void
  openQuery: () => void
  startPip: (prompt: string) => Promise<void>
}
type View = { type: 'new' } | { type: 'detail'; item: Tool } | { type: 'set'; set?: SkillSet; skills: Choice[] }

function Tile({ icon, title, family, detail, onClick, skill }: {
  skill?: string
  icon: ReactNode; title: string; family?: string; detail: string; onClick: () => void
}) {
  return (
    <button className="choose-tool" data-skill={skill} aria-label={title} aria-description={detail} onClick={onClick}>
      <span className="tile-head"><span className="tool-glyph">{icon}</span>
        {family && <small>{family}</small>}<ArrowUpRight /></span>
      <strong>{title}</strong><span className="tool-detail">{detail}</span>
    </button>
  )
}

function Detail({ item, work, saved, openQuery, addToSet, remove }: Pick<Props, 'work' | 'openQuery'> & {
  item: Tool
  saved: () => void
  addToSet: (choice: Tool) => void
  remove: (item: Recipe) => void
}) {
  const { vi, t } = useLanguage()
  const recipe = typeof item === 'string' ? undefined : item
  const { title, summary, explanation } = skillGuide(item, vi)
  const copyName = (original: string) => vi ? 'Bản sao ' + original.slice(0, 40) : original.slice(0, 43) + ' copy'
  const [name, rename] = useState(recipe?.name ?? copyName(title))
  const [request, edit] = useState(recipe ? recipePrompt(recipe) : '')
  const [error, warn] = useState('')
  const base = typeof item === 'string' ? item : recipe?.base
  function submit(copy: boolean) {
    try {
      const target = copy && name.trim() === recipe?.name ? copyName(name.trim()) : name.trim()
      if (!target) throw Error(t('Nhập tên kỹ năng.', 'Enter a skill name.'))
      const steps = request.trim() ? craftRecipe(request, target).steps : []
      work.saveRecipe({ name: target, steps, base }, copy ? undefined : recipe)
      saved()
    } catch (e) { warn((e as Error).message) }
  }
  return (
    <>
      <p className="skill-purpose">{summary}</p>
      <section className="skill-explainer">
        <h3><Lightbulb aria-hidden="true" />{t('Cách sử dụng', 'How it works')}</h3>
        <p>{explanation}</p>
        {isAi(base) && base !== 'vnSocial' && <small>{base === 'smartbotReply' || base === 'smartbotNotify'
          ? t('Tin nhắn chỉ là bản nháp. Messaging không gửi tin thật.', 'Messaging only creates a draft. No message is sent.')
          : t('Bạn đang xem ví dụ với dữ liệu mẫu.', 'This preview uses sample data.')}</small>}
      </section>
      {item === 'smartbotRag' && <RagPreview policies={work.bank?.policies} />}
      <div className="skill-actions skill-start">
        <button className="primary" onClick={() => { work.planSkills([item]); openQuery() }}>
          {t('Dùng kỹ năng này', 'Use this skill')} <ArrowRight />
        </button>
        <button onClick={() => addToSet(item)}><Layers /> {t('Thêm vào bộ kỹ năng', 'Add to skill set')}</button>
      </div>
      <details className="skill-customize">
        <summary><SlidersHorizontal />{t('Tùy chỉnh kỹ năng', 'Customize this skill')}<ChevronDown /></summary>
        <form className="skill-maker skill-adjust" onSubmit={e => { e.preventDefault(); submit(!recipe) }}>
          <label htmlFor="skill-name">{t('Tên kỹ năng', 'Skill name')}</label>
          <input id="skill-name" value={name} onChange={e => rename(e.target.value)} maxLength={48} />
          <label htmlFor="edit-skill">{t('Bạn muốn agent làm gì thêm?', 'What else should your agent do?')}</label>
          <textarea id="edit-skill" rows={2} maxLength={420} value={request} onChange={e => edit(e.target.value)}
            placeholder={t('Xóa trùng, lấy 5 dòng', 'Remove duplicates, then limit to 5')} />
          <small>{!recipe
            ? t('Các thay đổi chỉ áp dụng cho bản sao. Để trống nếu bạn muốn giữ nguyên cách hoạt động.', 'Your changes apply only to the copy. Leave this blank to keep the original behavior.')
            : t('Các bộ kỹ năng và quy trình đã lưu vẫn dùng phiên bản cũ.', 'Saved skill sets and workflows keep their current version.')}</small>
          {error && <p role="alert">{systemCopy(error, vi)}</p>}
          <div className="skill-actions">
            {recipe && <button type="button" className="delete-skill" aria-label={t('Xóa kỹ năng', 'Delete skill')} onClick={() => remove(recipe)}><Trash2 /></button>}
            <button type="button" onClick={() => submit(true)}><Copy /> {t('Tạo bản sao', 'Create a copy')}</button>
            {recipe && <button className="primary" disabled={!request.trim() && !base}>{t('Lưu thay đổi', 'Save changes')}</button>}
          </div>
        </form>
      </details>
    </>
  )
}

function SetEditor({ work, set: existing, initial, saved, openQuery, remove }: {
  work: Workshop; set?: SkillSet; initial: Choice[]; saved: () => void; openQuery: () => void; remove: (set: SkillSet) => void
}) {
  const { vi, t } = useLanguage()
  const [set, choose] = useState(existing)
  const [name, rename] = useState(existing?.name ?? '')
  const [selection, select] = useState(initial)
  const [search, find] = useState('')
  const [error, warn] = useState('')
  function toggle(item: Choice) {
    const rest = selection.filter(other => !sameChoice(item, other))
    select(rest.length === selection.length ? [...rest, item] : rest)
  }
  function move(index: number, by: number) {
    const next = selection.slice()
    next.splice(index + by, 0, ...next.splice(index, 1))
    select(next)
  }
  const options = skillGroups(work.recipes, false, search).flatMap(g => g.items)
  const adding = !existing && initial.length === 1 && work.skillSets.length > 0
  function chooseSet(target?: SkillSet) {
    choose(target)
    rename(target?.name ?? '')
    const current = target?.skills ?? []
    select([...current, ...initial.filter(item => !current.some(other => sameChoice(item, other)))])
    warn('')
  }
  return (
    <div className="skill-set">
      {adding && <label className="set-destination">{t('Chọn bộ kỹ năng', 'Choose a skill set')}
        <select value={set?.name ?? ''} onChange={e => chooseSet(work.skillSets.find(s => s.name === e.target.value))}>
          <option value="">{t('Tạo bộ mới', 'Create a new set')}</option>
          {work.skillSets.map(s => <option key={s.name} value={s.name} disabled={s.skills.length >= skillLimit && !s.skills.some(item => sameChoice(item, initial[0]))}>
            {s.name}
          </option>)}
        </select>
      </label>}
      <input aria-label={t('Tên bộ kỹ năng', 'Set name')} maxLength={48} placeholder={t('Tên bộ kỹ năng', 'Set name')} value={name} onChange={e => rename(e.target.value)} />
      <div className="set-heading">{t('Kỹ năng đã chọn', 'Selected skills')} <span>{selection.length} / {skillLimit}</span></div>
      {selection.length ? <ol>{selection.map((item, i) => {
        const title = libraryName(item, vi)
        return <li key={i}>
          <Glyph skill={glyphName(item)} /><span>{title}</span>
          <button aria-label={t('Đưa ' + title + ' lên', 'Move ' + title + ' up')} disabled={!i} onClick={() => move(i, -1)}><ArrowUp /></button>
          <button aria-label={t('Đưa ' + title + ' xuống', 'Move ' + title + ' down')} disabled={i === selection.length - 1} onClick={() => move(i, 1)}><ArrowDown /></button>
          <button aria-label={t('Bỏ ' + title + ' khỏi bộ', 'Remove ' + title + ' from set')} onClick={() => toggle(item)}><X /></button>
        </li>
      })}</ol> : <p>{t('Chọn kỹ năng bên dưới. Bạn có thể đổi thứ tự trước khi lưu.', 'Choose skills below. You can reorder them before saving.')}</p>}
      <label className="set-search"><Search />
        <input type="search" aria-label={t('Tìm kỹ năng cho bộ', 'Find skills for set')} value={search} placeholder={t('Tìm kỹ năng', 'Search skills')} onChange={e => find(e.target.value)} />
      </label>
      <div className="set-choices">{options.map((item, i) => {
        const picked = selection.some(other => sameChoice(item, other))
        const title = libraryName(item, vi)
        return <button key={i} aria-pressed={picked} aria-label={title} onClick={() => toggle(item)}
          disabled={!picked && selection.length >= skillLimit}>
          <Glyph skill={glyphName(item)} /><span>{title}</span>{picked && <Check />}
        </button>
      })}{!options.length && <p>{t('Không tìm thấy kỹ năng.', 'No matching skills.')}</p>}</div>
      {error && <p role="alert">{systemCopy(error, vi)}</p>}
      <div className="skill-actions">
        {existing && <button aria-label={t('Xóa bộ kỹ năng', 'Delete set')} className="delete-skill" onClick={() => remove(existing)}><Trash2 /></button>}
        <button disabled={!selection.length} onClick={() => { work.planSkills(selection); openQuery() }}>
          <MessageSquare /> {t('Dùng trong Query', 'Use in Query')}
        </button>
        <button className="primary" disabled={!selection.length || !name.trim()} onClick={() => {
          try { work.saveSet({ name: name.trim(), skills: selection }, set); saved() }
          catch (e) { warn((e as Error).message) }
        }}>{set ? t('Cập nhật bộ', 'Update set') : t('Lưu bộ', 'Save set')}</button>
      </div>
    </div>
  )
}

function LibraryDialog({ title, dismiss, children, item }: {
  title: string
  item?: Tool
  dismiss: () => void
  children: ReactNode
}) {
  const { vi, t } = useLanguage()
  const key = item && glyphName(item)
  const family = typeof item === 'object' ? t('Kỹ năng tùy chỉnh', 'Custom skill')
    : isAi(key) ? skillFamily(key, vi) : t('Kỹ năng có sẵn', 'Built-in skill')
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dismissDialog(dialog.current, dismiss)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  return (
    <dialog ref={dialog} aria-label={title} className={item ? 'library-dialog skill-detail' : 'library-dialog'} onKeyDown={e => e.stopPropagation()}
      onCancel={e => { e.preventDefault(); close() }}>
      <div className="row">
        {key && <span className="tool-glyph"><Glyph skill={key} /></span>}
        <div className="library-heading">
          {key && <small>{family}</small>}
          <h2>{title}</h2>
        </div>
        <button className="icon" aria-label={t('Đóng hộp thoại', 'Close dialog')} onClick={close}><X /></button>
      </div>
      {children}
    </dialog>
  )
}

export function SkillLibrary({ work, openQuery, search, clear, startPip }: Props) {
  const { vi, t } = useLanguage()
  const [group, filter] = useState('All')
  const [view, setView] = useState<View>()
  const [removing, remove] = useState<Recipe | SkillSet>()
  const [error, warn] = useState('')
  const {items:presets, remove:removePreset} = usePresets()
  const [opened, inspect] = useState<Preset>()
  const [deleting, confirm] = useState(false)
  const [pending, wait] = useState(false)
  const groups = skillGroups(work.recipes, false, search)
  const categories = groups.map(g => g.name)
  const query = clean(search.trim())
  function presetLabel(item:Preset) {
    if (item.tracker) return supplierBlocks(defaults,t)[item.tracker].title
    return skillName(item.skill!,vi)
  }
  const preferred = (item:Preset) => item.profile && item.profile.model !== 'auto' ? modelNames[item.profile.model] : ''
  const savedItems = group === 'All' || group === 'Saved' ? presets.filter(item =>
    clean([item.name,presetLabel(item),preferred(item)].join(' ')).includes(query)) : []
  const liveRegistry = paQueryEnabled && !guidePreview
  const registry = useRegistry(liveRegistry,query)
  const [selection, select] = useState<PipSelection>({family:'business'})
  const browser = useRef<HTMLDivElement>(null)
  function chooseGroup(name: string) {
    filter(name)
    browser.current?.scrollTo({top:0})
  }
  function browsePip(next: PipSelection) {
    select(next)
    if (group === 'Pip') return
    chooseGroup('Pip')
    requestAnimationFrame(() => {
      const active = browser.current?.querySelector<HTMLElement>('.pip-task-toggle[aria-expanded=true]')
      active?.focus({preventScroll:true})
      active?.scrollIntoView({block:'nearest'})
    })
  }
  const showPip = liveRegistry && (group === 'All' || group === 'Pip')
  const pipContent = showPip && (!registry.items || Object.values(registry.items).some(items => items.length))
  const sets = group === 'All' ? work.skillSets.filter(set =>
    clean([set.name, ...set.skills.flatMap(item => [pickName(item, vi), libraryName(item, vi)])].join(' ')).includes(query)) : []
  const visible = groups.filter(g => g.items.length && (group === 'All' || group === g.name))
  function renderGroup(name: string) {
    const items = visible.find(g => g.name === name)?.items
    if (!items) return null
    return (
      <section key={name} data-group={name} aria-label={groupLabel(name, vi)}>
        <h3>{groupLabel(name, vi)} <span>{items.length}</span></h3>
        <div className="tool-options">
          {items.map((item, i) => {
            const guide = skillGuide(item, vi)
            const detail = typeof item === 'string' || item.base ? guide.summary : guide.explanation
            return <Tile key={i} title={guide.title} detail={detail} skill={typeof item === 'string' ? item : 'custom'}
              icon={<Glyph skill={glyphName(item)} />} onClick={() => setView({ type: 'detail', item })} />
          })}
        </div>
      </section>
    )
  }
  const close = () => { setView(undefined); remove(undefined); warn(''); inspect(undefined); confirm(false) }
  function saved() { close(); clear(); filter('All') }
  function createSet(item?: Tool) { setView({ type: 'set', skills: item ? [item] : [] }) }
  function confirmDelete(item: Recipe | SkillSet) {
    try {
      if ('skills' in item) work.saveSet(undefined, item)
      else work.forget(item)
      close()
    } catch (e) { warn((e as Error).message) }
  }
  return (
    <section className="workspace skill-library" aria-label={t('Kỹ năng và công cụ', 'Skills/Tools workspace')}>
      <div className="work-tools">
        <h2>{t('Kỹ năng và công cụ', 'Skills & tools')}</h2>
        <button className="primary" onClick={() => setView({ type: 'new' })}><Plus /> {t('Tạo kỹ năng', 'Create skill')}</button>
        <button className="new-set" onClick={() => createSet()}><Layers /> {t('Tạo bộ kỹ năng', 'Create skill set')}</button>
      </div>
      <div ref={browser} className="skill-browser work-scroll">
        <div className="skill-categories" role="group" aria-label={t('Danh mục kỹ năng', 'Skill categories')}>
          {['All', ...(presets.length || group==='Saved' ? ['Saved'] : []), ...(liveRegistry ? ['Pip'] : []), ...categories].map(label => label === 'Pip' ? (
            <button key={label} className="pip-category" aria-pressed={group==='Pip'} onClick={() => chooseGroup('Pip')}
              aria-label="Pip · Factory" data-short="Pip"><Pip motion="idle"/><span>Pip · Factory</span></button>
          ) : (
            <button key={label} aria-pressed={label === group} onClick={() => chooseGroup(label)}
              aria-label={groupLabel(label, vi)}
              data-short={label === 'Intelligence' ? 'AI' : label === 'Sources' && vi ? 'Nguồn' : groupLabel(label, vi)}>
              <span>{groupLabel(label, vi)}</span>
            </button>
          ))}
        </div>
        {savedItems.length > 0 && <section data-group="Saved">
          <h3>{t('Kỹ năng đã lưu','Saved skills')} <span>{savedItems.length}</span></h3>
          <div className="tool-options">
            {savedItems.map(item => <Tile key={item.id} title={item.name}
              detail={[presetLabel(item),preferred(item) || (item.tracker ? 'Supplier Status Tracker' : 'Canvas')].join(' · ')}
              icon={item.tracker ? <SymbolIcon id={item.tracker}/> : <Glyph skill={item.skill!}/>}
              skill={item.skill ?? item.tracker} onClick={() => inspect(item)}/>)}
          </div>
        </section>}
        {showPip && <RegistryView
          registry={registry} query={query} selection={group==='Pip' ? selection : undefined} select={browsePip}
          startPip={startPip} detail={item => setView({type:'detail',item})}/>}
        {enterpriseEnabled && group==='All' && <EnterpriseSkills filter={search} policies={work.bank?.policies}/>}
        {sets.length > 0 && <section aria-label={t('Bộ kỹ năng đã lưu', 'Saved skill sets')}>
          <h3>{t('Bộ kỹ năng', 'Skill sets')} <span>{sets.length}</span></h3>
          <div className="tool-options">
            {sets.map(set => <Tile key={set.name} title={set.name} icon={<ClipboardList />}
              family={set.skills.length + t(' kỹ năng', ' skills')} detail={set.skills.map(item => libraryName(item, vi)).join(' → ')}
              onClick={() => setView({ type: 'set', set, skills: set.skills })} />)}
          </div>
        </section>}
        {group !== 'Pip' && !visible.length && !savedItems.length && !sets.length && !pipContent && <p role="status">{t('Không tìm thấy kỹ năng. Thử tên hoặc danh mục khác.', 'No matching skills. Try another name or category.')}</p>}
        {categories.map(renderGroup)}
      </div>
      {opened && <LibraryDialog title={opened.name} dismiss={close}>
        <section className="skill-explainer preset-detail">
          <h3>{presetLabel(opened)}</h3>
          {opened.profile && <p>{preferred(opened) || t('Theo cài đặt workspace','Workspace default')}</p>}
          {opened.profile?.prompt && <p>{opened.profile.prompt}</p>}
          {opened.channel && <p>{opened.channel}</p>}
          {opened.value && !opened.value.startsWith('@') && <p>{opened.value}</p>}
          {opened.filters && <p>{supplierBlocks({...defaults,...opened.filters},t).filter.detail}</p>}
          {opened.reminder && <p>{supplierBlocks({...defaults,...opened.reminder},t).gmail.subtitle}</p>}
        </section>
        <p>{opened.tracker ? t('Mở Supplier Status Tracker, chọn Thêm kỹ năng rồi chọn kỹ năng này để dùng lại.',
          'Open Supplier Status Tracker and choose this skill under Add skill.')
          : t('Mở Canvas và kéo kỹ năng từ Thêm kỹ năng vào quy trình. Các kết nối sẽ do bạn chọn.',
          'Open Add skill on Canvas and drag this skill into your workflow. Choose the connections there.')}</p>
        {deleting && <p>{t('Xóa khỏi thư viện? Các workflow hiện có vẫn giữ bản riêng.',
          'Remove from the library? Existing workflows keep their copies.')}</p>}
        {error && <p role="alert">{error}</p>}
        <div className="skill-actions">
          <button disabled={pending} onClick={async () => {
            if (!deleting) return confirm(true)
            wait(true)
            try {
              await removePreset(opened)
              if (presets.length === 1) filter('All')
              close()
            } catch (e) { warn((e as Error).message) }
            finally { wait(false) }
          }}><Trash2/>{deleting?t('Xác nhận xóa','Confirm removal'):t('Xóa khỏi thư viện','Remove from library')}</button>
          <button className="primary" disabled={pending} onClick={close}>{deleting?t('Hủy','Cancel'):t('Xong','Done')}</button>
        </div>
      </LibraryDialog>}
      {view?.type === 'new' && <LibraryDialog title={t('Tạo kỹ năng', 'Create skill')} dismiss={close}>
        <SkillForm work={work} preview submit={t('Lưu kỹ năng', 'Save skill')} saved={saved} />
      </LibraryDialog>}
      {view?.type === 'detail' && <LibraryDialog title={skillGuide(view.item, vi).title} item={view.item} dismiss={close}>
        <Detail item={view.item} work={work} saved={saved} openQuery={openQuery}
          addToSet={createSet} remove={remove} />
      </LibraryDialog>}
      {view?.type === 'set' && <LibraryDialog title={view.set ? t('Chỉnh sửa bộ kỹ năng', 'Edit skill set')
        : view.skills.length ? t('Thêm vào bộ kỹ năng', 'Add to skill set') : t('Tạo bộ kỹ năng', 'Create skill set')} dismiss={close}>
        <SetEditor work={work} initial={view.skills} set={view.set} saved={saved} openQuery={openQuery} remove={remove} />
      </LibraryDialog>}
      {removing && <LibraryDialog title={'skills' in removing ? t('Xóa bộ kỹ năng', 'Delete set') : t('Xóa kỹ năng', 'Delete skill')}
        dismiss={() => { remove(undefined); warn('') }}>
        <p>{t('Xóa “' + removing.name + '” khỏi thư viện? Các quy trình và bộ đã lưu vẫn giữ bản sao.',
          'Remove “' + removing.name + '” from the library? Workflows and other saved sets keep their copies.')}</p>
        {error && <p role="alert">{systemCopy(error, vi)}</p>}
        <div className="skill-actions">
          <button onClick={() => { remove(undefined); warn('') }}>{t('Hủy', 'Cancel')}</button>
          <button className="primary confirm-delete" onClick={() => confirmDelete(removing)}>{t('Xóa', 'Delete')}</button>
        </div>
      </LibraryDialog>}
    </section>
  )
}
