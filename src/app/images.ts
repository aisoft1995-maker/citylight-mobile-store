// Image manifest — ported from the handoff's assets.js (window.CL_IMG),
// rebased onto local /images/*.png served from public/.
export const CL_IMG: Record<string, string> = {
  hero1: '/images/hero1.png',
  pIphone15pm: '/images/pIphone15pm.png',
  pS24: '/images/pS24.png',
  pPixel8: '/images/pPixel8.png',
  pXiaomi14: '/images/pXiaomi14.png',
  pZFold5: '/images/pZFold5.png',
  pIphone15pink: '/images/pIphone15pink.png',
  pNothing2: '/images/pNothing2.png',
  pXperia: '/images/pXperia.png',
  pZFlip5: '/images/pZFlip5.png',
  s24main: '/images/s24main.png',
  s24macro: '/images/s24macro.png',
  s24back: '/images/s24back.png',
  s24display: '/images/s24display.png',
  s24hand: '/images/s24hand.png',
  watch6: '/images/watch6.png',
  buds2: '/images/buds2.png',
  charger45: '/images/charger45.png',
  ruggedCase: '/images/ruggedCase.png',
  cartIphone: '/images/cartIphone.png',
  cartAirpods: '/images/cartAirpods.png',
  cartWatch: '/images/cartWatch.png',
  ckIphone: '/images/ckIphone.png',
  ckAirpods: '/images/ckAirpods.png',
  novaPhone: '/images/novaPhone.png',
  auraBuds: '/images/auraBuds.png',
  repairIphone: '/images/repairIphone.png',
  // catalog t1 references this literal key; keep it resolvable
  'map-dubai-mall.png': '/map-dubai-mall.png',
}

/** Resolve an image key to a URL; falls back to the key itself (literal path). */
export const im = (k?: string): string => (k ? CL_IMG[k] || k : '')
