import { useStore } from '../app/store'
import { Icon } from './Icon'

export function Toast() {
  const toast = useStore((s) => s.toast)
  if (!toast) return null
  return (
    <div style={{ position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'var(--ink)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid var(--inkLine)', color: 'var(--inkText)', padding: '12px 22px', borderRadius: 999, fontSize: 14, fontWeight: 600, boxShadow: 'var(--shadowLg)', zIndex: 100, display: 'flex', alignItems: 'center', gap: 8, animation: 'clToast .25s ease both' }}>
      <Icon name="check_circle" size={18} fill color="var(--ok)" />
      {toast}
    </div>
  )
}
