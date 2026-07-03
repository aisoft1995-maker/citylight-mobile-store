import { useState } from 'react'
import { useCartData } from '../app/cart'
import { VAT_RATE } from '../app/config'
import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import type { CkForm, PayMethod } from '../app/types'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const EMIRATES: { value: string; labelKey: 'dubai' | 'abudhabi' | 'sharjah' }[] = [
  { value: 'Dubai', labelKey: 'dubai' },
  { value: 'Abu Dhabi', labelKey: 'abudhabi' },
  { value: 'Sharjah', labelKey: 'sharjah' },
]
const errText = { margin: '4px 0 0', fontSize: 12, color: 'var(--err)', fontWeight: 600 } as const

export function Checkout() {
  const t = useT()
  const { money } = useFmt()
  const lang = useStore((s) => s.lang)
  const ckStep = useStore((s) => s.ckStep)
  const ckDone = useStore((s) => s.ckDone)
  const ckForm = useStore((s) => s.ckForm)
  const ckErrors = useStore((s) => s.ckErrors)
  const ckError = useStore((s) => s.ckError)
  const ckSubmitting = useStore((s) => s.ckSubmitting)
  const setCkField = useStore((s) => s.setCkField)
  const lastOrderNum = useStore((s) => s.lastOrderNum)
  const promo = useStore((s) => s.promo)
  const promoError = useStore((s) => s.promoError)
  const applyPromo = useStore((s) => s.applyPromo)
  const pay = useStore((s) => s.pay)
  const setPay = useStore((s) => s.setPay)
  const setCkStep = useStore((s) => s.setCkStep)
  const completePurchase = useStore((s) => s.completePurchase)
  const go = useStore((s) => s.go)
  const { rows, count, subtotal, vat, total } = useCartData()
  const ar = lang === 'ar'
  const arrowF = ar ? 'arrow_back' : 'arrow_forward'
  const vatLabel = ar ? `الضريبة (${VAT_RATE}%)` : `VAT (${VAT_RATE}%)`
  const discount = promo?.valid ? promo.discount : 0
  const grandTotal = total - discount
  const [promoCode, setPromoCode] = useState('')
  const set = (field: keyof CkForm) => (e: { target: { value: string } }) => setCkField(field, e.target.value)
  const confirmNum = lastOrderNum || 'CL-99281'

  const field = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' } as const
  const labelBox = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--muted)' } as const
  const cardBox = (op: string) => ({ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, padding: 24, boxShadow: 'var(--shadow)', opacity: op, transition: 'opacity .3s' } as const)
  const contBtn = { display: 'flex', alignItems: 'center', gap: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 10, padding: '12px 22px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' } as const

  const ckSteps = [t.delivery, t.payment, t.review].map((label, i) => {
    const stepN = i + 1
    const done = ckStep > stepN
    const active = ckStep === stepN
    return {
      n: done ? '✓' : String(stepN), label, flex: i < 2 ? 1 : 0,
      bg: done || active ? GRAD : 'var(--panel2)', fg: done || active ? '#fff' : 'var(--muted)',
      glow: active ? 'var(--shadow)' : 'none',
      labelColor: active ? 'var(--pri)' : done ? 'var(--text)' : 'var(--faint)',
      hasBar: i < 2, barColor: ckStep > stepN ? 'var(--btnB)' : 'var(--line)',
      jump: () => setCkStep(stepN),
    }
  })

  const payDefs: { id: PayMethod; title: string; sub: string; subBg: string; subColor: string }[] = [
    { id: 'card', title: t.payCard, sub: t.payCardSub, subBg: 'var(--panel2)', subColor: 'var(--muted)' },
    { id: 'tabby', title: t.payTabby, sub: t.inst4, subBg: 'var(--okSoft)', subColor: 'var(--ok)' },
    { id: 'tamara', title: t.payTamara, sub: t.inst4, subBg: 'var(--warnSoft)', subColor: 'var(--warnText)' },
    { id: 'cod', title: t.payCod, sub: t.payCodSub, subBg: 'var(--panel2)', subColor: 'var(--muted)' },
  ]
  const payTitleSel = (payDefs.find((p) => p.id === pay) || payDefs[0]).title
  const ckItems = rows.map(({ c, d }) => ({ name: d.name, sub: c.qty > 1 ? '× ' + c.qty : d.sub, img: im(d.img), lineF: money(d.price * c.qty) }))

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '32px 24px 56px' }}>
      {ckDone ? (
        <div style={{ maxWidth: 560, margin: '40px auto', background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, padding: 44, boxShadow: 'var(--shadowLg)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 64, height: 64, borderRadius: 999, background: 'var(--okSoft)', color: 'var(--ok)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check_circle" size={34} fill /></span>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.orderConfirmed}</h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>{t.orderConfirmedSub} <strong style={{ color: 'var(--text)' }}>#{confirmNum}</strong></p>
          <button className="btnLift" onClick={() => go('track')} style={{ marginTop: 8, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: '14px 30px', font: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{t.trackYourOrder}</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', maxWidth: 760, margin: '0 0 30px', gap: 10 }}>
            {ckSteps.map((cs, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, flex: cs.flex }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div onClick={cs.jump} role="button" tabIndex={0} aria-label={cs.label} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cs.jump() } }} style={{ cursor: 'pointer', width: 38, height: 38, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, background: cs.bg, color: cs.fg, boxShadow: cs.glow }}>{cs.n}</div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: cs.labelColor, whiteSpace: 'nowrap' }}>{cs.label}</span>
                </div>
                {cs.hasBar && <div style={{ flex: 1, height: 2, background: cs.barColor, marginBottom: 20 }} />}
              </div>
            ))}
          </div>
          <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 28, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Step 1 — Delivery */}
              <div style={cardBox(ckStep === 1 ? '1' : '0.65')}>
                <h2 onClick={() => setCkStep(1)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCkStep(1) } }} style={{ cursor: 'pointer', margin: '0 0 18px', fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="location_on" size={21} fill color="var(--pri)" />1. {t.deliveryAddress}</h2>
                <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <label style={{ ...labelBox, gridColumn: '1/-1' }}>{t.fullName}<input className="inputFocus" value={ckForm.fullName} onChange={set('fullName')} style={field} /><div aria-live="polite">{ckErrors.fullName && <p style={errText}>{ckErrors.fullName}</p>}</div></label>
                  <label style={labelBox}>{t.phoneNumber}<div style={{ display: 'flex', gap: 8 }}><span style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 12, padding: '12px 12px', fontSize: 14, color: 'var(--muted)' }}>+971</span><input className="inputFocus" value={ckForm.phone} onChange={set('phone')} style={{ ...field, flex: 1, minWidth: 0, direction: 'ltr', textAlign: 'start' }} /></div><div aria-live="polite">{ckErrors.phone && <p style={errText}>{ckErrors.phone}</p>}</div></label>
                  <label style={labelBox}>{t.emirate}<select className="inputFocus" value={ckForm.emirate} onChange={set('emirate')} style={{ ...field, cursor: 'pointer' }}>{EMIRATES.map((em) => <option key={em.value} value={em.value}>{t[em.labelKey]}</option>)}</select></label>
                  <label style={labelBox}>{t.area}<input className="inputFocus" value={ckForm.area} onChange={set('area')} style={field} /><div aria-live="polite">{ckErrors.area && <p style={errText}>{ckErrors.area}</p>}</div></label>
                  <label style={labelBox}>{t.street}<input className="inputFocus" value={ckForm.street} onChange={set('street')} style={field} /><div aria-live="polite">{ckErrors.street && <p style={errText}>{ckErrors.street}</p>}</div></label>
                </div>
                {ckStep === 1 && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}><button onClick={() => setCkStep(2)} style={contBtn}>{t.continueBtn}<Icon name={arrowF} size={17} /></button></div>
                )}
              </div>
              {/* Step 2 — Payment */}
              <div style={cardBox(ckStep === 2 ? '1' : '0.65')}>
                <h2 onClick={() => setCkStep(2)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCkStep(2) } }} style={{ cursor: 'pointer', margin: '0 0 18px', fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="credit_card" size={21} color="var(--pri)" />2. {t.paymentMethod}</h2>
                <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {payDefs.map((p) => {
                    const on = pay === p.id
                    return (
                      <button key={p.id} className="payCard" onClick={() => setPay(p.id)} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: on ? 'var(--skySoft)' : 'var(--card)', border: `1.5px solid ${on ? 'var(--pri)' : 'var(--line)'}`, borderRadius: 14, padding: 14, cursor: 'pointer', textAlign: 'start', font: 'inherit' }}>
                        <span style={{ width: 18, height: 18, borderRadius: 999, border: `2px solid ${on ? 'var(--pri)' : 'var(--line)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2, flexShrink: 0 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: on ? 'var(--pri)' : 'transparent' }} /></span>
                        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{p.title}</span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: p.subColor, background: p.subBg, padding: '2px 8px', borderRadius: 6, width: 'fit-content' }}>{p.sub}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {pay === 'card' && (
                  <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 18 }}>
                    <label style={{ ...labelBox, gridColumn: '1/-1' }}>{t.cardNumber}<input className="inputFocus" placeholder="0000 0000 0000 0000" style={{ ...field, direction: 'ltr', textAlign: 'start' }} /></label>
                    <label style={labelBox}>{t.expiry}<input className="inputFocus" placeholder="MM/YY" style={{ ...field, direction: 'ltr', textAlign: 'start' }} /></label>
                    <label style={labelBox}>CVV<input className="inputFocus" placeholder="123" style={{ ...field, direction: 'ltr', textAlign: 'start' }} /></label>
                  </div>
                )}
                {ckStep === 2 && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}><button onClick={() => setCkStep(3)} style={contBtn}>{t.continueBtn}<Icon name={arrowF} size={17} /></button></div>
                )}
              </div>
              {/* Step 3 — Review */}
              <div style={cardBox(ckStep === 3 ? '1' : '0.6')}>
                <h2 onClick={() => setCkStep(3)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCkStep(3) } }} style={{ cursor: 'pointer', margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="shopping_cart_checkout" size={21} color="var(--pri)" />3. {t.reviewOrder}</h2>
                {ckStep === 3 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--panel)', borderRadius: 12, padding: '12px 14px' }}><Icon name="location_on" size={19} color="var(--pri)" /><p style={{ margin: 0, fontSize: 14 }}>{t.deliverTo}: <strong>{ckForm.fullName}</strong> — {ckForm.area}، {ckForm.street}</p></div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--panel)', borderRadius: 12, padding: '12px 14px' }}><Icon name="credit_card" size={19} color="var(--pri)" /><p style={{ margin: 0, fontSize: 14 }}>{t.paymentMethod}: <strong>{payTitleSel}</strong></p></div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--panel)', borderRadius: 12, padding: '12px 14px' }}><Icon name="shopping_bag" size={19} color="var(--pri)" /><p style={{ margin: 0, fontSize: 14 }}>{count} {t.items} — <strong style={{ color: 'var(--pri)' }}>{money(total, true)}</strong></p></div>
                    <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.reviewNote}</p>
                  </div>
                )}
              </div>
            </div>
            {/* Right rail */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, padding: 24, boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{t.orderSummary}</h2>
                {ckItems.map((ki, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ width: 56, height: 56, background: 'var(--mediaBg)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 5, flexShrink: 0 }}><div style={{ width: '100%', height: '100%', backgroundImage: `url('${ki.img}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', borderRadius: 6 }} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{ki.name}</p><p style={{ margin: 0, fontSize: 12, color: 'var(--faint)' }}>{ki.sub}</p></div>
                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--pri)', whiteSpace: 'nowrap' }}>{ki.lineF}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid var(--line2)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.subtotal}</span><span style={{ fontWeight: 600 }}>{money(subtotal)}</span></div>
                  {discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.discountLbl}{promo ? ` (${promo.code})` : ''}</span><span style={{ fontWeight: 800, color: 'var(--ok)' }}>-{money(discount, true)}</span></div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.shipping}</span><span style={{ fontWeight: 800, color: 'var(--ok)' }}>{t.free}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{vatLabel}</span><span style={{ fontWeight: 600 }}>{money(vat, true)}</span></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line2)', paddingTop: 12 }}><span style={{ fontSize: 16, fontWeight: 800 }}>{t.total}</span><span style={{ fontSize: 24, fontWeight: 800, color: 'var(--pri)' }}>{money(grandTotal, true)}</span></div>
                <div aria-live="polite">{ckError && <p style={{ ...errText, margin: 0, textAlign: 'center' }}>{ckError}</p>}</div>
                <button className="btnLift" onClick={completePurchase} disabled={ckSubmitting} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: GRAD, color: '#fff', border: 'none', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 15, fontWeight: 700, cursor: ckSubmitting ? 'default' : 'pointer', opacity: ckSubmitting ? 0.7 : 1, boxShadow: 'var(--shadowLg)' }}><Icon name="lock" size={19} />{ckSubmitting ? t.loadingLbl : t.completePurchase}</button>
                <p style={{ margin: 0, textAlign: 'center', fontSize: 12, color: 'var(--faint)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Icon name="verified_user" size={15} />{t.ssl}</p>
              </div>
              <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, padding: 16, boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="inputFocus" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder={t.promo} style={{ ...field, flex: 1, minWidth: 0, borderRadius: 10, padding: '11px 14px' }} />
                  <button onClick={() => applyPromo(promoCode, subtotal)} style={{ background: 'var(--btnA)', color: '#fff', border: 'none', borderRadius: 10, padding: '11px 20px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.apply}</button>
                </div>
                <div aria-live="polite">{promoError && <p style={{ ...errText, margin: 0 }}>{promoError}</p>}{promo?.valid && !promoError && <p style={{ margin: 0, fontSize: 12, color: 'var(--ok)', fontWeight: 600 }}>{t.applied}</p>}</div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
