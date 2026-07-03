import { catalog } from '../app/catalog'
import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import { Icon } from './Icon'

export function SearchBox() {
  const t = useT()
  const { money } = useFmt()
  const q = useStore((s) => s.q)
  const searchFocus = useStore((s) => s.searchFocus)
  const setQ = useStore((s) => s.setQ)
  const setSearchFocus = useStore((s) => s.setSearchFocus)
  const go = useStore((s) => s.go)
  const openProduct = useStore((s) => s.openProduct)

  const searchQ = q.trim().toLowerCase()
  const showSuggest = searchFocus && searchQ.length > 0
  const suggests = searchQ
    ? catalog
        .filter((p) => (p.name + ' ' + p.brand).toLowerCase().includes(searchQ))
        .slice(0, 5)
    : []

  return (
    <div data-cl-search style={{ position: 'relative', width: '100%', maxWidth: 560 }}>
      <div
        className="fieldFocus"
        style={{
          display: 'flex', alignItems: 'center', gap: 10, background: 'var(--panel)',
          border: '1px solid var(--line)', borderRadius: 999, padding: '10px 18px',
        }}
      >
        <Icon name="search" size={20} color="var(--pri)" />
        <input
          placeholder={t.search}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setSearchFocus(false); go('search') } }}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
          style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', font: 'inherit', fontSize: 14, width: '100%' }}
        />
      </div>
      {showSuggest && (
        <div role="listbox" aria-label={t.search} style={{ position: 'absolute', top: 'calc(100% + 8px)', insetInlineStart: 0, insetInlineEnd: 0, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 16, boxShadow: 'var(--shadowLg)', overflow: 'hidden', zIndex: 60 }}>
          {suggests.map((p) => (
            <div
              key={p.id}
              role="option"
              aria-selected={false}
              className="hoverTint"
              onMouseDown={() => { setSearchFocus(false); openProduct(p.id) }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', cursor: 'pointer' }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 8, backgroundColor: 'var(--mediaBg)', backgroundImage: `url('${im(p.img)}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                <p style={{ margin: 0, fontSize: 11, color: 'var(--faint)' }}>{p.brand}</p>
              </div>
              <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--pri)', whiteSpace: 'nowrap' }}>{money(p.price)}</span>
            </div>
          ))}
          <div
            className="hoverTint"
            onMouseDown={() => { setSearchFocus(false); go('search') }}
            style={{ padding: '11px 14px', textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--pri)', cursor: 'pointer', borderTop: '1px solid var(--line2)' }}
          >
            {t.viewAllResults}
          </div>
        </div>
      )}
    </div>
  )
}
