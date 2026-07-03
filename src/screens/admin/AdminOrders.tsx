import { useState } from 'react'
import { api, type AdminOrder } from '../../app/api'
import { useFmt, useStore, useT } from '../../app/store'
import { AsyncState, FilterChips, ORDER_STATUSES, StatusPill, TableWrap, fmtDate, statusLabel, statusSelect, td, th, useAsync } from './shared'

export function AdminOrders() {
  const t = useT()
  const { money } = useFmt()
  const toastKey = useStore((s) => s.toastKey)
  const [filter, setFilter] = useState('')
  const { data, loading, error, reload, setData } = useAsync(() => api.admin.orders())

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  async function changeStatus(order: AdminOrder, status: string) {
    if (!data) return
    const prev = data
    // Optimistic: reflect the new status immediately, roll back if the PATCH fails.
    setData(data.map((o) => (o.id === order.id ? { ...o, status } : o)))
    try {
      await api.admin.setOrderStatus(order.id, status)
    } catch {
      setData(prev)
      toastKey('errNetwork')
    }
  }

  const rows = filter ? data.filter((o) => o.status === filter) : data

  return (
    <div>
      <FilterChips statuses={ORDER_STATUSES} value={filter} onChange={setFilter} />
      {rows.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: 20 }}>{t.noResults}</p>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th style={th}>{t.orderNumber}</th>
              <th style={th}>{t.colDate}</th>
              <th style={th}>{t.colCustomer}</th>
              <th style={th}>{t.colTotal}</th>
              <th style={th}>{t.colStatus}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td style={{ ...td, fontWeight: 700, direction: 'ltr' }}>{o.num}</td>
                <td style={{ ...td, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDate(o.createdAt)}</td>
                <td style={{ ...td, color: 'var(--muted)' }}>{o.user?.email ?? t.guestLbl}</td>
                <td style={{ ...td, fontWeight: 700 }}>{money(o.total)}</td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <StatusPill status={o.status} />
                    <select value={o.status} onChange={(e) => changeStatus(o, e.target.value)} aria-label={t.colStatus} style={statusSelect}>
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{statusLabel(t, s)}</option>
                      ))}
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  )
}
