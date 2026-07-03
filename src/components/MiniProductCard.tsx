import { im } from '../app/images'
import { useFmt, useStore, useT } from '../app/store'
import type { Product } from '../app/types'
import { Icon } from './Icon'

/** Compact product card used on Wishlist & Search results. */
export function MiniProductCard({ p }: { p: Product }) {
  const t = useT()
  const { money } = useFmt()
  const faved = useStore((s) => !!s.wish[p.id])
  const toggleWish = useStore((s) => s.toggleWish)
  const addToCart = useStore((s) => s.addToCart)
  const openProduct = useStore((s) => s.openProduct)

  return (
    <div className="cardHover" style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
      <div onClick={() => openProduct(p.id)} role="button" tabIndex={0} aria-label={p.name} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProduct(p.id) } }} style={{ position: 'relative', height: 210, background: 'var(--mediaBg)', padding: 20, cursor: 'pointer' }}>
        <div style={{ width: '100%', height: '100%', backgroundImage: `url('${im(p.img)}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
        <button onClick={(e) => { e.stopPropagation(); toggleWish(p.id) }} title={t.remove} style={{ position: 'absolute', top: 12, insetInlineEnd: 12, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(6px)', border: 'none', borderRadius: 999, padding: 8, cursor: 'pointer', display: 'flex', color: faved ? 'var(--err)' : 'var(--muted)' }}>
          <Icon name="favorite" size={19} fill={faved} />
        </button>
      </div>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--faint)', fontWeight: 600 }}>{p.brand}</p>
        <h3 onClick={() => openProduct(p.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProduct(p.id) } }} style={{ margin: 0, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{p.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 4 }}>
          <span style={{ color: 'var(--pri)', fontSize: 18, fontWeight: 800 }}>{money(p.price)}</span>
          <button className="pressable" onClick={() => addToCart(p.id, { name: p.name, price: p.price, sub: p.brand, img: p.img })} title={t.addToCart} style={{ background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer', display: 'flex' }}>
            <Icon name="shopping_cart" size={19} />
          </button>
        </div>
      </div>
    </div>
  )
}
