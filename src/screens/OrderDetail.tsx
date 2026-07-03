import { VAT_RATE } from '../app/config'
import { useOrderDetail } from '../app/orders'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const GRAD = 'linear-gradient(135deg,var(--btnA),var(--btnB))'
const card = { background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)' } as const

export function OrderDetail() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const go = useStore((s) => s.go)
  const openInvoice = useStore((s) => s.openInvoice)
  const reorder = useStore((s) => s.reorder)
  const { od, odItems, statusLabel, statusBg, statusColor, subF, vatF, totalF } = useOrderDetail()
  const chevBack = lang === 'ar' ? 'chevron_right' : 'chevron_left'
  const vatLabel = lang === 'ar' ? `الضريبة (${VAT_RATE}%)` : `VAT (${VAT_RATE}%)`

  const infoHead = { margin: '0 0 10px', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 8 } as const
  const actionBtn = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, padding: 14, font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', minWidth: 200 } as const

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 760, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <button className="linkU" onClick={() => go('orders')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--pri)', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', width: 'fit-content', padding: 0 }}>
        <Icon name={chevBack} size={18} />{t.myOrders}
      </button>

      <div style={{ ...card, overflow: 'hidden' }}>
        <div style={{ height: 4, background: 'linear-gradient(90deg,var(--btnA),var(--btnB),var(--chip))' }} />
        <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--faint)' }}>{t.orderNumber}</p>
            <p style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 800 }}>{od.num}</p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.placedOn} {od.date}</p>
          </div>
          <span style={{ background: statusBg, color: statusColor, padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}>{statusLabel}</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--pri)' }}>{totalF}</span>
        </div>
      </div>

      <div style={{ ...card, padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 800 }}>{t.itemsShipment}</h2>
        {odItems.map((oi, i) => (
          <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center', background: 'var(--panel)', borderRadius: 12, padding: 12 }}>
            <div style={{ width: 56, height: 56, background: 'var(--mediaBg)', borderRadius: 10, padding: 5, flexShrink: 0 }}><div style={{ width: '100%', height: '100%', backgroundImage: `url('${oi.img}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} /></div>
            <div style={{ flex: 1, minWidth: 0 }}><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{oi.name}</p><p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>{oi.sub} • {oi.qtyF}</p></div>
            <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--pri)', whiteSpace: 'nowrap' }}>{oi.lineF}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--line2)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.subtotal}</span><span style={{ fontWeight: 600 }}>{subF}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{t.shipping}</span><span style={{ fontWeight: 800, color: 'var(--ok)' }}>{t.free}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{vatLabel}</span><span style={{ fontWeight: 600 }}>{vatF}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line2)', paddingTop: 10 }}><span style={{ fontSize: 15, fontWeight: 800 }}>{t.total}</span><span style={{ fontSize: 20, fontWeight: 800, color: 'var(--pri)' }}>{totalF}</span></div>
        </div>
      </div>

      <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ ...card, padding: 20 }}>
          <p style={infoHead}><Icon name="location_on" size={18} color="var(--pri)" />{t.deliveryDetails}</p>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{t.homeAddress}</p>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.addr1}</p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.addr2}</p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.addr3}</p>
        </div>
        <div style={{ ...card, padding: 20 }}>
          <p style={infoHead}><Icon name="credit_card" size={18} color="var(--pri)" />{t.payment}</p>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, direction: 'ltr', textAlign: 'start' }}>{od.pay}</p>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ok)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="check_circle" size={16} fill />{t.paid}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {od.active && (
          <button className="btnLift" onClick={() => go('track')} style={{ ...actionBtn, background: GRAD, color: '#fff', border: 'none' }}><Icon name="local_shipping" size={18} />{t.trackYourOrder}</button>
        )}
        <button className="relBtn" onClick={openInvoice} style={{ ...actionBtn, background: 'var(--card)', color: 'var(--text)', border: '1.5px solid var(--line)' }}><Icon name="receipt_long" size={18} />{t.invoiceBtn}</button>
        <button className="hoverTint" onClick={() => reorder(od.id, od.items)} style={{ ...actionBtn, background: 'var(--card)', color: 'var(--pri)', border: '1.5px solid var(--pri)' }}><Icon name="replay" size={18} />{t.buyAgain}</button>
      </div>
    </section>
  )
}
