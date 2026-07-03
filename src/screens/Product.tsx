import { catalog, relDefs } from '../app/catalog'
import { im } from '../app/images'
import { SHOW_BNPL } from '../app/config'
import { useFmt, useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

const STORAGE = ['256GB', '512GB', '1TB']

export function Product() {
  const t = useT()
  const { money } = useFmt()
  const pdId = useStore((s) => s.pdId)
  const pdImg = useStore((s) => s.pdImg)
  const pdColor = useStore((s) => s.pdColor)
  const pdStorage = useStore((s) => s.pdStorage)
  const setPdImg = useStore((s) => s.setPdImg)
  const setPdColor = useStore((s) => s.setPdColor)
  const setPdStorage = useStore((s) => s.setPdStorage)
  const addToCart = useStore((s) => s.addToCart)
  const goCheckout = useStore((s) => s.goCheckout)
  const go = useStore((s) => s.go)
  const openBrowse = useStore((s) => s.openBrowse)
  const lang = useStore((s) => s.lang)
  const chev = lang === 'ar' ? 'chevron_left' : 'chevron_right'

  const pd = catalog.find((p) => p.id === pdId) || catalog[1]
  const pdImgs = (pd.gallery || [pd.img]).map(im)
  const pdMain = pdImgs[Math.min(pdImg, pdImgs.length - 1)]
  const hasGallery = pdImgs.length > 1
  const hasSpecs = !!pd.sp

  const colorDefs = [
    { name: t.cTitanium, swatch: '#141824' },
    { name: t.cGray, swatch: '#9aa0a6' },
    { name: t.cViolet, swatch: '#cfc9f2' },
    { name: t.cCream, swatch: '#f4eeda' },
  ]
  const specLabels = [t.processor, t.battery, t.camera, t.ram, t.display, t.os]
  const pdSpecs = (pd.sp || []).map((v, i) => ({ k: specLabels[i], v }))

  const hasWas = !!pd.was
  const pdSave = pd.was ? `${t.save} ${money(pd.was - pd.price, true)} ${t.today}` : ''

  const addMain = () => addToCart(pd.id + '-x', {
    name: pd.name,
    price: pd.price,
    sub: pd.sp ? colorDefs[pdColor].name + ', ' + STORAGE[pdStorage] : pd.brand,
    img: pd.gallery ? pd.gallery[0] : pd.img,
  })
  const buyNow = () => {
    addToCart(pd.id + '-x', { name: pd.name, price: pd.price, sub: pd.brand, img: pd.gallery ? pd.gallery[0] : pd.img })
    goCheckout()
  }

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 1280, margin: '0 auto', padding: '24px 24px 56px' }}>
      <nav style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>
        <button type="button" className="navLink" onClick={() => go('home')} style={{ cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit' }}>{t.home}</button>
        <Icon name={chev} size={16} />
        <button type="button" className="navLink" onClick={() => openBrowse('phones', false)} style={{ cursor: 'pointer', background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit' }}>{t.phones}</button>
        <Icon name={chev} size={16} />
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{pd.name}</span>
      </nav>
      <div data-cl-grid style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,1fr)', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ position: 'relative', background: 'radial-gradient(130% 105% at 50% 0%, var(--mediaTop) 0%, var(--mediaBg) 80%)', borderRadius: 18, height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, boxShadow: 'var(--shadow)' }}>
            <div key={pdImg} aria-label={pd.name} style={{ width: '100%', height: '100%', backgroundImage: `url('${pdMain}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)' }} />
            <button className="pressable" style={{ position: 'absolute', top: 16, insetInlineEnd: 16, background: 'var(--inkCard)', color: '#fff', border: 'none', borderRadius: 999, padding: 10, cursor: 'pointer', display: 'flex' }}><Icon name="favorite" size={19} /></button>
          </div>
          {hasGallery && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
              {pdImgs.map((src, i) => (
                <button key={i} className="pressable" onClick={() => setPdImg(i)} style={{ background: 'var(--mediaBg)', border: `2px solid ${i === pdImg ? 'var(--pri)' : 'transparent'}`, borderRadius: 12, height: 84, cursor: 'pointer', padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', backgroundImage: `url('${src}')`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 6 }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ background: 'var(--chip)', color: 'var(--chipText)', padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', width: 'fit-content' }}>{t.newArrival}</span>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800, letterSpacing: '-0.5px' }}>{pd.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', color: 'var(--star)' }}>
              {['star', 'star', 'star', 'star', 'star_half'].map((n, i) => <Icon key={i} name={n} size={19} fill />)}
            </div>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>({pd.revs || 120} {t.reviews})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.01em' }}>{money(pd.price, true)}</span>
            {hasWas && <span style={{ fontSize: 17, color: 'var(--faint)', textDecoration: 'line-through' }}>{money(pd.was!, true)}</span>}
          </div>
          {hasWas && <p style={{ margin: '-6px 0 0', fontSize: 13, fontWeight: 700, color: 'var(--warnText)' }}>{pdSave}</p>}
          {SHOW_BNPL && (
            <div style={{ background: 'var(--skySoft)', border: '1px solid var(--line2)', borderRadius: 14, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t.payIn4} <strong style={{ color: 'var(--text)' }}>{money(pd.price / 4, true)}</strong></p>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8, padding: '5px 14px', fontSize: 12, fontWeight: 800 }}>tabby</span>
                <span style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8, padding: '5px 14px', fontSize: 12, fontWeight: 800 }}>tamara</span>
              </div>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>{t.color}: {colorDefs[pdColor].name}</span>
            <div style={{ display: 'flex', gap: 10 }}>
              {colorDefs.map((c, i) => (
                <button key={i} className="pressable" onClick={() => setPdColor(i)} title={c.name} style={{ width: 34, height: 34, borderRadius: 999, background: c.swatch, border: '2px solid var(--card)', boxShadow: `0 0 0 2px ${i === pdColor ? 'var(--pri)' : 'var(--line)'}`, cursor: 'pointer' }} />
              ))}
            </div>
          </div>
          {hasSpecs && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>{t.storage}</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {STORAGE.map((label, i) => (
                  <button key={label} className="pressable" onClick={() => setPdStorage(i)} style={{ padding: 12, borderRadius: 12, font: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', background: i === pdStorage ? 'var(--skySoft)' : 'var(--card)', color: i === pdStorage ? 'var(--pri)' : 'var(--muted)', border: `1.5px solid ${i === pdStorage ? 'var(--pri)' : 'var(--line)'}` }}>{label}</button>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginTop: 6 }}>
            <button className="btnLift" onClick={addMain} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'var(--btnA)', color: '#fff', border: 'none', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
              <Icon name="shopping_cart" size={20} />{t.addToCart}
            </button>
            <button className="hoverTint" onClick={buyNow} style={{ background: 'var(--card)', color: 'var(--pri)', border: '1.5px solid var(--pri)', borderRadius: 12, padding: 15, font: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{t.buyNow}</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--line2)', paddingTop: 16, marginTop: 6 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Icon name="local_shipping" size={21} color="var(--pri)" />
              <div><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{t.expressDelivery}</p><p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{t.expressDesc}</p></div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Icon name="storefront" size={21} color="var(--pri)" />
              <div><p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{t.storePickup}</p><p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{t.pickupDesc}</p></div>
            </div>
          </div>
        </div>
      </div>
      {hasSpecs && (
        <div style={{ marginTop: 52 }}>
          <h2 style={{ margin: '0 0 18px', fontSize: 22, fontWeight: 800, textAlign: 'center' }}>{t.techSpecs}</h2>
          <div data-cl-grid-sm style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 40px', borderTop: '1px solid var(--line2)' }}>
            {pdSpecs.map((sp, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '13px 4px', borderBottom: '1px solid var(--line2)' }}>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{sp.k}</span>
                <span style={{ fontSize: 13, fontWeight: 700, textAlign: 'end' }}>{sp.v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ marginTop: 48 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
          <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{t.youMightLike}</h2><p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t.completeEco}</p></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 18 }}>
          {relDefs.map((r) => (
            <div key={r.key} className="cardHover" style={{ background: 'var(--card)', borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'var(--shadow)' }}>
              <div style={{ background: 'var(--mediaBg)', borderRadius: 12, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}><div style={{ width: '100%', height: '100%', backgroundImage: `url('${im(r.img)}')`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} /></div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{r.name}</p>
              <p style={{ margin: '-6px 0 0', fontSize: 15, fontWeight: 800, color: 'var(--text)' }}>{money(r.price)}</p>
              <button className="relBtn" onClick={() => addToCart(r.key, { name: r.name, price: r.price, sub: 'Samsung', img: r.img })} style={{ background: 'none', border: '1.5px solid var(--line)', borderRadius: 10, padding: 9, font: 'inherit', fontSize: 13, fontWeight: 700, color: 'var(--text)', cursor: 'pointer' }}>{t.quickAdd}</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
