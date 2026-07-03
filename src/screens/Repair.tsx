import { Fragment } from 'react'
import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const card = { background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)' } as const

export function Repair() {
  const t = useT()
  const { money } = useFmt()
  const go = useStore((s) => s.go)
  const toastKey = useStore((s) => s.toastKey)

  const rsDefs = [
    { icon: 'check', label: t.rsReceived, st: 'done' },
    { icon: 'check', label: t.rsInspection, st: 'done' },
    { icon: 'build', label: t.rsRepair, st: 'current' },
    { icon: 'inventory_2', label: t.rsReady, st: 'pending' },
  ] as const
  const logItems = [
    { title: t.log1, time: t.log1t, dot: 'var(--btnB)' },
    { title: t.log2, time: t.log2t, dot: 'var(--line)' },
    { title: t.log3, time: t.log3t, dot: 'var(--line)' },
  ]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 26px', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.trackYourRepair}</h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{t.repairSubtitle}</p>
        <div style={{ display: 'flex', gap: 10, width: '100%', marginTop: 12 }}>
          <input className="inputFocus" placeholder={t.ticketPlaceholder} style={{ flex: 1, minWidth: 0, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, padding: '13px 16px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none', boxShadow: 'var(--shadow)' }} />
          <button onClick={() => toastKey('searching')} style={{ background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.searchBtn}</button>
        </div>
        <button className="linkU" onClick={() => go('request')} style={{ marginTop: 6, background: 'none', border: 'none', color: 'var(--pri)', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="add_circle" size={17} />{t.newRequest}</button>
      </div>

      <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ ...card, padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 26 }}>
              <div><p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--pri)' }}>{t.currentStatus}</p><h2 style={{ margin: '2px 0 0', fontSize: 24, fontWeight: 800 }}>{t.underRepair}</h2></div>
              <div style={{ textAlign: 'end' }}><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{t.ticket} #CL-88291</p><p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--pri)', display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'flex-end' }}><Icon name="history" size={15} />{t.updated2h}</p></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              {rsDefs.map((rs, i) => {
                const pending = rs.st === 'pending'
                const current = rs.st === 'current'
                return (
                  <Fragment key={i}>
                    {i > 0 && <div style={{ flex: 1, height: 3, background: pending ? 'var(--line)' : 'var(--btnB)', marginTop: 19 }} />}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: 92 }}>
                      <span style={{ width: 40, height: 40, borderRadius: 999, background: pending ? 'var(--panel2)' : GRAD, color: pending ? 'var(--faint)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: current ? '0 0 0 6px var(--skySoft)' : 'none', animation: current ? 'clPulse 2s infinite' : 'none' }}><Icon name={rs.icon} size={20} fill /></span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: current ? 'var(--pri)' : pending ? 'var(--faint)' : 'var(--text)', textAlign: 'center' }}>{rs.label}</span>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          </div>

          <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 16, padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 84, height: 84, background: 'var(--card)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8, flexShrink: 0 }}><div aria-label="iPhone 15 Pro" style={{ width: '100%', height: '100%', backgroundImage: `url('${im('repairIphone')}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} /></div>
              <div><p style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>iPhone 15 Pro</p><p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.serial}: XXXX-XXXX-9921</p><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.issue}: {t.crackedDisplay}</p></div>
            </div>
            <div style={{ background: 'var(--blueSoft)', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative' }}>
              <span style={{ position: 'absolute', top: 16, insetInlineEnd: 16, color: 'var(--pri)' }}><Icon name="event" size={21} /></span>
              <div><p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--pri)' }}>{t.estCompletion}</p><p style={{ margin: '2px 0 0', fontSize: 21, fontWeight: 800 }}>{t.oct24}</p></div>
              <div><p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--pri)' }}>{t.estCost}</p><p style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 800, color: 'var(--pri)' }}>{money(1299, true)}</p></div>
            </div>
          </div>

          <div style={{ background: 'var(--inkCard)', borderRadius: 16, padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span style={{ width: 44, height: 44, borderRadius: 999, background: 'var(--inkSoft)', color: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="support_agent" size={22} /></span>
              <div><p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--inkText)' }}>{t.needAssistance}</p><p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--inkMuted)', maxWidth: 380 }}>{t.techsAvailable}</p></div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => go('chat')} style={{ display: 'flex', alignItems: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 10, padding: '12px 20px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}><Icon name="chat" size={18} />{t.liveChat}</button>
              <button className="ghostBtn" style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', color: '#fff', border: '1px solid var(--inkLine)', borderRadius: 10, padding: '12px 20px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}><Icon name="call" size={18} />{t.callStore}</button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ ...card, padding: 20 }}>
            <p style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="location_on" size={18} fill color="var(--pri)" />{t.serviceCenter}</p>
            <div style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--mediaBg)', marginBottom: 14 }}><img src="/map-dubai-mall.png" alt="CityLight Dubai Mall map" style={{ width: '100%', display: 'block' }} /></div>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>CityLight Dubai Mall</p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.mallLoc1}</p>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>{t.mallLoc2}</p>
            <button className="hoverTint" style={{ width: '100%', background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: 11, font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.getDirections}</button>
          </div>
          <div style={{ ...card, padding: 20 }}>
            <p style={{ margin: '0 0 14px', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>{t.serviceLog}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {logItems.map((li, i) => (
                <div key={i} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 999, background: li.dot, marginTop: 5, flexShrink: 0 }} />
                  <div><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{li.title}</p><p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>{li.time}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
