import type { CSSProperties } from 'react'

/** Material Symbols Outlined glyph. `fill` toggles the FILL axis (0→1). */
export function Icon({
  name, size = 21, fill = false, color, style, className,
}: {
  name: string
  size?: number
  fill?: boolean
  color?: string
  style?: CSSProperties
  className?: string
}) {
  return (
    <span
      className={'msym' + (fill ? ' fill' : '') + (className ? ' ' + className : '')}
      aria-hidden
      style={{ fontSize: size, color, ...style }}
    >
      {name}
    </span>
  )
}
