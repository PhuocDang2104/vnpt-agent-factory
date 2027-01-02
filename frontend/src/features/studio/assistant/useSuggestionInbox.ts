import { useCallback, useEffect, useMemo, useState } from 'react'
import { employeeSession, scoped } from '../employee'
import { useLanguage } from '../language'
import { guidePreview } from '../deployment'
import { mortgageName } from '../mortgage/workflow'
import { canAutomate } from '../mirror/analysis'
import { sampleReview, withSampleContext } from '../mirror/sampleActivity'
import type { MirrorState } from '../mirror/useMirror'
import { preference, savePreference } from '../preference'
import {checkOffers} from './recommendation'
import type {Analysis, Suggestion} from '../mirror/analysis'

export type PipNotice = {
  at: number
  unread: boolean
  count: number
  summary: string
  markRead: () => void
}

export function useSuggestionInbox({ review, sample }: MirrorState, enabled: boolean, viewing: boolean, walking = false) {
  const { vi,language,t } = useLanguage()
  const [attempt, retry] = useState(0)
  const account = employeeSession()
  const current = useMemo(() => {
    if (!enabled) return
    if (walking) return sampleReview(vi,false)
    if (!sample) return review
    return review ? { ...review, analysis: withSampleContext(review.analysis, vi) } : sampleReview(vi, !!account || guidePreview)
  }, [enabled, review, sample, vi, account, walking])
  const [verified,show]=useState<{source:Analysis;account:typeof account;checked:Analysis;pending?:boolean;failed?:boolean}>()
  // Keep the synthetic example out of live Mirror sessions and normal proposal checks.
  const illustrative = (walking || (guidePreview && sample && !review)) && !!current
  useEffect(()=>{
    if(!enabled||!viewing||!current||illustrative)return
    const abort=new AbortController()
    const source=current.analysis
    const example = sample && !review
    const context = sample ? 'example' : 'live'
    let checked: Analysis = {...source, suggestions: []}
    const publish = (suggestions: Suggestion[]) => {
      checked = {...source, suggestions}
      if (!abort.signal.aborted) show({source, account, checked, pending: true})
    }
    async function verify() {
      // Factory checks one request at a time per session. A failure of the manual
      // example should not take away the independent monitoring discussions.
      const ready: Suggestion[] = []
      let failed = false
      let remaining = source.suggestions
      if (example && account) {
        const [manual, ...monitoring] = remaining
        remaining = monitoring
        try {
          const result = await checkOffers({...source, suggestions: [manual]}, language, abort.signal, undefined, context)
          const item = result.suggestions[0]
          if (item?.ask) failed = true
          else if (item) {
            ready.push(item)
            publish(ready)
          }
        } catch { failed = true }
      }
      if (abort.signal.aborted) return
      const result = await checkOffers({...source, suggestions: remaining}, language, abort.signal,
        items => publish([...ready, ...items]), context)
      if (!abort.signal.aborted) show({source, account, checked: {...source, suggestions: [...ready, ...result.suggestions]}, failed})
    }
    void verify().catch(() => {
      if (!abort.signal.aborted) show({source, account, checked, failed: true})
    })
    return ()=>abort.abort()
  },[current,enabled,viewing,language,attempt,account,sample,review,illustrative])
  const gate=verified?.account===account && verified?.source===current?.analysis?verified:undefined
  const tourExample = illustrative && walking
  const tasks: Suggestion[] = tourExample ? [{
    evidence:['P1'],decision:'create',action:'tracker',title:mortgageName,
    reason:t('Bạn kiểm tra chứng từ vay mua nhà và cập nhật bảng trạng thái.','You check mortgage documents and update a status sheet.'),
    human:t('Tôi có thể ghép hồ sơ và soạn thư nhắc để bạn duyệt.','I can match the records and draft reminders for your review.'),
    offer:'MH-4821 · MH-4835',
    prompt:t('Đối chiếu hồ sơ vay mua nhà và tạo bảng trạng thái cho tôi duyệt.','Check mortgage documents and prepare a status sheet for review.'),
    ask:false,continuous:false,
  }] : guidePreview && illustrative
    // Standalone preview has no Factory server. Show the sample cards outside the guided tour.
    ? current.analysis.suggestions.map(item=>({...item,continuous:!item.exampleRow,ask:!item.exampleRow}))
    : gate?.checked.suggestions.filter(canAutomate)??[]
  const incoming=illustrative || (gate&&!gate.pending)?tasks:current?.analysis.suggestions.filter(canAutomate)??[]

  // Only the demo's language-independent task IDs and arrival time persist.
  // A reviewed session stays in this tab, including its read state.
  const key = scoped('pip.suggestions.v1')
  const batch = incoming.map(item => item.evidence.join('-')).sort().join('.')
  const [arrival] = useState(() => Date.now())
  const [saved, setSaved] = useState(() => preference(key))
  const [seenReview, setSeenReview] = useState<number>()
  const [savedBatch, savedAt, read] = saved?.split(':') ?? []
  const at = review?.receivedAt ?? (savedBatch === batch ? Number(savedAt) || arrival : arrival)
  const unread = review ? seenReview !== review.receivedAt : savedBatch !== batch || read !== 'read'
  const markRead = useCallback(() => {
    if (illustrative) return
    if (review) {
      setSeenReview(review.receivedAt)
    } else if (batch) {
      const value = `${batch}:${at}:read`
      setSaved(value)
      savePreference(key, value)
    }
  }, [review, batch, at, key, illustrative])

  useEffect(() => {
    if (!batch || illustrative) return
    if (viewing && unread) markRead()
    else if (!review && savedBatch !== batch) {
      const value = `${batch}:${at}:unread`
      setSaved(value)
      savePreference(key, value)
    }
  }, [batch, viewing, unread, markRead, review, savedBatch, at, key, illustrative])

  const notice: PipNotice | undefined = incoming.length ? {
    at, count: incoming.length, unread: unread && !viewing, markRead,
    summary: (gate && !gate.pending) || illustrative ? tasks.map(item => item.title).join(' · ') :
      sample ? t('Xem gợi ý từ nhật ký mẫu.', 'Explore suggestions from a sample log.')
        : t('Xem các việc lặp lại để kiểm tra khả năng tự động hóa.', 'Review repeated tasks with Factory.'),
  } : undefined
  return { notice, feed: { review: current, tasks, sample: walking || sample, example: walking || !review, illustrative:tourExample,
    checking: !illustrative && !!(current&&(!gate||gate.pending)),
    retry: gate?.failed ? () => { show(undefined);retry(n=>n+1) } : undefined,
  } }
}
