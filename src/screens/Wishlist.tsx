import { catalog } from '../app/catalog'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'
import { MiniProductCard } from '../components/MiniProductCard'

export function Wishlist() {
  const t = useT()
  const wish = useStore((s) => s.wish)
  const go = useStore((s) => s.go)
  const items = catalog.filter((p) => wish[p.id])

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.wishlistTitle}</h1>
        <span style={{ fontSize: 14, color: 'var(--muted)' }}>{items.length} {t.items}</span>
      </div>
      {items.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 20 }}>
          {items.map((p) => <MiniProductCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, boxShadow: 'var(--shadow)', padding: '56px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <span style={{ width: 64, height: 64, borderRadius: 999, background: 'var(--skySoft)', color: 'var(--pri)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="favorite" size={30} /></span>
          <h2 style={{ margin: '6px 0 0', fontSize: 20, fontWeight: 800 }}>{t.wishEmpty}</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{t.wishEmptySub}</p>
          <button className="btnLift" onClick={() => go('browse')} style={{ marginTop: 10, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{t.startShopping}</button>
        </div>
      )}
    </section>
  )
}
