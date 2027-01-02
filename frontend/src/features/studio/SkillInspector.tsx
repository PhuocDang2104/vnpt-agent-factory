import { useState, type ReactNode } from 'react'
import { ArrowDownLeft, ArrowUpRight, BookmarkPlus, Pencil, RotateCcw, Calculator, Check, ChevronDown, Cpu, Link2Off, TextCursorInput } from 'lucide-react'
import { useLanguage } from './language'
import { modelNames, modelOptions, type PresetData, type SkillProfile } from './skillPresets'
import { activeProfile, skillTask, labels } from './skillTasks'
import { scoringRule } from './scoreRules'
import { recorderEnabled } from './deployment'
import { usePresets } from './usePresets'
import './skill-inspector.css'

type Link = { id: string; source: string; target: string }
type Props = {
  id: string
  title: string
  description: string
  icon: ReactNode
  edges: Link[]
  label: (id: string) => string
  source: boolean
  terminal: boolean
  disabled: boolean
  data: PresetData
  disconnect?: (id:string) => void
  apply: (profile: SkillProfile) => void
  close?: ReactNode
  children?: ReactNode
}

function Ports({id, edges, label, source, terminal, disabled, disconnect}: Props) {
  const {t} = useLanguage()
  return <div className="skill-ports">
    {(['in','out'] as const).map(dir => {
      const input = dir === 'in'
      const links = edges.filter(e => (input ? e.target : e.source) === id)
      const heading = input ? t('Đầu vào','Input') : t('Đầu ra','Output')
      const empty = input && source ? t('Nguồn dữ liệu','Data source') : !input && terminal
        ? t('Kết quả cuối','Final result') : t('Chưa kết nối','Unconnected')
      const unlink = input ? t('Ngắt kết nối đầu vào','Disconnect input') : t('Ngắt kết nối đầu ra','Disconnect output')
      return <section key={dir} data-port={dir} aria-label={heading}>
        <strong>{input ? <ArrowDownLeft/> : <ArrowUpRight/>}{heading}<small>{links.length}</small></strong>
        {!links.length && <span>{empty}</span>}
        {links.map(e => {
          const name = label(input ? e.source : e.target)
          return disconnect ? <button key={e.id} type="button" aria-label={unlink + ' · ' + name} title={unlink}
            disabled={disabled} onClick={() => disconnect(e.id)}>{name}<Link2Off/></button> : <span key={e.id}>{name}</span>
        })}
      </section>
    })}
  </div>
}

export function SkillInspector(props: Props) {
  const {t,vi} = useLanguage()
  const {title,description,icon,data,apply,disabled,close,children} = props
  const {save} = usePresets()
  const [name,rename] = useState(title.slice(0,48))
  const [saving,setSaving] = useState(false)
  const [status,show] = useState<'idle'|'name'|'saved'>('idle')
  const [error,warn] = useState('')
  const [editing,openEditor] = useState(false)
  const [edit,setEdit] = useState<SkillProfile>()
  const task=skillTask(data.skill,data.value)
  const formula=data.skill==='merge' ? scoringRule(data.value,vi) : undefined
  const models = modelOptions(data.skill,data.value)
  const profile = edit ?? activeProfile(data.skill,data.value,data.profile)
  const live = recorderEnabled && task?.analysis
  const promptTitle=data.skill==='tts'||data.skill==='stt'?t('Hướng dẫn giọng nói','Voice instructions'):'Prompt'
  const invalid=!!edit && !edit.prompt.trim()
  function change(patch:Partial<SkillProfile>) {
    if(profile)setEdit({...profile,...patch})
    if (status === 'saved') show('idle')
  }
  return <section className="skill-inspector">
    <div className="skill-title"><span className="tool-glyph">{icon}</span><h2>{title}</h2>{close}</div>
    <p>{description}</p>
    <Ports {...props}/>
    {formula && <section className="skill-formula">
      <strong><Calculator/>{formula.title}</strong>
      <code>{formula.formula}</code>
      <span>{formula.detail}</span><b>{formula.example}</b>
    </section>}
    {task && profile && <div className="skill-inference">
      <div className="skill-prompt">
        <strong><TextCursorInput/>{promptTitle}
          {editing ? <button disabled={saving || disabled} onClick={()=>change({prompt:task.prompt})}>
            <RotateCcw/>{t('Mặc định','Reset')}</button>
            : <button disabled={disabled} onClick={()=>{change({});openEditor(true)}}><Pencil/>{t('Sửa','Edit')}</button>}
        </strong>
        {editing ? <textarea autoFocus aria-label={promptTitle} rows={5} maxLength={2000}
          value={profile.prompt} disabled={disabled || saving} onChange={e=>change({prompt:e.target.value})}/>
          : <textarea className="skill-prompt-copy" rows={4} readOnly aria-label={promptTitle} value={profile.prompt}/>}
        {invalid && <small role="alert">{t('Nhập prompt hoặc đặt lại mặc định.','Enter a prompt or reset to the default.')}</small>}
      </div>
      <label><strong><Cpu/>{t('Mô hình ưu tiên','Preferred model')}
        <span className="skill-vendor">{labels[task.kind][vi?1:0]}</span></strong>
        <span className="skill-select">
          <select disabled={disabled || saving} value={profile.model} aria-label={t('Mô hình ưu tiên','Preferred model')}
            onChange={e => change({model:e.target.value as SkillProfile['model']})}>
            <option value="auto">{live ? 'Auto · '+modelNames[models[0]] : t('Theo cài đặt workspace','Workspace default')}</option>
            {models.map(key => <option value={key} key={key}>{modelNames[key]}</option>)}
          </select><ChevronDown/>
        </span>
      </label>
      <small>{live ? (formula ? t('AI giải thích kết quả. Công thức cố định quyết định điểm.','AI explains the result. The formula determines the score.')
        : t('Khi chạy, model phân tích từng bản ghi mẫu.','The model analyzes sample records when you run the workflow.'))
        : t('Lưu cùng thiết kế. Bản xem thử dùng dữ liệu mẫu.','Saved with the design. This step uses a sample preview.')}</small>
      {edit && <div className="skill-inline-actions">
        <button disabled={saving} onClick={() => {setEdit(undefined);openEditor(false)}}>{t('Hủy','Cancel')}</button>
        <button className="primary" disabled={disabled || saving || invalid} onClick={() => {
          apply({...edit,prompt:edit.prompt.trim()})
          setEdit(undefined)
          openEditor(false)
        }}><Check/>{t('Áp dụng cho bước','Apply to node')}</button>
      </div>}
    </div>}
    {children && <div className="skill-settings">{children}</div>}
    <div className="skill-pin">
      {status !== 'name' ? <button className="skill-bookmark" disabled={disabled || invalid} onClick={() => {
        show('name')
        warn('')
      }}><BookmarkPlus/>{t('Lưu vào thư viện','Save to library')}</button> :
        <form onSubmit={async event => {
          event.preventDefault()
          if (saving || disabled || invalid) return
          setSaving(true)
          warn('')
          try {
            await save(name, profile ? {...data, profile:{...profile,prompt:profile.prompt.trim()}} : data)
            show('saved')
          } catch (e) { warn((e as Error).message) }
          finally { setSaving(false) }
        }}>
          <label>{t('Tên kỹ năng','Skill name')}
            <input autoFocus value={name} required maxLength={48} onChange={e => rename(e.target.value)} disabled={saving}/>
          </label>
          <small>{t('Chỉ lưu cấu hình. Khi dùng lại, bạn chọn nguồn và kết nối mới.',
            'Save the settings only. Choose new inputs and connections when you reuse this skill.')}</small>
          {error && <p role="alert">{error}</p>}
          <div className="skill-inline-actions">
            <button type="button" disabled={saving} onClick={() => show('idle')}>{t('Hủy','Cancel')}</button>
            <button className="primary" disabled={disabled || saving || invalid || !name.trim()} type="submit">
              {saving ? t('Đang lưu…','Saving…') : t('Lưu kỹ năng','Save skill')}
            </button>
          </div>
        </form>}
      {status === 'saved' && <small role="status"><Check/>{t('Đã lưu trong Kỹ năng và công cụ','Saved in Skills & tools')}</small>}
    </div>
  </section>
}
