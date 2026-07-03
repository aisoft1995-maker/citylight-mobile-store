import { mkTotals, orderDefs } from '../app/orders'
import { useFmt, useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Orders() {
  const t = useT()
  const { money } = useFmt()
  const openOrder = useStore((s) => s.openOrder)

  const orders = orderDefs(t).map((d) => {
    const tt = mkTotals(d)
    return {
      id: d.num,
      date: d.date,
      status: d.active ? t.outForDelivery : t.statusDelivered,
      stBg: d.active ? 'var(--chip)' : 'var(--okSoft)',
      stColor: d.active ? 'var(--chipText)' : 'var(--ok)',
      items: `${d.items.length} ${t.items}`,
      total: money(tt.tot, true),
      action: () => openOrder(d.id),
    }
  })

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 920, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 800 }}>{t.myOrders}</h1>
      {orders.map((o) => (
        <div key={o.id} style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, padding: '18px 20px', boxShadow: 'var(--shadow)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--skySoft)', color: 'var(--pri)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="inventory_2" size={22} /></span>
          <div style={{ flex: 1, minWidth: 180 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{o.id}</p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.placedOn} {o.date} • {o.items}</p>
          </div>
          <span style={{ background: o.stBg, color: o.stColor, padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>{o.status}</span>
          <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--pri)', whiteSpace: 'nowrap' }}>{o.total}</span>
          <button className="hoverTint" onClick={o.action} style={{ background: 'none', border: '1.5px solid var(--pri)', color: 'var(--pri)', borderRadius: 10, padding: '10px 20px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.details}</button>
        </div>
      ))}
    </section>
  )
}
