// Minimal typed API client for the CityLight backend. Native fetch, no deps.
// Base is `${API_URL}/api`; cookies (httpOnly JWT) ride along via credentials.
import { API_URL } from './env'
import type { PayMethod, ProductType } from './types'

const BASE = `${API_URL}/api`

/** Thrown on any non-2xx response. `code` is the server `error` field. */
export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(BASE + path, {
      credentials: 'include',
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
      ...init,
    })
  } catch {
    // Network failure (offline, DNS, connection refused) — no HTTP status.
    throw new ApiError(0, 'network', 'Network request failed')
  }

  if (res.status === 204) return undefined as T

  const text = await res.text()
  const data = text ? JSON.parse(text) : undefined

  if (!res.ok) {
    const code = (data && (data.error || data.code)) || String(res.status)
    const message = (data && (data.message || data.error)) || res.statusText
    throw new ApiError(res.status, code, message)
  }
  return data as T
}

const get = <T>(path: string) => request<T>(path)
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })
const put = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) })
const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' })

// ---- response shapes (only the fields the SPA consumes) ----
export interface AppUser { id: string; email: string; name: string; role: string; phone?: string | null }
export interface OrderItemDTO { name: string; sub: string; price: number; qty: number; img: string; productId?: string | null }
export interface OrderDTO {
  num: string; status: string; subtotal: number; discount: number; vat: number; total: number
  createdAt: string; items: OrderItemDTO[]
}
export interface TrackStep { key: string; done: boolean; current: boolean }
export interface TrackingDTO { num: string; status: string; steps: TrackStep[] }
export interface PromoResult { valid: boolean; discount: number; code: string; reason?: string }
export interface ConfigDTO { vatRate: number; showBnpl: boolean; locations: string | null; storeCards: string | null }

export interface CreateOrderBody {
  items: OrderItemDTO[]
  address: { fullName: string; phone: string; emirate: string; area: string; street: string }
  payMethod: PayMethod
  promoCode?: string
}
export interface CreateRepairBody {
  deviceType: string; deviceModel: string; issue: string; serviceMethod: string
  location?: string; date?: string; timeSlot?: string
}
export interface ContactBody { name: string; email: string; subject?: string; message: string }

// ---- admin DTOs ----
export interface AdminStats {
  orders: { total: number; today: number; revenue: number; byStatus: Record<string, number> }
  repairs: { total: number; pending: number; byStatus: Record<string, number> }
  products: { total: number; active: number }
  messages: { total: number; unhandled: number }
}
export interface AdminProduct {
  id: string; type: string; brand: string; name: string; price: number
  was?: number | null; badge?: string | null; bnpl: string; mo: number; img: string
  revs: number; sp?: string[] | null; gallery?: string[] | null; active: boolean
}
export interface AdminOrder {
  id: string; num: string; userId: string | null; status: string; payMethod: string
  shipName: string; shipPhone: string; shipEmirate: string; shipArea: string; shipStreet: string
  subtotal: number; vat: number; total: number; promoCode: string | null; discount: number
  createdAt: string; items: OrderItemDTO[]; user: { email: string } | null
}
export interface AdminRepair {
  id: string; ticket: string; userId: string | null; deviceType: string; deviceModel: string
  issue: string; serviceMethod: string; location: string | null; date: string | null
  timeSlot: string | null; status: string; createdAt: string; user: { email: string } | null
}
export interface AdminPromo {
  id: string; code: string; type: string; value: number; minSpend: number
  active: boolean; expiresAt: string | null
}
export interface AdminMessage {
  id: string; name: string; email: string; subject: string | null; message: string
  handled: boolean; createdAt: string
}
export type AdminSettings = ConfigDTO
export interface AdminSettingsBody {
  vatRate?: number; showBnpl?: boolean; locations?: string | null; storeCards?: string | null
}

export const api = {
  config: () => get<ConfigDTO>('/config'),

  register: (body: { name: string; email: string; phone?: string; password: string }) =>
    post<{ user: AppUser }>('/auth/register', body),
  login: (body: { email: string; password: string }) => post<{ user: AppUser }>('/auth/login', body),
  logout: () => post<void>('/auth/logout'),
  me: () => get<{ user: AppUser }>('/auth/me'),

  catalog: (params?: { type?: ProductType; sort?: string; offers?: boolean }) => {
    const qs = new URLSearchParams()
    if (params?.type) qs.set('type', params.type)
    if (params?.sort) qs.set('sort', params.sort)
    if (params?.offers) qs.set('offers', 'true')
    const q = qs.toString()
    return get(`/catalog${q ? '?' + q : ''}`)
  },
  product: (id: string) => get(`/catalog/${encodeURIComponent(id)}`),

  createOrder: (body: CreateOrderBody) => post<{ order: OrderDTO }>('/orders', body),
  myOrders: () => get<OrderDTO[]>('/orders'),
  order: (num: string) => get<OrderDTO>(`/orders/${encodeURIComponent(num)}`),
  tracking: (num: string) => get<TrackingDTO>(`/orders/${encodeURIComponent(num)}/tracking`),

  createRepair: (body: CreateRepairBody) => post<{ ticket: string; status: string }>('/repair-requests', body),
  repair: (ticket: string) => get(`/repair-requests/${encodeURIComponent(ticket)}`),

  contact: (body: ContactBody) => post<{ ok: true }>('/contact', body),

  validatePromo: (code: string, subtotal: number) =>
    post<PromoResult>('/promo/validate', { code, subtotal }),

  wishlist: () => get<string[]>('/wishlist'),
  syncWishlist: (productIds: string[]) => put<string[]>('/wishlist', { productIds }),

  admin: {
    stats: () => get<AdminStats>('/admin/stats'),

    products: () => get<AdminProduct[]>('/admin/products'),
    createProduct: (body: AdminProduct) => post<AdminProduct>('/admin/products', body),
    updateProduct: (id: string, body: Partial<AdminProduct>) =>
      put<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, body),
    deleteProduct: (id: string) => del<{ id: string; active: false }>(`/admin/products/${encodeURIComponent(id)}`),

    orders: (status?: string) => get<AdminOrder[]>(`/admin/orders${status ? '?status=' + status : ''}`),
    setOrderStatus: (id: string, status: string) =>
      patch<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`, { status }),

    repairs: (status?: string) => get<AdminRepair[]>(`/admin/repairs${status ? '?status=' + status : ''}`),
    setRepairStatus: (id: string, status: string) =>
      patch<AdminRepair>(`/admin/repairs/${encodeURIComponent(id)}`, { status }),

    promos: () => get<AdminPromo[]>('/admin/promos'),
    createPromo: (body: Partial<AdminPromo>) => post<AdminPromo>('/admin/promos', body),
    updatePromo: (id: string, body: Partial<AdminPromo>) =>
      patch<AdminPromo>(`/admin/promos/${encodeURIComponent(id)}`, body),
    deletePromo: (id: string) => del<{ id: string; deleted: true }>(`/admin/promos/${encodeURIComponent(id)}`),

    messages: () => get<AdminMessage[]>('/admin/messages'),
    setMessageHandled: (id: string, handled: boolean) =>
      patch<AdminMessage>(`/admin/messages/${encodeURIComponent(id)}`, { handled }),

    settings: () => get<AdminSettings>('/admin/settings'),
    saveSettings: (body: AdminSettingsBody) => put<AdminSettings>('/admin/settings', body),
  },
}
