import { createPortal } from 'react-dom'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '../language'
import { Pip } from '../recorder/workspace/Pip'
import { Mark } from '../mortgage/Graph'
import { useDemoClock } from './useDemoClock'
import { DemoControl } from './DemoControl'

// A sibling of the textarea, never a value or an input event on the real form.
export function PromptDemo({form}:{form:HTMLElement|null}) {
  const {t} = useLanguage()
  const prompt = t('Tạo một agent đối chiếu chứng từ vay mua nhà và cập nhật bảng trạng thái.','Create an agent that checks mortgage documents and updates the status sheet.')
  const typedAt = 240 + prompt.length * 45
  const clock = useDemoClock(typedAt+3500,true)
  const thinking = clock.time>=typedAt+300 && clock.time<typedAt+2050
  const count = Math.max(0,Math.floor((clock.time-240)/45))
  const text = prompt.slice(0,count)
  const sample = <div className="sg-typing" aria-hidden>
    <span>{text}</span><i/>{prompt.slice(count)}
  </div>
  return <>
    {form ? createPortal(sample,form) : sample}
    <span className="cp-sr">{prompt}</span>
    <div className="sg-apps">
      {thinking ? <div className="sg-thinking"><Pip motion="thinking"/>{t('Pip đang suy nghĩ…','Pip is thinking…')}</div> :
        <><span><Mark id="applications"/>SPD Bank</span><ArrowRight/><Pip motion="idle"/><ArrowRight/><span><Mark id="sheet"/>Sheets</span></>}
      {!clock.still && <DemoControl {...clock}/>}
    </div>
  </>
}
