import { useState } from 'react'
import type { ReactNode } from 'react'
import { api, type AdminPromo } from '../../app/api'
import { useFmt, useStore, useT } from '../../app/store'
import { Icon } from '../../components/Icon'
import { AsyncState, Drawer, TableWrap, adminField, adminLabel, fmtDate, ghostBtn, primaryBtn, statusSelect, td, th, useAsync } from './shared'

interface PrForm { id: string; code: string; type: string; value: string; minSpend: string; expiresAt: string; active: boolean }

const BLANK: PrForm = { id: '', code: '', type: 'percent', value: '', minSpend: '', expiresAt: '', active: true }

function toForm(p: AdminPromo): PrForm {
  return {
    id: p.id, code: p.code, type: p.type, value: String(p.value),
    minSpend: p.minSpend ? String(p.minSpend) : '', expiresAt: p.expiresAt ? fmtDate(p.expiresAt) : '', active: p.active,
  }
}

function toBody(f: PrForm) {
  return {
    code: f.code.trim(),
    type: f.type,
    value: Number(f.value) || 0,
    minSpend: f.minSpend ? Number(f.minSpend) : 0,
    // Date input gives YYYY-MM-DD; server validates a full ISO datetime.
    expiresAt: f.expiresAt ? new Date(f.expiresAt).toISOString() : null,
    active: f.active,
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label style={adminLabel}>{label}{children}</label>
}

export function AdminPromos() {
  const t = useT()
  const { money, fmt } = useFmt()
  const showToast = useStore((s) => s.showToast)
  const { data, loading, error, reload, setData } = useAsync(() => api.admin.promos())
  const [form, setForm] = useState<PrForm | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  const set = <K extends keyof PrForm>(key: K, value: PrForm[K]) => setForm((f) => (f ? { ...f, [key]: value } : f))
  const openCreate = () => { setForm({ ...BLANK }); setIsNew(true) }
  const openEdit = (p: AdminPromo) => { setForm(toForm(p)); setIsNew(false) }
  const close = () => setForm(null)

  async function save() {
    if (!form || !data) return
    const body = toBody(form)
    setSaving(true)
    try {
      if (isNew) {
        const created = await api.admin.createPromo(body)
        setData([...data, created])
      } else {
        const updated = await api.admin.updatePromo(form.id, body)
        setData(data.map((p) => (p.id === updated.id ? updated : p)))
      }
      close()
    } catch {
      showToast(t.errNetwork)
    }
    setSaving(false)
  }

  async function toggleActive(p: AdminPromo) {
    if (!data) return
    const prev = data
    setData(data.map((x) => (x.id === p.id ? { ...x, active: !p.active } : x)))
    try {
      await api.admin.updatePromo(p.id, { active: !p.active })
    } catch {
      setData(prev)
      showToast(t.errNetwork)
    }
  }

  async function remove(p: AdminPromo) {
    if (!data) return
    if (!window.confirm(t.confirmDelete)) return
    const prev = data
    setData(data.filter((x) => x.id !== p.id))
    try {
      await api.admin.deletePromo(p.id)
    } catch {
      setData(prev)
      showToast(t.errNetwork)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={openCreate} className="pressable" style={{ ...primaryBtn, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Icon name="add" size={18} />{t.addNewPromo}
        </button>
      </div>

      {data.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: 20 }}>{t.noResults}</p>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th style={th}>{t.colCode}</th>
              <th style={th}>{t.fldPromoType}</th>
              <th style={th}>{t.colValue}</th>
              <th style={th}>{t.colMin}</th>
              <th style={th}>{t.colExpires}</th>
              <th style={th}>{t.activeLbl}</th>
              <th style={th}>{t.colActions}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id} style={{ opacity: p.active ? 1 : 0.55 }}>
                <td style={{ ...td, fontWeight: 700, direction: 'ltr' }}>{p.code}</td>
                <td style={{ ...td, color: 'var(--muted)' }}>{p.type === 'percent' ? t.promoPercent : t.promoFixed}</td>
                <td style={{ ...td, fontWeight: 700 }}>{p.type === 'percent' ? `${fmt(p.value)}%` : money(p.value)}</td>
                <td style={{ ...td, color: 'var(--muted)' }}>{p.minSpend ? money(p.minSpend) : '—'}</td>
                <td style={{ ...td, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{p.expiresAt ? fmtDate(p.expiresAt) : '—'}</td>
                <td style={td}>
                  <button type="button" onClick={() => toggleActive(p)} className="pressable" style={{ background: p.active ? 'var(--okSoft)' : 'var(--panel)', color: p.active ? 'var(--ok)' : 'var(--muted)', border: 'none', borderRadius: 999, padding: '4px 12px', font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                    {p.active ? t.activeLbl : t.promoBadgeOff}
                  </button>
                </td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button type="button" className="linkU" onClick={() => openEdit(p)} style={{ color: 'var(--pri)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.edit}</button>
                    <button type="button" className="linkU" onClick={() => remove(p)} style={{ color: 'var(--err)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.remove}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {form && (
        <Drawer
          title={isNew ? t.addNewPromo : t.editPromo}
          onClose={close}
          footer={
            <>
              <button onClick={close} className="pressable" style={{ ...ghostBtn, flex: 1 }}>{t.cancelBtn}</button>
              <button onClick={save} disabled={saving} className="pressable" style={{ ...primaryBtn, flex: 1.4, opacity: saving ? 0.6 : 1 }}>{t.adminSave}</button>
            </>
          }
        >
          <Field label={t.fldCode}><input value={form.code} onChange={(e) => set('code', e.target.value)} style={{ ...adminField, direction: 'ltr' }} /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t.fldPromoType}>
              <select value={form.type} onChange={(e) => set('type', e.target.value)} style={{ ...statusSelect, width: '100%' }}>
                <option value="percent">{t.promoPercent}</option>
                <option value="fixed">{t.promoFixed}</option>
              </select>
            </Field>
            <Field label={t.fldValue}><input type="number" value={form.value} onChange={(e) => set('value', e.target.value)} style={adminField} /></Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t.fldMinSpend}><input type="number" value={form.minSpend} onChange={(e) => set('minSpend', e.target.value)} style={adminField} /></Field>
            <Field label={t.fldExpires}><input type="date" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} style={adminField} /></Field>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--pri)' }} />
            {t.activeLbl}
          </label>
        </Drawer>
      )}
    </div>
  )
}
