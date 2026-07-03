import { useState } from 'react'
import type { ReactNode } from 'react'
import { api, type AdminProduct } from '../../app/api'
import { useFmt, useStore, useT } from '../../app/store'
import type { ProductType } from '../../app/types'
import { Icon } from '../../components/Icon'
import { AsyncState, Drawer, TableWrap, adminField, adminLabel, ghostBtn, primaryBtn, statusSelect, td, th, useAsync } from './shared'

const TYPES: ProductType[] = ['phones', 'tablets', 'audio', 'wearables', 'accessories']

interface PForm {
  id: string; type: string; brand: string; name: string; price: string; was: string
  badge: string; bnpl: string; mo: string; img: string; revs: string; sp: string; gallery: string; active: boolean
}

const BLANK: PForm = { id: '', type: 'phones', brand: '', name: '', price: '', was: '', badge: '', bnpl: '', mo: '', img: '', revs: '', sp: '', gallery: '', active: true }

function toForm(p: AdminProduct): PForm {
  return {
    id: p.id, type: p.type, brand: p.brand, name: p.name, price: String(p.price),
    was: p.was != null ? String(p.was) : '', badge: p.badge ?? '', bnpl: p.bnpl, mo: String(p.mo),
    img: p.img, revs: String(p.revs), sp: (p.sp ?? []).join('\n'), gallery: (p.gallery ?? []).join('\n'), active: p.active,
  }
}

function lines(s: string): string[] | null {
  const arr = s.split('\n').map((l) => l.trim()).filter(Boolean)
  return arr.length ? arr : null
}

function toBody(f: PForm): AdminProduct {
  return {
    id: f.id.trim(), type: f.type, brand: f.brand.trim(), name: f.name.trim(),
    price: Number(f.price) || 0, was: f.was ? Number(f.was) : null, badge: f.badge.trim() || null,
    bnpl: f.bnpl.trim(), mo: Number(f.mo) || 0, img: f.img.trim(), revs: Number(f.revs) || 0,
    sp: lines(f.sp), gallery: lines(f.gallery), active: f.active,
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label style={adminLabel}>{label}{children}</label>
}

export function AdminProducts() {
  const t = useT()
  const { money } = useFmt()
  const showToast = useStore((s) => s.showToast)
  const { data, loading, error, reload, setData } = useAsync(() => api.admin.products())
  const [form, setForm] = useState<PForm | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!data) return <AsyncState loading={loading} error={error} onRetry={reload} />

  const set = <K extends keyof PForm>(key: K, value: PForm[K]) => setForm((f) => (f ? { ...f, [key]: value } : f))
  const openCreate = () => { setForm({ ...BLANK }); setIsNew(true) }
  const openEdit = (p: AdminProduct) => { setForm(toForm(p)); setIsNew(false) }
  const close = () => setForm(null)

  async function save() {
    if (!form || !data) return
    const body = toBody(form)
    setSaving(true)
    try {
      if (isNew) {
        const created = await api.admin.createProduct(body)
        setData([...data, created])
      } else {
        const updated = await api.admin.updateProduct(body.id, body)
        setData(data.map((p) => (p.id === updated.id ? updated : p)))
      }
      close()
    } catch {
      showToast(t.errNetwork)
    }
    setSaving(false)
  }

  async function softDelete(p: AdminProduct) {
    if (!data) return
    if (!window.confirm(t.confirmDelete)) return
    const prev = data
    setData(data.map((x) => (x.id === p.id ? { ...x, active: false } : x)))
    try {
      await api.admin.deleteProduct(p.id)
    } catch {
      setData(prev)
      showToast(t.errNetwork)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={openCreate} className="pressable" style={{ ...primaryBtn, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Icon name="add" size={18} />{t.addNewProduct}
        </button>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <th style={th}>{t.colName}</th>
            <th style={th}>{t.colBrand}</th>
            <th style={th}>{t.colType}</th>
            <th style={th}>{t.colPrice}</th>
            <th style={th}>{t.colBadge}</th>
            <th style={th}>{t.colActions}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.id} style={{ opacity: p.active ? 1 : 0.55 }}>
              <td style={{ ...td, fontWeight: 700 }}>{p.name}</td>
              <td style={{ ...td, color: 'var(--muted)' }}>{p.brand}</td>
              <td style={{ ...td, color: 'var(--muted)' }}>{p.type}</td>
              <td style={{ ...td, fontWeight: 700 }}>{money(p.price)}</td>
              <td style={td}>{p.badge ?? '—'}</td>
              <td style={td}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button type="button" className="linkU" onClick={() => openEdit(p)} style={{ color: 'var(--pri)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.edit}</button>
                  {p.active && (
                    <button type="button" className="linkU" onClick={() => softDelete(p)} style={{ color: 'var(--err)', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit' }}>{t.remove}</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      {form && (
        <Drawer
          title={isNew ? t.addNewProduct : t.editProduct}
          onClose={close}
          footer={
            <>
              <button onClick={close} className="pressable" style={{ ...ghostBtn, flex: 1 }}>{t.cancelBtn}</button>
              <button onClick={save} disabled={saving} className="pressable" style={{ ...primaryBtn, flex: 1.4, opacity: saving ? 0.6 : 1 }}>{t.adminSave}</button>
            </>
          }
        >
          <Field label={t.fldId}>
            <input value={form.id} disabled={!isNew} onChange={(e) => set('id', e.target.value)} style={{ ...adminField, opacity: isNew ? 1 : 0.6 }} />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t.fldType}>
              <select value={form.type} onChange={(e) => set('type', e.target.value)} style={{ ...statusSelect, width: '100%' }}>
                {TYPES.map((ty) => <option key={ty} value={ty}>{ty}</option>)}
              </select>
            </Field>
            <Field label={t.fldBrand}><input value={form.brand} onChange={(e) => set('brand', e.target.value)} style={adminField} /></Field>
          </div>
          <Field label={t.fldName}><input value={form.name} onChange={(e) => set('name', e.target.value)} style={adminField} /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t.fldPrice}><input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} style={adminField} /></Field>
            <Field label={t.fldWas}><input type="number" value={form.was} onChange={(e) => set('was', e.target.value)} style={adminField} /></Field>
            <Field label={t.fldMo}><input type="number" value={form.mo} onChange={(e) => set('mo', e.target.value)} style={adminField} /></Field>
            <Field label={t.fldRevs}><input type="number" value={form.revs} onChange={(e) => set('revs', e.target.value)} style={adminField} /></Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t.fldBadge}><input value={form.badge} onChange={(e) => set('badge', e.target.value)} style={adminField} /></Field>
            <Field label={t.fldBnpl}><input value={form.bnpl} onChange={(e) => set('bnpl', e.target.value)} style={adminField} /></Field>
          </div>
          <Field label={t.fldImg}><input value={form.img} onChange={(e) => set('img', e.target.value)} style={adminField} /></Field>
          <Field label={t.fldSpecs}><textarea value={form.sp} onChange={(e) => set('sp', e.target.value)} rows={3} style={{ ...adminField, resize: 'vertical' }} /></Field>
          <Field label={t.fldGallery}><textarea value={form.gallery} onChange={(e) => set('gallery', e.target.value)} rows={2} style={{ ...adminField, resize: 'vertical' }} /></Field>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--pri)' }} />
            {t.activeLbl}
          </label>
        </Drawer>
      )}
    </div>
  )
}
