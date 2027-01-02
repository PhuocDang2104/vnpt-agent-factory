import { Check, House, MousePointer2, UserRound } from 'lucide-react'
import { useLanguage } from '../language'
import { samples, statuses } from '../mortgage/workflow'
import { Pip } from '../recorder/workspace/Pip'
import { SymbolIcon } from '../supplier/SymbolIcon'
import { DemoControl } from './DemoControl'
import { useDemoClock } from './useDemoClock'
import type { CSSProperties } from 'react'
import './copy-demo.css'
import './mortgage-lesson.css'

export function MortgageLesson(){
  const {t}=useLanguage()
  const clock=useDemoClock(8100)
  const {time,playing,done}=clock
  const human=time<2900, handoff=!human&&time<4200
  const index=time<4200?0:time<6100?1:2
  const ms=(time-[0,4200,6100][index])*(index?1.45:1)
  const writing=ms>=780
  const active=samples[index]
  return <div className="cp-story">
    <div className="cp-note" role="status">
      {human?<i className="cp-human"><UserRound/></i>:<Pip motion={done?'idle':'working'}/>}
      <span>{human?t('Evelyn đối chiếu hồ sơ đầu tiên. Pip quan sát.','Evelyn checks the first application while Pip watches.'):
        t('Pip áp dụng quy tắc cho hai hồ sơ còn lại.','Pip repeats the check for the next two applications.')}</span>
    </div>
    <div className="cp-demo" data-demo="recorder" data-playing={playing} data-complete={done}
      style={{'--copy-progress':time/81+'%'} as CSSProperties}>
      <div className="ml-board">
        <section><b><House/> SPD Bank</b>
          {samples.map(({id,name,item},i)=><div key={id} data-active={i===index&&!writing}>
            <strong>{name}</strong><small>{id}</small>
            <span>{i===0?t('2/3 sao kê','2 of 3 statements'):item+(i===1?' · Pending':' · Verified')}</span>
          </div>)}
        </section>
        <section><b><SymbolIcon id="sheet"/> Google Sheets</b>
          {samples.map(({id,status},i)=><div key={id} data-active={index===i&&writing} data-filled={i<index||i===index&&ms>=2250}>
            {i<index||i===index&&writing?<><strong>{id}</strong>
              <span>{t(statuses[status],status).slice(0,i<index?100:Math.max(0,Math.floor((ms-940)/60)))}</span></>:i+2}
          </div>)}
        </section>
        {handoff?<div className="cp-handoff"><Pip motion="working"/>{t('Đến lượt Pip','Pip takes over')}</div>:
          !done&&<div className="cp-cursor" style={{left:writing?'82%':'32%',top:28+index*28+'%'}}>
            {human?<MousePointer2/>:<Pip motion="working"/>}
          </div>}
      </div>
      <div className="cp-log"><span className="cp-result"><Check/>{done?t('Đã kiểm tra 3 hồ sơ','3 applications checked'):active.id+' · '+(writing?'Google Sheets':'SPD Bank')}</span>
        <DemoControl {...clock}/></div>
    </div>
  </div>
}
