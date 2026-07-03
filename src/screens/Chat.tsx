import { useEffect, useRef } from 'react'
import { useStore, useT } from '../app/store'
import { Icon } from '../components/Icon'

export function Chat() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const chatMsgs = useStore((s) => s.chatMsgs)
  const chatInput = useStore((s) => s.chatInput)
  const agentTyping = useStore((s) => s.agentTyping)
  const sendChat = useStore((s) => s.sendChat)
  const setChatInput = useStore((s) => s.setChatInput)
  const go = useStore((s) => s.go)
  const sendFlip = lang === 'ar' ? 'scaleX(-1)' : 'none'

  const threadRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [chatMsgs, agentTyping])

  const quickReplies = [t.qr1, t.qr2, t.qr3]

  return (
    <section style={{ animation: 'clFade .3s cubic-bezier(0.16,1,0.3,1)', maxWidth: 720, margin: '0 auto', padding: '32px 24px 56px' }}>
      <div style={{ background: 'var(--card)', border: '1px solid var(--line2)', borderRadius: 20, boxShadow: 'var(--shadowLg)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: '1px solid var(--line2)', background: 'var(--panel)' }}>
          <span style={{ position: 'relative', width: 44, height: 44, borderRadius: 999, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name="support_agent" size={22} />
            <span style={{ position: 'absolute', bottom: 0, insetInlineEnd: 0, width: 11, height: 11, borderRadius: 999, background: '#2fbf71', border: '2px solid var(--panel)' }} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t.supportTeam}</p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--ok)', fontWeight: 600 }}>{t.online}</p>
          </div>
          <button className="trackChip" onClick={() => go('repair')} title={t.trackRepair} style={{ background: 'none', border: '1px solid var(--line)', color: 'var(--muted)', borderRadius: 10, padding: '8px 14px', font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>{t.trackRepair}</button>
        </div>

        <div ref={threadRef} style={{ height: 420, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg)' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ maxWidth: '75%', background: 'var(--panel2)', color: 'var(--text)', padding: '10px 14px', borderRadius: 14, fontSize: 14 }}>{t.chatGreet}</div>
          </div>
          {chatMsgs.map((m, i) => {
            const user = m.from === 'user'
            return (
              <div key={i} style={{ display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start' }}>
                <div style={{ maxWidth: '75%', background: user ? 'linear-gradient(135deg,var(--btnA),var(--btnB))' : 'var(--panel2)', color: user ? '#fff' : 'var(--text)', padding: '10px 14px', borderRadius: 14, fontSize: 14 }}>{m.text}</div>
              </div>
            )
          })}
          {agentTyping && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{ background: 'var(--panel2)', color: 'var(--faint)', padding: '10px 16px', borderRadius: 14, fontSize: 14, letterSpacing: 3 }}>•••</div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '12px 20px', borderTop: '1px solid var(--line2)' }}>
          {quickReplies.map((txt, i) => (
            <button key={i} className="tileBtn" onClick={() => sendChat(txt)} style={{ background: 'var(--tint)', color: 'var(--pri)', border: '1px solid var(--line2)', borderRadius: 999, padding: '8px 14px', font: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{txt}</button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, padding: '14px 20px', borderTop: '1px solid var(--line2)', background: 'var(--panel)' }}>
          <input className="inputFocus" placeholder={t.typeMessage} value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendChat() }} style={{ flex: 1, minWidth: 0, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 999, padding: '12px 18px', font: 'inherit', fontSize: 14, color: 'var(--text)', outline: 'none' }} />
          <button className="pressable" onClick={() => sendChat()} title={t.send} style={{ width: 46, height: 46, borderRadius: 999, background: 'linear-gradient(135deg,var(--btnA),var(--btnB))', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name="send" size={20} style={{ transform: sendFlip }} />
          </button>
        </div>
      </div>
    </section>
  )
}
