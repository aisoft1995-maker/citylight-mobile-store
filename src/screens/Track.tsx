import { useState } from 'react'
import { api, ApiError, type TrackingDTO } from '../app/api'
import { USE_MOCK } from '../app/env'
import { im } from '../app/images'
import { useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const card = { background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)' } as const
const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const
const errText = { margin: '4px 0 0', fontSize: 12, color: 'var(--err)', fontWeight: 600 } as const

interface Step { title: string; desc: string; time: string; st: 'done' | 'current' | 'pending' }

export function Track() {
  const t = useT()

  const stepInfo: Record<string, [string, string]> = {
    placed: [t.tsPlaced, t.tsPlacedD],
    processing: [t.tsProcessed, t.tsProcessedD],
    shipped: [t.tsShipped, t.tsShippedD],
    out_for_delivery: [t.tsOut, t.tsOutD],
    delivered: [t.tsDelivered, t.tsDeliveredD],
    cancelled: [t.trackingCancelled, ''],
  }

  // ---- live lookup state (unused in mock mode) ----
  const [num, setNum] = useState('')
  const [result, setResult] = useState<TrackingDTO | null>(null)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  async function lookup() {
    const q = num.trim()
    if (!q) return
    setLoading(true)
    setErr('')
    try {
      setResult(await api.tracking(q.replace(/^#/, '')))
    } catch (e) {
      setResult(null)
      setErr(e instanceof ApiError && e.status === 404 ? t.trackingNotFound : t.errNetwork)
    } finally {
      setLoading(false)
    }
  }

  const mockSteps: Step[] = [
    { title: t.tsPlaced, desc: t.tsPlacedD, time: t.tsPlacedT, st: 'done' },
    { title: t.tsProcessed, desc: t.tsProcessedD, time: t.tsProcessedT, st: 'done' },
    { title: t.tsShipped, desc: t.tsShippedD, time: t.tsShippedT, st: 'done' },
    { title: t.tsOut, desc: t.tsOutD, time: t.tsOutT, st: 'current' },
    { title: t.tsDelivered, desc: t.tsDeliveredD, time: '', st: 'pending' },
  ]
  const liveSteps: Step[] = (result?.steps ?? []).map((s) => {
    const [title, desc] = stepInfo[s.key] ?? [s.key, '']
    return { title, desc, time: '', st: s.current ? 'current' : s.done ? 'done' : 'pending' }
  })
  const steps = USE_MOCK ? mockSteps : liveSteps
  const last = steps.length - 1

  const shipItems = [
    { name: t.ship1, sub: t.ship1s, img: im('novaPhone') },
    { name: t.ship2, sub: t.ship2s, img: im('auraBuds') },
  ]

  function Timeline() {
    return (
      <div style={{ ...card, padding: 24 }}>
        <h2 style={{ margin: '0 0 20px', fontSize: 19, fontWeight: 800 }}>{t.trackingHistory}</h2>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {steps.map((d, i) => {
            const pending = d.st === 'pending'
            const current = d.st === 'current'
            const icon = d.st === 'done' ? 'check' : current ? 'local_shipping' : 'schedule'
            return (
              <div key={i} style={{ display: 'flex', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ width: 26, height: 26, borderRadius: 999, background: pending ? 'var(--panel2)' : GRAD, color: pending ? 'var(--faint)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, animation: current ? 'clPulse 2s infinite' : 'none' }}><Icon name={icon} size={15} fill /></span>
                  <span style={{ width: 2, flex: 1, background: i === last ? 'transparent' : d.st === 'done' ? 'var(--btnB)' : 'var(--line)', minHeight: i === last ? 0 : 26 }} />
                </div>
                <div style={{ paddingBottom: 22 }}>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: pending ? 'var(--faint)' : current ? 'var(--pri)' : 'var(--text)' }}>{d.title}</p>
                  {d.desc && <p style={{ margin: '2px 0 0', fontSize: 13, color: pending ? 'var(--faint)' : 'var(--muted)' }}>{d.desc}</p>}
                  {d.time && <p style={{ margin: '3px 0 0', fontSize: 12, color: current ? 'var(--pri)' : 'var(--faint)' }}>{d.time}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 760, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.trackDelivery}</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t.stayUpdated}</p>
      </div>

      {!USE_MOCK && (
        <div style={{ ...card, padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t.trackingLookupLbl}
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="inputFocus" value={num} onChange={(e) => setNum(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') lookup() }} placeholder="CL-99281" style={{ ...field, flex: 1, minWidth: 0, direction: 'ltr', textAlign: 'start' }} />
              <button onClick={lookup} disabled={loading} style={{ background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '12px 22px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1 }}>{loading ? t.loadingLbl : t.searchBtn}</button>
            </div>
          </label>
          <div aria-live="polite">{err && <p style={errText}>{err}</p>}</div>
        </div>
      )}

      {!USE_MOCK && result && (
        <div style={{ ...card, overflow: 'hidden' }}>
          <div style={{ height: 4, background: 'linear-gradient(90deg,var(--btnA),var(--btnB),var(--chip))' }} />
          <div style={{ padding: '22px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div><p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--faint)' }}>{t.orderNumber}</p><p style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 800 }}>#{result.num}</p></div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--chip)', color: 'var(--chipText)', padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}><Icon name="local_shipping" size={17} />{(stepInfo[result.status] ?? [result.status])[0]}</span>
          </div>
        </div>
      )}

      {USE_MOCK && (
        <div style={{ ...card, overflow: 'hidden' }}>
          <div style={{ height: 4, background: 'linear-gradient(90deg,var(--btnA),var(--btnB),var(--chip))' }} />
          <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div><p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--faint)' }}>{t.orderNumber}</p><p style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 800 }}>#CL-99281</p></div>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--chip)', color: 'var(--chipText)', padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}><Icon name="local_shipping" size={17} />{t.outForDelivery}</span>
            </div>
            <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, borderTop: '1px solid var(--line2)', paddingTop: 16 }}>
              <div><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.estDelivery}</p><p style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 800, color: 'var(--pri)' }}>{t.oct26}</p><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.by8pm}</p></div>
              <div><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.courier}</p><p style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 700 }}>CityExpress Logistics</p><p style={{ margin: 0, fontSize: 13, color: 'var(--pri)' }}>{t.trackRef}: CE-48291047</p></div>
            </div>
          </div>
        </div>
      )}

      {(USE_MOCK || result) && <Timeline />}

      {USE_MOCK && (
        <>
          <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{t.itemsShipment}</h2>
            {shipItems.map((si, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center', background: 'var(--panel)', borderRadius: 12, padding: 12 }}>
                <div style={{ width: 56, height: 56, background: 'var(--mediaBg)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 5, flexShrink: 0 }}><div style={{ width: '100%', height: '100%', backgroundImage: `url('${si.img}')`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 8 }} /></div>
                <div><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{si.name}</p><p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>{si.sub}</p></div>
              </div>
            ))}
          </div>

          <div style={{ ...card, padding: 24 }}>
            <h2 style={{ margin: '0 0 14px', fontSize: 19, fontWeight: 800 }}>{t.deliveryDetails}</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <Icon name="location_on" size={21} color="var(--pri)" />
              <div style={{ fontSize: 14 }}><p style={{ margin: 0, fontWeight: 700 }}>{t.homeAddress}</p><p style={{ margin: '2px 0 0', color: 'var(--muted)' }}>{t.addr1}</p><p style={{ margin: 0, color: 'var(--muted)' }}>{t.addr2}</p><p style={{ margin: 0, color: 'var(--muted)' }}>{t.addr3}</p></div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
