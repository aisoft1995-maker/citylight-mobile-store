// Store-level config — mirrors the reference's design props (defaults).
export const VAT_RATE = 5 // percent
export const SHOW_BNPL = true

// Backend-driven fields (null → localized fallback used by Footer/Contact).
// Footer "Locations": comma-separated store names, e.g. "Dubai Mall Store, Yas Mall Store".
export const LOCATIONS: string | null = null
// Contact "Our Stores": entries separated by `;`, fields by `|` → "Name | Address | Hours; ...".
export const STORE_CARDS: string | null = null
