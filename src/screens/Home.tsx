import { catalog } from '../app/catalog'
import { im } from '../app/images'
import { useStore, useT } from '../app/store'
import type { ProductType } from '../app/types'
import { Icon } from '../components/Icon'
import { ProductCard } from '../components/ProductCard'

const FEATURED_IDS = ['p1', 'p2', 'w1', 'a1']
const CATEGORIES: { type: ProductType; icon: string }[] = [
  { type: 'phones', icon: 'smartphone' },
  { type: 'tablets', icon: 'tablet' },
  { type: 'audio', icon: 'headphones' },
  { type: 'wearables', icon: 'watch' },
  { type: 'accessories', icon: 'cable' },
]

export function Home() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const slide = useStore((s) => s.slide)
  const setSlide = useStore((s) => s.setSlide)
  const setHeroPaused = useStore((s) => s.setHeroPaused)
  const go = useStore((s) => s.go)
  const openBrowse = useStore((s) => s.openBrowse)
  const ar = lang === 'ar'

  const slides = [
    { badge: t.newArrival, title: 'Neo Pro X', desc: t.hero1Desc, img: im('hero1') },
    { badge: t.bestSeller, title: 'Galaxy S24 Ultra', desc: t.hero2Desc, img: im('s24main') },
    { badge: t.limitedOffer, title: 'Galaxy Z Fold 5', desc: t.hero3Desc, img: im('pZFold5') },
  ]
  const sl = slides[slide]
  const arrowF = ar ? 'arrow_back' : 'arrow_forward'

  const catLabels: Record<ProductType, string> = { phones: t.phones, tablets: t.tablets, audio: t.audio, wearables: t.wearables, accessories: t.accessories }
  const featured = FEATURED_IDS.map((id) => catalog.find((p) => p.id === id)!).filter(Boolean)
  const deals = catalog.filter((p) => p.was).slice(0, 4)

  const services = [
    { icon: 'build', title: t.svcRepair, desc: t.svcRepairDesc, screen: 'repair' as const },
    { icon: 'local_shipping', title: t.trackYourOrder, desc: t.svcTrackDesc, screen: 'track' as const },
    { icon: 'chat', title: t.svcChat, desc: t.svcChatDesc, screen: 'chat' as const },
  ]

  const h2 = { margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' } as const
  const viewAllBtn = {
    display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
    color: 'var(--pri)', font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', padding: '8px 10px', borderRadius: 8,
  } as const

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1440, margin: '0 auto', padding: '20px 24px 72px', display: 'flex', flexDirection: 'column', gap: 72 }}>
      {/* Hero — ink panel, the CityLight signature: night city, one warm light */}
      <div
        className="rise"
        onPointerEnter={() => setHeroPaused(true)}
        onPointerLeave={() => setHeroPaused(false)}
        onFocusCapture={() => setHeroPaused(true)}
        onBlurCapture={() => setHeroPaused(false)}
        style={{ background: 'var(--ink)', borderRadius: 28, overflow: 'hidden', position: 'relative' }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(900px 420px at 78% 110%, rgba(255,184,77,0.14), transparent 60%)', pointerEvents: 'none' }} />
        <div data-cl-hero style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 32, alignItems: 'center', minHeight: 480, padding: 'clamp(28px, 4vw, 56px)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 20 }}>
            <span style={{ color: 'var(--amber)', fontSize: 14, fontWeight: 700 }}>{sl.badge}</span>
            <h1 key={slide} style={{ margin: 0, fontSize: 'clamp(36px, 4.8vw, 62px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.04, color: 'var(--inkText)', animation: 'clFade .4s ease' }}>{sl.title}</h1>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: 'var(--inkMuted)', maxWidth: '44ch' }}>{sl.desc}</p>
            <button
              className="btnLift"
              onClick={() => go('browse')}
              style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--amber)', color: 'var(--amberInk)', border: 'none', borderRadius: 999, padding: '15px 30px', font: 'inherit', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}
            >
              {t.shopNow}
              <Icon name={arrowF} size={18} />
            </button>
            <div style={{ display: 'flex', gap: 2 }}>
              {slides.map((s, i) => (
                <button
                  key={i}
                  className="pressable"
                  onClick={() => setSlide(i)}
                  aria-label={s.title}
                  aria-current={i === slide}
                  style={{ width: 44, height: 44, padding: 0, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <span style={{ width: i === slide ? 28 : 8, height: 8, borderRadius: 999, background: i === slide ? 'var(--amber)' : 'var(--inkLine)', transition: 'all .3s' }} />
                </button>
              ))}
            </div>
          </div>
          {/* Higgsfield slot: swap backgroundImage per-slide with generated 4:3 product scenes; a <video muted autoPlay loop> drops in here for video slides */}
          <div data-cl-hero-media style={{ position: 'relative', height: 420, borderRadius: 20, overflow: 'hidden', background: 'var(--inkSoft)', border: '1px solid var(--inkLine)' }}>
            <div key={slide} style={{ position: 'absolute', inset: 16, backgroundImage: `url('${sl.img}')`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 12, animation: 'clFade .4s ease' }} />
          </div>
        </div>
      </div>

      {/* Categories — airy, borderless */}
      <div className="rise" style={{ animationDelay: '.08s' }}>
        <h2 style={{ ...h2, marginBottom: 24 }}>{t.shopByCategory}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.type}
              className="pressable hoverTint"
              onClick={() => openBrowse(c.type, false)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, background: 'none', border: 'none', borderRadius: 18, padding: '18px 10px', font: 'inherit', cursor: 'pointer', color: 'var(--text)' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: 999, background: 'var(--card)', boxShadow: 'var(--shadow)', color: 'var(--pri)' }}>
                <Icon name={c.icon} size={28} />
              </span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{catLabels[c.type]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Featured */}
      <div className="rise" style={{ animationDelay: '.16s' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 24 }}>
          <h2 style={h2}>{t.featuredTitle}</h2>
          <button className="hoverTint" style={viewAllBtn} onClick={() => openBrowse('phones', false)}>
            {t.viewAll}
            <Icon name={arrowF} size={16} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>

      {/* Offers — amber-warm section header to carry the signature */}
      <div className="rise" style={{ animationDelay: '.24s' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: 'var(--amber)' }} aria-hidden="true" />
            <h2 style={h2}>{t.offersTitle}</h2>
          </div>
          <button className="hoverTint" style={viewAllBtn} onClick={() => openBrowse('phones', true)}>
            {t.viewAll}
            <Icon name={arrowF} size={16} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
          {deals.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>

      {/* Services */}
      <div className="rise" style={{ animationDelay: '.32s', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {services.map((s) => (
          <button
            key={s.screen}
            className="pressable cardHover"
            onClick={() => go(s.screen)}
            style={{ display: 'flex', alignItems: 'flex-start', gap: 14, textAlign: 'start', background: 'var(--card)', border: 'none', borderRadius: 18, padding: 22, font: 'inherit', cursor: 'pointer', color: 'var(--text)', boxShadow: 'var(--shadow)' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 12, background: 'var(--tint)', color: 'var(--pri)', flexShrink: 0 }}>
              <Icon name={s.icon} size={22} />
            </span>
            <span>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 800 }}>{s.title}</span>
              <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginTop: 3, lineHeight: 1.5 }}>{s.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
