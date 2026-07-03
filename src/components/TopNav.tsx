import { useStore, useT } from '../app/store'
import type { ProductType, Screen } from '../app/types'

interface NavDef {
  key: string
  label: string
  screen: Screen
  type?: ProductType
  offers?: boolean
}

export function TopNav() {
  const t = useT()
  const screen = useStore((s) => s.screen)
  const catType = useStore((s) => s.catType)
  const offersOnly = useStore((s) => s.offersOnly)
  const go = useStore((s) => s.go)
  const openBrowse = useStore((s) => s.openBrowse)

  const navDefs: NavDef[] = [
    { key: 'home', label: t.home, screen: 'home' },
    { key: 'offers', label: t.offers, screen: 'browse', offers: true },
    { key: 'phones', label: t.phones, screen: 'browse', type: 'phones' },
    { key: 'tablets', label: t.tablets, screen: 'browse', type: 'tablets' },
    { key: 'audio', label: t.audio, screen: 'browse', type: 'audio' },
    { key: 'accessories', label: t.accessories, screen: 'browse', type: 'accessories' },
    { key: 'wearables', label: t.wearables, screen: 'browse', type: 'wearables' },
    { key: 'repair', label: t.repairTracking, screen: 'repair' },
  ]

  let activeNav: string | undefined = ({ home: 'home', product: 'phones', repair: 'repair', request: 'repair' } as Record<string, string>)[screen]
  if (screen === 'browse') activeNav = offersOnly ? 'offers' : catType

  return (
    <nav data-cl-topnav style={{ borderTop: '1px solid var(--line2)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '6px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
        {navDefs.map((n) => {
          const active = n.key === activeNav
          return (
            <button
              key={n.key}
              className="navLink"
              aria-current={active ? 'page' : undefined}
              onClick={() => (n.screen === 'browse' ? openBrowse(n.type || 'phones', !!n.offers) : go(n.screen))}
              style={{ background: active ? 'var(--tint)' : 'none', border: 'none', font: 'inherit', cursor: 'pointer', padding: '9px 14px', borderRadius: 999, fontSize: 14, color: active ? 'var(--pri)' : 'var(--muted)', fontWeight: active ? 800 : 500 }}
            >
              {n.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
