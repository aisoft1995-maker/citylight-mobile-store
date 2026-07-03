import { useCartData } from '../app/cart'
import { VAT_RATE } from '../app/config'
import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Cart() {
  const t = useT()
  const { money } = useFmt()
  const lang = useStore((s) => s.lang)
  const { rows, count, subtotal, vat, total } = useCartData()
  const incItem = useStore((s) => s.incItem)
  const decItem = useStore((s) => s.decItem)
  const removeItem = useStore((s) => s.removeItem)
  const goCheckout = useStore((s) => s.goCheckout)
  const go = useStore((s) => s.go)
  const toastKey = useStore((s) => s.toastKey)

  const vatLabel = lang === 'ar' ? `الضريبة (${VAT_RATE}%)` : `VAT (${VAT_RATE}%)`
  const qtyBtn = { width: 28, height: 28, border: 'none', background: 'none', color: 'var(--pri)', fontSize: 16, fontWeight: 700, cursor: 'pointer', borderRadius: 999 } as const

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.yourCart}</h1>
        <span style={{ fontSize: 14, color: 'var(--muted)' }}>{count} {t.items}</span>
      </div>

      {count > 0 ? (
        <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 28, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {rows.map(({ c, d }) => (
              <div key={c.id} style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, padding: 18, display: 'flex', gap: 18, boxShadow: 'var(--shadow)' }}>
                <div style={{ width: 96, height: 96, background: 'var(--mediaBg)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8, flexShrink: 0 }}><div style={{ width: '100%', height: '100%', backgroundImage: `url('${im(d.img)}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', borderRadius: 8 }} /></div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{d.name}</h3>
                    <button className="trashBtn" onClick={() => removeItem(c.id)} title={t.remove} aria-label={t.remove} style={{ background: 'none', border: 'none', color: 'var(--faint)', cursor: 'pointer', display: 'flex', padding: 2, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="delete" size={20} /></button>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--faint)' }}>{d.sub}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: 'var(--panel)', borderRadius: 999, padding: 4 }}>
                      <button className="hoverTint" onClick={() => decItem(c.id)} style={qtyBtn}>−</button>
                      <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 700, fontSize: 14 }}>{c.qty}</span>
                      <button className="hoverTint" onClick={() => incItem(c.id)} style={qtyBtn}>+</button>
                    </div>
                    <span style={{ fontSize: 19, fontWeight: 800, color: 'var(--pri)' }}>{money(d.price * c.qty)}</span>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ background: 'var(--skySoft)', border: '1px solid var(--line2)', borderRadius: 16, padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <Icon name="build" size={24} color="var(--pri)" />
                <div><p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{t.needRepair}</p><p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.trackOrBook}</p></div>
              </div>
              <button className="hoverTint" onClick={() => go('repair')} style={{ background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 999, padding: '10px 22px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.trackNow}</button>
            </div>
          </div>
          <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, padding: 24, boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800 }}>{t.orderSummary}</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.subtotal}</span><span style={{ fontWeight: 600 }}>{money(subtotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.shipping}</span><span style={{ fontWeight: 800, color: 'var(--ok)' }}>{t.free}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, borderBottom: '1px solid var(--line2)', paddingBottom: 14 }}><span style={{ color: 'var(--muted)' }}>{vatLabel}</span><span style={{ fontWeight: 600 }}>{money(vat, true)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><span style={{ fontSize: 16, fontWeight: 800 }}>{t.total}</span><span style={{ fontSize: 22, fontWeight: 800, color: 'var(--pri)' }}>{money(total, true)}</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{t.promo}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="inputFocus" placeholder={t.enterCode} style={{ flex: 1, background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 14px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none', minWidth: 0 }} />
                <button className="applyBtn" onClick={() => toastKey('applied')} style={{ background: 'var(--panel2)', border: 'none', borderRadius: 10, padding: '11px 18px', font: 'inherit', fontSize: 14, fontWeight: 700, color: 'var(--text)', cursor: 'pointer' }}>{t.apply}</button>
              </div>
            </div>
            <button className="btnLift" onClick={goCheckout} style={{ marginTop: 6, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadowLg)' }}>{t.checkoutBtn}</button>
            <div style={{ textAlign: 'center', borderTop: '1px solid var(--line2)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--faint)' }}>{t.securePayments}</span>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                <span style={{ background: 'var(--inkCard)', color: '#fff', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 6 }}>tabby</span>
                <span style={{ background: 'var(--panel2)', color: 'var(--muted)', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 6 }}>tamara</span>
                <span style={{ background: 'var(--panel2)', color: 'var(--muted)', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 6 }}>G Pay</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, boxShadow: 'var(--shadow)', padding: '56px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <span style={{ width: 64, height: 64, borderRadius: 999, background: 'var(--skySoft)', color: 'var(--pri)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="shopping_cart" size={30} /></span>
          <h2 style={{ margin: '6px 0 0', fontSize: 20, fontWeight: 800 }}>{t.cartEmpty}</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{t.cartEmptySub}</p>
          <button className="btnLift" onClick={() => go('browse')} style={{ marginTop: 10, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.startShopping}</button>
        </div>
      )}
    </section>
  )
}
