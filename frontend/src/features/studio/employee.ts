import { privateWorkspace } from './deployment'

// Tab selection partitions local demo data. Nothing in the demo grants bank access.
export const staff = {
  procurement: { id: 'HK-MT-021', username: 'evelyn.chan@spd.example', name: 'Evelyn Chan', initials: 'EC',
    vi: 'Chuyên viên vay mua nhà', en: 'Mortgage Specialist' },
  atm: { id: 'ATM-021', username: 'linh.nn@spd.example', name: 'Nguyễn Ngọc Linh', initials: 'NL',
    vi: 'Vận hành ATM', en: 'ATM operations' },
  compliance: { id: 'CMP-008', username: 'vy.lt@spd.example', name: 'Lê Thanh Vy', initials: 'TV',
    vi: 'Giám sát tuân thủ', en: 'Compliance monitoring' },
}
export type StaffRole = keyof typeof staff
export const roles = Object.keys(staff) as StaffRole[]
export const employee = staff.procurement.username
// Preserve sessions issued before the SPD Bank demo was published.
const previousAccounts = {procurement:'an.tm@acb.example',atm:'linh.nn@acb.example',compliance:'vy.lt@acb.example'}
export const roleFor = (user: string | null) => roles.find(role =>
  !privateWorkspace && (staff[role].username === user || previousAccounts[role] === user))
export const sessionKey = 'atomix.demo.session'
export const suggestionsKey = (username:string) => 'atoms.suggestions.'+username
// Name from a Google sign-in. It stays in this browser and never selects a role or grants access.
export const googleKey = 'atoms.google.name'
export function googleName() {
  try { return sessionStorage.getItem(googleKey) || undefined }
  catch { return undefined }
}
export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(-2).map(word => Array.from(word)[0]).join('').toUpperCase()
export function employeeSession() {
  try { return roleFor(sessionStorage.getItem(sessionKey)) }
  catch { return undefined }
}

// The server checks its own HttpOnly cookie on every request. This copy only tells a new tab who is
// signed in, for as long as that cookie lasts. Each tab can still switch to another sample employee.
const remembered = 'atoms.signed-in'
const lifetime = 30 * 24 * 60 * 60 * 1000
export function rememberSession(username: string, google?: string) {
  if (!roleFor(username)) return
  try { localStorage.setItem(remembered, JSON.stringify({ username, google, expires: Date.now() + lifetime })) }
  catch { /* This tab is still signed in. */ }
}
export function restoreSession() {
  try {
    if (sessionStorage.getItem(sessionKey)) return
    const saved = JSON.parse(localStorage.getItem(remembered) ?? 'null')
    if (!saved) return
    if (!roleFor(saved.username) || !(saved.expires > Date.now())) return localStorage.removeItem(remembered)
    sessionStorage.setItem(sessionKey, saved.username)
    if (typeof saved.google === 'string') sessionStorage.setItem(googleKey, saved.google)
  } catch { /* Continue as a guest. */ }
}
export function forgetSession() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('studio:sign-out'))
  try {
    const username=sessionStorage.getItem(sessionKey)
    if(username)sessionStorage.removeItem(suggestionsKey(username))
    sessionStorage.removeItem(sessionKey)
    sessionStorage.removeItem(googleKey)
    localStorage.removeItem(remembered)
  } catch { /* Guest access does not need storage. */ }
}
export function scoped(key: string) {
  const role = employeeSession()
  return !role ? key : role === 'procurement' ? 'acb.' + key : 'acb.' + role + '.' + key
}
