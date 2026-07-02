import { LOCATIONS } from '../app/config'
import { useStore, useT } from '../app/store'

export function Footer() {
  const t = useT()
  const go = useStore((s) => s.go)

  const link = { fontSize: 14, color: 'var(--muted)', cursor: 'pointer', textDecoration: 'underline', textDecorationColor: 'transparent' } as const
  const head = { margin: '0 0 4px', fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' } as const
  const col = { display: 'flex', flexDirection: 'column', gap: 10 } as const

  // Backend-driven "Locations": null → localized fallback; else comma-separated names. Empty → column hidden.
  const locations = LOCATIONS == null
    ? [{ name: t.dubaiMall }, { name: t.yasMall }]
    : LOCATIONS.split(',').map((x) => x.trim()).filter(Boolean).map((name) => ({ name }))

  return (
    <footer style={{ background: 'var(--panel)', borderTop: '1px solid var(--line2)', marginTop: 'auto' }}>
      <div data-cl-grid style={{ maxWidth: 1440, margin: '0 auto', padding: '44px 24px 20px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 21, fontWeight: 800, color: 'var(--pri)', background: 'linear-gradient(120deg,var(--btnA),var(--btnB) 75%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', width: 'fit-content' }}>CityLight Mobile</span>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', maxWidth: 320 }}>{t.footerTagline}</p>
        </div>
        {locations.length > 0 && (
          <div style={col}>
            <h4 style={head}>{t.locations}</h4>
            {locations.map((loc, i) => <a key={i} className="footLink" style={link}>{loc.name}</a>)}
          </div>
        )}
        <div style={col}>
          <h4 style={head}>{t.support}</h4>
          <a className="footLink" onClick={() => go('contact')} style={link}>{t.contactUs}</a>
          <a className="footLink" onClick={() => go('repair')} style={link}>{t.trackRepair}</a>
          <a className="footLink" onClick={() => go('track')} style={link}>{t.trackOrder}</a>
          <a className="footLink" onClick={() => go('faq')} style={link}>{t.faqShort}</a>
        </div>
        <div style={col}>
          <h4 style={head}>{t.legal}</h4>
          <a className="footLink" style={link}>{t.privacy}</a>
          <a className="footLink" style={link}>{t.terms}</a>
          <a className="footLink" onClick={() => go('policy')} style={link}>{t.policyTitle}</a>
        </div>
      </div>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '16px 24px', borderTop: '1px solid var(--line2)', textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--faint)' }}>{t.rights}</p>
      </div>
    </footer>
  )
}
