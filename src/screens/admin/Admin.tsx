import { useEffect } from 'react'
import { useAuth } from '../../app/authStore'
import { USE_MOCK } from '../../app/env'
import { useStore, useT } from '../../app/store'
import type { AdminTab } from '../../app/types'
import type { Strings } from '../../app/i18n'
import { Icon } from '../../components/Icon'
import { AdminDash } from './AdminDash'
import { AdminProducts } from './AdminProducts'
import { AdminOrders } from './AdminOrders'
import { AdminRepairs } from './AdminRepairs'
import { AdminPromos } from './AdminPromos'
import { AdminMessages } from './AdminMessages'
import { AdminSettings } from './AdminSettings'

const TABS: [AdminTab, string, keyof Strings][] = [
  ['dash', 'dashboard', 'adminDash'],
  ['products', 'inventory_2', 'adminProducts'],
  ['orders', 'receipt_long', 'adminOrders'],
  ['repairs', 'build', 'adminRepairs'],
  ['promos', 'sell', 'adminPromos'],
  ['messages', 'mail', 'adminMessages'],
  ['settings', 'settings', 'adminSettings'],
]

const CONTENT: Record<AdminTab, () => JSX.Element> = {
  dash: AdminDash,
  products: AdminProducts,
  orders: AdminOrders,
  repairs: AdminRepairs,
  promos: AdminPromos,
  messages: AdminMessages,
  settings: AdminSettings,
}

export function Admin() {
  const t = useT()
  const user = useAuth((s) => s.user)
  const go = useStore((s) => s.go)
  const toastKey = useStore((s) => s.toastKey)
  const adminTab = useStore((s) => s.adminTab)
  const setAdminTab = useStore((s) => s.setAdminTab)
  // Admin screens are live-mode only; a non-admin (or mock session) is bounced.
  const isAdmin = !USE_MOCK && user?.role === 'admin'

  useEffect(() => {
    if (!isAdmin) {
      go('login')
      toastKey('adminDenied')
    }
  }, [isAdmin, go, toastKey])

  if (!isAdmin) return null

  const Tab = CONTENT[adminTab]

  return (
    <section data-cl-admin style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1360, margin: '0 auto', padding: '28px 24px 56px', display: 'grid', gridTemplateColumns: '240px minmax(0,1fr)', gap: 24, alignItems: 'start' }}>
      {/* nav: ink sidebar on desktop, horizontal strip on mobile */}
      <nav data-cl-admin-nav aria-label={t.adminPanel} style={{ background: 'var(--ink)', borderRadius: 18, boxShadow: 'var(--shadow)', padding: 14, display: 'flex', flexDirection: 'column', gap: 4, position: 'sticky', top: 90 }}>
        <div style={{ padding: '8px 12px 14px', borderBottom: '1px solid var(--inkLine)', marginBottom: 6 }}>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--inkText)' }}>{t.adminTitle}</p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--inkMuted)' }}>{t.adminSubtitle}</p>
        </div>
        {TABS.map(([id, icon, labelKey]) => {
          const on = adminTab === id
          return (
            <button
              key={id}
              data-cl-admin-tab
              aria-current={on ? 'page' : undefined}
              onClick={() => setAdminTab(id)}
              style={{ display: 'flex', alignItems: 'center', gap: 11, background: on ? 'var(--inkSoft)' : 'transparent', color: on ? 'var(--amber)' : 'var(--inkMuted)', border: 'none', borderInlineStart: `3px solid ${on ? 'var(--amber)' : 'transparent'}`, borderRadius: 10, padding: '11px 13px', font: 'inherit', fontSize: 14, fontWeight: on ? 800 : 600, cursor: 'pointer', textAlign: 'start', whiteSpace: 'nowrap' }}
            >
              <Icon name={icon} size={20} fill={on} />
              {t[labelKey]}
            </button>
          )
        })}
      </nav>

      <div key={adminTab} style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', minWidth: 0 }}>
        <Tab />
      </div>
    </section>
  )
}
