import { useState } from 'react'
import { api, type AdminRepair } from '../../app/api'
import { useStore, useT } from '../../app/store'
import { AsyncState, FilterChips, REPAIR_STATUSES, StatusPill, TableWrap, fmtDate, statusLabel, statusSelect, td, th, useAsync } from './shared'

export function AdminRepairs() {
  const t = useT()
  const toastKey = useStore((s) => s.toastKey)
  const [filter, setFilter] = useState('')
  const { data, loading, error, reload, setData } = useAsync(() => api.admin.repairs())

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  async function changeStatus(repair: AdminRepair, status: string) {
    if (!data) return
    const prev = data
    setData(data.map((r) => (r.id === repair.id ? { ...r, status } : r)))
    try {
      await api.admin.setRepairStatus(repair.id, status)
    } catch {
      setData(prev)
      toastKey('errNetwork')
    }
  }

  const rows = filter ? data.filter((r) => r.status === filter) : data

  return (
    <div>
      <FilterChips statuses={REPAIR_STATUSES} value={filter} onChange={setFilter} />
      {rows.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: 20 }}>{t.noResults}</p>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th style={th}>{t.ticket}</th>
              <th style={th}>{t.colDate}</th>
              <th style={th}>{t.deviceModel}</th>
              <th style={th}>{t.colCustomer}</th>
              <th style={th}>{t.colStatus}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={{ ...td, fontWeight: 700, direction: 'ltr' }}>{r.ticket}</td>
                <td style={{ ...td, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDate(r.createdAt)}</td>
                <td style={td}>{r.deviceModel}</td>
                <td style={{ ...td, color: 'var(--muted)' }}>{r.user?.email ?? t.guestLbl}</td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <StatusPill status={r.status} />
                    <select value={r.status} onChange={(e) => changeStatus(r, e.target.value)} aria-label={t.colStatus} style={statusSelect}>
                      {REPAIR_STATUSES.map((s) => (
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
