import type { ReactElement } from 'react'
import { mountLanding } from '../landing-kit/mount'
import { guidePreview, privateWorkspace, recorderEnabled, recorderWorkspaceEnabled, sampleSheetEnabled } from './features/studio/deployment'
import { dismissFactoryLoader, showFactoryLoader } from './features/studio/factoryLoader'
import { employeeSession, restoreSession } from './features/studio/employee'
import { previewEntry } from './features/studio/mirror/visit'
import { preloadEnvironment } from './plugins/office3d/atomix/AgentSource'
import '@fontsource-variable/inter'
import '@fontsource/dm-mono/400.css'
import './features/studio/workspace-theme.css'

restoreSession()
// The assistant and Canvas accept an explicit review locale. Preserve the public defaults
// for login, landing, the private console and other older bookmarks.
const url = new URL(location.href)
const params = url.searchParams
if (guidePreview && location.pathname === '/' && !url.search) {
  url.search = new URL(previewEntry(),url).search
  history.replaceState(null,'',url)
}
if (guidePreview && ['welcome','mirror-setup','recorder'].includes(params.get('view')??'')) {
  // Old local links now open the actual workspace, with the requested panel on top.
  const part=params.get('part') || params.get('view')
  if(part==='mirror' || part==='mirror-setup' || part==='recorder'){
    url.search=params.get('from')==='pa' ? '?view=pa' : '?view=settings'
    params.set('extension',part==='recorder'?'recorder':'mirror')
  } else if(part==='canvas') url.search='?view=canvas&example=mortgage'
  else url.search=part==='result'?'?view=agents&mode=2d&example=result':'?view=agents&mode=2d&walk=1'
  history.replaceState(part==='canvas'?{studioWalkthrough:'canvas'}:null,'',url)
}
const vietnameseReview = !privateWorkspace && location.pathname==='/' && ['pa','assistant','canvas'].includes(params.get('view') ?? '')
  && !params.has('workspaceRun') && params.get('lang')==='vi'
if(vietnameseReview) document.documentElement.lang='vi'
else if (params.has('lang') && params.get('lang') !== 'en') {
  params.set('lang', 'en')
  history.replaceState(history.state, '', url)
}
try { sessionStorage.removeItem('atoms.language') } catch { /* Storage can be disabled. */ }
// Explicit sample links still go straight to suggestions.
if (recorderEnabled && !recorderWorkspaceEnabled && params.get('view') === 'mirror' && params.get('sample') === '1') {
  params.set('view', 'pa')
  params.set('mode', 'suggestions')
  params.delete('sample')
  history.replaceState(history.state, '', '?' + params)
}
const root = document.getElementById('root')!
// The public tour and login use native DOM. Fetch the React renderer in
// parallel with the selected Studio screen only when a screen needs it.
async function render(page: Promise<ReactElement>) {
  const [{ createRoot }, element] = await Promise.all([import('react-dom/client'), page])
  createRoot(root).render(element)
}

// Public sites allow the walkthrough and its scratch tabs, without the saved-agent or teaching routes.
const demo = recorderEnabled && !params.has('agent') &&
  (!params.has('mode') || (params.get('mode') === 'free' && params.has('scratch')))
const login = location.pathname.replace(/\/$/, '') === '/login'
if (sampleSheetEnabled && location.pathname === '/supplier-status-test') {
  void render(import('./features/studio/supplier/SampleSheet').then(({ SampleSheet }) => <SampleSheet />))
} else if (recorderWorkspaceEnabled && ['pa', 'assistant'].includes(params.get('view') ?? '')) {
  void render(import('./features/studio/assistant/Assistant').then(({ Assistant }) => <Assistant />))
} else if ((recorderWorkspaceEnabled || demo) && params.get('view') === 'workspace') {
  if (params.get('demo') === 'supplier' && !params.has('mode') && !params.has('agent')) {
    void render(import('./features/studio/recorder/supplier/SupplierWorkspace').then(
      ({ SupplierWorkspace }) => <SupplierWorkspace />))
  } else void render(import('./features/studio/recorder/workspace/Workspace').then(({ Workspace }) => <Workspace />))
} else if (recorderWorkspaceEnabled && params.get('view') === 'recorder') {
  if (params.get('recipe') === 'invoice') {
    void render(import('./features/studio/recorder/Recorder').then(({ Recorder }) => <Recorder />))
  } else {
    void render(import('./features/studio/recorder/learn/LearningStudio').then(
      ({ LearningStudio }) => <LearningStudio />))
  }
} else if (params.has('tool') && !(recorderEnabled && params.get('view') === 'recorder')) {
  void import('./features/studio/launch').then(({ launch }) => launch(params))
} else if (params.get('view') === 'mirror-setup' && !privateWorkspace) {
  void render(import('./features/studio/mirror/Setup').then(({ Setup }) => <Setup />))
} else if (params.has('view')) {
  // Navigation time already includes the wait on the login page.
  const view = params.get('view')
  const agents3d = view === 'agents' && params.get('mode') !== '2d'
  const arrival = agents3d && params.get('intro') === '1'
  if (view === 'building' || arrival)
    showFactoryLoader(0)
  void render(import('./features/studio/Office').then(({ Office }) => <Office />)).catch(() => {
    dismissFactoryLoader()
    const message = document.createElement('p')
    message.textContent = 'Could not load Factory.'
    const retry = document.createElement('button')
    retry.textContent = 'Retry'
    retry.onclick = () => location.reload()
    const main = document.createElement('main')
    main.append(message, retry)
    root.replaceChildren(main)
  })
  // Start guest data alongside the JS. Employees must connect their account
  // first. The browser hands this response to the existing Office fetch.
  const replay = view === 'canvas' && recorderEnabled && params.has('workspaceRun')
  if (!replay && import.meta.env.MODE !== 'standalone' && !employeeSession()) {
    const data = document.createElement('link')
    data.rel = 'preload'
    data.as = 'fetch'
    data.crossOrigin = 'anonymous'
    data.href = '/api/v1/office'
    document.head.append(data)
  }
  // Start only the requested screen's dependencies. Office owns mounting,
  // retries and the 2D fallback.
  if (!document.hidden && (agents3d || view === 'building' || view === 'archive' || view === 'lobby')) {
    preloadEnvironment()
    void import('./plugins/office3d/atomix/Studio').catch(() => {})
  } else if (view === 'canvas' && !replay) {
    void import('./features/studio/Workflows').catch(() => {})
  } else if (view === 'skills') {
    void import('./features/studio/SkillLibrary').catch(() => {})
  } else if (view === 'mirror' && !privateWorkspace) {
    void import('./features/studio/mirror/Insights').catch(() => {})
  } else if (view === 'recorder' && recorderEnabled) {
    if (params.get('recipe') === 'invoice') void import('./features/studio/recorder/Recorder').catch(() => {})
    else void import('./features/studio/recorder/learn/LearningStudio').catch(() => {})
  }
} else if (privateWorkspace) {
  void render(import('./features/studio/Landing').then(({ Landing }) => <Landing login={login} />))
} else if (login) {
  void import('../landing-kit/login').then(({ loginMarkup, setupLogin }) => mountLanding(loginMarkup, setupLogin))
} else {
  void import('../landing-kit/index.html?raw').then(({ default: tourMarkup }) => mountLanding(tourMarkup))
}
