import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { supplierCases } from '../../frontend/tests/supplier-cases'

for(const scenario of [
  {prompt:'Filter from 30 days',field:'minDays',value:30,rows:2,drafts:1},
  {prompt:'Remind from 14 days',field:'reminderDays',value:14,rows:10,drafts:5},
]){
  test('tracker edit survives reload · '+scenario.field,async({page})=>{
    test.setTimeout(100000)
    const actions:string[]=[]
    page.on('request',r=>{
      if(r.method()==='POST'&&r.url().endsWith('/api/v1/studio/tracker'))actions.push(r.postDataJSON().action)
    })
    await page.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/login?lang=en')
    await page.locator('#sign-in button[type=submit]').press('Enter')
    await page.waitForURL(/view=(agents|mirror-setup)/,{waitUntil:'commit'})
    const studio='/?view=agents&mode=2d&lang=en'
    const editor=page.locator('.supplier-editor')
    const open=async()=>{
      await page.goto(studio)
      await page.locator('.agent-card').filter({hasText:'Supplier Status Tracker'}).locator('.tool-info').click()
      await expect(editor).toBeVisible()
    }
    await open()
    await editor.locator('.flow-chat-toggle').click()
    const card=page.locator('.coach-card')
    const send=async(text:string)=>{
      const input=page.locator('.query-body .compose textarea')
      await input.fill(text)
      await input.press('Enter')
    }
    const apply=card.getByRole('button',{name:'Apply',exact:true})
    for(const pair of [[8,23],[23,8]]){
      await send('Limit to '+pair[0]+' and limit to '+pair[1])
      await expect(card).toContainText('values conflict')
      await expect(apply).toHaveCount(0)
      await card.getByRole('button',{name:'Cancel'}).press('Enter')
    }
    await send(scenario.prompt)
    await expect(card).toContainText('Rows 10 → '+scenario.rows)
    await expect(card).toContainText('Drafts 6 → '+scenario.drafts)
    await card.getByRole('button',{name:'Revise request'}).press('Enter')
    await expect(page.locator('.query-body .compose textarea')).toHaveValue(scenario.prompt)
    await send(scenario.prompt)
    await apply.press('Enter')
    await expect(card).toContainText('Draft saved and verified')
    expect(actions).toEqual([])
    await open()
    const command=(action:string)=>page.waitForResponse(r=>r.url().endsWith('/api/v1/studio/tracker')&&
      r.request().method()==='POST'&&r.request().postDataJSON().action===action).then(r=>r.json())
    const preview=command('preview')
    await editor.locator('.supplier-primary').click()
    const state=await preview
    expect(state.config[scenario.field]).toBe(scenario.value)
    expect(state.rows).toHaveLength(scenario.rows)
    expect(state.drafts).toHaveLength(0)
    await editor.locator('[data-node="sheet"]').click()
    const sheet=page.locator('.sd-sheet')
    await expect(sheet.locator('tbody tr')).toHaveCount(scenario.rows)
    await sheet.locator('.sd-blue').click()
    await expect(editor.locator('.supplier-primary')).toHaveText('Review sheet')
    await editor.locator('[data-node="sheet"]').click()
    const review=command('review')
    await sheet.locator('.sd-blue').click()
    const checked=await review
    expect(checked.drafts).toHaveLength(scenario.drafts)
    expect(checked.drafts.every((item:{status:string})=>item.status==='pending')).toBe(true)
    expect(actions).toEqual(['preview','run','review'])
  })
}

test('Supplier Status Tracker · 50 offline fallback questions and edits in one isolated employee session', async ({page}) => {
  // This benchmark compares fixed strings. Live prose has a separate semantic smoke check.
  await page.route('**/studio/assist',route=>route.fulfill({json:{reply:null}}))
  test.setTimeout(180_000)
  const errors:string[] = []
  const actions:string[] = []
  page.on('pageerror', e=>errors.push(e.message))
  page.on('request', req=>{
    if (req.method()==='POST' && req.url().endsWith('/api/v1/studio/tracker')) {
      actions.push(req.postDataJSON().action)
    }
  })
  await page.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/login?lang=en')
  await expect(page.locator('#username')).toHaveValue('evelyn.chan@spd.example')
  await page.locator('#sign-in button[type=submit]').press('Enter')
  await page.waitForURL(/view=agents/, {waitUntil:'commit'})
  await page.goto('/?view=agents&mode=2d&lang=en')
  const card = page.locator('.agent-card').filter({hasText:'Supplier Status Tracker'})
  await card.locator('.tool-info').click()
  const editor = page.locator('.supplier-editor')
  await editor.locator('.flow-chat-toggle').click()
  const chat = page.locator('.query-body')
  const input = chat.getByLabel('Message Query')
  const replies = chat.locator('.bubble.query .chat-reply')
  await expect(input).toBeVisible()
  const cases:{id:string;group:string;ms:number;passed:boolean}[] = []
  for (const c of supplierCases) {
    await input.fill(c.prompt)
    const index = await replies.count()
    // Wait for each turn's own workspace write before sending the next prompt.
    // Rendering latency is sampled before waiting on the persistence assertion.
    const commit = page.waitForResponse(r => r.url().endsWith('/api/v1/studio/workspace') &&
      r.request().method()==='PUT' &&
      r.request().postDataJSON()?.items?.['session:acb-supplier']?.messages?.at(-2)?.text===c.prompt,
      {timeout:10_000})
    const start = performance.now()
    await input.press('Enter')
    const reply = replies.nth(index)
    await reply.waitFor({state:'visible',timeout:10_000})
    const text = (await reply.innerText()).replace(/\s+/g,' ')
    const ms = Number((performance.now()-start).toFixed(2))
    const saved = await commit
    const {items,runs} = saved.request().postDataJSON()
    const patch = items.supplierConfig
    const editOK = c.patch ? Object.entries(c.patch).every(([key,v])=>patch?.[key]===v) : patch===undefined
    const passed = text.toLowerCase().includes(c.en.toLowerCase()) &&
      !/(?:AR-|RK-|EM-)\d{4,}|@acb\.example|https?:\/\//i.test(text) &&
      saved.ok() && editOK && !runs.length && !actions.length
    cases.push({id:c.id,group:c.group,ms,passed})
    expect.soft(passed,c.id+' '+saved.status()+' '+JSON.stringify(patch)+' '+text).toBe(true)
    if (c.patch) {
      for (const key of ['mail','extract','gmail'] as const) {
        const value = c.patch[key]
        if (value !== undefined) await expect.soft(editor.locator('[data-node="'+key+'"]')).toHaveCount(value ? 1 : 0)
      }
    }
  }
  const count = cases.length
  const passed = cases.filter(c=>c.passed).length
  const p95ms = cases.map(c=>c.ms).sort((a,b)=>a-b)[Math.ceil(count*.95)-1]
  console.log('SUPPLIER_UI_BENCHMARK '+JSON.stringify({count,passed,p95ms,cases}))
  expect(count).toBe(50)
  expect(passed).toBe(count)
  expect(actions).toEqual([])
  expect(errors).toEqual([])
})

test('reopen a synchronized Tracker from its Canvas URL without creating or running anything',async({page,context})=>{
  test.setTimeout(90000)
  await context.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/login?lang=en')
  await page.locator('#sign-in button[type=submit]').press('Enter')
  await page.waitForURL(/view=(agents|mirror-setup)/,{waitUntil:'commit'})
  await page.goto('/?view=agents&mode=2d&lang=en')
  await page.locator('.agent-card').filter({hasText:'Supplier Status Tracker'}).locator('.tool-info').press('Enter')
  const graph=async(tab:typeof page)=>{
    const board=tab.locator('.supplier-canvas')
    const nodes=board.locator('[data-node]')
    const edges=board.locator('.react-flow__edge')
    await expect(nodes).toHaveCount(13,{timeout:18000})
    await expect(edges).toHaveCount(12)
    const ids=await nodes.evaluateAll(ns=>ns.map(n=>n.getAttribute('data-node')).sort())
    const links=await edges.evaluateAll(es=>es.map(e=>e.getAttribute('data-id')).sort())
    expect(links.every(Boolean)).toBe(true)
    expect(new Set(links).size).toBe(links.length)
    return {ids,links}
  }
  const initial=await graph(page)
  const url=new URL(page.url())
  expect(url.searchParams.get('project')).toBeTruthy()
  const writes:string[]=[]
  context.on('request',r=>{
    const path=new URL(r.url()).pathname
    if(r.method()==='POST'&&/\/(learn\/(chat|project(?:\/preview|\/run)?)|studio\/(tracker|run|report))$/.test(path))
      writes.push(path)
  })
  await page.reload({waitUntil:'domcontentloaded'})
  expect(await graph(page)).toEqual(initial)
  const tab=await context.newPage()
  url.searchParams.set('lang','vi')
  await tab.goto(url.href)
  expect(await graph(tab)).toEqual(initial)
  url.searchParams.set('project',randomUUID())
  await tab.goto(url.href)
  await expect(tab.getByRole('alert')).toContainText('Không mở được dự án',{timeout:15000})
  await expect(tab.locator('.flow-run')).toHaveCount(0)
  await tab.getByRole('link',{name:'Về danh sách agent'}).press('Enter')
  await tab.waitForURL(/view=agents/,{waitUntil:'commit'})
  expect(writes).toEqual([])
})
