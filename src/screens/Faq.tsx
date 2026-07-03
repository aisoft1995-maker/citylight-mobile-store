import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Faq() {
  const t = useT()
  const faqOpen = useStore((s) => s.faqOpen)
  const setFaqOpen = useStore((s) => s.setFaqOpen)

  const faqs: [string, string][] = [[t.q1, t.a1], [t.q2, t.a2], [t.q3, t.a3], [t.q4, t.a4], [t.q5, t.a5], [t.q6, t.a6]]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 760, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.faqTitle}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t.faqSub}</p>
      </div>
      {faqs.map(([q, a], i) => {
        const open = faqOpen === i
        return (
          <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 14, boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
            <button className="hoverTint" onClick={() => setFaqOpen(i)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: 'none', border: 'none', padding: '16px 20px', font: 'inherit', fontSize: 15, fontWeight: 700, color: 'var(--text)', cursor: 'pointer', textAlign: 'start' }}>
              {q}
              <Icon name="expand_more" size={20} color="var(--pri)" style={{ transition: 'transform .25s', transform: open ? 'rotate(180deg)' : 'none' }} />
            </button>
            {open && <p style={{ margin: 0, padding: '0 20px 16px', fontSize: 14, color: 'var(--muted)' }}>{a}</p>}
          </div>
        )
      })}
    </section>
  )
}
