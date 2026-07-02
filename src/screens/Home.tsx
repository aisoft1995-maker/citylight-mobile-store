import { im } from '../app/images'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Home() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const slide = useStore((s) => s.slide)
  const setSlide = useStore((s) => s.setSlide)
  const go = useStore((s) => s.go)
  const ar = lang === 'ar'

  const slides = [
    { badge: t.newArrival, title: 'Neo Pro X', desc: t.hero1Desc, img: im('hero1') },
    { badge: t.bestSeller, title: 'Galaxy S24 Ultra', desc: t.hero2Desc, img: im('s24main') },
    { badge: t.limitedOffer, title: 'Galaxy Z Fold 5', desc: t.hero3Desc, img: im('pZFold5') },
  ]
  const sl = slides[slide]
  const heroOverlay = `linear-gradient(to ${ar ? 'left' : 'right'}, var(--heroFrom) 25%, var(--heroMid) 55%, transparent 80%)`
  const arrowF = ar ? 'arrow_back' : 'arrow_forward'

  return (
    <section style={{ animation: 'clFade .35s ease' }}>
      <div style={{ position: 'relative', height: '62vh', minHeight: 440, overflow: 'hidden', background: 'var(--card)' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url('${sl.img}')`, backgroundSize: 'cover', backgroundPosition: 'center', transition: 'background-image .4s ease', animation: 'clZoom 14s ease-in-out infinite alternate' }} />
        <div style={{ position: 'absolute', inset: 0, background: heroOverlay }} />
        <div style={{ position: 'relative', height: '100%', maxWidth: 1440, margin: '0 auto', padding: '0 48px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 16 }}>
          <span style={{ background: 'var(--chip)', color: 'var(--chipText)', padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}>{sl.badge}</span>
          <h1 style={{ margin: 0, fontSize: 62, fontWeight: 800, letterSpacing: '-2px', lineHeight: 1.04, color: 'var(--text)' }}>{sl.title}</h1>
          <p style={{ margin: 0, fontSize: 18, color: 'var(--muted)', maxWidth: 480 }}>{sl.desc}</p>
          <button
            className="btnLift"
            onClick={() => go('browse')}
            style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 28px', font: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: '0 10px 30px rgba(30,58,138,0.25)' }}
          >
            {t.shopNow}
            <Icon name={arrowF} size={18} />
          </button>
        </div>
        <div style={{ position: 'absolute', bottom: 22, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 8 }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              style={{ width: i === slide ? 30 : 8, height: 8, borderRadius: 999, border: 'none', cursor: 'pointer', background: i === slide ? 'var(--btnB)' : 'var(--line)', transition: 'all .3s' }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
