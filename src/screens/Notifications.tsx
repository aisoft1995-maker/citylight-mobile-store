import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Notifications() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const notifRead = useStore((s) => s.notifRead)
  const notifOpen = useStore((s) => s.notifOpen)
  const notifSeen = useStore((s) => s.notifSeen)
  const markAllRead = useStore((s) => s.markAllRead)
  const toggleNotif = useStore((s) => s.toggleNotif)
  const go = useStore((s) => s.go)
  const openBrowse = useStore((s) => s.openBrowse)
  const catType = useStore((s) => s.catType)
  const arrowF = lang === 'ar' ? 'arrow_back' : 'arrow_forward'

  const defs = [
    { icon: 'local_shipping', iconBg: 'var(--chip)', iconColor: 'var(--chipText)', title: t.n1t, desc: t.n1d, time: t.n1time, detail: t.n1detail, actLabel: t.trackYourOrder, act: () => go('track'), baseUnread: true },
    { icon: 'build', iconBg: 'var(--warnSoft)', iconColor: 'var(--warnText)', title: t.n2t, desc: t.n2d, time: t.n2time, detail: t.n2detail, actLabel: t.trackRepair, act: () => go('repair'), baseUnread: true },
    { icon: 'sell', iconBg: 'var(--okSoft)', iconColor: 'var(--ok)', title: t.n3t, desc: t.n3d, time: t.n3time, detail: t.n3detail, actLabel: t.offers, act: () => openBrowse(catType, true), baseUnread: false },
  ]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 720, margin: '0 auto', padding: '32px 24px 56px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{t.notifications}</h1>
        <button className="linkU" onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--pri)', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{t.markAllRead}</button>
      </div>
      {defs.map((nf, i) => {
        const open = notifOpen === i
        const unread = nf.baseUnread && !notifRead && !notifSeen[i]
        return (
          <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 16, boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
            <div className="hoverTint" role="button" tabIndex={0} aria-expanded={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleNotif(i) } }} onClick={() => toggleNotif(i)} style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start', cursor: 'pointer' }}>
              <span style={{ width: 42, height: 42, borderRadius: 999, background: nf.iconBg, color: nf.iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={nf.icon} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{nf.title}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{nf.desc}</p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--faint)' }}>{nf.time}</p>
              </div>
              {unread && <span style={{ width: 10, height: 10, borderRadius: 999, background: 'var(--btnB)', marginTop: 6, flexShrink: 0 }} />}
              <Icon name="expand_more" size={20} color="var(--faint)" style={{ marginTop: 4, transition: 'transform .25s', transform: open ? 'rotate(180deg)' : 'none' }} />
            </div>
            {open && (
              <div style={{ padding: '0 18px 16px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--muted)', background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 12, padding: '12px 14px', width: '100%' }}>{nf.detail}</p>
                <button className="btnLift" onClick={nf.act} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', font: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{nf.actLabel}<Icon name={arrowF} size={16} /></button>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
