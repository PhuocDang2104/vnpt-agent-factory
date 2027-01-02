import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, FileStack, ListFilter, Play,
  RotateCcw, ShieldCheck, Sparkles, Table2, X,
} from 'lucide-react'
import { Pip } from '../recorder/workspace/Pip'
import { useLanguage } from '../language'
import supplier from '../assistant/supplier-demo.svg'
import invoice from '../assistant/invoice-demo.svg'
import {
  amount, contracts, describeAgent, examples, invoices, keepExample, previewRows, savedExamples, tasks,
  type Example, type Result,
} from './exampleAgent'
import './first-agent.css'

const art = { contracts:supplier, invoices:invoice }
const phases = ['Describe', 'Test', 'Review']
type Props = { entry:string; skip:()=>void; finish:()=>void }

export function QuickStartLink({open}:{open:()=>void}) {
  const {t}=useLanguage()
  const title=t('Hướng dẫn','Tutorial')
  return <button type="button" className="fa-launch" onClick={open} aria-label={title} aria-haspopup="dialog">
    <span className="fa-play" aria-hidden="true"><Play fill="currentColor" strokeWidth={1.5}/></span>
    <span className="fa-name">{title}</span>
  </button>
}

function Progress({step}:{step:number}) {
  return <ol className="fa-progress" aria-label="Build an agent">
    {phases.map((name,i) => <li key={name} data-done={i<step} aria-current={i===step?'step':undefined}>
      <span>{i<step ? <Check/> : i+1}</span>{name}
    </li>)}
  </ol>
}

function Workflow({task}:{task:Example}) {
  const symbols = [FileStack,ShieldCheck,Table2]
  return <ol className="fa-flow" aria-label="How this agent works">
    {tasks[task].steps.map((name, i) => {
      const Icon = symbols[i]
      return <li key={name}>
        <span><Icon/>{name}</span>
        {i<2 && <ArrowRight aria-hidden/>}
      </li>
    })}
  </ol>
}

function StatusSheet({rows,task}:{rows:Result[]; task:Example}) {
  const [expanded, setExpanded] = useState('')
  const tracker = task === 'contracts'
  if (!rows.length) return <div className="fa-allclear"><Check/>No items need a follow-up. Show all results to see both records.</div>
  return <div className="fa-sheet" role="group" aria-label="Sample results">
    <div className="fa-columns" aria-hidden>
      <span>{tracker?'Contract':'Invoice'}</span><span>{tracker?'Waiting':'Difference (VND)'}</span>
      <span>Status</span><span>Owner</span><span/>
    </div>
    {rows.map(row => <div key={row.id} className="fa-row">
      <button className="fa-columns" aria-expanded={expanded===row.id}
        onClick={()=>setExpanded(expanded===row.id?'':row.id)}>
        <span className="fa-id"><b>{row.id}</b><small>{row.name}</small></span>
        <span className="fa-number">{row.detail}{!tracker && <span className="fa-mobile"> VND</span>}</span>
        <span><span className="fa-tag" data-warn={row.needsReview}>{row.status}</span></span>
        <span className="fa-owner"><span className="fa-mobile">Owner · </span>{row.owner}</span>
        <span className="fa-why">Why?<ChevronDown/></span>
      </button>
      {expanded===row.id && <p className="fa-reason">{row.explanation}</p>}
    </div>)}
  </div>
}

export function FirstAgent({entry, skip, finish}: Props) {
  const [saved] = useState(savedExamples)
  const reopening = saved.find(agent=>agent.task===entry)
  const [step,setStep] = useState(reopening ? 1 : 0)
  const [task,choose] = useState<Example>(entry==='invoices'?'invoices':'contracts')
  const [only,filter] = useState(reopening?.exceptionsOnly ?? false)
  const [reviews,setReviews] = useState(()=>contracts.map(row=>row.cleared))
  const [billed,setBilled] = useState(()=>invoices.map(row=>String(row.billed)))
  const [typing,edit] = useState<number>()
  const [problem,report] = useState(false)
  const [rows,setRows] = useState<Result[]>([])
  const [changed,markChanged] = useState(false)
  const region = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(step)
  const tracker = task==='contracts'
  const info = tasks[task]
  const agent = {task,exceptionsOnly:only}
  const existing = saved.find(a=>a.task===task)
  const edited = existing && existing.exceptionsOnly!==only
  const valid = tracker || billed.every(s=>/^\d{1,12}$/.test(s))
  const visible = rows.filter(row=>!only||row.needsReview)
  const passed = rows.filter(row=>!row.needsReview).length
  const result = tracker
    ? (passed===1 ? 'One contract is ready to sign' : passed ? 'Both contracts are ready to sign' : 'Both contracts need review')
    : (passed===1 ? 'One invoice needs review' : passed ? 'Both invoices match' : 'Both invoices need review')
  const title = step===0 ? 'Build your first agent' : step===1 ? info.name : result
  const lead = step===0 ? 'I’m Pip. Pick a task and I’ll turn it into an agent you can run again.'
    : step===1 ? info.question : info.guard
  useLayoutEffect(()=>{
    if (previous.current===step) return
    previous.current=step
    if (region.current) region.current.scrollTop=0
    heading.current?.focus({preventScroll:true})
  },[step])
  function back() {
    report(false)
    if (step===1 && reopening) finish()
    else setStep(step-1)
  }
  function run() {
    if(!valid) return
    setRows(previewRows(task,reviews,billed))
    setStep(2)
  }
  function save() {
    if(!keepExample(agent)) return report(true)
    finish()
  }
  return <section className="fa-guide" ref={region} aria-labelledby="fa-heading">
    <div className="fa-top">
      <div>{step>0 && <button onClick={back}><ArrowLeft/> {step===1 && reopening?'Agents':'Back'}</button>}</div>
      <Progress step={step}/>
      <button className="fa-exit" onClick={reopening?finish:skip}>{reopening?'Close':'Skip guide'}<X/></button>
    </div>
    <div className="fa-center">
      <div className="fa-content" key={step} data-stage={step}>
        <div className="fa-intro">
          <Pip motion={step===1?'thinking':'idle'}/>
          <h1 id="fa-heading" tabIndex={-1} ref={heading}>{title}</h1>
          <p>{lead}</p>
        </div>
        {step===0 && <>
          <div className="fa-choices" role="group" aria-label="Choose a task">
            {examples.map(id=><button key={id} aria-pressed={task===id} onClick={()=>{
              if(task!==id){choose(id); filter(false); markChanged(false)}
            }}>
              <img src={art[id]} alt=""/>
              <span><b>{tasks[id].title}</b><small>{tasks[id].subtitle}</small></span>
              <span className="fa-tick">{task===id && <Check/>}</span>
            </button>)}
          </div>
          <div className="fa-panel fa-prompt">
            <div className="fa-label"><Sparkles/>Your request to Pip</div>
            <p aria-live="polite">{describeAgent(agent)}</p>
            <div className="fa-foot">
              <label className="fa-filter"><ListFilter/>
                <select value={only?'some':'all'} aria-label="Choose what to show"
                  onChange={e=>filter(e.target.value==='some')}>
                  <option value="all">All {task}</option>
                  <option value="some">{tracker?'Follow-ups only':'Differences only'}</option>
                </select><ChevronDown/>
              </label>
              <button className="fa-primary" onClick={()=>setStep(1)}>Create sample agent<ArrowRight/></button>
            </div>
          </div>
          <div className="fa-caption"><ShieldCheck/>Sample data only. No setup or account needed.</div>
        </>}
        {step===1 && <>
          <Workflow task={task}/>
          <div className="fa-panel fa-test">
            <div className="fa-panel-heading"><b>{tracker?'Lotus Storage':'Purchase orders'}</b><span>Sample data</span></div>
            <div className="fa-inputs fa-labels">
              <span>{tracker?'Contract':'Invoice / Order'}</span>
              <span>{tracker?'Waiting':'Ordered (VND)'}</span>
              <span>{tracker?'Latest risk review':'Billed (VND)'}</span>
            </div>
            {tracker ? contracts.map((row,i)=><div key={row.id} className="fa-inputs">
              <span className="fa-id"><b>{row.id}</b><small>{row.name}</small><small className="fa-mobile">Waiting {row.days} days</small></span>
              <span>{row.days} days</span>
              <label className="fa-field">
                <select aria-label={'Latest risk review for '+row.id} value={reviews[i]?'clear':'open'}
                  onChange={e=>setReviews(reviews.map((r,j)=>j===i?e.target.value==='clear':r))}>
                  <option value="open">In review</option><option value="clear">Cleared</option>
                </select><ChevronDown/>
              </label>
            </div>) : invoices.map((row,i)=><div key={row.code} className="fa-inputs">
              <span className="fa-id"><b>{row.invoice}</b><small>{row.code}</small>
                <small className="fa-mobile">Order · {amount(row.amount)}</small>
              </span>
              <span>{amount(row.amount)}</span>
              <input type="text" inputMode="numeric" aria-label={'Billed amount in VND for '+row.invoice}
                onFocus={e=>{edit(i); const field=e.currentTarget; requestAnimationFrame(()=>field.select())}}
                onBlur={()=>edit(undefined)}
                aria-invalid={!/^\d{1,12}$/.test(billed[i])} maxLength={15}
                value={typing===i||!/^\d{1,12}$/.test(billed[i])?billed[i]:amount(Number(billed[i]))}
                onChange={e=>setBilled(billed.map((n,j)=>j===i?e.target.value.replace(/[, ]/g,''):n))}/>
            </div>)}
            {!valid && <p role="alert">Enter a whole VND amount with up to 12 digits.</p>}
            <div className="fa-foot">
              <span className="fa-note"><ListFilter/>{only?info.some:info.all}</span>
              <button className="fa-primary" onClick={run} disabled={!valid}><Play fill="currentColor"/>Run on sample data</button>
            </div>
          </div>
          <div className="fa-caption">{info.hint}</div>
        </>}
        {step===2 && <>
          <div className="fa-panel fa-test">
            <div className="fa-panel-heading"><b>{info.steps[2]}</b>
              <span aria-live="polite">{visible.length} of 2 shown · Sample data</span>
            </div>
            <StatusSheet rows={visible} task={task}/>
            <div className="fa-change">
              <span><Sparkles/>{changed?'Pip updated the report':'Try a change with Pip'}</span>
              <button onClick={()=>{markChanged(true);filter(!only)}}>{only?'Show all '+task:tracker?'Show only follow-ups':'Show only differences'}<ArrowRight/></button>
            </div>
          </div>
          <div className="fa-foot fa-finish">
            <button onClick={()=>setStep(1)}><RotateCcw/>Change sample data</button>
            <button className="fa-primary" onClick={save}>
              {existing ? edited ? 'Update saved agent' : 'Back to My agents' : 'Save to My agents'}<ArrowRight/>
            </button>
          </div>
          {problem ? <p role="alert">Allow local storage to keep this example in My agents.</p>
            : <div className="fa-caption">Only the sample task and filter are saved in this browser.</div>}
        </>}
      </div>
    </div>
  </section>
}
