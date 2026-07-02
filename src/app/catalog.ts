import type { CartCustom, Product } from './types'
import type { Strings } from './i18n'

// 17-product catalog — ported verbatim from the reference catalog().
export const catalog: Product[] = [
  { id: 'p1', type: 'phones', brand: 'Apple', name: 'iPhone 15 Pro Max - 256GB', price: 4299, bnpl: 'Tabby', mo: 537, img: 'pIphone15pm', badge: 'new', revs: 214, sp: ['A17 Pro', '4,441 mAh', '48MP', '8 GB', '6.7" Super Retina XDR', 'iOS 17'] },
  { id: 'p2', type: 'phones', brand: 'Samsung', name: 'Galaxy S24 Ultra AI - 512GB', price: 3849, bnpl: 'Tamara', mo: 480, img: 'pS24', revs: 124, gallery: ['s24main', 's24macro', 's24back', 's24display'], sp: ['Snapdragon® 8 Gen 3', '5,000 mAh', '200MP', '12 GB', '6.8" QHD+ Dynamic AMOLED 2X', 'Android 14'] },
  { id: 'p3', type: 'phones', brand: 'Google', name: 'Pixel 8 Pro - Obsidian Black', price: 2899, was: 3299, bnpl: 'Tabby', mo: 362, img: 'pPixel8', badge: 'sale', revs: 96, sp: ['Google Tensor G3', '5,050 mAh', '50MP', '12 GB', '6.7" LTPO OLED', 'Android 14'] },
  { id: 'p4', type: 'phones', brand: 'Xiaomi', name: 'Xiaomi 14 Ultra Leica Edition', price: 3499, was: 3999, bnpl: 'Tabby', mo: 437, img: 'pXiaomi14', revs: 78, sp: ['Snapdragon® 8 Gen 3', '5,000 mAh', '50MP Leica', '16 GB', '6.73" LTPO AMOLED', 'Android 14'] },
  { id: 'p5', type: 'phones', brand: 'Samsung', name: 'Galaxy Z Fold 5 - 256GB', price: 5299, bnpl: 'Tamara', mo: 662, img: 'pZFold5', revs: 143, sp: ['Snapdragon® 8 Gen 2', '4,400 mAh', '50MP', '12 GB', '7.6" Dynamic AMOLED 2X', 'Android 14'] },
  { id: 'p6', type: 'phones', brand: 'Apple', name: 'iPhone 15 - 128GB Pink', price: 3149, bnpl: 'Tabby', mo: 393, img: 'pIphone15pink', revs: 187, sp: ['A16 Bionic', '3,349 mAh', '48MP', '6 GB', '6.1" Super Retina XDR', 'iOS 17'] },
  { id: 'p7', type: 'phones', brand: 'Nothing', name: 'Nothing Phone (2) 256GB', price: 1999, bnpl: 'Tabby', mo: 249, img: 'pNothing2', revs: 65, sp: ['Snapdragon® 8+ Gen 1', '4,700 mAh', '50MP', '12 GB', '6.7" LTPO OLED', 'Android 14'] },
  { id: 'p8', type: 'phones', brand: 'Sony', name: 'Xperia 1 V Cinematic OLED', price: 3699, bnpl: 'Tamara', mo: 462, img: 'pXperia', revs: 41, sp: ['Snapdragon® 8 Gen 2', '5,000 mAh', '52MP Exmor T', '12 GB', '6.5" 4K OLED 21:9', 'Android 14'] },
  { id: 'p9', type: 'phones', brand: 'Samsung', name: 'Galaxy Z Flip 5 - 256GB', price: 2749, was: 3099, bnpl: 'Tabby', mo: 343, img: 'pZFlip5', revs: 118, sp: ['Snapdragon® 8 Gen 2', '3,700 mAh', '12MP', '8 GB', '6.7" FHD+ AMOLED', 'Android 14'] },
  { id: 't1', type: 'tablets', brand: 'CityLight', name: 'Nova Pad 11 - 128GB', price: 1899, bnpl: 'Tabby', mo: 237, img: 'map-dubai-mall.png', badge: 'new', revs: 33, sp: ['Snapdragon® 7+ Gen 2', '8,000 mAh', '13MP', '8 GB', '11" 120Hz LCD', 'Android 14'] },
  { id: 'a1', type: 'audio', brand: 'Apple', name: 'AirPods Max - Space Gray', price: 2099, bnpl: 'Tamara', mo: 262, img: 'cartAirpods', revs: 152 },
  { id: 'a2', type: 'audio', brand: 'Samsung', name: 'Galaxy Buds2 Pro', price: 549, bnpl: 'Tabby', mo: 69, img: 'buds2', revs: 89 },
  { id: 'a3', type: 'audio', brand: 'CityLight', name: 'AuraBuds Pro Wireless', price: 399, was: 499, bnpl: 'Tabby', mo: 50, img: 'auraBuds', badge: 'sale', revs: 57 },
  { id: 'w1', type: 'wearables', brand: 'Apple', name: 'Apple Watch Ultra 2', price: 3199, bnpl: 'Tamara', mo: 400, img: 'cartWatch', revs: 171 },
  { id: 'w2', type: 'wearables', brand: 'Samsung', name: 'Galaxy Watch 6 Classic', price: 1199, bnpl: 'Tabby', mo: 150, img: 'watch6', revs: 84 },
  { id: 'x1', type: 'accessories', brand: 'Samsung', name: '45W Power Adapter', price: 149, bnpl: 'Tabby', mo: 19, img: 'charger45', revs: 210 },
  { id: 'x2', type: 'accessories', brand: 'CityLight', name: 'Rugged Shield Case', price: 99, was: 129, bnpl: 'Tabby', mo: 12, img: 'ruggedCase', badge: 'sale', revs: 45 }
]

// Static line-item definitions for the 3 seeded cart keys.
export function cartDefs(t: Strings): Record<string, CartCustom> {
  return {
    iphone15pro: { name: 'iPhone 15 Pro - 256GB Titanium', price: 4299, sub: t.cartSub1, img: 'cartIphone' },
    airpodsmax: { name: 'AirPods Max - Space Gray', price: 2099, sub: t.cartSub2, img: 'cartAirpods' },
    watchultra: { name: 'Apple Watch Ultra 2', price: 3199, sub: t.cartSub3, img: 'cartWatch' },
  }
}

// "You might also like" cross-sell on the product page.
export const relDefs = [
  { key: 'watch6', name: 'Galaxy Watch 6 Classic', price: 1199, img: 'watch6' },
  { key: 'buds2', name: 'Galaxy Buds2 Pro', price: 549, img: 'buds2' },
  { key: 'charger', name: '45W Power Adapter', price: 149, img: 'charger45' },
  { key: 'case', name: 'Rugged Shield Case', price: 99, img: 'ruggedCase' },
]
