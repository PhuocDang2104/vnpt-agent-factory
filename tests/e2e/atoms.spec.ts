import { expect, test, type Page } from '@playwright/test'
import { openPageChat, shot } from './session'
import { randomUUID } from 'node:crypto'

// Never persist browser test data in the shared employee workspace.
test.beforeEach(async ({page}) => {
  await page.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
})

const studioModel = /\/district\/(?:[0-9a-f]{20}\/)?studio\.glb$/
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const privateBuild = process.env.ATOMS_PRIVATE === '1'
const tryPage = process.env.ATOMS_PA_GUEST === '1' ? '/?view=pa&lang=en' : '/login'

async function expectTourFonts(page: Page) {
  const wordmark = page.locator('.wordmark h1:not([aria-hidden])')
  await expect(wordmark).toHaveCSS('font-family', /^["']?FK["']?,/)
  await expect(wordmark).toHaveCSS('font-weight', '400')
  for (const selector of ['.intro h2', '.intro p', 'header .try', '#task-prompt', '#agent-name', '.pillars article:first-child p']) {
    await expect(page.locator(selector)).toHaveCSS('font-family', /^["']?Inter Variable["']?,/)
  }
  // Check the faces used by the visible copy.
  for (const sample of [wordmark, page.locator('.intro h2')]) {
    const loaded = await sample.evaluate(async (el) => {
      const family = getComputedStyle(el).fontFamily
      const faces = await document.fonts.load('400 16px ' + family, el.textContent || '')
      return faces.length > 0 && faces.every(face => face.status === 'loaded')
    })
    expect(loaded).toBe(true)
  }
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('Public entry points load only the selected tour, form or Studio screen', async ({ page }) => {
  test.skip(privateBuild, 'Public landing page')
  await page.setViewportSize({ width: 1440, height: 832 })
  const paths: string[] = []
  page.on('request', request => paths.push(new URL(request.url()).pathname))
  await page.goto('/')
  await expect(page.locator('#portrait')).toBeAttached()
  await expect(page.locator('#loader')).toBeHidden()
  expect(paths).toContain('/landing/assets/minh-portrait.webp')
  expect(paths).not.toContain('/landing/assets/shoulder-mobile.webp')
  expect(paths.some(path => /\/assets\/(client|Office|login)-.*\.js$/.test(path))).toBe(false)

  paths.length = 0
  await page.goto('/login')
  await expect(page.locator('#sign-in button[type=submit]')).toBeEnabled()
  expect(paths.some(path => /\/landing\/assets\/(figure|three\.|minh-portrait|turn-sequence|shoulder)/.test(path))).toBe(false)

  paths.length = 0
  await page.goto('/?view=agents&mode=2d')
  await expect(page.locator('.agent-card').first()).toBeVisible({ timeout: 20000 })
  expect(paths.filter(path => path === '/api/v1/office')).toHaveLength(1)
  expect(paths.some(path => /\/district\/|\/assets\/(AgentOffice|Studio|Workflows|SkillLibrary|SupplierCanvas)-/.test(path))).toBe(false)
  const rail = page.locator('.studio .rail')
  await expect(rail).toHaveCSS('width', '88px')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(rail).toHaveCSS('height', '62px')
  await page.setViewportSize({ width: 1440, height: 832 })
  await page.locator('.agent-card .tool-info').first().press('Enter')
  await expect(page.locator('.workflow-editor .react-flow__node').first()).toBeVisible()
  await page.locator('.rail [data-page="Skills/Tools"]').press('Enter')
  await expect(page.locator('.skill-library .tool-options').first()).toBeVisible()
  await expect(rail).toHaveCSS('width', '88px')
})

test('Sign-in loads the tower, pulls back and flies once to Agents without exposing Archive', async ({ page }) => {
  test.skip(privateBuild, 'Public demo login')
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route(studioModel, async route => {
    await pending
    await route.continue()
  })
  await page.addInitScript(() => localStorage.setItem('atoms.mirror.setup', 'done'))
  await page.goto('/login?lang=vi')
  await expect(page.locator('#sign-title')).toHaveText('Welcome back.')
  await expect(page.locator('[data-lang]')).toHaveCount(0)
  await expect(page.locator('#staff-role, #role-field')).toHaveCount(0)
  await expect(page.locator('#username')).toHaveValue('evelyn.chan@spd.example')
  await expect(page.getByRole('link', { name: 'Try as guest' })).toHaveCount(0)
  const loader = page.locator('dialog.factory-loader[open]')
  const canvas = page.locator('.world canvas')
  let trace
  try {
    await page.locator('#sign-in button[type=submit]').press('Enter')
    await expect(loader.getByRole('status')).toHaveText('Loading 3D assets…')
    const brand = loader.locator('.factory-brand')
    await expect(brand.locator('img')).toBeVisible()
    expect(await brand.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    const progress = loader.getByRole('progressbar', { name: 'Opening Factory' })
    await expect(progress).toBeInViewport()
    await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow')), {
      timeout: 30000,
    }).toBeGreaterThan(50)
    expect(Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(100)
    const fill = progress.locator('.factory-fill')
    await expect.poll(() => fill.evaluate(bar =>
      bar.getBoundingClientRect().width / bar.parentElement!.getBoundingClientRect().width,
    ), { timeout: 30000 }).toBeGreaterThan(0.5)
    await expect(canvas).toHaveCount(0)
    await expect(loader).toBeVisible()
    // Track every painted phase, including short frames that Playwright polling could miss.
    trace = await page.locator('.world').evaluateHandle(world => {
      const phases: string[] = []
      let sawFactory = false
      const observer = new MutationObserver(() => {
        const frame = world.querySelector('canvas')?.dataset
        if (!frame?.view) return
        const phase = frame.view + '/' + frame.cameraMotion
        if (phases.at(-1) !== phase) phases.push(phase)
        if (frame.factoryVisible === 'true' || frame.view === 'floor') sawFactory = true
      })
      observer.observe(world, {
        subtree: true, attributes: true, attributeFilter: ['data-view', 'data-camera-motion', 'data-factory-visible'],
      })
      return () => { observer.disconnect(); return { phases, sawFactory } }
    })
  } finally {
    release()
  }
  await expect(loader).toHaveCount(0, { timeout: 60000 })
  await expect(canvas).toHaveAttribute('data-draws', /^[1-9]/)
  expect(await page.evaluate(() => performance.now())).toBeGreaterThanOrEqual(1500)
  await expect(page).toHaveURL(/\?view=agents$/)
  await expect(canvas).toHaveAttribute('data-view', 'library', { timeout: 35000 })
  await expect(canvas).toHaveAttribute('data-settled', 'true', { timeout: 35000 })
  const { phases, sawFactory } = await trace.evaluate(read => read())
  expect(sawFactory).toBe(false)
  expect(phases.slice(0, 2)).toEqual(['building/entrance', 'building/reveal'])
  expect(phases.filter(phase => phase === 'library/flight')).toHaveLength(1)
  await expect(page.locator('.rail [data-page="Agents"]')).toHaveAttribute('aria-current', 'page')
  await expect(button(page, '3D')).toHaveAttribute('aria-pressed', 'true')
  await shot(page, 'arrival-agents')
  // Home must replay the flight even when the current view is already the login destination.
  const original = await canvas.elementHandle()
  await button(page, 'ATOMS home').press('Enter')
  await expect(canvas).toHaveAttribute('data-view', 'building')
  await expect(canvas).toHaveAttribute('data-structure', 'whole')
  await expect(canvas).toHaveAttribute('data-view', 'library', { timeout: 35000 })
  await expect(canvas).toHaveAttribute('data-settled', 'true', { timeout: 35000 })
  expect(await canvas.evaluate((el, before) => el === before, original)).toBe(true)
  await expect(canvas).toHaveAttribute('data-camera-motion', 'off')
  await expect(canvas).toHaveAttribute('data-factory-visible', 'false')
  await expect(page).toHaveURL(/view=agents&mode=3d$/)
  await page.reload()
  await expect(canvas).toHaveAttribute('data-draws', /^[1-9]/, { timeout: 35000 })
  await expect(canvas).toHaveAttribute('data-camera-motion', 'off')
  await expect(canvas).toHaveAttribute('data-view', 'library')
})

test('Factory loading on a small dark screen respects reduced motion and offers Canvas on a slow connection', async ({ page }) => {
  test.skip(privateBuild, 'Public Factory arrival')
  await page.setViewportSize({ width: 320, height: 540 })
  await page.addInitScript(() => localStorage.setItem('atomix.theme', 'dark'))
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route(studioModel, async route => {
    await pending
    await route.continue()
  })
  try {
    await page.goto('/?view=agents&intro=1')
    const loader = page.getByRole('dialog', { name: 'Opening Factory' })
    await expect(loader).toHaveClass(/night/)
    await expect(loader.getByRole('progressbar')).toBeInViewport()
    await expect(loader.getByRole('status')).toHaveText('Loading 3D assets…')
    expect(await loader.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    const alternative = loader.getByRole('link', { name: 'Open Canvas' })
    await expect(alternative).toBeInViewport({ timeout: 15000 })
    await expect(alternative).toHaveAttribute('href', '/?view=canvas')
    expect(await loader.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  } finally {
    release()
  }
})

test('Public sign-in keeps the button busy until the destination takes over the loader', async ({ page }) => {
  test.skip(privateBuild, 'Public sign-in')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/login')
  const submit = button(page, 'Try the demo')
  await expect(submit).toBeEnabled()
  await page.route('**/api/v1/studio/login', route => route.fulfill({ status: 401 }), { times: 1 })
  await submit.press('Enter')
  await expect(page.locator('#password')).toBeFocused()
  await expect(submit).toBeEnabled()
  await expect(submit).not.toHaveAttribute('aria-busy', 'true')

  // Inspect the outgoing document at the handoff, even on a fast connection.
  await submit.evaluate(button => {
    window.addEventListener('pagehide', () => {
      sessionStorage.setItem('sign-in-handoff', JSON.stringify({
        disabled: button.matches(':disabled'),
        busy: button.getAttribute('aria-busy'),
        loader: !!document.querySelector('dialog.factory-loader[open]'),
      }))
    }, { once: true })
  })
  await submit.click()
  await expect(page.getByRole('progressbar', { name: 'Opening Factory' })).toBeVisible()
  const handoff = await page.evaluate(() => sessionStorage.getItem('sign-in-handoff'))
  expect(JSON.parse(handoff!)).toEqual({ disabled: true, busy: 'true', loader: false })
})

test('Factory loading leaves retry accessible after sign-in on a failed model download', async ({ page }) => {
  test.skip(privateBuild, 'Public sign-in')
  await page.route(studioModel, route => route.abort())
  await page.goto('/login')
  await button(page, 'Try the demo').press('Enter')
  await expect(button(page, 'Retry 3D')).toBeVisible()
  await expect(page).toHaveURL(/\?view=agents$/)
  await expect(page.locator('.rail .account-face')).toHaveText('MA')
  await expect(page.locator('dialog.factory-loader[open]')).toHaveCount(0)
  await page.goBack()
  await expect(button(page, 'Try the demo')).toBeEnabled()
  await expect(page.locator('dialog.factory-loader[open]')).toHaveCount(0)
})

test('Reload keeps later sections and untranslated copy out of the landing loader', async ({ page }) => {
  test.skip(privateBuild, 'Public landing page')
  await page.goto('/?lang=vi')
  const heading = page.locator('.intro h2')
  await expect(heading).toContainText('AI agents that learn')
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  // Reproduce a paint between the template being inserted and the first timeline frame.
  let resume!: () => void
  const pending = new Promise<void>(resolve => { resume = resolve })
  await page.route('**/landing/app.js', async route => {
    await pending
    await route.continue()
  })
  try {
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.locator('#loader')).toBeVisible()
    await expect(page.locator('#sovereignty')).not.toBeInViewport()
    await expect(heading).toBeHidden()
  } finally {
    resume()
  }
  await expect(heading).toContainText('AI agents that learn')
  await expect(heading).toBeVisible()
  await expect(heading).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.locator('#loader')).toBeHidden()
  await expect(page.locator('header .try')).toHaveAttribute('href', tryPage)
})

test('Public ATOMS tour and all four pillars stay in English on mobile', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  await page.goto('/')
  await expect(page.locator('.intro h2')).toHaveText('AI agents that learn how you work.', { useInnerText: true })
  await expect(page.locator('.intro p')).toHaveText('Describe a task or show ATOMS how you do it. Build and run your agent without writing code.')
  await expectTourFonts(page)
  const details = page.locator('#orbit .detail')
  await expect(details).toHaveCount(12)
  expect(await details.allTextContents()).toEqual(expect.arrayContaining(['3 new replies', 'In progress', 'Totals updated']))
  await expect(page.locator('#orbit')).not.toContainText('undefined')
  await expect(page.locator('[data-lang],.languages,[lang=vi]')).toHaveCount(0)
  const section = page.locator('#sovereignty')
  await expect(section.locator('.pillars article')).toHaveCount(4)
  const titles = section.locator('.pillars h3')
  const englishTitles = ['Data Sovereignty', 'Infrastructure Sovereignty', 'AI Sovereignty', 'Software Sovereignty']
  await expect(titles).toHaveText(englishTitles)
  await expect(section).toContainText('Build agents on a visual canvas')
  await expect(section).toContainText('Your bank controls its data')
  await expect(page.locator('header .brand img')).toHaveCount(1)
  await expect(page.locator('header .brand-mark')).toBeVisible()
  await expect(section.locator('.event-credit p')).toHaveText('Built for Hong Kong AI Agent Challenge')
  await expect(section.locator('.event-credit a')).toHaveAttribute('href', 'https://www.cyberport.hk/file/news/hong-kong-ai-agent-challenge-agents-in-actions/')
  await expect(section.locator('.event-hosts').getByRole('img')).toHaveCount(5)
  await expect(section.locator('.event-logos:visible').getByRole('img')).toHaveCount(26)
  await expect(section.locator('.event-track')).toHaveCSS('animation-name', 'none')
  const backToTop = page.locator('#footer').getByRole('button', { name: 'ATOMS', exact: true })
  await expect(backToTop).toBeVisible()
  const menu = page.locator('#directory')
  await button(page, 'Menu').press('Enter')
  await expect(menu.locator('button')).toHaveText(['How it works', 'Sovereignty'])
  await expect(menu.getByRole('button', { name: 'How it works', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(page.locator('#connect-title')).toBeInViewport()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.rail [aria-current="step"]')).toHaveAttribute('data-go', '1')
  await button(page, 'Menu').press('Enter')
  await expect(menu.locator('[aria-current]')).toHaveText('How it works')
  await page.keyboard.press('Tab')
  await expect(menu.getByRole('button', { name: 'Sovereignty', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(section.locator('h2')).toBeInViewport()
  await shot(page, 'atoms-pillars')
  await expect(page.locator('.privacy')).toContainText('ATOMS protects your data')
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 690 })
    await page.keyboard.press('Home')
    await expect(page.locator('.intro h2')).toBeInViewport()
    await shot(page, 'atoms-hero-' + width)
    await button(page, 'Menu').click()
    await expect(menu.locator('button')).toHaveText(['How it works', 'Sovereignty'])
    await menu.getByRole('button', { name: 'How it works', exact: true }).click()
    await expect(page.locator('#connect-title')).toBeInViewport()
    await button(page, 'Menu').click()
    await menu.getByRole('button', { name: 'Sovereignty', exact: true }).click()
    await expect(section.locator('h2')).toBeInViewport()
    await expect(menu.locator('[aria-current]')).toHaveText('Sovereignty')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await shot(page, 'atoms-pillars-' + width)
    await backToTop.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  }
  await expect(titles).toHaveText(englishTitles)
  await backToTop.press('Enter')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('Public FAQ stays in English on a bookmarked question', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  await page.goto('/?lang=vi#faq')
  const questions = page.locator('#faq button[aria-controls]')
  await expect(questions).toHaveCount(4)
  await expect(page.locator('#faq button[aria-expanded=false]')).toHaveCount(4)
  await button(page, 'Can my agent run on a schedule?').press('Enter')
  const answer = page.locator('#faq-schedule')
  await expect(answer).toHaveAttribute('aria-hidden', 'false')
  await expect(answer).toContainText('every 5 minutes')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('[data-lang]')).toHaveCount(0)
  await questions.first().press('Enter')
  await expect(answer).toHaveAttribute('aria-hidden', 'true')
  await expect(page.locator('#faq button[aria-expanded=true]')).toHaveCount(1)
  await expect(page.locator('#finale .try')).toHaveAttribute('href', tryPage)
})

test('Reduced motion keeps the final agent previews under keyboard control', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  await page.goto('/#finale')
  const current = page.locator('#finale .desk-pane[data-current]')
  await expect(current).toContainText('Bob the Agent')
  await current.press('Enter')
  await expect(current).toContainText('Daily workflow')
  await expect(current).toBeFocused()
})

test('The portrait cards pair each model with its provider', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  const loaded = new Set<string>()
  page.on('response', response => {
    if (response.ok()) loaded.add(new URL(response.url()).pathname)
  })
  await page.goto('/#connect')
  const cards = page.locator('#orbit .product-pane')
  await expect(cards).toHaveCount(8)
  const models = await cards.evaluateAll(elements => elements.map(element => {
    const { product, model, provider } = (element as HTMLElement).dataset
    return [product, model, provider]
  }))
  expect(models).toEqual(expect.arrayContaining([
    ['Pip Assistant', 'Kimi K3.1 Pro', 'SCNet AI'],
    ['Factory Reasoning', 'Kimi K3.1 Pro', 'SCNet AI'],
    ['Plan, code, review', 'Kimi K3.1 Pro', 'SCNet AI'],
    ['Skill Recorder Live', 'Qwen 3.8 Omni Flash Realtime', 'OpenRouter'],
    ['Speech to text', 'Qwen Audio 3.1 ASR Flash', 'OpenRouter'],
    ['Text to speech', 'Qwen Audio 3.1 TTS Flash', 'OpenRouter'],
    ['Vision, OCR, runtime', 'Qwen 3.7 Plus', 'OpenRouter'],
    ['Embedding', 'Qwen3 Embedding 8B', 'OpenRouter'],
  ]))
  for (const asset of ['kimi-color.svg', 'qwen-color.svg', 'scnet.svg', 'openrouter.svg',
    'hk-organizer-logos.png', 'hk-co-organizer-logos.png', 'hk-support-logos.png']) {
    await expect.poll(() => loaded.has('/landing/assets/' + asset)).toBe(true)
  }
  await shot(page, 'atoms-models')
})

test('Hackathon logos pause on hover and resume when the mouse leaves', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#challenge')
  const logos = page.locator('.event-window')
  const strip = logos.locator('.event-track')
  await expect(page.locator('.event-credit p')).toBeInViewport()
  await expect(logos).toBeInViewport()
  await page.mouse.move(1, 1)
  await expect(strip).toHaveCSS('animation-play-state', 'running')
  await expect(strip.locator('.event-logos[aria-hidden=true] svg')).toHaveCount(26)
  await logos.hover()
  await expect(strip).toHaveCSS('animation-play-state', 'paused')
  await page.mouse.move(1, 1)
  await expect(strip).toHaveCSS('animation-play-state', 'running')
  const pause = button(page, 'Pause logo animation')
  await pause.press('Space')
  await expect(strip).toHaveCSS('animation-play-state', 'paused')
  await pause.press('Enter')
  await expect(strip).toHaveCSS('animation-play-state', 'running')
})

test('Step 01 shows the suggestion, prompt and Skill Recorder on the same laptop', async ({ page }) => {
  test.skip(privateBuild, 'The private workspace keeps its office tour')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#suggestion')
  const offer = button(page, 'View workflow')
  await expect(offer).toBeVisible({ timeout: 15000 })
  await expect(page.locator('#set')).toHaveCSS('visibility', 'visible')
  await offer.click()
  await expect(page.locator('#prompt-sweep')).toBeVisible()
  await expect(page.locator('#prompt-sweep')).toBeHidden({ timeout: 10000 })
  await expect(offer).toBeHidden()
  await expect(page.locator('#prompt-title')).toBeVisible()
  await expect(page.locator('.rail [aria-current="step"]')).toHaveAttribute('data-go', '1.5')
  await expect(page.locator('#schedule')).toBeHidden()
  await button(page, 'Yes, preview').click()
  await expect(page.locator('#recorder-title')).toBeVisible()
  await expect(page.locator('#prompt-sweep')).toBeHidden({ timeout: 10000 })
  await expect(page.locator('.steps [aria-current="step"]')).toHaveAttribute('data-go', '1')
  await expect(page.locator('.rail [aria-current="step"]')).toHaveAttribute('data-go', '1.75')
  await expect(button(page, 'Record screen')).toBeDisabled()
  await expect(button(page, 'Upload video')).toBeDisabled()
  await expect(page.locator('#schedule')).toBeHidden()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#schedule')).toBeVisible({ timeout: 10000 })
})

test('Private ATOMS shows all four pillars immediately after the office hero on mobile', async ({ page }) => {
  test.skip(!privateBuild, 'The public site uses the agent tour')
  await page.goto('/')
  await expect(page).toHaveTitle('ATOMS | A Sovereign AI Agents Software Factory for Banking')
  await expect(page.locator('h1')).toContainText('ATOMS')
  await expect(page.locator('.atoms-expansion')).toHaveText('Agentic Tool Operations & Manufacturing for Sovereignty')
  const section = page.locator('.journey + .front-story > section:first-child')
  await expect(section.locator('h3')).toHaveText(['Data Sovereignty', 'Infrastructure Sovereignty', 'AI Sovereignty', 'Software Sovereignty'])
  await expect(section).toContainText('ATOMS Sovereign is a multi-agent software factory')
  await page.getByRole('link', { name: 'Sovereignty', exact: true }).press('Enter')
  await expect(section.locator('h2')).toBeInViewport()
  await expect(section).toContainText('The bank controls its data')
  await shot(page, 'atoms-pillars')
  await expect(section.locator('[lang=vi], [aria-label="Pillar descriptions"]')).toHaveCount(0)
  await expect(section).toContainText('The bank owns')
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 690 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(button(page, 'Menu')).toBeVisible()
    await shot(page, 'atoms-hero-' + width)
    await button(page, 'Menu').click()
    await page.getByRole('link', { name: 'Sovereignty', exact: true }).click()
    await expect(section.locator('h2')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await shot(page, 'atoms-pillars-' + width)
  }
})

test('AI skills can be saved, used in Query and routed from Zalo to a preview', async ({ page }) => {
  const sends: string[] = []
  page.on('request', req => { if (req.method() === 'POST') sends.push(req.url()) })
  const click = (name: string) => button(page, name).click()
  await page.goto('/?view=skills')
  const logos = page.locator('.choose-tool img.network-logo')
  await expect(logos).toHaveCount(3,{timeout:20000})
  await expect.poll(() => logos.evaluateAll(images =>
    images.every(img => img instanceof HTMLImageElement && img.naturalWidth > 0 && new URL(img.src).origin === location.origin),
  )).toBe(true)
  await expect(button(page, 'AI tools')).toHaveCount(0)
  await expect(page.locator('.choose-tool')).toHaveCount(32)
  await expect(page.locator('.choose-tool .tool-glyph > svg')).toHaveCount(29)
  await expect(page.locator('.choose-tool img[src*="ai-tools"]')).toHaveCount(0)
  await expect(page.locator('[data-group="Intelligence"] [data-skill="ocr"]')).toBeVisible()
  await expect(page.locator('.choose-tool .tile-head small')).toHaveCount(0)
  await expect(page.locator('.skill-browser')).not.toContainText('Local previews use sample data')
  await expect(button(page, 'Messaging · Ingest')).toContainText('Try handling a message')
  await expect(page.locator('[data-lang]')).toHaveCount(0)
  await shot(page, 'ai-skill-library')
  const dialog = page.getByRole('dialog')
  await click('Knowledge Q&A')
  const preview = dialog.locator('.rag-preview')
  await preview.getByRole('button', { name: 'Preview' }).click()
  await expect(preview.locator('output')).toContainText('[TF-1041 · INV-72]')
  await expect(preview.locator('output')).toContainText('transport document')
  await preview.getByRole('textbox').fill('Check case TF-9999')
  await preview.getByRole('button', { name: 'Preview' }).click()
  await expect(preview.locator('output')).toContainText('Insufficient evidence')
  await click('Close dialog')
  await click('Messaging · Ingest')
  await expect(dialog.locator('.tool-glyph > svg')).toBeVisible()
  await expect(dialog.locator('.skill-explainer')).toContainText('sample message')
  await dialog.getByRole('button', { name: 'Add to skill set' }).click()
  await dialog.getByRole('button', { name: 'Messaging · Reply' }).click()
  await page.getByLabel('Set name').fill('Zalo inbox')
  await click('Save set')
  await page.reload()
  await click('Zalo inbox')
  await click('Use in Query')
  await expect(page.locator('.query-plan')).toContainText('Messaging · Reply')
  await click('Choose skills')
  await page.getByLabel('Find a skill').fill('OCR')
  await expect(page.locator('.skill-shelf .skill-choice').filter({hasText:'OCR'})).toHaveCount(1)
  await expect(page.locator('.skill-shelf .skill-choice img[src*="ai-tools"]')).toHaveCount(0)
  await expect(button(page, 'Import audio or document')).toBeVisible()
  await shot(page, 'atoms-query-skills')
  await click('Message')
  await page.getByLabel('Message Query').fill('Build a support ticket tracker')
  await click('Send message')
  await expect(page.locator('.kind-smartbotIn')).toBeVisible()
  await expect(page.locator('.side-tabs .agent-settings')).toBeEnabled({ timeout: 35000 })
  await click('Close panel')
  await page.locator('.kind-smartbotReply').click({button:'right'})
  await page.locator('.canvas-actions').getByRole('button',{name:'Edit',exact:true}).click()
  await page.getByLabel('Messaging channel').selectOption('Telegram')
  await page.getByLabel('Draft template').fill('Đã nhận tin mẫu. Chuyên viên sẽ phản hồi sau khi kiểm tra.')
  await click('Run')
  await page.locator('.canvas-artifact').click()
  const draft = page.frameLocator('.run-reader iframe').locator('body')
  await expect(draft).toContainText('[Telegram · Reply · Draft] Đã nhận tin mẫu.')
  await expect(draft).not.toContainText('TF-1041')
  await shot(page, 'atoms-channel-preview')
  await click('Close document')
  await openPageChat(page)
  expect(sends).toEqual([])
  const shared=await page.locator('.pip-chat-chat').count()>0
  if(shared)await page.route('**/learn/chat',r=>{
    // Echo the request to verify the test-only chat transport. No real channel action.
    return r.fulfill({json:{reply:r.request().postDataJSON().message,tools:[],memory:null,proposal:null}})
  })
  await page.locator('.pa-input').fill('Dùng Messaging cho Zalo thế nào?')
  await page.locator('.pa-input').press('Enter')
  if(shared){
    await expect(page.locator('.pip-chat-answer')).toContainText('Dùng Messaging cho Zalo thế nào?')
    expect(sends.map(url=>new URL(url).pathname)).toEqual(['/api/pa/learn/chat'])
  }else{
    await expect(page.locator('.pa-turn')).toContainText('Skills & tools')
    await expect(page.locator('.pa-turn')).toContainText('Messaging · Reply')
    expect(sends).toEqual([])
  }
})

test('private deployment disables external links, voice and upload routes', async ({ page, request }) => {
  test.skip(!privateBuild, 'Runs against the isolated image only')
  await page.goto('/?view=canvas')
  await button(page, 'Query skills').click()
  await button(page, 'Import audio or document').click()
  await expect(page.locator('.ai-input')).toBeVisible()
  await expect(page.locator('.ai-meet')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await button(page, 'Message').click()
  await button(page, 'Chat Live').click()
  await expect(button(page, 'Start microphone')).toBeDisabled()
  await expect(page.locator('.live-intro')).toContainText('Private workspace')
  for (const area of ['intent', 'ocr', 'stt'])
    expect((await request.post('/api/ai/' + area, { data: {} })).status()).toBe(404)
})

test('only a consenting personal assistant uses the private intent contract', async ({ page }) => {
  test.skip(!privateBuild, 'Requires the private build')
  const calls: unknown[] = []
  await page.route('**/api/ai/capabilities', r => r.fulfill({ json: { intent: true } }))
  await page.route('**/api/ai/intent', r => {
    calls.push(r.request().postDataJSON())
    return r.fulfill({ json: calls.length === 1 ? { intent: 'archive' } : { intent: 'ai', reply: 'INVALID' } })
  })
  await page.goto('/?view=canvas')
  await page.getByLabel('Message Query').fill('private build draft')
  await button(page, 'Chat with personal assistant').click()
  const ask = async (text: string) => {
    await page.locator('.pa-input').fill(text)
    await page.locator('.pa-input').press('Enter')
  }
  await ask('Call me Fox')
  expect(calls).toEqual([])
  await page.getByRole('checkbox', { name: /Messaging/ }).check()
  await ask('Where do I go?')
  await expect(page.locator('.pa-turn').last()).toContainText('Archive')
  await ask('Where are skills?')
  await expect(page.locator('.pa-turn').last()).toContainText('Use in Query')
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Message Query')).toHaveValue('private build draft')
  expect(calls).toEqual([{ text: 'Where do I go?' }, { text: 'Where are skills?' }])
})
