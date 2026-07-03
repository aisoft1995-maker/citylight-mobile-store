import { useFmt, useStore, useT } from '../app/store'
import { useAuth } from '../app/authStore'
import { USE_MOCK } from '../app/env'
import { Icon } from './Icon'
import { SearchBox } from './SearchBox'
import { TopNav } from './TopNav'

export function Header() {
  const t = useT()
  const { fmt } = useFmt()
  const lang = useStore((s) => s.lang)
  const theme = useStore((s) => s.theme)
  const cart = useStore((s) => s.cart)
  const notifRead = useStore((s) => s.notifRead)
  const notifSeen = useStore((s) => s.notifSeen)
  const toggleLang = useStore((s) => s.toggleLang)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const go = useStore((s) => s.go)
  const user = useAuth((s) => s.user)
  const accountDest = !USE_MOCK && user ? 'settings' : 'login'

  const cartCount = cart.reduce((a, c) => a + c.qty, 0)
  const notifUnread = !notifRead && !(notifSeen[0] && notifSeen[1])
  const otherLang = lang === 'ar' ? 'English' : 'العربية'
  const themeIcon = theme === 'light' ? 'dark_mode' : 'light_mode'

  const iconBtn = {
    background: 'none', border: 'none', cursor: 'pointer', padding: 11,
    borderRadius: 999, color: 'var(--pri)', display: 'flex',
    minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center',
  } as const

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--header)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', boxShadow: 'var(--shadow)', borderBottom: '1px solid var(--line2)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <button dir="ltr" onClick={() => go('home')} aria-label="CityLight Mobile home" style={{ background: 'none', border: 'none', padding: 0, fontSize: 24, letterSpacing: '-0.5px', cursor: 'pointer', whiteSpace: 'nowrap', font: 'inherit', display: 'flex', alignItems: 'center', gap: 2 }}>
          <span style={{ fontWeight: 800, color: 'var(--pri)' }}>CityLight</span>
          <span style={{ fontWeight: 500, color: 'var(--muted)' }}>Mobile</span>
        </button>
        <div data-cl-search-wrap style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <SearchBox />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginInlineStart: 'auto' }}>
          <button className="hoverTint" onClick={toggleLang} aria-label={t.switchLang} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '11px 12px', borderRadius: 999, color: 'var(--pri)', font: 'inherit', fontSize: 13, fontWeight: 700 }}>
            <Icon name="language" size={21} />
            <span>{otherLang}</span>
          </button>
          <button className="hoverTint" onClick={toggleTheme} aria-label={t.switchTheme} style={iconBtn}>
            <Icon name={themeIcon} size={21} />
          </button>
          <button className="hoverTint" onClick={() => go('wishlist')} aria-label={t.wishlistTitle} style={iconBtn}>
            <Icon name="favorite" size={21} />
          </button>
          <button className="hoverTint" onClick={() => go('notifs')} aria-label={t.notifications} style={{ ...iconBtn, position: 'relative' }}>
            <Icon name="notifications" size={21} />
            {notifUnread && <span style={{ position: 'absolute', top: 9, insetInlineEnd: 9, width: 9, height: 9, borderRadius: 999, background: 'var(--amber)', border: '2px solid var(--bg)' }} />}
          </button>
          <button className="hoverTint" onClick={() => go('cart')} aria-label={t.yourCart} style={{ ...iconBtn, position: 'relative' }}>
            <Icon name="shopping_cart" size={21} />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: 4, insetInlineEnd: 2, background: 'var(--amber)', color: 'var(--amberInk)', fontSize: 10, fontWeight: 700, minWidth: 16, height: 16, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{fmt(cartCount)}</span>
            )}
          </button>
          <button className="hoverTint" onClick={() => go(accountDest)} aria-label={t.account} style={iconBtn}>
            <Icon name="person" size={21} />
          </button>
        </div>
      </div>
      <TopNav />
    </header>
  )
}
