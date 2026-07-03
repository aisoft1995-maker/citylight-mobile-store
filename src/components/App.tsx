import { useEffect } from 'react'
import { useStore } from '../app/store'
import { useAuth } from '../app/authStore'
import { USE_MOCK } from '../app/env'
import type { Screen } from '../app/types'
import { Header } from './Header'
import { Footer } from './Footer'
import { WhatsAppFab } from './WhatsAppFab'
import { BottomNav } from './BottomNav'
import { Toast } from './Toast'
import { Home } from '../screens/Home'
import { Browse } from '../screens/Browse'
import { Product } from '../screens/Product'
import { Cart } from '../screens/Cart'
import { Checkout } from '../screens/Checkout'
import { Track } from '../screens/Track'
import { Repair } from '../screens/Repair'
import { Request } from '../screens/Request'
import { Chat } from '../screens/Chat'
import { Login } from '../screens/Login'
import { Signup } from '../screens/Signup'
import { Settings } from '../screens/Settings'
import { Wishlist } from '../screens/Wishlist'
import { Orders } from '../screens/Orders'
import { Search } from '../screens/Search'
import { Faq } from '../screens/Faq'
import { Policy } from '../screens/Policy'
import { Notifications } from '../screens/Notifications'
import { Contact } from '../screens/Contact'
import { OrderDetail } from '../screens/OrderDetail'
import { Admin } from '../screens/admin/Admin'
import { InvoiceModal } from './InvoiceModal'

const SCREENS: Record<Screen, () => JSX.Element | null> = {
  home: Home,
  browse: Browse,
  product: Product,
  cart: Cart,
  checkout: Checkout,
  track: Track,
  repair: Repair,
  request: Request,
  chat: Chat,
  login: Login,
  signup: Signup,
  settings: Settings,
  wishlist: Wishlist,
  orders: Orders,
  search: Search,
  faq: Faq,
  policy: Policy,
  notifs: Notifications,
  contact: Contact,
  orderDetail: OrderDetail,
  admin: Admin,
}

export function App() {
  const theme = useStore((s) => s.theme)
  const lang = useStore((s) => s.lang)
  const screen = useStore((s) => s.screen)
  const nextSlide = useStore((s) => s.nextSlide)
  const heroPaused = useStore((s) => s.heroPaused)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])

  // Restore the session from the httpOnly cookie once on load (live mode only).
  useEffect(() => {
    if (!USE_MOCK) void useAuth.getState().hydrate()
  }, [])

  // Hero autoplay — only while on Home; paused on hover/focus and for reduced-motion users.
  useEffect(() => {
    if (screen !== 'home') return
    if (heroPaused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(nextSlide, 6000)
    return () => clearInterval(id)
  }, [screen, nextSlide, heroPaused])

  const ScreenComp = SCREENS[screen]

  return (
    <div
      data-cl-theme={theme}
      lang={lang}
      dir={dir}
      style={{ minHeight: '100vh', background: 'radial-gradient(1100px 480px at 82% -8%, var(--glow), transparent 62%),var(--bg)', color: 'var(--text)', fontFamily: "'Manrope','Cairo',system-ui,sans-serif", fontSize: 15, lineHeight: 1.5, display: 'flex', flexDirection: 'column' }}
    >
      <Header />
      <main data-cl-main style={{ flex: 1, width: '100%' }}>
        <ScreenComp />
      </main>
      <Footer />
      <WhatsAppFab />
      <BottomNav />
      <Toast />
      <InvoiceModal />
    </div>
  )
}
