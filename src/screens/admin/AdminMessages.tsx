import { useState } from 'react'
import { api, type AdminMessage } from '../../app/api'
import { useStore, useT } from '../../app/store'
import { Icon } from '../../components/Icon'
import { AsyncState, adminCard, fmtDate, useAsync } from './shared'

export function AdminMessages() {
  const t = useT()
  const toastKey = useStore((s) => s.toastKey)
  const [openId, setOpenId] = useState<string | null>(null)
  const { data, loading, error, reload, setData } = useAsync(() => api.admin.messages())

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  async function toggleHandled(m: AdminMessage) {
    if (!data) return
    const prev = data
    const next = !m.handled
    setData(data.map((x) => (x.id === m.id ? { ...x, handled: next } : x)))
    try {
      await api.admin.setMessageHandled(m.id, next)
    } catch {
      setData(prev)
      toastKey('errNetwork')
    }
  }

  if (data.length === 0) return <p style={{ color: 'var(--muted)', padding: 20 }}>{t.noResults}</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {data.map((m) => {
        const open = openId === m.id
        return (
          <div key={m.id} style={{ ...adminCard, padding: 18, opacity: m.handled ? 0.7 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{m.name} {m.subject ? <span style={{ color: 'var(--muted)', fontWeight: 500 }}>· {m.subject}</span> : null}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)', direction: 'ltr' }}>{m.email} · {fmtDate(m.createdAt)}</p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600, color: 'var(--muted)', cursor: 'pointer' }}>
                <input type="checkbox" checked={m.handled} onChange={() => toggleHandled(m)} style={{ width: 17, height: 17, accentColor: 'var(--pri)', cursor: 'pointer' }} />
                {m.handled ? t.markUnhandled : t.markHandled}
              </label>
              <button className="hoverTint" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open} aria-label={t.expandMsg} style={{ background: 'var(--panel)', border: 'none', borderRadius: 999, padding: 8, cursor: 'pointer', color: 'var(--muted)', display: 'flex', minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={open ? 'expand_less' : 'expand_more'} size={20} />
              </button>
            </div>
            {open && (
              <p style={{ margin: '14px 0 0', paddingTop: 14, borderTop: '1px solid var(--line2)', fontSize: 14, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{m.message}</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
