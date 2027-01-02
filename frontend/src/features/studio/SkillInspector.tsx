import { useState, type ReactNode } from 'react'
import { ArrowDownLeft, ArrowUpRight, BookmarkPlus, Check, ChevronDown, Cpu, Link2Off, TextCursorInput } from 'lucide-react'
import { useLanguage } from './language'
import { modelNames, modelOptions, type PresetData, type SkillProfile } from './skillPresets'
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
  const {t} = useLanguage()
  const {title,description,icon,data,apply,disabled,close,children} = props
  const {save} = usePresets()
  const [name,rename] = useState(title.slice(0,48))
  const [saving,setSaving] = useState(false)
  const [status,show] = useState<'idle'|'name'|'saved'>('idle')
  const [error,warn] = useState('')
  const [edit,setEdit] = useState<SkillProfile>()
  const models = modelOptions(data.skill)
  const profile = edit ?? data.profile ?? {model:'auto',prompt:''}
  const speech = data.skill === 'tts' || data.skill === 'stt'
  const provider = profile.model === 'auto' ? '' : profile.model.startsWith('qwen-')
    ? 'Qwen' : profile.model === 'kimi-pro' ? 'Moonshot AI' : 'NVIDIA'
  const promptHint = data.skill === 'stt'
    ? t('Giữ nguyên mã sản phẩm và tách lời từng người.', 'Preserve product codes and separate speakers.')
    : data.skill === 'tts'
      ? t('Đọc chậm và ngắt giữa các mục.', 'Speak slowly and pause between items.')
      : t('Nêu yêu cầu về dữ liệu, định dạng và ngoại lệ…', 'Specify what to return, the format and any exceptions…')
  function change(patch:Partial<SkillProfile>) {
    setEdit({...profile,...patch})
    if (status === 'saved') show('idle')
  }
  return <section className="skill-inspector">
    <div className="skill-title"><span className="tool-glyph">{icon}</span><h2>{title}</h2>{close}</div>
    <p>{description}</p>
    <Ports {...props}/>
    {models.length > 0 && <div className="skill-inference">
      <label><strong><TextCursorInput/>{speech ? t('Hướng dẫn giọng nói','Voice instructions') : 'Prompt'}</strong>
        <textarea aria-label={speech ? t('Hướng dẫn giọng nói','Voice instructions') : 'Prompt'}
          placeholder={promptHint} rows={3} value={profile.prompt} maxLength={2000}
          disabled={disabled || saving} onChange={e => change({prompt:e.target.value})}/>
      </label>
      <label><strong><Cpu/>{t('Mô hình ưu tiên','Preferred model')}
        {provider && <span className="skill-vendor">{provider}</span>}</strong>
        <span className="skill-select">
          <select disabled={disabled || saving} value={profile.model} aria-label={t('Mô hình ưu tiên','Preferred model')}
            onChange={e => change({model:e.target.value as SkillProfile['model']})}>
            <option value="auto">{t('Theo cài đặt workspace','Workspace default')}</option>
            {models.map(key => <option value={key} key={key}>{modelNames[key]}</option>)}
          </select><ChevronDown/>
        </span>
      </label>
      <small>{t('Lưu cùng bản thiết kế. Bản xem thử dùng dữ liệu mẫu. Máy chủ quyết định mô hình khi chạy.',
        'Saved with the design. Previews use sample data. The server controls the runtime model.')}</small>
      {edit && <div className="skill-inline-actions">
        <button disabled={saving} onClick={() => setEdit(undefined)}>{t('Hủy','Cancel')}</button>
        <button className="primary" disabled={disabled || saving} onClick={() => {
          apply(edit)
          setEdit(undefined)
        }}><Check/>{t('Áp dụng cho bước','Apply to node')}</button>
      </div>}
    </div>}
    {children && <div className="skill-settings">{children}</div>}
    <div className="skill-pin">
      {status !== 'name' ? <button className="skill-bookmark" disabled={disabled} onClick={() => {
        show('name')
        warn('')
      }}><BookmarkPlus/>{t('Lưu vào thư viện','Save to library')}</button> :
        <form onSubmit={async event => {
          event.preventDefault()
          if (saving || disabled) return
          setSaving(true)
          warn('')
          try {
            await save(name, edit ? {...data, profile:edit} : data)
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
            <button className="primary" disabled={disabled || saving || !name.trim()} type="submit">
              {saving ? t('Đang lưu…','Saving…') : t('Lưu kỹ năng','Save skill')}
            </button>
          </div>
        </form>}
      {status === 'saved' && <small role="status"><Check/>{t('Đã lưu trong Kỹ năng và công cụ','Saved in Skills & tools')}</small>}
    </div>
  </section>
}
