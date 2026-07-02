import { STORE_CARDS } from '../app/config'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const

export function Contact() {
  const t = useT()
  const toastKey = useStore((s) => s.toastKey)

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
    <section style={{ animation: 'clFade .35s ease', maxWidth: 1080, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t.contactTitle}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--muted)' }}>{t.contactSub}</p>
      </div>
      <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 24, alignItems: 'start' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="edit_note" size={21} color="var(--pri)" />{t.sendMessage}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <label style={labelBox}>{t.yourName}<input className="inputFocus" placeholder={t.demoName} style={field} /></label>
            <label style={labelBox}>{t.emailAddress}<input className="inputFocus" placeholder="name@example.ae" style={{ ...field, direction: 'ltr', textAlign: 'start' }} /></label>
          </div>
          <label style={labelBox}>{t.subject}
            <select className="inputFocus" style={{ ...field, cursor: 'pointer' }}><option>{t.subjOrder}</option><option>{t.subjRepair}</option><option>{t.subjProduct}</option><option>{t.subjOther}</option></select>
          </label>
          <label style={labelBox}>{t.message}<textarea className="inputFocus" rows={5} placeholder={t.messagePh} style={{ ...field, resize: 'vertical' }} /></label>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btnLift" onClick={() => toastKey('sentMsg')} style={{ display: 'flex', alignItems: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 10px 26px rgba(30,58,138,0.22)' }}><Icon name="send" size={18} />{t.send}</button>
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
