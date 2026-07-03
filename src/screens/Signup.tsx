import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
const fieldWrap = { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '0 14px' } as const
const input = { flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '12px 0', font: 'inherit', fontSize: 14, color: 'var(--text)' } as const

export function Signup() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const showPw = useStore((s) => s.showPw)
  const togglePw = useStore((s) => s.togglePw)
  const doSignup = useStore((s) => s.doSignup)
  const go = useStore((s) => s.go)
  const arrowF = lang === 'ar' ? 'arrow_back' : 'arrow_forward'
  const pwType = showPw ? 'text' : 'password'
  const pwIcon = showPw ? 'visibility_off' : 'visibility'

  return (
    <section style={{ animation: 'clFade .35s ease', padding: '48px 24px 72px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, boxShadow: 'var(--shadowLg)', padding: 40, display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t.signupTitle}</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t.signupSub}</p>
        </div>
        <label style={labelBox}>{t.fullName}
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="person" size={19} color="var(--faint)" />
            <input placeholder={t.demoName} style={input} />
          </div>
        </label>
        <label style={labelBox}>{t.emailAddress}
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="mail" size={19} color="var(--faint)" />
            <input placeholder="name@example.ae" style={{ ...input, direction: 'ltr', textAlign: 'start' }} />
          </div>
        </label>
        <label style={labelBox}>{t.phoneNumber}
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 12, padding: 12, fontSize: 14, color: 'var(--muted)' }}>+971</span>
            <input className="inputFocus" placeholder="50 123 4567" style={{ flex: 1, minWidth: 0, background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none', direction: 'ltr', textAlign: 'start' }} />
          </div>
        </label>
        <label style={labelBox}>{t.password}
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="lock" size={19} color="var(--faint)" />
            <input type={pwType} placeholder={t.enterPassword} style={input} />
            <button onClick={togglePw} aria-label={showPw ? t.hidePassword : t.showPassword} aria-pressed={showPw} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--faint)', display: 'flex', padding: 4, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name={pwIcon} size={19} /></button>
          </div>
        </label>
        <label style={labelBox}>{t.confirmPassword}
          <div className="fieldFocus" style={fieldWrap}>
            <Icon name="lock_reset" size={19} color="var(--faint)" />
            <input type="password" placeholder={t.enterPassword} style={input} />
          </div>
        </label>
        <button className="btnLift" onClick={doSignup} style={{ marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadowLg)' }}>
          {t.createBtn}<Icon name={arrowF} size={19} />
        </button>
        <p style={{ margin: 0, textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>{t.alreadyHave} <button type="button" className="linkU" onClick={() => go('login')} style={{ color: 'var(--pri)', fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.signInLink}</button></p>
      </div>
    </section>
  )
}
