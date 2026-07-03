// Async, API-facing store actions extracted from store.ts to keep that file
// lean. Each takes Zustand's (set, get) and runs the live backend path; in mock
// mode they reproduce the original self-contained behavior exactly.
import { api, ApiError, type CreateOrderBody, type OrderItemDTO } from './api'
import { useAuth } from './authStore'
import { cartDefs, catalog } from './catalog'
import { USE_MOCK } from './env'
import { dict, type Strings } from './i18n'
import type { AppState } from './store'
import type { CkForm, RrForm } from './types'

type SetState = (partial: Partial<AppState>) => void
type GetState = () => AppState

const scrollTop = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
}

// ---- validation ----
export function validateCkForm(f: CkForm, t: Strings): Partial<Record<keyof CkForm, string>> {
  const e: Partial<Record<keyof CkForm, string>> = {}
  if (!f.fullName.trim()) e.fullName = t.errRequired
  if (!f.phone.trim()) e.phone = t.errRequired
  else if (f.phone.replace(/\D/g, '').length < 6) e.phone = t.errPhone
  if (!f.area.trim()) e.area = t.errRequired
  if (!f.street.trim()) e.street = t.errRequired
  return e
}

export function validateRrForm(f: RrForm, t: Strings): Partial<Record<keyof RrForm, string>> {
  const e: Partial<Record<keyof RrForm, string>> = {}
  if (f.deviceModel.trim().length < 2) e.deviceModel = t.errModelShort
  if (f.issue.trim().length < 5) e.issue = t.errIssueShort
  return e
}

// Hidden products (seed.ts) backing the mock cart's custom keys so live
// checkout of the seeded cart resolves to a real, DB-priced productId.
const CUSTOM_PRODUCT_IDS: Record<string, string> = {
  iphone15pro: 'cd-iphone15pro',
  airpodsmax: 'cd-airpodsmax',
  watchultra: 'cd-watchultra',
}

// Cart lines → order items, each with a productId the server re-prices from.
// Resolve the id from the catalog first, then the custom-key map. Returns null
// if any line can't be resolved (the server rejects productless lines).
function buildItems(s: AppState, t: Strings): OrderItemDTO[] | null {
  const defs = cartDefs(t)
  const items: OrderItemDTO[] = []
  for (const c of s.cart) {
    const productId = catalog.some((p) => p.id === c.key) ? c.key : CUSTOM_PRODUCT_IDS[c.key]
    if (!productId) return null
    const d = c.custom || defs[c.key] || { name: c.key, price: 0, sub: '', img: '' }
    items.push({ name: d.name, sub: d.sub || '', price: d.price, qty: c.qty, img: d.img || '', productId })
  }
  return items
}

export async function completePurchaseAction(set: SetState, get: GetState): Promise<void> {
  const s = get()
  const t = dict[s.lang]
  if (USE_MOCK) {
    set({ ckDone: true })
    scrollTop()
    return
  }
  const errors = validateCkForm(s.ckForm, t)
  if (Object.keys(errors).length) {
    set({ ckErrors: errors, ckStep: 1 })
    return
  }
  set({ ckSubmitting: true, ckError: '', ckErrors: {} })
  const items = buildItems(s, t)
  if (!items) {
    set({ ckSubmitting: false, ckError: t.errUnpurchasable })
    get().showToast(t.errUnpurchasable)
    return
  }
  try {
    const body: CreateOrderBody = {
      items,
      address: { ...s.ckForm },
      payMethod: s.pay,
      promoCode: s.promo?.valid ? s.promo.code : undefined,
    }
    const { order } = await api.createOrder(body)
    set({ lastOrderNum: order.num, cart: [], ckDone: true, ckSubmitting: false, promo: null })
    scrollTop()
  } catch {
    set({ ckSubmitting: false, ckError: t.errNetwork })
    get().showToast(t.errNetwork)
  }
}

export async function submitRepairAction(set: SetState, get: GetState): Promise<void> {
  const s = get()
  const t = dict[s.lang]
  if (USE_MOCK) {
    set({ rrDone: true })
    scrollTop()
    get().toastKey('rrSuccess')
    return
  }
  const errors = validateRrForm(s.rrForm, t)
  if (Object.keys(errors).length) {
    set({ rrErrors: errors })
    return
  }
  set({ rrSubmitting: true, rrError: '', rrErrors: {} })
  try {
    const f = s.rrForm
    const { ticket } = await api.createRepair({
      deviceType: s.rrType,
      deviceModel: f.deviceModel,
      issue: f.issue,
      serviceMethod: s.rrMethod,
      location: f.location || undefined,
      date: f.date || undefined,
      timeSlot: f.timeSlot || undefined,
    })
    set({ lastTicket: ticket, rrDone: true, rrSubmitting: false })
    scrollTop()
  } catch {
    set({ rrSubmitting: false, rrError: t.errNetwork })
    get().showToast(t.errNetwork)
  }
}

export async function applyPromoAction(
  set: SetState,
  get: GetState,
  code: string,
  subtotal: number,
): Promise<void> {
  const t = dict[get().lang]
  if (!code.trim()) {
    set({ promoError: t.errRequired })
    return
  }
  if (USE_MOCK) {
    get().toastKey('applied')
    return
  }
  set({ promoError: '' })
  try {
    const r = await api.validatePromo(code.trim(), subtotal)
    if (r.valid) {
      set({ promo: { code: r.code, discount: r.discount, valid: true }, promoError: '' })
      get().showToast(t.applied)
    } else {
      set({ promo: null, promoError: t.errPromoInvalid })
    }
  } catch {
    set({ promoError: t.errNetwork })
  }
}

// Debounced wishlist replace-set. Fire-and-forget; a failed sync is silent and
// simply re-sends on the next toggle. Only runs for a signed-in live session.
let wishTimer: ReturnType<typeof setTimeout> | undefined
export function scheduleWishSync(get: GetState): void {
  if (USE_MOCK) return
  if (!useAuth.getState().user) return
  clearTimeout(wishTimer)
  wishTimer = setTimeout(() => {
    const ids = Object.entries(get().wish)
      .filter(([, on]) => on)
      .map(([id]) => id)
    api.syncWishlist(ids).catch(() => {})
  }, 300)
}

export { ApiError }
