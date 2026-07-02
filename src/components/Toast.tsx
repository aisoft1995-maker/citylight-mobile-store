import { useStore } from '../app/store'
import { Icon } from './Icon'

export function Toast() {
  const toast = useStore((s) => s.toast)
  if (!toast) return null
  return (
    <div style={{ position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'rgba(26,30,42,0.92)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 22px', borderRadius: 999, fontSize: 14, fontWeight: 600, boxShadow: '0 14px 34px rgba(0,0,0,0.35)', zIndex: 100, display: 'flex', alignItems: 'center', gap: 8, animation: 'clToast .25s ease both' }}>
      <Icon name="check_circle" size={18} fill color="#7cdca4" />
      {toast}
    </div>
  )
}
