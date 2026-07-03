import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dict, type Strings } from './i18n'
import { money as fmtMoney, fmt } from './format'
import {
  applyPromoAction, completePurchaseAction, scheduleWishSync, submitRepairAction,
} from './actions'
import type {
  AdminTab, CartCustom, CartItem, ChatMsg, CkForm, Lang, NotifPref, PayMethod,
  ProductType, PromoState, RrForm, Screen, SetTab, Theme,
} from './types'

const CK_FORM_DEFAULT: CkForm = { fullName: 'Omar Al Farsi', phone: '50 123 4567', emirate: 'Dubai', area: 'Dubai Marina', street: 'Silver Tower, Apt 402' }
const RR_FORM_DEFAULT: RrForm = { deviceModel: '', issue: '', date: '', timeSlot: 'morning', location: 'CityLight – Dubai Mall (Level 2)' }

const TOAST_MS = 2200
const CHAT_MS = 1100
let toastTimer: ReturnType<typeof setTimeout> | undefined
let chatTimer: ReturnType<typeof setTimeout> | undefined

const scrollTop = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
}

export interface AppState {
  // ---- persisted ----
  screen: Screen
  lang: Lang
  theme: Theme
  cart: CartItem[]
  wish: Record<string, boolean>
  // ---- session ----
  slide: number
  heroPaused: boolean
  sort: string
  offersOnly: boolean
  fSel: Record<string, boolean>
  priceMax: number
  pdId: string
  pdColor: number
  pdStorage: number
  pdImg: number
  pay: PayMethod
  ckStep: number
  ckDone: boolean
  ckForm: CkForm
  ckErrors: Partial<Record<keyof CkForm, string>>
  ckError: string
  ckSubmitting: boolean
  lastOrderNum: string
  promo: PromoState | null
  promoError: string
  showPw: boolean
  rrType: string
  rrMethod: string
  rrDone: boolean
  rrForm: RrForm
  rrErrors: Partial<Record<keyof RrForm, string>>
  rrError: string
  rrSubmitting: boolean
  lastTicket: string
  twoFA: boolean
  catType: ProductType
  setTab: SetTab
  notifRead: boolean
  notifPref: NotifPref
  q: string
  searchFocus: boolean
  faqOpen: number
  chatMsgs: ChatMsg[]
  chatInput: string
  agentTyping: boolean
  toast: string
  filterOpen: boolean
  orderId: string
  invoiceOpen: boolean
  notifOpen: number
  notifSeen: Record<number, boolean>
  adminTab: AdminTab

  // ---- actions ----
  go: (screen: Screen) => void
  showToast: (msg: string) => void
  toastKey: (key: keyof Strings) => void
  toggleLang: () => void
  setLang: (lang: Lang) => void
  toggleTheme: () => void
  setSlide: (i: number) => void
  nextSlide: () => void
  setHeroPaused: (b: boolean) => void
  addToCart: (key: string, def: CartCustom) => void
  incItem: (id: string) => void
  decItem: (id: string) => void
  removeItem: (id: string) => void
  toggleWish: (id: string) => void
  setSort: (sort: string) => void
  setPriceMax: (n: number) => void
  toggleFilter: (id: string) => void
  clearFilters: () => void
  openBrowse: (catType: ProductType, offers: boolean) => void
  openProduct: (id: string) => void
  setPdImg: (i: number) => void
  setPdColor: (i: number) => void
  setPdStorage: (i: number) => void
  setPay: (id: PayMethod) => void
  setCkStep: (n: number) => void
  setCkField: (field: keyof CkForm, value: string) => void
  applyPromo: (code: string, subtotal: number) => void
  goCheckout: () => void
  completePurchase: () => void
  setRrType: (id: string) => void
  setRrMethod: (id: string) => void
  setRrField: (field: keyof RrForm, value: string) => void
  submitRepair: () => void
  togglePw: () => void
  doLogin: () => void
  doSignup: () => void
  setSetTab: (tab: SetTab) => void
  toggle2FA: () => void
  toggleNotifPref: (id: keyof NotifPref) => void
  markAllRead: () => void
  setQ: (q: string) => void
  setSearchFocus: (b: boolean) => void
  setFaqOpen: (i: number) => void
  sendChat: (text?: string) => void
  setChatInput: (v: string) => void
  openFilters: () => void
  closeFilters: () => void
  openOrder: (id: string) => void
  openInvoice: () => void
  closeInvoice: () => void
  reorder: (orderKey: string, items: { name: string; price: number; sub: string; img: string; qty: number }[]) => void
  toggleNotif: (i: number) => void
  setAdminTab: (tab: AdminTab) => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ---- initial state (mirrors the reference constructor) ----
      screen: 'home',
      lang: 'en',
      theme: 'light',
      cart: [
        { id: 'c1', key: 'iphone15pro', qty: 1 },
        { id: 'c2', key: 'airpodsmax', qty: 1 },
        { id: 'c3', key: 'watchultra', qty: 1 },
      ],
      wish: { p2: true, p7: true },
      slide: 0,
      heroPaused: false,
      sort: 'newest',
      offersOnly: false,
      fSel: {},
      priceMax: 10000,
      pdId: 'p2',
      pdColor: 0,
      pdStorage: 0,
      pdImg: 0,
      pay: 'card',
      ckStep: 1,
      ckDone: false,
      ckForm: { ...CK_FORM_DEFAULT },
      ckErrors: {},
      ckError: '',
      ckSubmitting: false,
      lastOrderNum: '',
      promo: null,
      promoError: '',
      showPw: false,
      rrType: 'phone',
      rrMethod: 'store',
      rrDone: false,
      rrForm: { ...RR_FORM_DEFAULT },
      rrErrors: {},
      rrError: '',
      rrSubmitting: false,
      lastTicket: '',
      twoFA: true,
      catType: 'phones',
      setTab: 'profile',
      notifRead: false,
      notifPref: { order: true, offers: true, repair: true, wa: false },
      q: '',
      searchFocus: false,
      faqOpen: 0,
      chatMsgs: [],
      chatInput: '',
      agentTyping: false,
      toast: '',
      filterOpen: false,
      orderId: 'o1',
      invoiceOpen: false,
      notifOpen: -1,
      notifSeen: {},
      adminTab: 'dash',

      // ---- actions ----
      go: (screen) => { set({ screen }); scrollTop() },
      showToast: (msg) => {
        clearTimeout(toastTimer)
        set({ toast: msg })
        toastTimer = setTimeout(() => set({ toast: '' }), TOAST_MS)
      },
      toastKey: (key) => get().showToast(dict[get().lang][key]),
      toggleLang: () => set((s) => ({ lang: s.lang === 'en' ? 'ar' : 'en' })),
      setLang: (lang) => set({ lang }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setSlide: (i) => set({ slide: i }),
      nextSlide: () => set((s) => ({ slide: (s.slide + 1) % 3 })),
      setHeroPaused: (b) => set({ heroPaused: b }),

      addToCart: (key, def) => {
        set((s) => {
          const ex = s.cart.find((c) => c.key === key)
          if (ex) return { cart: s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c)) }
          return { cart: [...s.cart, { id: 'x' + Date.now(), key, qty: 1, custom: def }] }
        })
        get().showToast(dict[get().lang].added)
      },
      incItem: (id) => set((s) => ({ cart: s.cart.map((c) => (c.id === id ? { ...c, qty: c.qty + 1 } : c)) })),
      decItem: (id) => set((s) => ({ cart: s.cart.map((c) => (c.id === id ? { ...c, qty: Math.max(1, c.qty - 1) } : c)) })),
      removeItem: (id) => set((s) => ({ cart: s.cart.filter((c) => c.id !== id) })),
      toggleWish: (id) => { set((s) => ({ wish: { ...s.wish, [id]: !s.wish[id] } })); scheduleWishSync(get) },

      setSort: (sort) => set({ sort }),
      setPriceMax: (n) => set({ priceMax: n }),
      toggleFilter: (id) => set((s) => ({ fSel: { ...s.fSel, [id]: !s.fSel[id] } })),
      clearFilters: () => set({ fSel: {}, priceMax: 10000 }),
      openBrowse: (catType, offers) => { set({ catType, offersOnly: offers }); get().go('browse') },
      openProduct: (id) => { set({ pdId: id, pdImg: 0 }); get().go('product') },
      setPdImg: (i) => set({ pdImg: i }),
      setPdColor: (i) => set({ pdColor: i }),
      setPdStorage: (i) => set({ pdStorage: i }),

      setPay: (id) => set((s) => ({ pay: id, ckStep: Math.max(2, s.ckStep) })),
      setCkStep: (n) => set({ ckStep: n }),
      setCkField: (field, value) => set((s) => ({ ckForm: { ...s.ckForm, [field]: value }, ckErrors: { ...s.ckErrors, [field]: undefined } })),
      applyPromo: (code, subtotal) => { void applyPromoAction(set, get, code, subtotal) },
      goCheckout: () => { set({ ckStep: 1, ckDone: false, ckError: '', ckErrors: {} }); get().go('checkout') },
      completePurchase: () => { void completePurchaseAction(set, get) },

      setRrType: (id) => set({ rrType: id }),
      setRrMethod: (id) => set({ rrMethod: id }),
      setRrField: (field, value) => set((s) => ({ rrForm: { ...s.rrForm, [field]: value }, rrErrors: { ...s.rrErrors, [field]: undefined } })),
      submitRepair: () => { void submitRepairAction(set, get) },

      togglePw: () => set((s) => ({ showPw: !s.showPw })),
      doLogin: () => { get().go('settings'); get().toastKey('loggedIn') },
      doSignup: () => { get().go('settings'); get().toastKey('accountCreated') },

      setSetTab: (tab) => set({ setTab: tab }),
      toggle2FA: () => set((s) => ({ twoFA: !s.twoFA })),
      toggleNotifPref: (id) => set((s) => ({ notifPref: { ...s.notifPref, [id]: !s.notifPref[id] } })),
      markAllRead: () => set({ notifRead: true }),

      setQ: (q) => set({ q }),
      setSearchFocus: (b) => set({ searchFocus: b }),
      setFaqOpen: (i) => set((s) => ({ faqOpen: s.faqOpen === i ? -1 : i })),

      sendChat: (text) => {
        const msg = (text ?? get().chatInput).trim()
        if (!msg) return
        set((s) => ({ chatMsgs: [...s.chatMsgs, { from: 'user', text: msg }], chatInput: '', agentTyping: true }))
        clearTimeout(chatTimer)
        chatTimer = setTimeout(() => {
          const t = dict[get().lang]
          const low = msg.toLowerCase()
          let reply = t.chatReplyGeneric
          if (low.includes('order') || msg.includes('طلب')) reply = t.chatReplyOrder
          else if (low.includes('repair') || msg.includes('إصلاح') || msg.includes('صيانة')) reply = t.chatReplyRepair
          set((s) => ({ chatMsgs: [...s.chatMsgs, { from: 'agent', text: reply }], agentTyping: false }))
        }, CHAT_MS)
      },
      setChatInput: (v) => set({ chatInput: v }),

      openFilters: () => set({ filterOpen: true }),
      closeFilters: () => set({ filterOpen: false }),
      openOrder: (id) => { set({ orderId: id }); get().go('orderDetail') },
      openInvoice: () => set({ invoiceOpen: true }),
      closeInvoice: () => set({ invoiceOpen: false }),
      reorder: (orderKey, items) => {
        set((s) => ({ cart: [...s.cart, ...items.map((i, ix) => ({ id: 'r' + Date.now() + ix, key: orderKey + '-' + ix, qty: i.qty, custom: { name: i.name, price: i.price, sub: i.sub, img: i.img } }))] }))
        get().showToast(dict[get().lang].added)
        get().go('cart')
      },
      toggleNotif: (i) => set((s) => ({ notifOpen: s.notifOpen === i ? -1 : i, notifSeen: { ...s.notifSeen, [i]: true } })),
      setAdminTab: (tab) => set({ adminTab: tab }),
    }),
    {
      name: 'citylight-app',
      partialize: (s) => ({ screen: s.screen, lang: s.lang, theme: s.theme, cart: s.cart, wish: s.wish }),
    },
  ),
)

/** Current-language string table. */
export function useT(): Strings {
  const lang = useStore((s) => s.lang)
  return dict[lang]
}

/** Locale-bound currency + number formatters. */
export function useFmt() {
  const lang = useStore((s) => s.lang)
  return {
    money: (n: number, dec?: boolean) => fmtMoney(n, lang, dec),
    fmt,
  }
}
