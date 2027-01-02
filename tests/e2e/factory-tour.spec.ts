import { expect, test, type Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { shot } from './session'

const origin = process.env.ATOMS_FACTORY_PUBLIC_URL ?? 'http://localhost:8080'
// Someone who skipped the Mirror guide and has not seen Factory yet.
test.use({ storageState: { cookies: [], origins: [{ origin, localStorage: [{ name: 'atoms.mirror.setup', value: 'done' }] }] } })

test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'X-Atoms-Sandbox': randomUUID() })
})

const card = (page: Page) => page.locator('.tour-card')
const title = (page: Page) => page.locator('.tour-card h2')
const next = (page: Page) => page.locator('.tour-next')
const seen = (page: Page) => page.evaluate(() => localStorage.getItem('atoms.factory.tour'))
async function arrive(page: Page, lang: 'vi' | 'en', mode = '&mode=2d') {
  await page.goto('/login?lang=' + lang)
  await page.getByRole('button', { name: 'Try the demo', exact: true }).click()
  await page.waitForURL(/view=agents&intro=1/, { waitUntil: 'commit' })
  if (mode) await page.goto('/?view=agents&intro=1' + mode + '&lang=' + lang)
  await expect(card(page)).toBeVisible({ timeout: 60000 })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('[data-lang],.languages')).toHaveCount(0)
}
// The lit area surrounds the control, the card is on screen and does not cover it.
async function lights(page: Page, target: string) {
  await expect.poll(() => page.evaluate(selector => {
    const box = (s: string) => document.querySelector(s)?.getBoundingClientRect()
    const control = box(selector), ring = box('.tour-ring'), note = box('.tour-card')
    if (!control || !ring || !note) return 'missing target or highlight: ' + selector
    const around = ring.left <= control.left && ring.top <= control.top && ring.right >= control.right - 1 && ring.bottom >= control.bottom - 1
    const near = Math.abs(ring.width - control.width) <= 14 && Math.abs(ring.height - control.height) <= 14
    const apart = note.right <= ring.left || note.left >= ring.right || note.bottom <= ring.top || note.top >= ring.bottom
    const shown = note.left >= 0 && note.top >= 0 && note.right <= innerWidth && note.bottom <= innerHeight
    const top = document.elementFromPoint(control.left + control.width / 2, control.top + control.height / 2)
    return [around && near ? 'lit' : 'off target', apart ? 'clear' : 'covered', shown ? 'on screen' : 'cut off',
      document.querySelector(selector)!.contains(top) ? 'usable' : 'blocked'].join(', ')
  }, target), { timeout: 20000 }).toBe('lit, clear, on screen, usable')
}
const stops = {
  assistant: '.rail [data-page="Assistant"]', message: '.work-window .pip-chat-compose form', suggestions: '.pa-suggest-mode',
  run: '.work-window .flow-run', agents: '.rail [data-page="Agents"]',
}

test('A first visit is led from Assistant to a sample agent and ends at the message box', async ({ page }) => {
  await arrive(page, 'vi')
  await expect(title(page)).toHaveText('Start with Assistant')
  await expect(card(page).getByRole('button', { name: 'Skip' })).toBeVisible()
  await expect(next(page)).toBeFocused()
  await lights(page, stops.assistant)
  await shot(page, 'tour-1-legacy-link')
  // Everything outside the lit control waits.
  const covered = await page.evaluate(() => {
    const { left, top } = document.querySelector('.query-trigger')!.getBoundingClientRect()
    return document.elementFromPoint(left + 10, top + 10)?.className
  })
  expect(covered).toBe('tour-shade')
  // Pressing the lit control itself leads on.
  await page.locator(stops.assistant).click()
  await expect(title(page)).toHaveText('Describe the task')
  await expect(page).toHaveURL(/view=pa/)
  await lights(page, stops.message)
  await shot(page, 'tour-2-legacy-link')
  await next(page).click()
  await expect(title(page)).toHaveText('Not sure what to hand over?')
  await lights(page, stops.suggestions)
  await shot(page, 'tour-3-legacy-link')
  await page.locator(stops.suggestions).click()
  await expect(page.locator(stops.suggestions)).toHaveAttribute('aria-pressed', 'true')
  await expect(title(page)).toHaveText('Not sure what to hand over?')
  await card(page).getByRole('button', { name: 'Back' }).click()
  await lights(page, stops.message)
  await next(page).click()
  await next(page).click()
  await expect(title(page)).toHaveText('Check the steps, then press Run')
  await lights(page, stops.run)
  await expect(page).toHaveURL(/view=canvas/)
  await shot(page, 'tour-4-legacy-link')
  await next(page).click()
  await expect(title(page)).toHaveText('Find your agents here')
  await lights(page, stops.agents)
  await shot(page, 'tour-5-legacy-link')
  await next(page).click()
  await expect(card(page)).toHaveCount(0)
  await expect(page).toHaveURL(/view=pa/)
  await expect(page.locator('#lr-message')).toBeFocused()
  expect(await seen(page)).toBe('done')
  await page.goto('/?view=agents&intro=1&mode=2d&lang=vi')
  await expect(page.locator('.rail')).toBeVisible()
  await page.waitForTimeout(3000)
  await expect(card(page)).toHaveCount(0)
})

test('Skipping Mirror opens the tour and the lit Run button runs only the sample', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Use the bundled sample board and the test's own expiring workspace.
  await page.route('**/api/v1/studio/apify', route => route.fulfill({ json: { provider: 'sample', cached: false, rows: [] } }))
  await page.goto('/login?lang=en')
  await page.evaluate(() => localStorage.removeItem('atoms.mirror.setup'))
  await page.getByRole('button', { name: 'Try the demo', exact: true }).click()
  await page.getByRole('link', { name: 'Skip to the demo' }).click()
  await expect(title(page)).toHaveText('Start with Assistant', { timeout: 60000 })
  for (const target of [stops.assistant, stops.message, stops.suggestions]) {
    await lights(page, target)
    await next(page).click()
  }
  await lights(page, stops.run)
  const saved = page.waitForResponse(response => {
    const req = response.request()
    return req.method() === 'PUT' && response.url().endsWith('/studio/workspace') &&
      req.postDataJSON().runs?.some((run: { desk: string; receipt: { trigger: string } }) =>
        run.desk === 'acb-tenders' && run.receipt.trigger === 'Canvas')
  }, { timeout: 20000 })
  await page.locator(stops.run).click()
  await expect(title(page)).toHaveText('Find your agents here')
  expect((await saved).ok()).toBe(true)
  await expect(page.locator('.canvas-artifact')).toBeVisible({ timeout: 20000 })
  await shot(page, 'tour-sample-run')
})

test('The tour can be skipped with the button or Escape and opens again from Settings', async ({ page }) => {
  await arrive(page, 'en')
  const before = page.url()
  await page.keyboard.press('Escape')
  await expect(card(page)).toHaveCount(0)
  // Escape closed the tour only. It did not also leave the page.
  expect(page.url()).toBe(before)
  expect(await seen(page)).toBe('done')
  await expect(page.locator(stops.assistant)).toBeFocused()
  await page.goto('/?view=settings&lang=en')
  const row = page.locator('.settings-row', { hasText: 'Replay tutorial' })
  await row.scrollIntoViewIfNeeded()
  await shot(page, 'tour-settings-en')
  await row.getByRole('button', { name: 'Open' }).click()
  await expect(title(page)).toHaveText('Start with Assistant')
  await lights(page, stops.assistant)
  // Keyboard focus moves between the card and the lit control only.
  const walk: string[] = []
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab')
    walk.push(await page.evaluate(() => document.activeElement?.getAttribute('data-page') ?? document.activeElement?.textContent ?? ''))
  }
  expect(walk).toEqual(['Assistant', 'Skip', 'Next', 'Assistant'])
  await page.keyboard.press('Enter')
  await expect(title(page)).toHaveText('Describe the task')
  await expect(next(page)).toBeFocused()
  // Shift+Tab must skip the hidden file picker, then Tab must return to Attach.
  const attach = page.locator('.pip-chat-compose .pip-attach')
  await attach.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(attach).not.toBeFocused()
  await page.keyboard.press('Tab')
  await expect(attach).toBeFocused()
  await page.locator('#lr-message').click()
  await expect(card(page)).toHaveCount(0)
  await page.keyboard.type('Compare two lists')
  await expect(page.locator('#lr-message')).toHaveValue('Compare two lists')
  await page.goto('/?view=settings&lang=en')
  await row.getByRole('button', { name: 'Open' }).click()
  await card(page).getByRole('button', { name: 'Skip' }).click()
  await expect(card(page)).toHaveCount(0)
  await expect(page).toHaveURL(/view=settings/)
  const opener = row.getByRole('button', { name: 'Open' })
  await expect(opener).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(next(page)).toBeFocused()
  await page.reload()
  await expect(next(page)).toBeFocused({ timeout: 15000 })
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
})

test('Reloading the first 3D visit keeps the guide until it is dismissed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await arrive(page, 'en', '')
  await page.reload()
  await expect(title(page)).toHaveText('Start with Assistant', { timeout: 25000 })
  await page.keyboard.press('Escape')
  await expect(card(page)).toHaveCount(0)
  await page.reload()
  await expect(page.locator(stops.assistant)).toBeVisible()
  expect(await seen(page)).toBe('done')
  await expect(card(page)).toHaveCount(0)
})

test('Reload stays at the active stop through Assistant, Suggestions and Canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await arrive(page, 'en')
  for (const target of [stops.message, stops.suggestions, stops.run, stops.agents]) {
    await next(page).click()
    await lights(page, target)
    if (target === stops.suggestions) {
      await page.locator(target).click()
      await expect(page.locator(target)).toHaveAttribute('aria-pressed', 'true')
    }
    const heading = await title(page).innerText()
    const url = page.url()
    await page.reload()
    await expect(title(page)).toHaveText(heading, { timeout: 15000 })
    await lights(page, target)
    expect(page.url()).toBe(url)
    if (target === stops.suggestions) await expect(page.locator(target)).toHaveAttribute('aria-pressed', 'true')
  }
  await card(page).getByRole('button', { name: 'Close' }).click()
  await expect(page.locator(stops.agents)).toBeFocused()
  expect(await seen(page)).toBe('done')
})

for (const lang of ['en', 'vi'] as const) test(`Short desktop keeps the message box accessible · ${lang}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 540 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await arrive(page, lang)
  await next(page).click()
  await expect(page.locator('#lr-message')).toBeVisible()
  await shot(page, 'tour-short-' + lang)
  await lights(page, stops.message)
  await next(page).click()
  await lights(page, stops.suggestions)
})

for (const lang of ['vi', 'en'] as const) test(`Every stop fits a phone, in the dark theme and without motion · ${lang}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('atomix.theme', 'dark'))
  await page.setViewportSize({ width: 390, height: 844 })
  await arrive(page, lang)
  for (const [name, target] of Object.entries(stops)) {
    for (const [width, height] of [[390, 844], [320, 640]]) {
      await page.setViewportSize({ width, height })
      await lights(page, target)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await shot(page, `tour-${name}-${width}-${lang}`)
    }
    if (name !== 'agents') await next(page).click()
  }
})

test('The tour waits until the 3D arrival has landed, up to 15 seconds on a slow computer', async ({ page }) => {
  await page.addInitScript(() => {
    let opened = 0
    const timer = setInterval(() => {
      const scene = document.querySelector<HTMLElement>('.world canvas')
      if (!opened && scene && !document.querySelector('.factory-loader')) opened = performance.now()
      if (!document.querySelector('.tour-card')) return
      clearInterval(timer)
      Object.assign(window, { arrival: { opened, waited: performance.now() - opened, camera: scene?.dataset.cameraMotion } })
    }, 50)
  })
  await arrive(page, 'vi', '')
  await page.waitForFunction(() => 'arrival' in window)
  const { opened, waited, camera } = await page.evaluate(() => (window as unknown as { arrival: { opened: number; waited: number; camera?: string } }).arrival)
  expect(opened).toBeGreaterThan(0)
  if (camera !== 'off') expect(waited).toBeGreaterThan(14000)
  await expect(next(page)).toBeFocused()
  await lights(page, stops.assistant)
  await shot(page, 'tour-3d')
})

test('The tour never offers a personal workflow as a substitute for a deleted demo', async ({ page }) => {
  const id = randomUUID()
  const spec = { title: 'My own agent', fields: [{ name: 'Item', type: 'text' }], layout: 'Table',
    formula: 'Sum', accent: 'blue', search: true, csv: true, summary: true }
  const personal = { id, kind: 'agent', deskSince: 1, messages: [],
    versions: [{ request: 'Track my items', spec, started: 1, checkpoints: [1,2,3,4,5,6,7,8,9,10] }] }
  const state = { version: 1, items: { 'deleted:acb-tenders': true, 'deleted:acb-calls': true, ['session:' + id]: personal }, history: {} }
  await page.route('**/api/v1/studio/workspace*', route => {
    const request = route.request()
    if (request.method() === 'PUT') {
      Object.assign(state.items, request.postDataJSON().items)
      return route.fulfill({ json: { version: ++state.version } })
    }
    if (new URL(request.url()).searchParams.get('since') === String(state.version)) return route.fulfill({ status: 204 })
    return route.fulfill({ json: state })
  })
  await arrive(page, 'en')
  await expect(page.locator('.agent-card', { hasText: spec.title })).toBeVisible()
  await expect(card(page).locator('small')).toHaveText('1/4')
  for (const target of [stops.assistant, stops.message, stops.suggestions]) {
    await lights(page, target)
    await next(page).click()
  }
  await expect(title(page)).toHaveText('Find your agents here')
  await expect(page.locator(stops.run)).toHaveCount(0)
})
