import { useStore, useT } from '../app/store'
import { Icon } from './Icon'

export function BottomNav() {
  const t = useT()
  const screen = useStore((s) => s.screen)
  const go = useStore((s) => s.go)
  const openBrowse = useStore((s) => s.openBrowse)

  const bnActive = ({
    home: 'home', browse: 'shop', product: 'shop', search: 'shop',
    repair: 'repair', request: 'repair', chat: 'repair',
    wishlist: 'wish', cart: 'cart', checkout: 'cart',
  } as Record<string, string>)[screen]

  const items: { id: string; icon: string; label: string; go: () => void }[] = [
    { id: 'home', icon: 'home', label: t.home, go: () => go('home') },
    { id: 'shop', icon: 'category', label: t.shopLbl, go: () => openBrowse('phones', false) },
    { id: 'repair', icon: 'build', label: t.repairShort, go: () => go('repair') },
    { id: 'wish', icon: 'favorite', label: t.favShort, go: () => go('wishlist') },
    { id: 'cart', icon: 'shopping_bag', label: t.cartShort, go: () => go('cart') },
  ]

  return (
    <nav data-cl-bottomnav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 95, justifyContent: 'space-around', alignItems: 'center', padding: '8px 8px 10px', background: 'var(--header)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', borderTop: '1px solid var(--line2)', boxShadow: '0 -10px 30px rgba(0,0,0,0.10)' /* top-facing shadow: shadow tokens are bottom-facing */ }}>
      {items.map((bn) => {
        const active = bnActive === bn.id
        return (
          <button
            key={bn.id}
            onClick={bn.go}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: active ? 'var(--tint)' : 'transparent', border: 'none', borderRadius: 14, padding: '6px 14px', cursor: 'pointer', color: active ? 'var(--pri)' : 'var(--muted)', font: 'inherit' }}
          >
            <Icon name={bn.icon} size={22} fill={active} />
            <span style={{ fontSize: 10, fontWeight: 700 }}>{bn.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
