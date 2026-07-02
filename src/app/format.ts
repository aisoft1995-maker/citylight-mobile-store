import type { Lang } from './types'

/** Latin-digit number formatting; `dec` forces 2 decimal places. */
export function fmt(n: number, dec?: boolean): string {
  return n.toLocaleString('en-US', dec ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})
}

/** Currency with locale-correct AED label position; digits always Latin. */
export function money(n: number, lang: Lang, dec?: boolean): string {
  const s = fmt(n, dec)
  return lang === 'ar' ? s + ' د.إ' : 'AED ' + s
}
