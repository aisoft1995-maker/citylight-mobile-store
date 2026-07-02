import { VAT_RATE } from './config'
import { im } from './images'
import { type Strings } from './i18n'
import { useFmt, useStore, useT } from './store'

export interface OrderItem { name: string; sub: string; price: number; qty: number; img: string }
export interface OrderDef { id: string; num: string; date: string; active: boolean; pay: string; items: OrderItem[] }

/** 3 seed orders — ported verbatim from the reference orderDefs. */
export function orderDefs(t: Strings): OrderDef[] {
  return [
    { id: 'o1', num: '#CL-99281', date: t.o1date, active: true, pay: 'Visa •••• 4242',
      items: [
        { name: 'iPhone 15 Pro Max - 256GB', sub: t.ck1sub, price: 4299, qty: 1, img: 'ckIphone' },
        { name: 'AirPods Max - Space Gray', sub: 'Space Gray', price: 2099, qty: 1, img: 'ckAirpods' },
      ] },
    { id: 'o2', num: '#CL-98510', date: t.o2date, active: false, pay: 'Mastercard •••• 8810',
      items: [{ name: 'Apple Watch Ultra 2', sub: t.cartSub3, price: 3199, qty: 1, img: 'cartWatch' }] },
    { id: 'o3', num: '#CL-97203', date: t.o3date, active: false, pay: 'Visa •••• 4242',
      items: [{ name: 'Galaxy Buds2 Pro', sub: 'Bora Purple', price: 549, qty: 1, img: 'buds2' }] },
  ]
}

export function mkTotals(d: OrderDef) {
  const sub = d.items.reduce((a, i) => a + i.price * i.qty, 0)
  const v = (sub * VAT_RATE) / 100
  return { sub, v, tot: sub + v }
}

/** Resolves the active order (by `orderId`) + formatted line items and totals for Order Details + Invoice. */
export function useOrderDetail() {
  const t = useT()
  const { money } = useFmt()
  const orderId = useStore((s) => s.orderId)
  const defs = orderDefs(t)
  const od = defs.find((d) => d.id === orderId) || defs[0]
  const totals = mkTotals(od)
  const odItems = od.items.map((i) => ({
    name: i.name, sub: i.sub, img: im(i.img),
    qtyF: `${t.qty}: ${i.qty}`, qtyN: String(i.qty),
    unitF: money(i.price), lineF: money(i.price * i.qty),
  }))
  return {
    od,
    odItems,
    numRaw: od.num.replace('#', ''),
    statusLabel: od.active ? t.outForDelivery : t.statusDelivered,
    statusBg: od.active ? 'var(--chip)' : 'var(--okSoft)',
    statusColor: od.active ? 'var(--chipText)' : 'var(--ok)',
    subF: money(totals.sub),
    vatF: money(totals.v, true),
    totalF: money(totals.tot, true),
  }
}
