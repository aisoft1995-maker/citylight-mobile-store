import { SHOW_BNPL } from '../app/config'
import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import type { Product } from '../app/types'
import { Icon } from './Icon'

/** Shared browse/wishlist/search product card — mirrors the reference mapProd view-model. */
export function ProductCard({ p }: { p: Product }) {
  const t = useT()
  const { money, fmt } = useFmt()
  const lang = useStore((s) => s.lang)
  const faved = useStore((s) => !!s.wish[p.id])
  const toggleWish = useStore((s) => s.toggleWish)
  const addToCart = useStore((s) => s.addToCart)
  const openProduct = useStore((s) => s.openProduct)
  const ar = lang === 'ar'

  const badge = p.badge === 'sale' ? t.badgeSale : t.badgeNew
  const badgeBg = p.badge === 'sale' ? 'var(--amber)' : 'var(--btnA)'
  const badgeFg = p.badge === 'sale' ? 'var(--amberInk)' : '#fff'
  const moF = ar
    ? t.from + ' ' + fmt(p.mo) + ' د.إ' + t.perMo
    : t.from + ' AED ' + fmt(p.mo) + t.perMo

  return (
    <div className="cardHover" style={{ background: 'var(--card)', borderRadius: 18, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
      <div onClick={() => openProduct(p.id)} role="button" tabIndex={0} aria-label={p.name} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProduct(p.id) } }} style={{ position: 'relative', height: 240, background: 'radial-gradient(130% 105% at 50% 0%, var(--mediaTop) 0%, var(--mediaBg) 78%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, cursor: 'pointer' }}>
        <div style={{ width: '100%', height: '100%', backgroundImage: `url('${im(p.img)}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
        {p.badge && (
          <span style={{ position: 'absolute', top: 14, insetInlineStart: 14, background: badgeBg, color: badgeFg, fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 999 }}>{badge}</span>
        )}
        <button onClick={(e) => { e.stopPropagation(); toggleWish(p.id) }} style={{ position: 'absolute', top: 12, insetInlineEnd: 12, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(6px)', border: 'none', borderRadius: 999, padding: 8, cursor: 'pointer', display: 'flex', color: faved ? 'var(--err)' : 'var(--muted)' }}>
          <Icon name="favorite" size={19} fill={faved} />
        </button>
      </div>
      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--faint)', fontWeight: 600 }}>{p.brand}</p>
        <h3 onClick={() => openProduct(p.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProduct(p.id) } }} style={{ margin: 0, fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>{p.name}</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, paddingTop: 6 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--text)', fontSize: 19, fontWeight: 800, letterSpacing: '-0.01em' }}>{money(p.price)}</span>
              {p.was && <span style={{ color: 'var(--faint)', fontSize: 13, textDecoration: 'line-through' }}>{money(p.was)}</span>}
            </div>
            {SHOW_BNPL && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ background: 'var(--chip)', color: 'var(--chipText)', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 6 }}>{p.bnpl}</span>
                <span style={{ color: 'var(--muted)', fontSize: 11 }}>{moF}</span>
              </div>
            )}
          </div>
          <button className="pressable" onClick={() => addToCart(p.id, { name: p.name, price: p.price, sub: p.brand, img: p.img })} title={t.addToCart} style={{ background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 10, padding: 9, cursor: 'pointer', display: 'flex' }}>
            <Icon name="shopping_cart" size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
