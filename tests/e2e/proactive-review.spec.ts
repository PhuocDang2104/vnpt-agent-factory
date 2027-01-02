import {expect, test, type Page} from '@playwright/test'
import {randomUUID} from 'node:crypto'

// Use the same Factory gate identifier and graph shape as the reported draft.
async function openContract(page:Page,approved:boolean){
  const labels=['Contract Input','Draft Table',...(approved?['Approve Draft']:[]),'Final Table']
  const skills=['textInput','tableReport',...(approved?['hitl']:[]),'output']
  const nodes=skills.map((skill,i)=>({id:skill==='hitl'?'hitl-2':skill,type:'skill',
    data:{label:labels[i],skill},position:{x:222*i,y:0}}))
  const edges=nodes.slice(1).map(({id},i)=>({source:nodes[i].id,target:id,id:nodes[i].id+'>'+id}))
  const id='qa-'+randomUUID(),started=Math.floor(Date.now()/1000)-360
  const spec={title:'Contract Review',layout:'Table',formula:'Sum',accent:'blue',search:true,csv:true,
    summary:true,fields:[{type:'text',name:'Contract ID'},{type:'text',name:'Obligations'}]}
  const factory={phase:'TESTED',language:'en',id,digest:'e'.repeat(64),graph:{nodes,edges}}
  const request='Require human approval before displaying the final table.'
  const session={id,kind:'agent',automatic:true,skills:skills.slice(0,-1),deskSince:started,
    messages:[{role:'You',text:'Earlier turn not needed for review',time:started,version:1}],
    versions:[{spec,request,started,checkpoints:Array.from({length:10},(_,i)=>started+i),factory}]}
  await page.setExtraHTTPHeaders({'X-Atoms-Sandbox':randomUUID()})
  await page.addInitScript(s=>{
    localStorage.setItem('atoms.mirror.setup','done')
    if(!localStorage.getItem('atomix.workspace.v1'))
      localStorage.setItem('atomix.workspace.v1',JSON.stringify({sessions:[s],current:s.id,version:1}))
  },session)
  const review=page.waitForResponse(r=>r.url().endsWith('/learn/project/chat')&&r.request().method()==='POST')
  await page.goto('/?view=agents&mode=2d&lang=en')
  await page.locator('.agent-card').filter({hasText:'Contract Review'}).locator('.tool-info').click()
  await page.locator('.kind-tableReport').first().waitFor()
  const toggle=page.locator('.flow-chat-toggle')
  if(await toggle.isVisible())await toggle.click()
  const response=await review
  const body=response.request().postDataJSON()
  expect(body).toMatchObject({mode:'suggest',proactive:true,goal:request,canvas:{skills,ids:nodes.map(n=>n.id)}})
  expect(body.history).toBeUndefined()
  await response.finished()
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}

const decision={reason:'Without a checkpoint the draft could be displayed without human review.',
  edits:[{op:'add_review',target:'output',after:''}]}

test('Contract Review rejects a duplicate model offer on a Factory HITL boundary',async({page})=>{
  await page.route('**/learn/project/chat',r=>r.fulfill({json:decision}))
  await openContract(page,true)
  await expect(page.locator('.coach-card')).toHaveCount(0)
  await expect(page.locator('.kind-hitl')).toHaveCount(1)
})

test('an explicit skip leaves an unreviewed draft alone',async({page})=>{
  await page.route('**/learn/project/chat',r=>r.fulfill({json:{reply:null}}))
  await openContract(page,false)
  await expect(page.locator('.coach-card')).toHaveCount(0)
  await expect(page.locator('.kind-hitl')).toHaveCount(0)
})

test('the suggestion needs consent and Undo restores the original draft',async({page})=>{
  await page.route('**/learn/project/chat',r=>r.fulfill({json:decision}))
  await openContract(page,false)
  const card=page.locator('.coach-card')
  await expect(card).toContainText(decision.reason)
  await expect(page.locator('.kind-hitl')).toHaveCount(0)
  await card.getByRole('button',{name:'Apply',exact:true}).click()
  await expect(page.locator('.kind-hitl')).toHaveCount(1)
  await expect(page.locator('.canvas-pointer[data-state="done"] .cursor-note')).toHaveText('Draft updated.')
  await page.locator('.coach-controls').getByRole('button',{name:'Undo'}).click()
  await expect(page.locator('.kind-hitl')).toHaveCount(0)
  await expect(card).toHaveCount(0)
})

async function reopen(page:Page){
  await page.goto('/?view=agents&mode=2d&lang=en')
  await page.locator('.agent-card').filter({hasText:'Contract Review'}).locator('.tool-info').click()
  await page.locator('.kind-tableReport').first().waitFor()
  const toggle=page.locator('.flow-chat-toggle')
  if(await toggle.isVisible())await toggle.click()
}

const effect={skill:'hitl',anchor:'output'}
const stored=(page:Page)=>page.evaluate(()=>{
  const workspace=JSON.parse(localStorage.getItem('atomix.workspace.v1')!)
  return workspace.sessions.find((s:{id:string})=>s.id.startsWith('qa-')).versions[0].intent
})

test('intent after manual deletion is uncertain until the person answers, survives reopen',async({page})=>{
  await page.route('**/learn/project/chat',r=>{
    const {intent}=r.request().postDataJSON()
    if(!intent?.choices?.length)return r.fulfill({json:{reply:null}})
    return r.fulfill({json:intent.choices[0].status==='uncertain'?
      {clarification:decision.edits[0],reason:decision.reason}:decision})
  })
  await openContract(page,true)
  await page.locator('.kind-hitl').first().click({button:'right'})
  await page.locator('.canvas-actions').getByRole('button',{name:'Edit',exact:true}).click()
  await page.locator('.flow-remove').click()
  await expect(page.locator('.kind-hitl')).toHaveCount(0)
  await expect.poll(async()=>(await stored(page))?.choices).toEqual([{...effect,status:'uncertain'}])
  const card=page.locator('.coach-card')
  await expect(card).toContainText('Should it stay out')
  await expect(card.getByRole('button',{name:'Apply'})).toHaveCount(0)
  await card.getByRole('button',{name:'Keep removed'}).press('Enter')
  await expect.poll(async()=>(await stored(page)).choices).toEqual([{...effect,status:'waived'}])
  const request=page.waitForResponse(r=>r.url().endsWith('/learn/project/chat'))
  await reopen(page)
  const answer=await request
  expect(answer.request().postDataJSON().intent.choices).toEqual([{...effect,status:'waived'}])
  await answer.finished()
  await expect(card).toHaveCount(0)
  await expect(page.locator('.kind-hitl')).toHaveCount(0)
})

test('intent confirmed in Pip is distinct from dismissal and can be undone',async({page})=>{
  await page.route('**/learn/project/chat',r=>r.fulfill({json:{reply:null}}))
  await openContract(page,true)
  const input=page.locator('.query-body textarea:visible').first()
  await input.fill('Remove HITL from Final Table')
  await input.press('Enter')
  const card=page.locator('.coach-card')
  await expect(card).toContainText('Remove HITL')
  expect((await stored(page))?.choices).toBeUndefined()
  await card.getByRole('button',{name:'Apply',exact:true}).click()
  await expect.poll(async()=>(await stored(page))?.choices).toEqual([{...effect,status:'waived'}])
  await page.locator('.coach-controls').getByRole('button',{name:'Undo'}).click()
  await expect(page.locator('.kind-hitl')).toHaveCount(1)
  await expect.poll(async()=>((await stored(page))?.choices??[])).toEqual([])
})

test('intent changes only after explicit confirmation of a requirement-only offer',async({page})=>{
  const detail='Human approval is no longer required for the final table.'
  const requirement={field:'approval',detail,status:'waived',...effect}
  await page.route('**/learn/project/chat',r=>{
    const body=r.request().postDataJSON()
    return r.fulfill({json:body.mode==='ask'?{requirement}:{reply:null}})
  })
  await openContract(page,true)
  const input=page.locator('.query-body textarea:visible').first()
  await input.fill(detail)
  await input.press('Enter')
  const card=page.locator('.coach-card')
  await expect(card).toContainText(detail)
  expect((await stored(page))?.choices).toBeUndefined()
  await card.getByRole('button',{name:'Apply'}).click()
  await expect.poll(async()=>(await stored(page))?.decisions.approval.detail).toBe(detail)
  await expect(page.locator('.kind-hitl')).toHaveCount(1)
})
