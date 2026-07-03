/* eslint-disable react-refresh/only-export-components -- shared admin module: style constants + hooks + components by design */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useStore, useT } from '../../app/store'
import type { Strings } from '../../app/i18n'
import { Icon } from '../../components/Icon'

// ---- shared styles ----
export const adminCard: CSSProperties = { background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 24 }
export const adminField: CSSProperties = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 12, padding: '11px 13px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none', width: '100%' }
export const adminLabel: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--muted)' }
export const primaryBtn: CSSProperties = { background: 'var(--ink)', color: 'var(--inkText)', border: 'none', borderRadius: 12, padding: '11px 20px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }
export const ghostBtn: CSSProperties = { background: 'none', border: '1.5px solid var(--line)', color: 'var(--muted)', borderRadius: 10, padding: '9px 16px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }
export const th: CSSProperties = { textAlign: 'start', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--faint)', padding: '0 14px 12px', whiteSpace: 'nowrap' }
export const td: CSSProperties = { padding: '13px 14px', fontSize: 14, borderTop: '1px solid var(--line2)', verticalAlign: 'middle' }

// status key -> [background token, text token]. Documented mapping: green = done,
// red = cancelled, cobalt chip = in-transit/in-progress, amber = queued/new.
const STATUS_COLORS: Record<string, [string, string]> = {
  delivered: ['var(--okSoft)', 'var(--ok)'], completed: ['var(--okSoft)', 'var(--ok)'], ready: ['var(--okSoft)', 'var(--ok)'],
  cancelled: ['var(--errSoft)', 'var(--err)'],
  placed: ['var(--warnSoft)', 'var(--warnText)'], processing: ['var(--warnSoft)', 'var(--warnText)'], received: ['var(--warnSoft)', 'var(--warnText)'],
  shipped: ['var(--chip)', 'var(--chipText)'], out_for_delivery: ['var(--chip)', 'var(--chipText)'], repairing: ['var(--chip)', 'var(--chipText)'], diagnosing: ['var(--chip)', 'var(--chipText)'],
}

const STATUS_LABELS: Record<string, keyof Strings> = {
  placed: 'osPlaced', processing: 'osProcessing', shipped: 'osShipped', out_for_delivery: 'osOutForDelivery', delivered: 'osDelivered', cancelled: 'osCancelled',
  received: 'rpReceived', diagnosing: 'rpDiagnosing', repairing: 'rpRepairing', ready: 'rpReady', completed: 'rpCompleted',
}

export function statusLabel(t: Strings, status: string): string {
  const key = STATUS_LABELS[status]
  return key ? t[key] : status
}

export function StatusPill({ status }: { status: string }) {
  const t = useT()
  const [bg, color] = STATUS_COLORS[status] ?? ['var(--chip)', 'var(--chipText)']
  return (
    <span style={{ background: bg, color, fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999, whiteSpace: 'nowrap' }}>
      {statusLabel(t, status)}
    </span>
  )
}

export const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const
export const REPAIR_STATUSES = ['received', 'diagnosing', 'repairing', 'ready', 'completed', 'cancelled'] as const

// Horizontal-scrolling table shell so wide tables never overflow the page body.
export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div style={{ ...adminCard, padding: 0, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>{children}</table>
    </div>
  )
}

// Mount-time fetch with loading/error/retry. fn is read from a ref so callers can
// pass an inline closure without retriggering the effect. setData enables
// optimistic list updates from the caller.
export function useAsync<T>(fn: () => Promise<T>) {
  const fnRef = useRef(fn)
  fnRef.current = fn
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const reload = useCallback(() => {
    setLoading(true)
    setError(false)
    fnRef.current()
      .then((d) => { setData(d); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }, [])

  useEffect(() => { reload() }, [reload])
  return { data, loading, error, reload, setData }
}

export function AsyncState({ loading, error, onRetry }: { loading: boolean; error: boolean; onRetry: () => void }) {
  const t = useT()
  if (loading) return <div style={{ ...adminCard, textAlign: 'center', color: 'var(--muted)' }}>{t.loadingLbl}</div>
  if (error) {
    return (
      <div style={{ ...adminCard, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <p style={{ margin: 0, color: 'var(--muted)' }}>{t.loadFailed}</p>
        <button onClick={onRetry} className="pressable" style={primaryBtn}>{t.retry}</button>
      </div>
    )
  }
  return null
}

export function FilterChips({ statuses, value, onChange }: { statuses: readonly string[]; value: string; onChange: (v: string) => void }) {
  const t = useT()
  const chip = (active: boolean): CSSProperties => ({ background: active ? 'var(--ink)' : 'var(--card)', color: active ? 'var(--inkText)' : 'var(--muted)', border: '1px solid var(--line2)', borderRadius: 999, padding: '7px 14px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' })
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      <button onClick={() => onChange('')} className="pressable" style={chip(value === '')}>{t.allFilter}</button>
      {statuses.map((s) => (
        <button key={s} onClick={() => onChange(s)} className="pressable" style={chip(value === s)}>{statusLabel(t, s)}</button>
      ))}
    </div>
  )
}

// Compact <select> for inline status changes in table rows.
export const statusSelect: CSSProperties = { background: 'var(--field)', border: '1px solid var(--line)', borderRadius: 10, padding: '7px 10px', font: 'inherit', fontSize: 13, color: 'var(--text)', cursor: 'pointer', outline: 'none' }

export function fmtDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toISOString().slice(0, 10)
}

// Right-side edit drawer with the same dialog semantics as Browse's filter
// drawer: modal overlay, Escape to close, focus moved to the close button on
// open and restored to the trigger on unmount.
export function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const t = useT()
  const ar = useStore((s) => s.lang) === 'ar'
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      restoreRef.current?.focus()
    }
  }, [onClose])

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(8,12,20,0.45)', zIndex: 98, backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }} />
      <aside role="dialog" aria-modal="true" aria-label={title} style={{ position: 'fixed', top: 0, bottom: 0, insetInlineEnd: 0, width: 440, maxWidth: '92vw', background: 'var(--card)', zIndex: 99, boxShadow: 'var(--shadowLg)', display: 'flex', flexDirection: 'column', animation: `${ar ? 'clSlideL' : 'clSlideR'} .28s ease` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--line2)' }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{title}</h2>
          <button ref={closeRef} className="trashBtn" onClick={onClose} aria-label={t.closeLbl} style={{ background: 'var(--panel)', border: 'none', borderRadius: 999, padding: 8, cursor: 'pointer', color: 'var(--muted)', display: 'flex', minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={19} />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
        {footer && <div style={{ display: 'flex', gap: 10, padding: '16px 20px', borderTop: '1px solid var(--line2)' }}>{footer}</div>}
      </aside>
    </>
  )
}
