# Handoff: CityLight Mobile — UAE Store (Web Frontend)

## Overview
CityLight Mobile is a premium tech-retail e-commerce + device-repair experience for the UAE market (stores in Dubai Mall & Yas Mall). This handoff covers the complete web frontend: **20 screens** spanning shopping (browse → product → cart → checkout → order tracking) and repair services (request → status → live chat), plus account, auth, wishlist, search, FAQ, policy, notifications and contact.

Three global capabilities apply to EVERY screen:
1. **Bilingual English / Arabic** with full RTL mirroring (language toggle in header + settings).
2. **Light / Dark theme** (toggle in header).
3. **Responsive** — desktop layout with a mobile bottom-nav variant.

## About the Design Files
The files in this bundle are **design references created in HTML** — an interactive prototype showing intended look AND behavior. They are NOT production code to copy directly. Your task is to **recreate this design in the target codebase's environment** (e.g. React/Next.js, Vue/Nuxt) using its established patterns. If no codebase exists yet, recommended stack: **Next.js (App Router) + Tailwind CSS + next-intl (or i18next) + Zustand/Context for state**, with CSS custom properties for theming.

To view the reference: serve this folder with any static server (`npx serve .`) and open `CityLight Store.dc.html`. All behavior described below is implemented and observable in it. The single source of truth for exact copy, the full EN/AR dictionary (~330 keys), product data and handlers is the `<script data-dc-script>` block at the bottom of that file — **reuse its dictionaries and data verbatim** to avoid translation drift.

## Fidelity
**High-fidelity.** Colors, typography, spacing, radii, shadows, copy, and interactions are final. Recreate pixel-perfectly using the tokens below. (Product photos are prototype crops — see Assets.)

## Architecture (as implemented in the reference)
- Single-page app with client-side routing over a `screen` state: `home | browse | product | cart | checkout | track | repair | request | login | signup | settings | contact | wishlist | orders | search | faq | policy | notifs | chat`.
- Shared sticky **Header** (2 rows: logo + search + action icons / centered nav links) and shared **Footer** (brand + Stores / Support / Legal columns) on every screen.
- Floating **WhatsApp FAB** (`https://wa.me/971501234567`, brand green `#25D366`) bottom corner, all screens.
- **Toast** notifications: fixed bottom-center pill, dark bg `var(--inkCard)`, auto-dismiss 2.2s.
- **Persistence (localStorage key `citylight-app`)**: `{ screen, lang, theme, cart, wish }` — restore on load, save on change.

## Design Tokens
Fonts: **Inter** (Latin) + **Cairo** (Arabic) — stack `'Inter','Cairo',system-ui,sans-serif`; weights 400–800. Icons: **Material Symbols Outlined** (variable: FILL 0/1). Base font-size 15px, line-height 1.5.

CSS custom properties (light → dark):

| Token | Light | Dark | Use |
|---|---|---|---|
| --bg | #f9f9f9 | #0d1117 | page background |
| --card | #ffffff | #151b25 | cards |
| --panel | #f3f3f4 | #111722 | footer, subtle panels |
| --panel2 | #ececef | #1a2231 | chips, qty pill |
| --field | #f4f7fd | #1b2434 | inputs |
| --text | #1a1c1c | #e8ebf3 | primary text |
| --muted | #4a5060 | #a8b1c5 | secondary text |
| --faint | #767d8f | #8089a1 | tertiary text |
| --line | #dfe3ee | #2a3348 | input borders |
| --line2 | #edf0f7 | #212a3c | hairlines/card borders |
| --pri | #0058be | #9dbdff | links, icons, accents |
| --btnA / --btnB | #0058be / #2b79e8 | #1e63d6 / #4b8bff | primary button gradient (135deg), text always #fff |
| --chip / --chipText | #dbe5ff / #1d3989 | #23324f / #bccdff | badges |
| --tint | rgba(0,88,190,.07) | rgba(155,187,255,.09) | hover wash |
| --header | rgba(249,249,249,.85) | rgba(13,17,23,.82) | header bg + blur(18px) |
| --err | #ba1a1a | #ff9d94 | errors, sale badge |
| --ok / --okSoft | #0f7a3d / #def4e5 | #7cdca4 / #173626 | success |
| --warnSoft / --warnText | #fdeacd / #8a4b04 | #41300f / #f3c983 | Tamara accents |
| --blueSoft | #dce7fd | #1c2b4c | estimate card |
| --skySoft | #ecf3fe | #16223a | selected tiles, info cards |
| --mediaBg | #f2f4f8 | #e1e5ec | product image wells (stays light in dark mode — photos have baked white bg) |
| --inkCard | #23262e | #1f2733 | dark banners, tabby chip, toast |
| --shadow | 0 10px 30px rgba(30,58,138,.06) | 0 10px 30px rgba(0,0,0,.35) | card shadow |
| --shadowLg | 0 18px 40px rgba(30,58,138,.13) | 0 18px 40px rgba(0,0,0,.5) | hover/modal shadow |
| --star | #f0a929 | #f5b638 | rating stars |

Radii: cards 16–20px, buttons 10–12px, inputs 12px, pills/chips 999px. Primary CTA: gradient(135deg, --btnA→--btnB), white 700 text, shadow `0 10px 26px rgba(30,58,138,.22)`, hover translateY(-2px).

## Internationalization & RTL (critical)
- All copy comes from a key→string dictionary (`dict()` in the reference; EN + AR complete). Never hardcode strings.
- Root element sets `lang` and `dir` (`rtl` for Arabic). Use **CSS logical properties** (`inset-inline-end`, `margin-inline-start`, `text-align:start`) so layout mirrors automatically.
- Directional icons flip in RTL: arrow_forward→arrow_back, chevron_right→chevron_left, send icon `scaleX(-1)`.
- Currency: EN `AED 4,299` / AR `4,299 د.إ` (Latin numerals both). VAT rate 5% (configurable).
- Brand name "CityLight Mobile" and product names stay Latin in both languages.

## Screens
For exact copy/labels see the dictionary; layout metrics below. Max content width 1440px (browse/header), 1280px (product/cart/checkout/repair/settings), narrower for focused pages (track 760, chat/notifs 720, faq 760, policy 860, contact 1080, auth cards 460–480).

1. **Home** — Hero carousel, 62vh (min 440px): full-bleed photo, side gradient overlay (from --heroFrom, flips in RTL), chip badge, 56px/800 title, 18px muted sub, gradient CTA → Browse. 3 slides (Neo Pro X / Galaxy S24 Ultra / Galaxy Z Fold 5), autoplay 6s, clickable pill dots (active 30px wide).
2. **Browse** — Breadcrumb; 250px filter sidebar (Category/Brand/Condition/Features checkbox groups — functional; price range slider 0–10,000 AED) + product grid `auto-fill minmax(260px,1fr)`. Title with live result count, sort select (newest/price↑/price↓/popularity), removable active-filter chips. Card: --mediaBg image well h230, NEW/SALE badge, wishlist heart (toggles, fills red), brand, name, price 19px/800 --pri, strikethrough was-price, Tabby/Tamara chip + "From AED X/mo", gradient cart button. Hover: translateY(-6px) + --shadowLg. Nav categories (Phones/Tablets/Audio/Accessories/Wearables) filter by product `type`; **Offers** nav item shows only discounted items ("Offers & Deals" title).
3. **Product Details** — 2-col grid (1.05fr/1fr, 40px gap). Gallery: 460px main image well + 4 thumbs 84px (2px --pri ring on active; thumbs only if product has gallery — currently S24 Ultra). Info: NEW ARRIVAL chip, 30px/800 title, 4.5 stars + review count, 32px/800 price (+was/save if discounted), BNPL box (--skySoft): "Pay in 4 installments of {price/4}" + tabby/tamara chips, 4 color swatches (ring on selected), storage segmented 256GB/512GB/1TB (phones/tablets only), Add to Cart (gradient) + Buy Now (outline → checkout), Express Delivery + Store Pickup rows. Below: Technical Specifications 2-col table (6 rows, per-product data; hidden for audio/wearables/accessories) and "You Might Also Like" 4 cards with Quick Add. Every catalog product opens its own data.
4. **Cart** — items column + 380px sticky summary. Item card: 96px thumb, name, sub-label, trash, qty stepper (− qty + in --panel pill), line total. Repair cross-sell banner (--skySoft, wrench icon, "Track Now" → Repair). Summary: Subtotal / Shipping FREE (green) / VAT 5% / Total 22px --pri, promo input + Apply (toast), gradient "Proceed to Checkout", payment chips. **Empty state** when cart is empty (icon, title, "Start Shopping" CTA).
5. **Checkout** — 3-step stepper (Delivery/Payment/Review): active circle gradient+glow, completed shows ✓, connecting bars fill; circles clickable. Cards dim (opacity .6–.65) when not the active step; Continue buttons advance; picking a payment method jumps to step 2. Payment methods 2×2 radio cards (Card/Tabby/Tamara/COD; selected = --skySoft + --pri border); card number/expiry/CVV fields when Card. Review (step 3): deliver-to, payment-method and total summary rows. Right rail: order summary (live cart items), totals, "Complete Purchase" → confirmation card (green check, order #CL-99281, "Track Your Order" CTA); promo card below.
6. **Track Order** — Order card (top 4px gradient strip): #CL-99281, "Out for Delivery" chip, est. delivery Oct 26 2024 / courier CityExpress Logistics CE-48291047. Tracking History: 5-step vertical timeline (done = gradient check dots + blue connector; current = pulsing truck, blue text; pending gray). Items in Shipment (2 rows on --panel), Delivery Details (address block).
7. **Repair Status** — Centered title + opposite-language subtitle, ticket search (toast) + "Request a new repair" link. Main: status card (CURRENT STATUS / Under Repair, ticket #CL-88291, updated 2h) with 4-step horizontal stepper (Received ✓ / Under Inspection ✓ / Under Repair current-pulsing / Ready gray); device card (iPhone 15 Pro, serial, issue) + --blueSoft estimate card (Oct 24 2024, AED 1,299.00); dark assistance banner (--inkCard) with **Live Chat** (→ Chat screen) + Call Store. Rail: Service Center card (map image `map-dubai-mall.png`, address, Get Directions) + Service Log (3 timestamped entries).
8. **Request a Repair** — Gradient banner title. Form card sections: device type tiles (Phone/Tablet/Accessory, check on selected), model search input, issue textarea, dashed upload dropzone, service method tiles (Store Drop-off/Mail-in), location select, date + time-slot selects, secure note + gradient Submit → success banner with ticket #CL-89217 + track link. Rail: Existing Ticket (--skySoft, input + Track) and Why CityLight (3 icon rows).
9. **Login** — 460px card: Welcome Back, email + password fields (leading icons, working show/hide eye), Forgot Password (toast), gradient Log In (→ Settings + toast), divider, Google/Apple SSO buttons (SVG logos), "New to CityLight? Create an account" → Sign Up.
10. **Sign Up** — 480px card: name/email/phone(+971)/password/confirm, gradient Create Account (→ Settings + welcome toast), "Already have an account? Log in".
11. **Settings** — 290px sidebar (avatar card AK + 6 tabs) + content. Tabs are functional: **Profile** (first/last/email/phone inputs, Preferred Language radios that ACTUALLY switch app language, Save → toast), **My Orders** (→ Orders screen), **Saved Addresses** (Home/Office cards, Default badge, Edit/Remove, Add New), **Payment Methods** (VISA •••• 4242, Mastercard •••• 8810 rows, Add Card), **Security** (password row + Update; 2FA row with working toggle switch), **Notifications** (4 preference rows with working toggles).
12. **Contact Us** — form card (name/email/subject select/message, Send → toast) + rail: Get in Touch (call 800-248954, support@citylight.ae, WhatsApp) and Our Stores cards with hours.
13. **Wishlist** — grid of saved products (heart unfavorites, cart adds); count in header; empty state with CTA. Seeded with 2 items.
14. **My Orders** — 3 order rows: icon, #, date + item count, status chip (Out for Delivery blue / Delivered green), total, action (Track → Track Order / Details → toast).
15. **Search Results** — header search is live: typing shows a **suggestions dropdown** (top 5 matches: 38px thumb, name, brand, price; mousedown → product; "View all results" row; closes on blur) and Enter opens this screen: result count + query headline, product grid, no-results empty state.
16. **FAQ** — 6-item accordion (question + rotating chevron; one open at a time, first open by default).
17. **Returns & Warranty** — 4 icon cards: 14-Day Returns / 1-Year Official Warranty / Refunds / Exclusions.
18. **Notifications** — bell icon in header with unread dot; list of 3 notification cards (colored icon chip, title, desc, time, unread dot), "Mark all as read".
19. **Live Chat** — chat card: header (support avatar + green online dot, "CityLight Support / Online now", Track Repair button), 420px scrollable thread (agent greeting bubble; user bubbles gradient right-aligned, agent --panel2 left-aligned — mirrored in RTL), typing indicator •••, quick-reply chips ("Where is my order?" / "Repair status" / "Talk to a technician"), input + round send button. Simulated agent reply after ~1.1s, keyword-matched (order/طلب → order status; repair/إصلاح → ticket status; else generic).
20. **Offers** — Browse variant via nav (discounted items only, real count).

## State Management
`screen, lang ('en'|'ar'), theme ('light'|'dark'), slide, cart[{id,key,qty,custom?}], wish{id:bool}, sort, fSel{}, priceMax, catType, offersOnly, pdId, pdImg, pdColor, pdStorage, pay, ckStep(1-3), ckDone, showPw, rrType, rrMethod, rrDone, twoFA, setTab, notifRead, notifPref{}, q, searchFocus, faqOpen, chatMsgs[], chatInput, agentTyping, toast`. Derived per render: filtered/sorted products, cart totals (subtotal, VAT 5%, total), localized strings. Persist `{screen, lang, theme, cart, wish}`.

## Data
17-product catalog (id, type: phones/tablets/audio/wearables/accessories, brand, name, price, was?, badge?, bnpl, mo, img, revs, sp[6 specs]?, gallery?) — copy verbatim from the reference's `catalog()`. Also: 3 cart seed items, 3 orders, 5 tracking steps, 4 repair steps, 3 service-log entries, 6 FAQs, 4 policy sections, 3 notifications, 2 addresses, 2 cards, contact info. All strings exist in both dictionaries.

## Assets
`images/` — 27 product/hero crops (PNG, taken from the original Stitch screen renders) + `map-dubai-mall.png`. `assets.js` maps keys → local paths (remote Stitch originals kept as `CL_IMG_REMOTE` fallback reference). These are prototype-quality; replace with real product photography at production, keeping the same keys.

## Files
- `CityLight Store.dc.html` — the full design reference (markup + logic + complete EN/AR dictionaries + data)
- `support.js` — prototype runtime (lets the reference run standalone; NOT needed in production)
- `assets.js`, `images/`, `map-dubai-mall.png` — image manifest + assets

## Instructions for Claude Code (paste this)
> Implement the CityLight Mobile web frontend described in `design_handoff_citylight_store/README.md`, using the included `CityLight Store.dc.html` as the visual + behavioral reference (open it in a browser; its bottom `<script data-dc-script>` contains the exact EN/AR dictionaries and product data — reuse them verbatim). Build with [YOUR STACK / or: Next.js + Tailwind]. Requirements, in order: (1) theme tokens as CSS variables with light/dark exactly per the README table; (2) i18n with the provided EN/AR dictionaries, `dir="rtl"` for Arabic, CSS logical properties only — no left/right physical properties for anything directional; (3) shared header/footer/toast/WhatsApp-FAB shell + client routing for all 20 screens; (4) implement screens in this order, verifying each in BOTH languages and BOTH themes before moving on: Home, Browse, Product, Cart, Checkout, Track, Repair, Request, Chat, Login, Sign-up, Settings (all 6 tabs), Wishlist, Orders, Search+suggestions, FAQ, Policy, Notifications, Contact; (5) persist cart/wishlist/lang/theme/route in localStorage. Acceptance checks before you finish: no console errors; cart math (3 seed items = AED 9,597 subtotal, 479.85 VAT, 10,076.85 total); RTL flips arrows and layout; dark mode has no hardcoded light colors; mobile ≤768px hides top nav and shows the bottom nav; every button/link performs its documented action (no dead controls).

## Notes for the implementer
- The image wells (`--mediaBg`) intentionally stay light in dark mode — the photos have baked white backgrounds.
- Numbers/prices always Latin digits; currency label position differs per language.
- Hero overlay gradient direction flips with text direction.
- Checkout "Complete Purchase" is always enabled (prototype behavior); wire real validation at production.
