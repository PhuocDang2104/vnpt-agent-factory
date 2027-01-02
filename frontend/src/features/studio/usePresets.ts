import { useMemo, useSyncExternalStore } from 'react'
import { scoped } from './employee'
import { account, equal } from './shared'
import { useLanguage } from './language'
import { validPreset, type Preset, type PresetData } from './skillPresets'
import { upgradeProfile } from './skillTasks'

const key = scoped('atoms.skill-presets.v1')
const changed = 'atoms:presets'
function subscribe(refresh: () => void) {
  if (account) return account.subscribe(refresh)
  window.addEventListener(changed, refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener(changed, refresh)
    window.removeEventListener('storage', refresh)
  }
}
function snapshot() {
  if (account) return account.read<Preset[]>('presets')
  try { return localStorage.getItem(key) } catch { return null }
}
function parse(raw: ReturnType<typeof snapshot>): Preset[] {
  try {
    const items = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(items) ? items.map((item:Preset)=>item?.profile ?
      {...item,profile:upgradeProfile(item.skill,item.value,item.profile)} : item).filter(validPreset) : []
  } catch { return [] }
}
export function usePresets() {
  const {t} = useLanguage()
  const raw = useSyncExternalStore(subscribe, snapshot)
  const items = useMemo(() => parse(raw), [raw])
  async function write(next: Preset[]) {
    if (!equal(snapshot(),raw)) throw Error(t('Thư viện vừa thay đổi. Hãy thử lại.', 'Library changed. Try again.'))
    const message = t('Không thể lưu. Kiểm tra kết nối rồi thử lại.', 'Could not save. Check your connection and retry.')
    if (account) {
      if (!await account.write({presets: next})) throw Error(message)
    } else {
      try { localStorage.setItem(key, JSON.stringify(next)) } catch { throw Error(message) }
      window.dispatchEvent(new Event(changed))
    }
  }
  async function save(name: string, data: PresetData) {
    const item = {...structuredClone(data), name:name.trim(), id:crypto.randomUUID()}
    if (!validPreset(item)) throw Error(t('Kiểm tra tên và cài đặt kỹ năng.', 'Check the skill name and settings.'))
    if (items.some(p => p.name.toLowerCase() === item.name.toLowerCase()))
      throw Error(t('Tên này đã được dùng. Chọn tên khác.', 'A saved skill already uses this name.'))
    if (items.length >= 100) throw Error(t('Thư viện đã có 100 kỹ năng đã lưu.', 'Your library already has 100 saved skills.'))
    await write([item,...items])
  }
  return {items, save, remove:(item:Preset) => write(items.filter(p => p.id !== item.id))}
}
