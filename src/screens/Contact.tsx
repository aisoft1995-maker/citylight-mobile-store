import { useState } from 'react'
import { api } from '../app/api'
import { STORE_CARDS } from '../app/config'
import { USE_MOCK } from '../app/env'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
const errText = { margin: '4px 0 0', fontSize: 12, color: 'var(--err)', fontWeight: 600 } as const
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errs = { name?: string; email?: string; message?: string }

export function Contact() {
  const t = useT()
  const toastKey = useStore((s) => s.toastKey)
  const showToast = useStore((s) => s.showToast)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState(t.subjOrder)
  const [message, setMessage] = useState('')
  const [errs, setErrs] = useState<Errs>({})
  const [sending, setSending] = useState(false)

  async function handleSend() {
    const e: Errs = {}
    if (name.trim().length < 2) e.name = t.errRequired
    if (!emailRe.test(email)) e.email = t.errEmail
    if (message.trim().length < 5) e.message = t.errRequired
    setErrs(e)
    if (Object.keys(e).length) return
    if (USE_MOCK) return toastKey('sentMsg')
    setSending(true)
    try {
      await api.contact({ name: name.trim(), email, subject, message: message.trim() })
      setName(''); setEmail(''); setMessage('')
      toastKey('sentMsg')
    } catch {
      showToast(t.errNetwork)
    } finally {
      setSending(false)
    }
  }

  const contactMethods = [
    { icon: 'call', title: t.callUs, value: '800 - 248954' },
    { icon: 'mail', title: t.emailUs, value: 'support@citylight.ae' },
    { icon: 'chat', title: 'WhatsApp', value: '+971 50 123 4567' },
  ]
  // Backend-driven "Our Stores": null → localized fallback; else "Name | Addr | Hours; ...". Empty → section hidden.
  const stores = STORE_CARDS == null
    ? [
        { name: t.dubaiMall, addr: t.dubaiMallAddr, hours: t.openDaily },
        { name: t.yasMall, addr: t.yasMallAddr, hours: t.openDaily },
      ]
    : STORE_CARDS.split(';').map((x) => x.trim()).filter(Boolean).map((row) => {
        const p = row.split('|').map((y) => y.trim())
        return { name: p[0] || '', addr: p[1] || '', hours: p[2] || '' }
      })

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1080, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t.contactTitle}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--muted)' }}>{t.contactSub}</p>
      </div>
      <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 24, alignItems: 'start' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="edit_note" size={21} color="var(--pri)" />{t.sendMessage}</h2>
          <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <label style={labelBox}>{t.yourName}<input className="inputFocus" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.demoName} style={field} /><div aria-live="polite">{errs.name && <p style={errText}>{errs.name}</p>}</div></label>
            <label style={labelBox}>{t.emailAddress}<input className="inputFocus" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.ae" style={{ ...field, direction: 'ltr', textAlign: 'start' }} /><div aria-live="polite">{errs.email && <p style={errText}>{errs.email}</p>}</div></label>
          </div>
          <label style={labelBox}>{t.subject}
            <select className="inputFocus" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ ...field, cursor: 'pointer' }}><option>{t.subjOrder}</option><option>{t.subjRepair}</option><option>{t.subjProduct}</option><option>{t.subjOther}</option></select>
          </label>
          <label style={labelBox}>{t.message}<textarea className="inputFocus" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder={t.messagePh} style={{ ...field, resize: 'vertical' }} /><div aria-live="polite">{errs.message && <p style={errText}>{errs.message}</p>}</div></label>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btnLift" onClick={handleSend} disabled={sending} style={{ display: 'flex', alignItems: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: sending ? 'default' : 'pointer', opacity: sending ? 0.7 : 1, boxShadow: 'var(--shadowLg)' }}><Icon name="send" size={18} />{sending ? t.loadingLbl : t.send}</button>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)', padding: 20 }}>
            <p style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800 }}>{t.getInTouch}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {contactMethods.map((cm, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--chip)', color: 'var(--chipText)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={cm.icon} size={19} /></span>
                  <div style={{ minWidth: 0 }}><p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{cm.title}</p><p style={{ margin: 0, fontSize: 14, fontWeight: 700, direction: 'ltr', textAlign: 'start' }}>{cm.value}</p></div>
                </div>
              ))}
            </div>
          </div>
          {stores.length > 0 && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)', padding: 20 }}>
              <p style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800 }}>{t.ourStores}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {stores.map((stz, i) => (
                  <div key={i} style={{ background: 'var(--skySoft)', border: '1px solid var(--line2)', borderRadius: 12, padding: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Icon name="storefront" size={20} fill color="var(--pri)" />
                    <div><p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>{stz.name}</p><p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>{stz.addr}</p><p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--pri)', fontWeight: 600 }}>{stz.hours}</p></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
