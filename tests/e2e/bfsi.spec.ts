import { test, expect, type Page } from '@playwright/test'
import { newQuery, openPageChat, shot } from './session'
import { randomUUID } from 'node:crypto'

// Never persist browser test data in the shared employee workspace.
test.beforeEach(async ({page}) => {
  await page.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
})

async function showCards(page: Page) {
  const views = page.locator('.scene-views')
  await expect(views.getByRole('button', { name: '3D' })).toHaveAttribute('aria-pressed', 'true')
  await views.getByRole('button', { name: '2D' }).click()
  await expect(page).toHaveURL(/view=agents.*mode=2d/)
}

async function openStaff(page:Page,role:'atm'|'compliance', vi=false) {
  const lang = vi ? 'vi' : 'en'
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/login?lang='+lang+'&role='+role)
  await expect(page.locator('#sign-in select, #staff-role')).toHaveCount(0)
  await expect(page.locator('#username')).toHaveValue(role==='atm' ? 'linh.nn@spd.example' : 'vy.lt@spd.example')
  await shot(page,'staff-login-'+role)
  await page.locator('#sign-in button[type=submit]').press('Enter')
  // Entry and floor transitions have dedicated WebGL coverage in public-office.
  await page.waitForURL(/view=agents/, { waitUntil: 'commit' })
  await page.goto('/?view=agents&mode=2d' + (vi ? '&lang=vi' : ''))
  await expect(page.locator('.agent-card')).toHaveCount(3)
  await expect(page.locator('.bank-toggle')).toContainText(role==='atm'?'Nguyễn Ngọc Linh':'Lê Thanh Vy')
}
async function runCards(page:Page, samples:string[]) {
  for(const [i,hit] of samples.entries()) {
    const card = page.locator('.agent-card').nth(i)
    await card.locator('.agent-cta').click()
    await expect(card.locator('.agent-result')).toContainText(hit)
  }
}
async function build(page:Page, prompt:string, title:string, expected:string) {
  await newQuery(page)
  const input = page.getByLabel('Message Query')
  await input.fill(prompt)
  await input.press('Enter')
  await expect(page.locator('.side-tabs .agent-settings')).toBeEnabled({timeout:35000})
  await page.locator('.rail [data-page="Agents"]').click()
  await showCards(page)
  const card=page.locator('.agent-card').filter({hasText:title})
  await card.locator('.agent-cta').click()
  await expect(card.locator('.agent-result')).toContainText(expected)
}
test('Staff editions keep registers separate, with matching PDF and DOCX', async({request})=>{
  const path='/api/v1/office?workspace=acb&role='
  for(const role of ['atm','compliance']) {
    const {bank} = await (await request.get(path+role)).json()
    expect(bank.profile).toHaveLength(1)
    expect(bank.requests).toEqual([])
    expect(bank.policies).toHaveLength(4)
    expect(bank[role==='atm'?'journals':'grants']).toHaveLength(role==='atm'?120:32)
    expect(bank[role==='atm'?'grants':'journals']).toBeUndefined()
    for(const policy of bank.policies) for(const ext of ['pdf','docx']) {
      const f=await request.get('/api/v1/acb/documents/'+policy.code+'.'+ext)
      expect((await f.body()).subarray(0,2).toString()).toBe(ext==='pdf'?'%P':'PK')
    }
  }
  expect((await request.get(path+'unknown')).status()).toBe(404)
})
test('ATM operator runs three desks, checks the journal and builds a cash forecast',async({page})=>{
  await openStaff(page,'atm')
  await runCards(page,['CASH-03-3','TX-003','TSO-01'])
  await shot(page,'atm-desks')
  await page.locator('.bank-toggle').click()
  await expect(page.getByRole('dialog',{name:'Database and infrastructure'})).toBeVisible()
  await expect(page.locator('.bank-groups button')).toHaveCount(5)
  await expect(page.locator('.bank-groups [data-group="requests"]')).toHaveCount(0)
  await page.locator('.bank-groups button').filter({hasText:'Journals'}).click()
  await expect(page.locator('.bank-entry')).toHaveCount(120)
  await page.locator('.bank-body input').fill('TX-008')
  await expect(page.locator('.bank-entry')).toContainText('2 postings')
  await page.locator('.bank-close').click()
  await openPageChat(page)
  if(await page.locator('.pip-chat-chat').count())await page.route('**/learn/chat',r=>
    r.fulfill({json:{reply:r.request().postDataJSON().view.sample,tools:[],memory:null,proposal:null}}))
  await page.locator('.pa-input').fill('Why TX-008?')
  await page.locator('.pa-input').press('Enter')
  await expect(page.locator('.pa-log, .pip-chat-feed')).toContainText('Duplicate posting')
  await page.keyboard.press('Escape')
  await build(page,'Tạo agent dự báo tiếp quỹ ATM','ATM cash forecast','TMN-01')
  await shot(page,'atm-forecast')
})
test('Compliance reviews remediation, evidence, grants, recurrence and separate sessions',async({page})=>{
  await openStaff(page,'compliance')
  await runCards(page,['ACT-01','ACT-02','GRT-01-1'])
  await shot(page,'compliance-desks')
  await page.locator('.agent-view-trigger').click()
  await page.getByRole('menuitemradio',{name:'Graph'}).click()
  await page.locator('[data-node="Source:BC-18"]').press('Enter')
  await expect(page.locator('.kg-view')).toContainText('Closure evidence')
  await page.locator('.agent-view-trigger').click()
  await page.getByRole('menuitemradio',{name:'Canvas',exact:true}).click()
  await build(page,'Tạo agent tìm lỗi tái diễn qua các kỳ kiểm tra','Recurring findings','2026-Q4')
  await page.locator('.rail [aria-label="Log out"]').click()
  await page.waitForURL(/\/$/)
  await openStaff(page,'atm')
  await expect(page.locator('.agent-card .agent-time[aria-expanded]')).toHaveCount(0)
  await expect(page.locator('.work-scroll')).not.toContainText('Closure evidence')
})
test('Vietnamese mobile record and reviewer lookup',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await openStaff(page,'compliance',true)
  await page.locator('.bank-toggle').press('Enter')
  await expect(page.getByRole('dialog',{name:'Cơ sở dữ liệu và hạ tầng'})).toBeVisible()
  await expect(page.locator('.bank-groups [data-group="journals"]')).toHaveCount(0)
  await page.locator('.bank-groups button').filter({hasText:'Bằng chứng'}).click()
  await page.locator('.bank-body input').fill('EVD-03')
  await expect(page.locator('.bank-entry')).toContainText('ACT-03')
  expect(await page.locator('.work-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
  await shot(page,'compliance-mobile')
})
for(const [prompt,name,hit] of [
  ['Tạo agent kiểm tra RTO và RPO','Recovery exceptions','72/60'],
  ['Tạo agent đối soát lô giao dịch','Batch reconciliation','-1 VND'],
]) test('Infrastructure Query · '+name,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/login')
  await expect(page.locator('#username')).toHaveValue('evelyn.chan@spd.example')
  await page.locator('#sign-in button[type=submit]').press('Enter')
  await page.waitForURL(/view=agents/)
  await page.goto('/?view=agents&mode=2d')
  await build(page,prompt,name,hit)
})
