import { catalog } from '../app/catalog'
import { useFmt, useStore, useT } from '../app/store'
import type { Product, ProductType } from '../app/types'
import { Icon } from '../components/Icon'
import { ProductCard } from '../components/ProductCard'

const SORTERS: Record<string, (a: Product, b: Product) => number> = {
  priceLow: (a, b) => a.price - b.price,
  priceHigh: (a, b) => b.price - a.price,
  pop: (a, b) => (b.mo || 0) - (a.mo || 0),
}

export function Browse() {
  const t = useT()
  const { fmt } = useFmt()
  const lang = useStore((s) => s.lang)
  const offersOnly = useStore((s) => s.offersOnly)
  const catType = useStore((s) => s.catType)
  const sort = useStore((s) => s.sort)
  const fSel = useStore((s) => s.fSel)
  const priceMax = useStore((s) => s.priceMax)
  const filterOpen = useStore((s) => s.filterOpen)
  const go = useStore((s) => s.go)
  const clearFilters = useStore((s) => s.clearFilters)
  const toggleFilter = useStore((s) => s.toggleFilter)
  const setSort = useStore((s) => s.setSort)
  const setPriceMax = useStore((s) => s.setPriceMax)
  const openFilters = useStore((s) => s.openFilters)
  const closeFilters = useStore((s) => s.closeFilters)
  const ar = lang === 'ar'
  const chev = ar ? 'chevron_left' : 'chevron_right'
  const chevBack = ar ? 'chevron_right' : 'chevron_left'
  const drawerAnim = ar ? 'clSlideR' : 'clSlideL'

  const fdefs: { title: string; opts: [string, string][] }[] = [
    { title: t.category, opts: [['smartphones', t.smartphones], ['foldables', t.foldables], ['gaming', t.gamingPhones]] },
    { title: t.brand, opts: [['Apple', 'Apple'], ['Samsung', 'Samsung'], ['Xiaomi', 'Xiaomi'], ['Google', 'Google']] },
    { title: t.condition, opts: [['new', t.condNew], ['used', t.condUsed]] },
    { title: t.features, opts: [['5g', t.f5g], ['oled', t.fOled], ['fast', t.fFast]] },
  ]
  const chips = fdefs.flatMap((g) => g.opts).filter(([id]) => fSel[id])

  const brandSel = ['Apple', 'Samsung', 'Xiaomi', 'Google'].filter((b) => fSel[b])
  let prods = catalog.filter((p) => p.price <= priceMax)
  prods = offersOnly ? prods.filter((p) => p.was) : prods.filter((p) => p.type === catType)
  if (brandSel.length) prods = prods.filter((p) => brandSel.includes(p.brand))
  if (SORTERS[sort]) prods = prods.slice().sort(SORTERS[sort])

  const titleByType: Record<ProductType, string> = { phones: t.mobilePhones, tablets: t.tablets, audio: t.audio, accessories: t.accessories, wearables: t.wearables }
  const crumbByType: Record<ProductType, string> = { phones: t.phones, tablets: t.tablets, audio: t.audio, accessories: t.accessories, wearables: t.wearables }
  const browseTitle = offersOnly ? t.offersTitle : titleByType[catType]
  const browseCrumb = offersOnly ? t.offers : crumbByType[catType]
  const curZero = ar ? '0 د.إ' : 'AED 0'
  const curTenK = ar ? '+10,000 د.إ' : 'AED 10,000+'

  const pageBtn = { width: 40, height: 40, borderRadius: 999, border: '1px solid var(--line)', background: 'none', color: 'var(--muted)', font: 'inherit', cursor: 'pointer' } as const

  return (
    <section style={{ animation: 'clFade .35s ease', maxWidth: 1440, margin: '0 auto', padding: '28px 24px 56px' }}>
      <nav style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--muted)', marginBottom: 22 }}>
        <a className="navLink" onClick={() => go('home')} style={{ cursor: 'pointer' }}>{t.home}</a>
        <Icon name={chev} size={16} />
        <span style={{ color: 'var(--pri)', fontWeight: 700 }}>{browseCrumb}</span>
      </nav>

      {/* Filters drawer */}
      {filterOpen && (
        <>
          <div onClick={closeFilters} style={{ position: 'fixed', inset: 0, background: 'rgba(8,12,20,0.45)', zIndex: 98, backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }} />
          <aside style={{ position: 'fixed', top: 0, bottom: 0, insetInlineStart: 0, width: 330, maxWidth: '88vw', background: 'var(--card)', zIndex: 99, boxShadow: 'var(--shadowLg)', display: 'flex', flexDirection: 'column', animation: `${drawerAnim} .28s ease` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--line2)' }}>
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="tune" size={20} color="var(--pri)" />{t.filters}</h2>
              <button className="trashBtn" onClick={closeFilters} style={{ background: 'var(--panel)', border: 'none', borderRadius: 999, padding: 8, cursor: 'pointer', color: 'var(--muted)', display: 'flex' }}><Icon name="close" size={19} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 26 }}>
              {fdefs.map((fg) => (
                <div key={fg.title} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{fg.title}<Icon name="expand_more" size={20} color="var(--faint)" /></h3>
                  {fg.opts.map(([id, label]) => (
                    <label key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--muted)', fontSize: 14 }}>
                      <input type="checkbox" checked={!!fSel[id]} onChange={() => toggleFilter(id)} style={{ width: 18, height: 18, accentColor: 'var(--pri)', cursor: 'pointer' }} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              ))}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{t.priceRange}</h3>
                <input type="range" min={0} max={10000} step={100} value={priceMax} onChange={(e) => setPriceMax(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--pri)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}><span>{curZero}</span><span>{curTenK}</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div style={{ background: 'var(--panel)', padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line2)' }}><span style={{ display: 'block', fontSize: 10, textTransform: 'uppercase', color: 'var(--faint)', letterSpacing: '0.06em' }}>{t.min}</span><span style={{ fontWeight: 700 }}>0</span></div>
                  <div style={{ background: 'var(--panel)', padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line2)' }}><span style={{ display: 'block', fontSize: 10, textTransform: 'uppercase', color: 'var(--faint)', letterSpacing: '0.06em' }}>{t.max}</span><span style={{ fontWeight: 700 }}>{fmt(priceMax)}</span></div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, padding: '16px 20px', borderTop: '1px solid var(--line2)' }}>
              <button className="clearBtn" onClick={clearFilters} style={{ flex: 1, background: 'none', border: '1.5px solid var(--line)', color: 'var(--muted)', borderRadius: 12, padding: 12, font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.clearAll}</button>
              <button onClick={closeFilters} style={{ flex: 1.4, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 12, padding: 12, font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.showResults}</button>
            </div>
          </aside>
        </>
      )}

      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{browseTitle} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 15 }}>({fmt(prods.length)} {t.results})</span></h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button className="relBtn" onClick={openFilters} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--card)', color: 'var(--text)', border: '1.5px solid var(--line)', borderRadius: 999, padding: '9px 18px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              <Icon name="tune" size={18} />{t.filters}
              {chips.length > 0 && <span style={{ background: 'var(--btnA)', color: '#fff', fontSize: 11, fontWeight: 800, minWidth: 18, height: 18, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{fmt(chips.length)}</span>}
            </button>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t.sortBy}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: 999, padding: '8px 14px', font: 'inherit', fontSize: 13, cursor: 'pointer', outline: 'none' }}>
              <option value="newest">{t.sNewest}</option>
              <option value="priceLow">{t.sPriceLow}</option>
              <option value="priceHigh">{t.sPriceHigh}</option>
              <option value="pop">{t.sPop}</option>
            </select>
          </div>
        </div>
        {chips.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {chips.map(([id, label]) => (
              <span key={id} style={{ background: 'var(--tint)', color: 'var(--pri)', padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>{label}
                <span onClick={() => toggleFilter(id)} className="msym" style={{ fontSize: 15, cursor: 'pointer' }}>close</span>
              </span>
            ))}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 22 }}>
          {prods.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div style={{ marginTop: 44, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <button className="hoverTint" style={{ width: 40, height: 40, borderRadius: 999, border: '1px solid var(--line)', background: 'none', color: 'var(--pri)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={chevBack} size={20} /></button>
          <button style={{ width: 40, height: 40, borderRadius: 999, border: 'none', background: 'var(--btnA)', color: '#fff', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>1</button>
          <button className="hoverTint" style={pageBtn}>2</button>
          <button className="hoverTint" style={pageBtn}>3</button>
          <span style={{ color: 'var(--faint)' }}>…</span>
          <button className="hoverTint" style={pageBtn}>12</button>
          <button className="hoverTint" style={{ width: 40, height: 40, borderRadius: 999, border: '1px solid var(--line)', background: 'none', color: 'var(--pri)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={chev} size={20} /></button>
        </div>
      </div>
    </section>
  )
}
