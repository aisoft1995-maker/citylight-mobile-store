import { useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Policy() {
  const t = useT()
  const sections = [
    { icon: 'assignment_return', title: t.pol1t, body: t.pol1b },
    { icon: 'verified_user', title: t.pol2t, body: t.pol2b },
    { icon: 'payments', title: t.pol3t, body: t.pol3b },
    { icon: 'report', title: t.pol4t, body: t.pol4b },
  ]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 860, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.policyTitle}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t.policySub}</p>
      </div>
      {sections.map((ps, i) => (
        <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)', padding: 22, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--skySoft)', color: 'var(--pri)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={ps.icon} size={22} /></span>
          <div><p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800 }}>{ps.title}</p><p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{ps.body}</p></div>
        </div>
      ))}
    </section>
  )
}
