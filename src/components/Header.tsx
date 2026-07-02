import { useFmt, useStore, useT } from '../app/store'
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

  const cartCount = cart.reduce((a, c) => a + c.qty, 0)
  const notifUnread = !notifRead && !(notifSeen[0] && notifSeen[1])
  const otherLang = lang === 'ar' ? 'English' : 'العربية'
  const themeIcon = theme === 'light' ? 'dark_mode' : 'light_mode'

  const iconBtn = {
    background: 'none', border: 'none', cursor: 'pointer', padding: 8,
    borderRadius: 999, color: 'var(--pri)', display: 'flex',
  } as const

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--header)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', boxShadow: 'var(--shadow)', borderBottom: '1px solid var(--line2)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '12px 24px 10px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <a onClick={() => go('home')} style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--pri)', background: 'linear-gradient(120deg,var(--btnA),var(--btnB) 75%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', cursor: 'pointer', whiteSpace: 'nowrap', textDecoration: 'none' }}>CityLight Mobile</a>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <SearchBox />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="hoverTint" onClick={toggleLang} title={t.switchLang} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 10px', borderRadius: 999, color: 'var(--pri)', font: 'inherit', fontSize: 13, fontWeight: 700 }}>
            <Icon name="language" size={21} />
            <span>{otherLang}</span>
          </button>
          <button className="hoverTint" onClick={toggleTheme} title={t.switchTheme} style={iconBtn}>
            <Icon name={themeIcon} size={21} />
          </button>
          <button className="hoverTint" onClick={() => go('wishlist')} title={t.wishlistTitle} style={iconBtn}>
            <Icon name="favorite" size={21} />
          </button>
          <button className="hoverTint" onClick={() => go('notifs')} title={t.notifications} style={{ ...iconBtn, position: 'relative' }}>
            <Icon name="notifications" size={21} />
            {notifUnread && <span style={{ position: 'absolute', top: 7, insetInlineEnd: 7, width: 9, height: 9, borderRadius: 999, background: 'var(--err)', border: '2px solid var(--bg)' }} />}
          </button>
          <button className="hoverTint" onClick={() => go('cart')} title={t.yourCart} style={{ ...iconBtn, position: 'relative' }}>
            <Icon name="shopping_cart" size={21} />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: 2, insetInlineEnd: 0, background: 'var(--err)', color: '#fff', fontSize: 10, fontWeight: 700, minWidth: 16, height: 16, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{fmt(cartCount)}</span>
            )}
          </button>
          <button className="hoverTint" onClick={() => go('login')} title={t.account} style={iconBtn}>
            <Icon name="person" size={21} />
          </button>
        </div>
      </div>
      <TopNav />
    </header>
  )
}
