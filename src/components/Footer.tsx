import { LOCATIONS } from '../app/config'
import { useStore, useT } from '../app/store'

export function Footer() {
  const t = useT()
  const go = useStore((s) => s.go)

  const link = { fontSize: 14, color: 'var(--inkMuted)', cursor: 'pointer', textDecoration: 'none', background: 'none', border: 'none', padding: 0, font: 'inherit', textAlign: 'start' } as const
  const head = { margin: '0 0 4px', fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--inkText)' } as const
  const col = { display: 'flex', flexDirection: 'column', gap: 10 } as const

  // Backend-driven "Locations": null → localized fallback; else comma-separated names. Empty → column hidden.
  const locations = LOCATIONS == null
    ? [{ name: t.dubaiMall }, { name: t.yasMall }]
    : LOCATIONS.split(',').map((x) => x.trim()).filter(Boolean).map((name) => ({ name }))

  return (
    <footer style={{ background: 'var(--ink)', marginTop: 'auto' }}>
      <div data-cl-grid style={{ maxWidth: 1440, margin: '0 auto', padding: '48px 24px 20px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span dir="ltr" style={{ fontSize: 21, letterSpacing: '-0.3px', width: 'fit-content' }}>
            <span style={{ fontWeight: 800, color: 'var(--inkText)' }}>CityLight</span>
            <span style={{ fontWeight: 500, color: 'var(--amber)' }}> Mobile</span>
          </span>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--inkMuted)', maxWidth: 320, lineHeight: 1.6 }}>{t.footerTagline}</p>
        </div>
        {locations.length > 0 && (
          <div style={col}>
            <h4 style={head}>{t.locations}</h4>
            {locations.map((loc, i) => <button type="button" key={i} className="inkLink" style={link}>{loc.name}</button>)}
          </div>
        )}
        <div style={col}>
          <h4 style={head}>{t.support}</h4>
          <button type="button" className="inkLink" onClick={() => go('contact')} style={link}>{t.contactUs}</button>
          <button type="button" className="inkLink" onClick={() => go('repair')} style={link}>{t.trackRepair}</button>
          <button type="button" className="inkLink" onClick={() => go('track')} style={link}>{t.trackOrder}</button>
          <button type="button" className="inkLink" onClick={() => go('faq')} style={link}>{t.faqShort}</button>
        </div>
        <div style={col}>
          <h4 style={head}>{t.legal}</h4>
          <button type="button" className="inkLink" style={link}>{t.privacy}</button>
          <button type="button" className="inkLink" style={link}>{t.terms}</button>
          <button type="button" className="inkLink" onClick={() => go('policy')} style={link}>{t.policyTitle}</button>
        </div>
      </div>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '16px 24px', borderTop: '1px solid var(--inkLine)', textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--inkMuted)' }}>{t.rights}</p>
      </div>
    </footer>
  )
}
