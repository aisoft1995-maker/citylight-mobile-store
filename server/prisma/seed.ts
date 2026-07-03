import { catalog } from '../../src/app/catalog.ts'
import { prisma } from '../src/db.js'
import { env } from '../src/env.js'
import { hashPassword } from '../src/lib/password.js'

const VAT_RATE = 5
const vatOf = (subtotal: number) => Math.round((subtotal * VAT_RATE) / 100)

// 3 sample orders mirroring src/app/orders.ts orderDefs (subs are display-only
// placeholders; the SPA resolves real i18n strings at render time).
interface SeedItem {
  name: string
  sub: string
  price: number
  qty: number
  img: string
}
interface SeedOrder {
  num: string
  status: string
  payMethod: string
  items: SeedItem[]
}

const orders: SeedOrder[] = [
  {
    num: 'CL-99281',
    status: 'out_for_delivery',
    payMethod: 'Visa •••• 4242',
    items: [
      { name: 'iPhone 15 Pro Max - 256GB', sub: 'Natural Titanium', price: 4299, qty: 1, img: 'ckIphone' },
      { name: 'AirPods Max - Space Gray', sub: 'Space Gray', price: 2099, qty: 1, img: 'ckAirpods' },
    ],
  },
  {
    num: 'CL-98510',
    status: 'delivered',
    payMethod: 'Mastercard •••• 8810',
    items: [{ name: 'Apple Watch Ultra 2', sub: 'Titanium / 49mm', price: 3199, qty: 1, img: 'cartWatch' }],
  },
  {
    num: 'CL-97203',
    status: 'delivered',
    payMethod: 'Visa •••• 4242',
    items: [{ name: 'Galaxy Buds2 Pro', sub: 'Bora Purple', price: 549, qty: 1, img: 'buds2' }],
  },
]

// Hidden products backing the mock cart's custom keys (src/app/catalog.ts
// cartDefs). active:false keeps them out of catalog listings, but the order
// pricing lookup does not filter on active, so live checkout of the seeded
// cart still prices correctly.
const hiddenProducts = [
  { id: 'cd-iphone15pro', type: 'phones', brand: 'Apple', name: 'iPhone 15 Pro - 256GB Titanium', price: 4299 },
  { id: 'cd-airpodsmax', type: 'audio', brand: 'Apple', name: 'AirPods Max - Space Gray', price: 2099 },
  { id: 'cd-watchultra', type: 'wearables', brand: 'Apple', name: 'Apple Watch Ultra 2', price: 3199 },
]

async function seedHiddenProducts(): Promise<void> {
  for (const h of hiddenProducts) {
    const data = {
      type: h.type,
      brand: h.brand,
      name: h.name,
      price: h.price,
      was: null,
      badge: null,
      bnpl: 'Tabby',
      mo: 0,
      img: 'cartIphone',
      revs: 0,
      sp: null,
      gallery: null,
      active: false,
    }
    await prisma.product.upsert({ where: { id: h.id }, create: { id: h.id, ...data }, update: data })
  }
}

async function seedProducts(): Promise<void> {
  for (const p of catalog) {
    const data = {
      type: p.type,
      brand: p.brand,
      name: p.name,
      price: p.price,
      was: p.was ?? null,
      badge: p.badge ?? null,
      bnpl: p.bnpl,
      mo: p.mo,
      img: p.img,
      revs: p.revs,
      sp: p.sp ? JSON.stringify(p.sp) : null,
      gallery: p.gallery ? JSON.stringify(p.gallery) : null,
      active: true,
    }
    await prisma.product.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data })
  }
}

async function seedAdmin(): Promise<string> {
  const password = await hashPassword(env.ADMIN_PASSWORD)
  const admin = await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    create: { email: env.ADMIN_EMAIL, password, name: 'CityLight Admin', role: 'admin' },
    update: { role: 'admin' },
  })
  return admin.id
}

async function seedOrders(userId: string): Promise<void> {
  for (const o of orders) {
    const subtotal = o.items.reduce((sum, i) => sum + i.price * i.qty, 0)
    const vat = vatOf(subtotal)
    await prisma.order.upsert({
      where: { num: o.num },
      update: {},
      create: {
        num: o.num,
        userId,
        status: o.status,
        payMethod: o.payMethod,
        shipName: 'CityLight Admin',
        shipPhone: '+971 50 123 4567',
        shipEmirate: 'Dubai',
        shipArea: 'Downtown',
        shipStreet: 'Sheikh Mohammed bin Rashid Blvd',
        subtotal,
        vat,
        total: subtotal + vat,
        items: { create: o.items },
      },
    })
  }
}

async function seedPromos(): Promise<void> {
  const promos = [
    { code: 'WELCOME10', type: 'percent', value: 10, minSpend: 0 },
    { code: 'CITY50', type: 'fixed', value: 50, minSpend: 1000 },
  ]
  for (const p of promos) {
    await prisma.promoCode.upsert({ where: { code: p.code }, create: p, update: p })
  }
}

async function seedSettings(): Promise<void> {
  const settings = [
    { key: 'VAT_RATE', value: JSON.stringify(VAT_RATE) },
    { key: 'SHOW_BNPL', value: JSON.stringify(true) },
    { key: 'LOCATIONS', value: JSON.stringify(null) },
    { key: 'STORE_CARDS', value: JSON.stringify(null) },
  ]
  for (const s of settings) {
    await prisma.setting.upsert({ where: { key: s.key }, create: s, update: { value: s.value } })
  }
}

async function seedCounters(): Promise<void> {
  const counters = [
    { name: 'order', value: 99281 },
    { name: 'ticket', value: 89217 },
  ]
  for (const c of counters) {
    await prisma.counter.upsert({ where: { name: c.name }, create: c, update: {} })
  }
}

async function main(): Promise<void> {
  await seedProducts()
  await seedHiddenProducts()
  const adminId = await seedAdmin()
  await seedOrders(adminId)
  await seedPromos()
  await seedSettings()
  await seedCounters()
  console.info(`Seed complete: ${catalog.length} products, ${orders.length} orders, admin ${env.ADMIN_EMAIL}`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err)
    await prisma.$disconnect()
    process.exit(1)
  })
