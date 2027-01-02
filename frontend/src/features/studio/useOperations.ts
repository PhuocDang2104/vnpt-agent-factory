import { committedTraces } from './runtimeTrace'
import { registerOf } from './manualRegister'
import { tableExecution } from './assistant/tableProject'
import { prepareAnalysis, AnalysisError } from './rankAnalysis'
import { checkWorker } from './pipeline'
import { lockedRules } from './factory'
import { collectRecordings } from './operations'
import { collectBoard } from './tenderBoard'
import { arrange, relocate, type Layout } from '@/plugins/office3d/atomix/Bays'
import type { Graph } from './pipeline'
import { useEffect, useMemo, useRef, useState } from 'react'
import { account, type RunEntry } from './shared'
import type { Session } from './factory'
import {
  collectForRun,
  decideReview,
  assertReviewCurrent,
  deferMissedRun,
  configure,
  desksFor,
  execute,
  executeCanvas,
  initialRecord,
  publishWorkflow,
  scheduleDue,
  type Desk,
  type Registry,
  type Settings,
} from './operations'

import { scoped } from './employee'
import type { Bank } from './bank'

const name = scoped('atomix.operations.v1')
type Update = (current: Registry) => Registry

// Read the latest configuration and consume deadlines inside the same transaction.
// Competing tabs can observe a completed run, but cannot spend its deadline twice.
export function localRegistry(update?: Update): Promise<Registry> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(name, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('library')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('library', update ? 'readwrite' : 'readonly')
      const store = tx.objectStore('library')
      const read = store.get('desks')
      let result: Registry
      tx.onabort = () => reject(tx.error ?? Error('Library storage unavailable.'))
      tx.oncomplete = () => resolve(result)
      read.onsuccess = () => {
        try {
          const old = read.result ?? {}
          result = update ? update(old) : old
          if (result !== old) store.put(result, 'desks')
        } catch (error) {
          reject(error)
          tx.abort()
        }
      }
      db.close()
    }
  })
}

async function transaction(update?: Update): Promise<Registry> {
  const store = account
  if (!store) return localRegistry(update)
  const current = store.registry()
  if (!update) return current
  const next = update(current)
  const changes: Record<string,unknown> = {}
  const runs: RunEntry[] = []
  for (const [desk,state] of Object.entries(next)) {
    if (current[desk] === state) continue
    const {history,...config} = state
    changes['desk:'+desk] = config
    if (history.length && history[0] !== current[desk]?.history[0])
      runs.push({desk,receipt:history[0]})
  }
  if (!await store.write(changes,runs)) throw Error('Run or settings not confirmed. Check sync status.')
  return store.registry()
}

export function useOperations(sessions: Session[], bank?: Bank) {
  const layoutKey = scoped('atomix.desks.v1')
  const readLayout = (): Layout => {
    if (account) return account.read<Layout>('layout') ?? {}
    try { return JSON.parse(localStorage.getItem(layoutKey) || '{}') ?? {} }
    catch { return {} }
  }
  const [layout, place] = useState(readLayout)
  const desks = arrange(desksFor(sessions), layout).map(d => ({ ...d, bank }))
  useEffect(() => {
    if (account) return account.subscribe(keys => { if (keys.has('layout')) place(readLayout()) })
    const sync = (event: StorageEvent) => {
      if (event.key === layoutKey) place(readLayout())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const latest = useRef(desks)
  latest.current = desks
  const [stored, set] = useState<Registry>(()=>account?.registry() ?? {})
  // Align old deadlines for both the visible forecast and timer without writing on sign-in.
  const records = useMemo(() => {
    const aligned = { ...stored }
    for (const [id, state] of Object.entries(stored)) {
      const due = scheduleDue(state)
      if (due !== state.due) aligned[id] = { ...state, due }
    }
    return aligned
  }, [stored])
  const [problem, report] = useState('')
  const [ready, loaded] = useState(!!account)
  const [working, mark] = useState('')
  const channel = useRef<BroadcastChannel | null>(null)
  useEffect(() => {
    const shared = account
    if (shared) return shared.subscribe(keys => {
      if (keys.has('runs') || [...keys].some(k=>k.startsWith('desk:'))) set(shared.registry())
    })
    let closed = false
    const refresh = () => {
      void transaction()
        .then((data) => {
          if (!closed) {
            set(data)
            loaded(true)
          }
        })
        .catch(() => {
          if (!closed) report('Enable browser storage to configure and run agents.')
        })
    }
    try {
      channel.current = new BroadcastChannel(name)
      channel.current.onmessage = refresh
    } catch {
      // Restricted profiles still refresh from IndexedDB when the window regains focus.
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      closed = true
      window.removeEventListener('focus', refresh)
      channel.current?.close()
      channel.current = null
    }
  }, [])

  async function commit(update: Update) {
    try {
      let publish: (()=>void)|undefined
      const result = await transaction(current=>{
        const next=update(current)
        publish=committedTraces(current,next)
        return next
      })
      publish?.()
      set(result)
      report('')
      channel.current?.postMessage('refresh')
      return true
    } catch (error) {
      report(error instanceof Error ? error.message : 'Unable to save. Check browser storage.')
      return false
    }
  }

  async function runDesk(id: string, now: number, scheduled: boolean) {
    try {
      // Defer an expired weekday slot before acquiring any external inputs.
      if (scheduled && deferMissedRun(records, id, now) !== records)
        return await commit(current => deferMissedRun(current, id, Date.now()))
      const desk=latest.current.find(d=>d.id===id)
      const factory=desk?.session.versions[desk.version-1]?.factory
      if(desk&&factory?.table){
        const old=records[id]??initialRecord(desk)
        const output=await tableExecution(desk,old.workflow??factory.graph,'Manual')
        if(!output||scheduled)return false
        return await commit(current=>{
          const state=current[id]??initialRecord(desk)
          if(state.edit!==old.edit||state.pendingReview||latest.current.find(d=>d.id===id)?.version!==desk.version)
            throw Error('Reopen the updated agent.')
          return {...current,[id]:{...state,history:[output.receipt,...state.history].slice(0,15)}}
        })
      }
      const feeds = await collectForRun(latest.current, records, id)
      return await commit(current => {
        if (scheduled && current[id]?.edit !== records[id]?.edit) return current
        return execute(latest.current, current, id, scheduled ? Date.now() : now, scheduled, feeds)
      })
    } catch (err) {
      if(err instanceof AnalysisError){report(err.message);return false}
      report(document.documentElement.lang === 'vi' ? 'Không tải được bản tin. Vui lòng chạy lại.'
        : 'Could not load the feed. Please run again.')
      return false
    }
  }

  useEffect(() => {
    if (!ready || !Object.values(records).some((r) => r.due)) return
    let running = false
    let disposed = false
    const tick = async () => {
      if (running) return
      const now = Date.now()
      const due = latest.current.filter((d) => records[d.id]?.due && !records[d.id].pendingReview &&
        records[d.id].due <= now && !account?.hasPendingDesk(d.id))
      if (!due.length) return
      running = true
      for (const desk of due) {
        if (disposed) break
        await runDesk(desk.id, now, true)
      }
      running = false
    }
    const timer = window.setInterval(tick, 5000)
    document.addEventListener('visibilitychange', tick)
    void tick()
    return () => {
      disposed = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [ready, records])

  return {
    desks,
    records,
    ready,
    problem,
    working,
    dismiss: () => report(''),
    async removeLocal(id:string){
      if(account||working)return false
      try {
        const next=await localRegistry(current=>{
          const updated={...current}
          delete updated[id]
          for(const [key,desk] of Object.entries(updated))if(desk.settings.next===id)
            updated[key]={...desk,settings:{...desk.settings,next:''}}
          return updated
        })
        set(next)
        const layout={...readLayout()}
        delete layout[id]
        localStorage.setItem(layoutKey,JSON.stringify(layout))
        localStorage.removeItem(scoped('atomix.flow.v1.'+(id==='industry-radar'?'radar':'desk:'+id)))
        place(layout)
        channel.current?.postMessage('changed')
        return true
      } catch { return false }
    },
    move: (id: string, to: number) => {
      const saved = readLayout()
      if (JSON.stringify(saved) !== JSON.stringify(layout)) {
        place(saved)
        report('The seating plan changed. Try the move again.')
        return false
      }
      try {
        const updated = relocate(desks, id, to)
        if (account) void account.write({layout:updated})
        else localStorage.setItem(layoutKey, JSON.stringify(updated))
        place(updated)
        report('')
        return true
      } catch {
        report('Unable to save the seating plan. Check browser storage.')
        return false
      }
    },
    publish: (desk: Desk, edit: number, graph?: Graph) =>
      commit((current) => publishWorkflow(desk, current, edit, graph)),
    save: (id: string, edit: number, settings: Settings) =>
      commit((current) => configure(latest.current, current, id, edit, settings, Date.now())),
    runCanvas: async (desk: Desk, graph: Graph, edit: number, table?:import('./inputReport').ReportTable) => {
      mark(desk.id)
      let output: ReturnType<typeof executeCanvas> | undefined
      try {
        const prior=records[desk.id] ?? initialRecord(desk)
        if(prior.pendingReview) throw new AnalysisError('Review the pending task before starting a new run.')
        if(prior.edit!==edit) throw new AnalysisError('Agent settings changed. Reopen Canvas.')
        const sheet=await tableExecution(desk,graph,'Canvas')
        const recordings=await collectRecordings(graph)
        const board = graph.nodes.some(n => n.data.skill === 'apify') ? await collectBoard() : undefined
        if (lockedRules(desk.session)) checkWorker(graph)
        const analysis = !sheet && !table && (recordings || board)
          ? await prepareAnalysis({graph,recordings,board:board?.lines}) : undefined
        const now = Date.now()
        const ok = await commit(current => {
          const state = current[desk.id] ?? initialRecord(desk)
          if (state.pendingReview) throw Error('Review the pending task before starting a new run.')
          if (state.edit !== edit) throw Error('Agent settings changed. Reopen Canvas.')
          if((table||sheet||registerOf(graph))&&latest.current.find(d=>d.id===desk.id)?.version!==desk.version)throw Error('The agent changed. Reopen Canvas.')
          output = sheet ?? executeCanvas(desk,state,graph,now,table,board,recordings,analysis)
          return {...current,[desk.id]:{...state,pendingReview:output.pendingReview,history:[output.receipt,...state.history].slice(0,15)}}
        })
        if (ok) return output
      } catch (err) {
        if(err instanceof AnalysisError)throw err
        report(document.documentElement.lang === 'vi' ? 'Không tải được dữ liệu nguồn.' : 'Could not load the workflow sources.')
      } finally { mark('') }
    },
    decide: async (id:string, token:string, approve:boolean) => {
      mark(id)
      let outcome:ReturnType<typeof decideReview>|undefined
      try {
        const state=records[id]
        const next=state?.settings.next
        const review=state?.pendingReview
        const desk=latest.current.find(d=>d.id===id)
        if(!desk || !review || token!==review.id)throw Error('This review is no longer current.')
        if(approve && review.analysis) assertReviewCurrent(desk,review)
        const resumed=approve && review.analysis ? await prepareAnalysis({
          graph:review.graph,approved:[...review.approved,review.node],context:review.context,
          board:review.apify,recordings:review.recordings,previous:review.analysis,
          policies:desk.bank?.policies,
        }) : undefined
        const feeds=approve && next && state.pendingReview?.trigger!=='Canvas'
          ? await collectForRun(latest.current,records,next) : undefined
        const ok=await commit(current=>{
          outcome=decideReview(latest.current,current,id,token,approve,Date.now(),feeds,resumed)
          return outcome.records
        })
        if(ok) return outcome
      } catch (err) {
        if(err instanceof AnalysisError){report(err.message);return false}
        report('Could not load the next task. Review again when it is available.')
      } finally { mark('') }
    },
    run: async (id: string) => {
      mark(id)
      const ok = await runDesk(id, Date.now(), false)
      mark('')
      return ok
    },
  }
}
export type Operations = ReturnType<typeof useOperations>
