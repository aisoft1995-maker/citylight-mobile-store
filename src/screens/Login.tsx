import { useState } from 'react'
import { useAuth } from '../app/authStore'
import { USE_MOCK } from '../app/env'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
const fieldWrap = { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '0 14px' } as const
const input = { flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '13px 0', font: 'inherit', fontSize: 14, color: 'var(--text)' } as const
const errText = { margin: '4px 0 0', fontSize: 12, color: 'var(--err)', fontWeight: 600 } as const
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Login() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const showPw = useStore((s) => s.showPw)
  const togglePw = useStore((s) => s.togglePw)
  const doLogin = useStore((s) => s.doLogin)
  const go = useStore((s) => s.go)
  const toastKey = useStore((s) => s.toastKey)
  const login = useAuth((s) => s.login)
  const status = useAuth((s) => s.status)
  const authError = useAuth((s) => s.error)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErr, setFieldErr] = useState<{ email?: string; password?: string }>({})
  const arrowF = lang === 'ar' ? 'arrow_back' : 'arrow_forward'
  const pwType = showPw ? 'text' : 'password'
  const pwIcon = showPw ? 'visibility_off' : 'visibility'
  const loading = status === 'loading'

  async function handleSubmit() {
    if (USE_MOCK) return doLogin()
    const errs: { email?: string; password?: string } = {}
    if (!emailRe.test(email)) errs.email = t.errEmail
    if (!password) errs.password = t.errRequired
    setFieldErr(errs)
    if (Object.keys(errs).length) return
    if (await login(email, password)) go('settings')
  }

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', padding: '56px 24px 72px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 460, background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, boxShadow: 'var(--shadowLg)', padding: 40, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>{t.welcomeBack}</h1>
          <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--muted)' }}>{t.loginTo}</p>
        </div>
        <label style={labelBox}>{t.emailOrPhone}
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="mail" size={19} color="var(--faint)" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.enterEmail} style={{ ...input, direction: 'ltr', textAlign: 'start' }} />
          </div>
          <div aria-live="polite">{fieldErr.email && <p style={errText}>{fieldErr.email}</p>}</div>
        </label>
        <label style={labelBox}>
          <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{t.password}<button type="button" className="linkU" onClick={() => toastKey('resetSent')} style={{ color: 'var(--pri)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', textAlign: 'start' }}>{t.forgot}</button></span>
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="lock" size={19} color="var(--faint)" />
            <input type={pwType} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.enterPassword} style={input} />
            <button onClick={togglePw} aria-label={showPw ? t.hidePassword : t.showPassword} aria-pressed={showPw} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--faint)', display: 'flex', padding: 4, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name={pwIcon} size={19} /></button>
          </div>
          <div aria-live="polite">{fieldErr.password && <p style={errText}>{fieldErr.password}</p>}</div>
        </label>
        <div aria-live="polite">{!USE_MOCK && authError && <p style={{ ...errText, margin: 0 }}>{authError}</p>}</div>
        <button className="btnLift" onClick={handleSubmit} disabled={loading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 16, fontWeight: 700, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: 'var(--shadowLg)' }}>
          {loading ? t.loadingLbl : t.logIn}{!loading && <Icon name={arrowF} size={19} />}
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--faint)', fontSize: 13 }}><span style={{ flex: 1, height: 1, background: 'var(--line2)' }} />{t.orContinue}<span style={{ flex: 1, height: 1, background: 'var(--line2)' }} /></div>
        <button className="ssoBtn" onClick={doLogin} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, padding: 13, font: 'inherit', fontSize: 14, fontWeight: 700, color: 'var(--text)', cursor: 'pointer' }}>
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4 5.5l6.3 5.3C41.4 35.4 44 30.1 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
          {t.withGoogle}
        </button>
        <button className="ssoBtn" onClick={doLogin} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, padding: 13, font: 'inherit', fontSize: 14, fontWeight: 700, color: 'var(--text)', cursor: 'pointer' }}>
          <svg width="17" height="17" viewBox="0 0 384 512" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" /></svg>
          {t.withApple}
        </button>
        <p style={{ margin: '4px 0 0', textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>{t.newHere} <button type="button" className="linkU" onClick={() => go('signup')} style={{ color: 'var(--pri)', fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.createOne}</button></p>
      </div>
    </section>
  )
}
