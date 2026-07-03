import { useEffect, useState } from 'react'
import { api } from '../../app/api'
import { useStore, useT } from '../../app/store'
import { AsyncState, adminCard, adminField, adminLabel, primaryBtn, useAsync } from './shared'

interface Form {
  vatRate: string
  showBnpl: boolean
  locations: string
  storeCards: string
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} style={{ width: 52, height: 30, borderRadius: 999, border: 'none', cursor: 'pointer', background: on ? 'var(--btnB)' : 'var(--line)', position: 'relative', transition: 'background .25s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, insetInlineStart: on ? 25 : 3, width: 24, height: 24, borderRadius: 999, background: '#fff', boxShadow: 'var(--shadow)', transition: 'inset-inline-start .25s' }} />
    </button>
  )
}

export function AdminSettings() {
  const t = useT()
  const showToast = useStore((s) => s.showToast)
  const { data, loading, error, reload } = useAsync(() => api.admin.settings())
  const [form, setForm] = useState<Form | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data && !form) {
      setForm({ vatRate: String(data.vatRate), showBnpl: data.showBnpl, locations: data.locations ?? '', storeCards: data.storeCards ?? '' })
    }
  }, [data, form])

  if (!form) return <AsyncState loading={loading} error={error} onRetry={reload} />

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => (f ? { ...f, [key]: value } : f))

  async function save() {
    if (!form) return
    setSaving(true)
    try {
      await api.admin.saveSettings({
        vatRate: Number(form.vatRate) || 0,
        showBnpl: form.showBnpl,
        locations: form.locations.trim() || null,
        storeCards: form.storeCards.trim() || null,
      })
      showToast(t.settingsSaved)
    } catch {
      showToast(t.errNetwork)
    }
    setSaving(false)
  }

  return (
    <div style={{ ...adminCard, display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
      <label style={adminLabel}>
        {t.setVat}
        <input type="number" min={0} max={100} value={form.vatRate} onChange={(e) => set('vatRate', e.target.value)} style={{ ...adminField, maxWidth: 160 }} />
      </label>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 14, padding: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 700 }}>{t.setBnpl}</span>
        <Toggle on={form.showBnpl} onClick={() => set('showBnpl', !form.showBnpl)} />
      </div>

      <label style={adminLabel}>
        {t.setLocations}
        <input value={form.locations} onChange={(e) => set('locations', e.target.value)} style={adminField} />
      </label>

      <label style={adminLabel}>
        {t.setStoreCards}
        <textarea value={form.storeCards} onChange={(e) => set('storeCards', e.target.value)} rows={4} style={{ ...adminField, resize: 'vertical', lineHeight: 1.5 }} />
        <span style={{ fontSize: 12, color: 'var(--faint)', fontWeight: 500 }}>{t.setStoreCardsHint}</span>
      </label>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={save} disabled={saving} className="pressable" style={{ ...primaryBtn, opacity: saving ? 0.6 : 1 }}>{t.adminSave}</button>
      </div>
    </div>
  )
}
