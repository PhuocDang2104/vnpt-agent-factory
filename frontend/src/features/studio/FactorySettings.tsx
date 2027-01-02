import { useEffect, useState } from 'react'
import {
  BookOpen, Box, ChevronDown, CircleUserRound, FileText, Info, Moon, Navigation, Puzzle, Waves,
} from 'lucide-react'
import type { Quality } from '@/plugins/office3d/atomix/Studio'
import { eventName, fullName, product, tagline } from './Brand'
import { endDemo, signedIn } from './DemoAccount'
import { guidePreview, privateWorkspace } from './deployment'
import { SharedSettings } from './AccountSync'
import { employeeSession, googleName, staff } from './employee'
import { useLanguage } from './language'
import './factory-settings.css'

type Props = {
  evening: boolean
  night: (enabled: boolean) => void
  motion: boolean
  animate: (enabled: boolean) => void
  quality: Quality
  setQuality: (quality: Quality) => void
  startTour?: () => void
  openExtensions?: () => void
}

function Credit({ href, children }: { href: string; children: string }) {
  return privateWorkspace ? children : <a href={href} target="_blank" rel="noreferrer">{children}</a>
}

function ModelProfiles() {
  const { t } = useLanguage()
  const [profile, setProfile] = useState<{kimi: boolean; qwen: boolean; deepseek: boolean; live?: string; stt?: string; tts?: string; assistant: string | null; factory: string | null}>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/studio/models', { signal: controller.signal, headers: { 'X-Atoms-Client': 'studio' } })
      .then(r => r.ok ? r.json() : undefined).then(data => { if (data) setProfile(data) }).catch(() => {})
    return () => controller.abort()
  }, [])
  if (!profile) return null
  const status = (active: boolean) => active ? t('Đã cấu hình', 'Configured') : t('Chưa thiết lập', 'Not configured')
  return <details>
    <summary className="settings-row"><Waves aria-hidden /><span>{t("Mô hình AI", "AI models")}</span><ChevronDown aria-hidden /></summary>
    <div className="settings-copy">
      <p>Kimi (SCNet.AI) · {status(profile.kimi)}<br/>Qwen (OpenRouter) · {status(profile.qwen)}<br/>DeepSeek · {status(profile.deepseek)}</p>
      {profile.live && <p>Live · {profile.live}<br/>STT · {profile.stt}<br/>TTS · {profile.tts}</p>}
      {profile.assistant && <p>Pip · {profile.assistant}<br/>Factory · {profile.factory}</p>}
    </div>
  </details>
}

export function FactorySettings({ evening, night, motion, animate, quality, setQuality, startTour, openExtensions }: Props) {
  const { t } = useLanguage()
  const loggedIn = signedIn()
  const member = staff[employeeSession() ?? 'procurement']
  const google = googleName()
  const qualityHint = {
    auto: t('Tự điều chỉnh độ chi tiết 3D theo thiết bị và kích thước màn hình.',
      'Adapts 3D detail to your device and screen size.'),
    enhanced: t('Thêm phản chiếu, bóng đổ và quầng sáng trên thiết bị hỗ trợ.',
      'Adds reflections, shadows and a soft glow on supported devices.'),
    standard: t('Giảm hiệu ứng 3D để di chuyển mượt hơn.', 'Uses fewer 3D effects for smoother navigation.'),
  }

  return (
    <section className="workspace settings" aria-label={t('Cài đặt', 'Settings workspace')}>
      <div className="work-scroll">
        <div className="detail-content settings-content">
          <h2>{t('Cài đặt', 'Settings')}</h2>

          <section>
            <h3>{t('Giao diện', 'Appearance')}</h3>
            <div className="settings-group">
              <label className="settings-row">
                <Moon aria-hidden />
                <span>{t('Chế độ tối', 'Dark mode')}</span>
                <input type="checkbox" role="switch" checked={evening} onChange={e => night(e.target.checked)} />
              </label>
              <label className="settings-row">
                <Waves aria-hidden />
                <span>{t('Giảm chuyển động', 'Reduce motion')}</span>
                <input type="checkbox" role="switch" checked={!motion} onChange={e => animate(!e.target.checked)} />
              </label>
              <div className="settings-row settings-quality">
                <Box aria-hidden />
                <div>
                  <label htmlFor="factory-quality">{t('Chất lượng hiển thị', 'Rendering quality')}</label>
                  <small id="quality-hint">{qualityHint[quality]}</small>
                </div>
                <select id="factory-quality" aria-describedby="quality-hint" value={quality}
                  onChange={e => setQuality(e.target.value as Quality)}>
                  <option value="auto">{t('Tự động', 'Automatic')}</option>
                  <option value="enhanced">{t('Nâng cao', 'Enhanced')}</option>
                  <option value="standard">{t('Tiêu chuẩn', 'Standard')}</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h3>{t('Không gian làm việc', 'Workspace')}</h3>
            <div className="settings-group">
              <div className="settings-row">
                <CircleUserRound aria-hidden />
                <div>
                  {privateWorkspace ? t('Không gian riêng', 'Private workspace') : loggedIn ? google ?? member.name + ' · SPD Bank' : t('Khách', 'Guest')}
                  <small>{privateWorkspace ? t('Dữ liệu mô phỏng', 'Synthetic data') : google
                    ? t('Google · Dùng chung workspace demo của ', 'Google · Shared demo workspace of ') + member.name : loggedIn
                    ? t(member.vi, member.en) + ' · Private VPC' : t('Bản demo công khai', 'Public demo')}</small>
                </div>
                <button className="settings-account" onClick={loggedIn ? endDemo : () => location.assign('/login')}>
                  {loggedIn ? t('Đăng xuất', 'Sign out') : t('Đăng nhập', 'Log in')}
                </button>
              </div>
              <SharedSettings />
              {!privateWorkspace && <ModelProfiles />}
              {openExtensions && <div className="settings-row">
                <Puzzle aria-hidden />
                <div>
                  {t('Tiện ích Chrome', 'Chrome extensions')}
                  <small>{t('Xem ví dụ và cách cài Mirror hoặc Skill Recorder.', 'Learn when to use Mirror or Skill Recorder and how to set them up.')}</small>
                </div>
                <button className="settings-account" data-open-extensions onClick={openExtensions}>
                  {t('Mở', 'Open')}
                </button>
              </div>}
              {!privateWorkspace && !guidePreview && <div className="settings-row">
                <Puzzle aria-hidden />
                <div>
                  {t('Hướng dẫn cài Mirror', 'Mirror setup guide')}
                  <small>{t('Mở lại trang giới thiệu để cài hoặc quản lý ca ghi', 'Reopen the welcome page to install it or manage a session')}</small>
                </div>
                <button className="settings-account" onClick={()=>location.assign('/?view=mirror-setup&from=settings')}>
                  {t('Mở', 'Open')}
                </button>
              </div>}
            </div>
          </section>

          <section>
            <h3>{t('Trợ giúp và thông tin', 'Help & information')}</h3>
            <div className="settings-group">
              {startTour && <div className="settings-row">
                <Navigation aria-hidden />
                <div>
                  {t('Xem lại hướng dẫn', 'Replay tutorial')}
                  <small>{t('Chỉ từng nút cần bấm để giao việc và chạy agent', 'Points to each button you need to hand over a task and run an agent')}</small>
                </div>
                <button className="settings-account" data-tour-replay onClick={startTour}>{t('Mở', 'Open')}</button>
              </div>}
              <details>
                <summary className="settings-row">
                  <BookOpen aria-hidden /><span>{t('Hướng dẫn sử dụng', 'Getting started')}</span><ChevronDown aria-hidden />
                </summary>
                <div className="settings-copy">
                  <p>{t(
                    'Mở Trợ lý và viết việc bạn muốn giao cho Pip. Xem lại các bước trên Canvas rồi bấm Chạy, kết quả nằm trong Hoạt động. Mở Cài đặt agent để đặt lịch.',
                    'Open Assistant and tell Pip about the task. Check the steps on Canvas, then press Run to see results in Activity. Open Agent settings to set a schedule.',
                  )}</p>
                  <p>{t(
                    'Trong Agentic Factory, kéo để di chuyển hoặc giữ Shift và kéo để xoay góc nhìn. Ở chế độ tòa nhà, kéo dọc để bay, kéo bằng chuột phải để di chuyển hoặc dùng WASD và Q/E. Cuộn để thu phóng. Nhấn Home để trở về góc nhìn ban đầu.',
                    'In Agentic Factory, drag to pan or hold Shift and drag to orbit. In Building, drag vertically to fly, right-drag to pan, or use WASD and Q/E. Scroll to zoom. Press Home to reset the camera.',
                  )}</p>
                </div>
              </details>
              <details>
                <summary className="settings-row">
                  <Info aria-hidden /><span>{t('Giới thiệu về', 'About')} {product}</span><ChevronDown aria-hidden />
                </summary>
                <div className="settings-copy">
                  <p lang="en">{fullName}</p>
                  <p>{t('Kéo thả kỹ năng để tạo agent mà không cần viết mã', tagline)}</p>
                  <p>{eventName}</p>
                </div>
              </details>
              <details>
                <summary className="settings-row">
                  <FileText aria-hidden /><span>{t('Nguồn và giấy phép', 'Credits & licenses')}</span><ChevronDown aria-hidden />
                </summary>
                <div className="settings-copy">
                  <p>
                    {t('Tòa tháp ATOMS là không gian làm việc 3D của Hong Kong Studio. Nhân vật gốc do ATOMIX thiết kế. Bối cảnh và nội thất từ ',
                      'The ATOMS tower is the 3D workspace for Hong Kong Studio. Original figures by ATOMIX. Environment and furnishings from ')}
                    <Credit href="https://polyhaven.com/">Poly Haven</Credit>
                    {t(', vật liệu từ ', ', materials from ')}
                    <Credit href="https://ambientcg.com/">ambientCG</Credit>
                    {t(' và mô hình khuôn mặt từ MakeHuman (CC0).', ' and facial mesh from MakeHuman (CC0).')}
                  </p>
                  <p>
                    <Credit href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</Credit>
                    {t(' của ', ' by ')}Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH,{' '}
                    <Credit href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Credit>
                    {t('. Lưới 3D, màu sơn và bề mặt đã được điều chỉnh cho web.', '. Mesh, paint and textures adapted for the web.')}
                  </p>
                </div>
              </details>
            </div>
          </section>
        </div>
      </div>
    </section>
  )
}
