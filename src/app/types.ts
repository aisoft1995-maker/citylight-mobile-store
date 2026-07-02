export type Lang = 'en' | 'ar'
export type Theme = 'light' | 'dark'

export type Screen =
  | 'home' | 'browse' | 'product' | 'cart' | 'checkout' | 'track'
  | 'repair' | 'request' | 'login' | 'signup' | 'settings' | 'contact'
  | 'wishlist' | 'orders' | 'search' | 'faq' | 'policy' | 'notifs' | 'chat'
  | 'orderDetail'

export type ProductType = 'phones' | 'tablets' | 'audio' | 'wearables' | 'accessories'

export interface Product {
  id: string
  type: ProductType
  brand: string
  name: string
  price: number
  was?: number
  badge?: 'new' | 'sale'
  bnpl: string
  mo: number
  img: string
  revs: number
  sp?: string[]
  gallery?: string[]
}

/** Ad-hoc line item definition attached when a product isn't in the static cartDefs map. */
export interface CartCustom {
  name: string
  price: number
  sub: string
  img: string
}

export interface CartItem {
  id: string
  key: string
  qty: number
  custom?: CartCustom
}

export interface ChatMsg {
  from: 'user' | 'agent'
  text: string
}

export type SetTab = 'profile' | 'orders' | 'addresses' | 'payments' | 'security' | 'notifs'
export type PayMethod = 'card' | 'tabby' | 'tamara' | 'cod'
export type NotifPref = { order: boolean; offers: boolean; repair: boolean; wa: boolean }
