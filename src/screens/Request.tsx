import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const
const secHead = { margin: '0 0 14px', fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--pri)' } as const
const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
const errText = { margin: '4px 0 0', fontSize: 12, color: 'var(--err)', fontWeight: 600 } as const

export function Request() {
  const t = useT()
  const rrType = useStore((s) => s.rrType)
  const rrMethod = useStore((s) => s.rrMethod)
  const rrDone = useStore((s) => s.rrDone)
  const rrForm = useStore((s) => s.rrForm)
  const rrErrors = useStore((s) => s.rrErrors)
  const rrError = useStore((s) => s.rrError)
  const rrSubmitting = useStore((s) => s.rrSubmitting)
  const lastTicket = useStore((s) => s.lastTicket)
  const setRrField = useStore((s) => s.setRrField)
  const setRrType = useStore((s) => s.setRrType)
  const setRrMethod = useStore((s) => s.setRrMethod)
  const submitRepair = useStore((s) => s.submitRepair)
  const go = useStore((s) => s.go)
  const ticketNum = lastTicket || 'CL-89217'

  const rrTypes = [['phone', 'smartphone', t.dPhone], ['tablet', 'tablet_mac', t.dTablet], ['acc', 'headphones', t.dAccessory]] as const
  const rrMethods = [['store', 'storefront', t.storeDropoff, t.visitStores], ['mail', 'package_2', t.mailIn, t.courierPickup]] as const
  const whyItems = [{ icon: 'verified', text: t.why1 }, { icon: 'timer', text: t.why2 }, { icon: 'shield', text: t.why3 }]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)' }}>
      <div style={{ background: 'linear-gradient(180deg,var(--blueSoft),var(--bg))', padding: '44px 24px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>{t.requestRepair}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t.requestSubA} &nbsp;•&nbsp; {t.requestSubB}</p>
      </div>
      <div data-cl-grid style={{ maxWidth: 1080, margin: '0 auto', padding: '8px 24px 56px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 24, alignItems: 'start' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 28, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {rrDone && (
            <div style={{ background: 'var(--okSoft)', border: '1px solid var(--ok)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <Icon name="check_circle" size={22} fill color="var(--ok)" />
              <div style={{ flex: 1 }}><p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--ok)' }}>{t.rrSuccess}</p><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.rrSuccessSub} <strong>#{ticketNum}</strong></p></div>
              <button onClick={() => go('repair')} style={{ background: 'none', border: '1px solid var(--ok)', color: 'var(--ok)', borderRadius: 8, padding: '8px 14px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.trackRef}</button>
            </div>
          )}
          {/* Device details */}
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--pri)' }}><Icon name="devices" size={21} />{t.deviceDetails}</h2>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>{t.selectDevice}</p>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {rrTypes.map(([id, icon, label]) => {
                const on = rrType === id
                return (
                  <button key={id} className="tileBtn" onClick={() => setRrType(id)} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '18px 12px', borderRadius: 14, background: on ? 'var(--skySoft)' : 'var(--card)', border: `1.5px solid ${on ? 'var(--pri)' : 'var(--line)'}`, cursor: 'pointer', font: 'inherit' }}>
                    {on && <span style={{ position: 'absolute', top: 8, insetInlineEnd: 8, color: 'var(--pri)' }}><Icon name="check_circle" size={17} fill /></span>}
                    <Icon name={icon} size={24} color="var(--text)" />
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{label}</span>
                  </button>
                )
              })}
            </div>
            <label style={{ ...labelBox, marginTop: 16 }}>{t.deviceModel}
              <div className="fieldFocus" style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '0 14px' }}>
                <Icon name="search" size={18} color="var(--faint)" />
                <input value={rrForm.deviceModel} onChange={(e) => setRrField('deviceModel', e.target.value)} placeholder={t.deviceModelPh} style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '12px 0', font: 'inherit', fontSize: 14, color: 'var(--text)' }} />
              </div>
              <div aria-live="polite">{rrErrors.deviceModel && <p style={errText}>{rrErrors.deviceModel}</p>}</div>
            </label>
          </div>
          {/* Issue */}
          <div style={{ borderTop: '1px solid var(--line2)', paddingTop: 22 }}>
            <h2 style={secHead}><Icon name="build" size={21} />{t.issueDesc}</h2>
            <label style={labelBox}>{t.describeProblem}
              <textarea className="inputFocus" value={rrForm.issue} onChange={(e) => setRrField('issue', e.target.value)} rows={4} placeholder={t.issuePh} style={{ ...field, resize: 'vertical' }} />
              <div aria-live="polite">{rrErrors.issue && <p style={errText}>{rrErrors.issue}</p>}</div>
            </label>
            <div style={{ marginTop: 14 }}>
              <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t.uploadPhotos}</p>
              <div className="dropZone" style={{ border: '2px dashed var(--line)', borderRadius: 14, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', background: 'var(--panel)' }}>
                <Icon name="photo_camera" size={26} color="var(--pri)" />
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{t.clickUpload}</p>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--faint)' }}>PNG, JPG — 10MB</p>
              </div>
            </div>
          </div>
          {/* Service method */}
          <div style={{ borderTop: '1px solid var(--line2)', paddingTop: 22 }}>
            <h2 style={secHead}><Icon name="local_shipping" size={21} />{t.serviceMethod}</h2>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {rrMethods.map(([id, icon, title, desc]) => {
                const on = rrMethod === id
                return (
                  <button key={id} className="tileBtn" onClick={() => setRrMethod(id)} style={{ position: 'relative', display: 'flex', gap: 12, alignItems: 'flex-start', padding: 16, borderRadius: 14, background: on ? 'var(--skySoft)' : 'var(--card)', border: `1.5px solid ${on ? 'var(--pri)' : 'var(--line)'}`, cursor: 'pointer', textAlign: 'start', font: 'inherit' }}>
                    {on && <span style={{ position: 'absolute', top: 10, insetInlineEnd: 10, color: 'var(--pri)' }}><Icon name="check_circle" size={18} fill /></span>}
                    <span style={{ width: 38, height: 38, borderRadius: 999, background: 'var(--chip)', color: 'var(--chipText)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={icon} size={19} /></span>
                    <span><span style={{ display: 'block', fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>{title}</span><span style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{desc}</span></span>
                  </button>
                )
              })}
            </div>
            <label style={{ ...labelBox, marginTop: 14 }}>{t.selectLocation}
              <select className="inputFocus" value={rrForm.location} onChange={(e) => setRrField('location', e.target.value)} style={{ ...field, cursor: 'pointer' }}><option>CityLight – Dubai Mall (Level 2)</option><option>CityLight – Yas Mall</option></select>
            </label>
          </div>
          {/* Schedule */}
          <div style={{ borderTop: '1px solid var(--line2)', paddingTop: 22 }}>
            <h2 style={secHead}><Icon name="event" size={21} />{t.schedule}</h2>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label style={labelBox}>{t.preferredDate}<input className="inputFocus" type="date" value={rrForm.date} onChange={(e) => setRrField('date', e.target.value)} style={{ ...field, padding: '11px 14px' }} /></label>
              <label style={labelBox}>{t.preferredTime}<select className="inputFocus" value={rrForm.timeSlot} onChange={(e) => setRrField('timeSlot', e.target.value)} style={{ ...field, cursor: 'pointer' }}><option value="morning">{t.morning}</option><option value="afternoon">{t.afternoon}</option><option value="evening">{t.evening}</option></select></label>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--line2)', paddingTop: 20 }}>
            <div aria-live="polite">{rrError && <p style={{ ...errText, margin: 0 }}>{rrError}</p>}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--faint)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="lock" size={15} />{t.secureSubmission}</p>
              <button className="btnLift" onClick={submitRepair} disabled={rrSubmitting} style={{ background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: rrSubmitting ? 'default' : 'pointer', opacity: rrSubmitting ? 0.7 : 1, boxShadow: 'var(--shadowLg)' }}>{rrSubmitting ? t.loadingLbl : t.submitRequest}</button>
            </div>
          </div>
        </div>
        {/* Rail */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ background: 'var(--skySoft)', border: '1px solid var(--line2)', borderRadius: 16, padding: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
              <span style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--chip)', color: 'var(--chipText)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="radar" size={20} /></span>
              <div><p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t.existingTicket}</p><p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{t.trackDeviceStatus}</p></div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="inputFocus" placeholder={t.ticketIdPh} style={{ flex: 1, minWidth: 0, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', font: 'inherit', fontSize: 13, color: 'var(--text)', outline: 'none' }} />
              <button className="hoverTint" onClick={() => go('repair')} style={{ background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: '10px 16px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.trackRef}</button>
            </div>
          </div>
          <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow)' }}>
            <p style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800 }}>{t.whyCityLight}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {whyItems.map((wi, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Icon name={wi.icon} size={19} color="var(--pri)" />
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{wi.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
