import { VAT_RATE } from '../app/config'
import { useOrderDetail } from '../app/orders'
import { useStore, useT } from '../app/store'
import { Icon } from './Icon'

// Tax invoice — ALWAYS paper-white in both themes (literal hex, not tokens). Print-isolated via data-cl-invoice.
export function InvoiceModal() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const invoiceOpen = useStore((s) => s.invoiceOpen)
  const closeInvoice = useStore((s) => s.closeInvoice)
  const { od, odItems, numRaw, subF, vatF, totalF } = useOrderDetail()
  const vatLabel = lang === 'ar' ? `الضريبة (${VAT_RATE}%)` : `VAT (${VAT_RATE}%)`

  if (!invoiceOpen) return null
  const cols = '1fr 50px 110px 110px'

  return (
    <div data-cl-invoice-wrap onClick={closeInvoice} style={{ position: 'fixed', inset: 0, background: 'rgba(8,12,20,0.55)', zIndex: 120, overflowY: 'auto', padding: '30px 16px', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}>
      <div data-cl-invoice onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640, margin: '0 auto', background: '#ffffff', color: '#1a1c1c', borderRadius: 16, boxShadow: '0 24px 60px rgba(0,0,0,0.35)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, padding: '26px 30px', borderBottom: '2px solid #0058be' }}>
          <div>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0058be' }}>CityLight Mobile</p>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6a7183' }}>{t.invoiceTagline}</p>
          </div>
          <div style={{ textAlign: 'end' }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{t.taxInvoice}</p>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6a7183', direction: 'ltr' }}>INV-{numRaw}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#6a7183' }}>{od.date}</p>
            <p style={{ margin: 0, fontSize: 11, color: '#9aa1b2', direction: 'ltr' }}>TRN 100234567890003</p>
          </div>
        </div>
        <div style={{ padding: '16px 30px', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', background: '#f5f8fd' }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#8a92a6' }}>{t.billTo}</p>
            <p style={{ margin: '2px 0 0', fontSize: 14, fontWeight: 700 }}>{t.demoUser}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#6a7183' }}>{t.addr1} — {t.addr2} — {t.addr3}</p>
          </div>
          <div style={{ textAlign: 'end' }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#8a92a6' }}>{t.payment}</p>
            <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 700, direction: 'ltr' }}>{od.pay}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#2e7d32', fontWeight: 700 }}>{t.paid}</p>
          </div>
        </div>
        <div style={{ padding: '6px 30px 0' }}>
          <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 8, padding: '10px 0', borderBottom: '2px solid #e8ebf2', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#8a92a6' }}>
            <span>{t.itemLbl}</span><span style={{ textAlign: 'center' }}>{t.qty}</span><span style={{ textAlign: 'end' }}>{t.priceLbl}</span><span style={{ textAlign: 'end' }}>{t.total}</span>
          </div>
          {odItems.map((oi, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: cols, gap: 8, padding: '11px 0', borderBottom: '1px solid #eef1f6', fontSize: 13, alignItems: 'center' }}>
              <span><span style={{ fontWeight: 700 }}>{oi.name}</span><span style={{ display: 'block', fontSize: 11, color: '#8a92a6' }}>{oi.sub}</span></span>
              <span style={{ textAlign: 'center' }}>{oi.qtyN}</span>
              <span style={{ textAlign: 'end' }}>{oi.unitF}</span>
              <span style={{ textAlign: 'end', fontWeight: 700 }}>{oi.lineF}</span>
            </div>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 0', maxWidth: 280, marginInlineStart: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: '#6a7183' }}>{t.subtotal}</span><span>{subF}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: '#6a7183' }}>{t.shipping}</span><span style={{ color: '#2e7d32', fontWeight: 700 }}>{t.free}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: '#6a7183' }}>{vatLabel}</span><span>{vatF}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, borderTop: '2px solid #0058be', paddingTop: 8, color: '#0058be' }}><span>{t.total}</span><span>{totalF}</span></div>
          </div>
        </div>
        <p style={{ margin: 0, padding: '0 30px 20px', fontSize: 11, color: '#9aa1b2', textAlign: 'center' }}>{t.invoiceNote}</p>
        <div data-cl-hide-print style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '14px 30px', background: '#f5f8fd', borderTop: '1px solid #e8ebf2' }}>
          <button onClick={closeInvoice} style={{ background: 'none', border: '1.5px solid #c9cfdd', color: '#4a5060', borderRadius: 10, padding: '10px 20px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.closeLbl}</button>
          <button onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,#0058be,#2b79e8)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 22px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}><Icon name="print" size={17} />{t.printBtn}</button>
        </div>
      </div>
    </div>
  )
}
