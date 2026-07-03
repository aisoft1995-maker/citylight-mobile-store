import { api } from '../../app/api'
import { useFmt, useT } from '../../app/store'
import { Icon } from '../../components/Icon'
import { AsyncState, StatusPill, adminCard, useAsync } from './shared'

function Breakdown({ title, rows }: { title: string; rows: [string, number][] }) {
  const { fmt } = useFmt()
  return (
    <div style={adminCard}>
      <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800 }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map(([status, count]) => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <StatusPill status={status} />
            <span style={{ fontSize: 15, fontWeight: 800 }}>{fmt(count)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminDash() {
  const t = useT()
  const { money, fmt } = useFmt()
  const { data, loading, error, reload } = useAsync(() => api.admin.stats())

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  const tiles = [
    { icon: 'receipt_long', label: t.ordersToday, value: fmt(data.orders.today) },
    { icon: 'payments', label: t.revenue, value: money(data.orders.revenue) },
    { icon: 'build', label: t.pendingRepairs, value: fmt(data.repairs.pending) },
    { icon: 'mail', label: t.unhandledMsgs, value: fmt(data.messages.unhandled) },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
        {tiles.map((tile) => (
          <div key={tile.label} style={{ ...adminCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--skySoft)', color: 'var(--pri)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={tile.icon} size={22} />
            </span>
            <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{tile.value}</span>
            <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>{tile.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16 }}>
        <Breakdown title={`${t.adminOrders} — ${t.statusBreakdown}`} rows={Object.entries(data.orders.byStatus)} />
        <Breakdown title={`${t.adminRepairs} — ${t.statusBreakdown}`} rows={Object.entries(data.repairs.byStatus)} />
      </div>
    </div>
  )
}
