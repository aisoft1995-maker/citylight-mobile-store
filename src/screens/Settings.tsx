import { useAuth } from '../app/authStore'
import { USE_MOCK } from '../app/env'
import { useStore, useT } from '../app/store'
import type { NotifPref, SetTab } from '../app/types'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const card = { background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 28 } as const
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: 52, height: 30, borderRadius: 999, border: 'none', cursor: 'pointer', background: on ? 'var(--btnB)' : 'var(--line)', position: 'relative', transition: 'background .25s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, insetInlineStart: on ? 25 : 3, width: 24, height: 24, borderRadius: 999, background: '#fff', boxShadow: 'var(--shadow)', transition: 'inset-inline-start .25s' }} />
    </button>
  )
}

export function Settings() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const setTab = useStore((s) => s.setTab)
  const twoFA = useStore((s) => s.twoFA)
  const notifPref = useStore((s) => s.notifPref)
  const setSetTab = useStore((s) => s.setSetTab)
  const setLang = useStore((s) => s.setLang)
  const toggle2FA = useStore((s) => s.toggle2FA)
  const toggleNotifPref = useStore((s) => s.toggleNotifPref)
  const go = useStore((s) => s.go)
  const toastKey = useStore((s) => s.toastKey)
  const user = useAuth((s) => s.user)
  const logout = useAuth((s) => s.logout)
  const misc = () => toastKey('savedMsg')

  const authed = !USE_MOCK && !!user
  const displayName = authed && user ? user.name : t.demoUser
  const displayEmail = authed && user ? user.email : 'ahmed@example.ae'
  const nameParts = displayName.trim().split(/\s+/)
  const firstName = authed ? nameParts[0] || '' : t.demoFirst
  const lastName = authed ? nameParts.slice(1).join(' ') : t.demoLast
  const initials = displayName.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const handleLogout = async () => { await logout(); go('login') }

  const setTabs: [SetTab, string, string][] = [
    ['profile', 'person', t.profile],
    ['orders', 'shopping_bag', t.myOrders],
    ['addresses', 'location_on', t.savedAddresses],
    ['payments', 'credit_card', t.paymentMethods],
    ['security', 'shield', t.security],
    ['notifs', 'notifications', t.notifications],
  ]
  const addrCards = [
    { icon: 'home', label: t.homeLbl, line1: t.addr1, line2: `${t.addr2}, ${t.addr3}`, isDefault: true },
    { icon: 'apartment', label: t.officeLbl, line1: t.demoStreet, line2: `${t.demoArea}, ${t.dubai}`, isDefault: false },
  ]
  const payCards = [
    { brand: 'VISA', num: '•••• 4242', exp: '08/27', isDefault: true },
    { brand: 'Mastercard', num: '•••• 8810', exp: '02/26', isDefault: false },
  ]
  const prefDefs: [keyof NotifPref, string, string][] = [
    ['order', t.prefOrder, t.prefOrderD],
    ['offers', t.prefOffers, t.prefOffersD],
    ['repair', t.prefRepair, t.prefRepairD],
    ['wa', t.prefWa, t.prefWaD],
  ]

  return (
    <section data-cl-grid style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '32px 24px 56px', display: 'grid', gridTemplateColumns: '290px minmax(0,1fr)', gap: 26, alignItems: 'start' }}>
      {/* sidebar */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--skySoft)', borderRadius: 12, padding: 14, marginBottom: 8 }}>
          <span style={{ width: 44, height: 44, borderRadius: 999, background: GRAD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15 }}>{initials}</span>
          <div style={{ minWidth: 0 }}><p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{displayName}</p><p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayEmail}</p></div>
        </div>
        {setTabs.map(([id, icon, label]) => {
          const on = setTab === id
          return (
            <button key={id} className="hoverTint" onClick={() => (id === 'orders' ? go('orders') : setSetTab(id))} style={{ display: 'flex', alignItems: 'center', gap: 12, background: on ? 'var(--skySoft)' : 'transparent', color: on ? 'var(--pri)' : 'var(--muted)', border: 'none', borderRadius: 10, padding: '12px 14px', font: 'inherit', fontSize: 14, fontWeight: on ? 800 : 600, cursor: 'pointer', textAlign: 'start' }}>
              <Icon name={icon} size={20} />{label}
            </button>
          )
        })}
        {authed && user?.role === 'admin' && (
          <button className="hoverTint" onClick={() => go('admin')} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--ink)', color: 'var(--inkText)', border: 'none', borderRadius: 10, padding: '12px 14px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', textAlign: 'start', marginTop: 4 }}>
            <Icon name="admin_panel_settings" size={20} />{t.adminPanel}
          </button>
        )}
        {authed && (
          <button className="hoverTint" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'transparent', color: 'var(--err)', border: 'none', borderRadius: 10, padding: '12px 14px', font: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer', textAlign: 'start', marginTop: 4, borderTop: '1px solid var(--line2)' }}>
            <Icon name="logout" size={20} />{t.logoutLbl}
          </button>
        )}
      </div>

      {/* content */}
      <div key={setTab} style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {setTab === 'profile' && (
          <div style={card}>
            <h2 style={{ margin: '0 0 22px', fontSize: 21, fontWeight: 800, borderBottom: '1px solid var(--line2)', paddingBottom: 14 }}>{t.personalInfo}</h2>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <label style={labelBox}>{t.firstName}<input className="inputFocus" defaultValue={firstName} style={field} /></label>
              <label style={labelBox}>{t.lastName}<input className="inputFocus" defaultValue={lastName} style={field} /></label>
              <label style={labelBox}>{t.emailAddress}<input className="inputFocus" defaultValue={displayEmail} style={{ ...field, direction: 'ltr', textAlign: 'start' }} /></label>
              <label style={labelBox}>{t.phoneNumber}<div style={{ display: 'flex', gap: 8 }}><span style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 12, padding: 12, fontSize: 14, color: 'var(--muted)' }}>+971</span><input className="inputFocus" defaultValue="50 123 4567" style={{ ...field, flex: 1, minWidth: 0, direction: 'ltr', textAlign: 'start' }} /></div></label>
            </div>
            <div style={{ marginTop: 18 }}>
              <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t.preferredLanguage}</p>
              <div style={{ display: 'flex', gap: 22 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}><input type="radio" name="preflang" checked={lang === 'en'} onChange={() => setLang('en')} style={{ width: 17, height: 17, accentColor: 'var(--pri)' }} />English</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}><input type="radio" name="preflang" checked={lang === 'ar'} onChange={() => setLang('ar')} style={{ width: 17, height: 17, accentColor: 'var(--pri)' }} />العربية (Arabic)</label>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22, borderTop: '1px solid var(--line2)', paddingTop: 18 }}>
              <button className="btnLift" onClick={() => toastKey('savedMsg')} style={{ background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadow)' }}>{t.saveChanges}</button>
            </div>
          </div>
        )}

        {setTab === 'security' && (
          <div style={card}>
            <h2 style={{ margin: '0 0 22px', fontSize: 21, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--line2)', paddingBottom: 14 }}><Icon name="shield" size={22} fill color="var(--pri)" />{t.securitySettings}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 14, padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div><p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{t.password}</p><p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.lastChanged}</p></div>
                <button className="hoverTint" onClick={misc} style={{ background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: '10px 18px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.updatePassword}</button>
              </div>
              <div style={{ background: 'var(--skySoft)', border: '1px solid var(--line2)', borderRadius: 14, padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>{t.twoFA}<span style={{ background: 'var(--chip)', color: 'var(--chipText)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}>{t.recommended}</span></p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.extraLayer}</p>
                </div>
                <Toggle on={twoFA} onClick={toggle2FA} />
              </div>
            </div>
          </div>
        )}

        {setTab === 'addresses' && (
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--line2)', paddingBottom: 14, marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>{t.savedAddresses}</h2>
              <button className="hoverTint" onClick={misc} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: '9px 16px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}><Icon name="add" size={17} />{t.addNew}</button>
            </div>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {addrCards.map((ad, i) => (
                <div key={i} style={{ background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 36, height: 36, borderRadius: 999, background: 'var(--chip)', color: 'var(--chipText)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={ad.icon} size={18} /></span>
                    <span style={{ fontSize: 15, fontWeight: 800 }}>{ad.label}</span>
                    {ad.isDefault && <span style={{ background: 'var(--chip)', color: 'var(--chipText)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}>{t.defaultLbl}</span>}
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{ad.line1}</p>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{ad.line2}</p>
                  <div style={{ display: 'flex', gap: 14, marginTop: 4 }}>
                    <button type="button" className="linkU" onClick={misc} style={{ color: 'var(--pri)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', textAlign: 'start' }}>{t.edit}</button>
                    <button type="button" className="linkU" onClick={misc} style={{ color: 'var(--err)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', textAlign: 'start' }}>{t.remove}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {setTab === 'payments' && (
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--line2)', paddingBottom: 14, marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>{t.paymentMethods}</h2>
              <button className="hoverTint" onClick={misc} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: '9px 16px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}><Icon name="add" size={17} />{t.addCard}</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {payCards.map((pc, i) => (
                <div key={i} style={{ background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <span style={{ background: 'var(--inkCard)', color: '#fff', fontSize: 12, fontWeight: 800, padding: '6px 12px', borderRadius: 8, letterSpacing: '0.04em' }}>{pc.brand}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, direction: 'ltr' }}>{pc.num}</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t.expires} {pc.exp}</span>
                  {pc.isDefault && <span style={{ background: 'var(--chip)', color: 'var(--chipText)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}>{t.defaultLbl}</span>}
                  <div style={{ flex: 1 }} />
                  <button type="button" className="linkU" onClick={misc} style={{ color: 'var(--err)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', textAlign: 'start' }}>{t.remove}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {setTab === 'notifs' && (
          <div style={card}>
            <h2 style={{ margin: '0 0 20px', fontSize: 21, fontWeight: 800, borderBottom: '1px solid var(--line2)', paddingBottom: 14 }}>{t.notifications}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {prefDefs.map(([id, title, desc]) => (
                <div key={id} style={{ background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div><p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{title}</p><p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{desc}</p></div>
                  <Toggle on={notifPref[id]} onClick={() => toggleNotifPref(id)} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
