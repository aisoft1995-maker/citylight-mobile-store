# CHANGELOG — CityLight Mobile Frontend

Incremental design changes made AFTER the initial handoff (`README.md`). Each entry is self-sufficient: implement unchecked items in order, verify in **both languages (EN/AR-RTL)** and **both themes** before checking off. The bundled `CityLight Store.dc.html` reference is UPDATED and includes all items below — open it in a browser to see exact behavior. Exact new copy strings are in its EN/AR dictionaries (search the key names given below).

---

## [ ] 1. Browse filters → button + slide-out drawer
The permanent 250px filter sidebar on Browse is REMOVED; the product grid is now full width.
- Toolbar (next to the Sort control): a pill **Filters** button — `tune` icon + label + a small primary-blue counter badge showing the number of active filters (hidden when 0).
- Clicking opens a **drawer**: fixed, `inset-inline-start:0`, top→bottom, width 330px (max 88vw), card background, large shadow, above a dim backdrop `rgba(8,12,20,.45)` (click backdrop = close).
- Drawer layout: header (tune icon + "Filters" title + round close button) / scrollable body with the SAME filter groups + price range as before (padding 20, gap 26) / footer with two buttons: **Clear all** (outline, turns red on hover) + **Show Results** (primary gradient, closes drawer).
- Slide-in animation ~280ms: from `translateX(-105%)` in LTR, from `translateX(+105%)` in RTL.
- New state: `filterOpen`. New dict keys: `showResults`.

## [ ] 2. Footer "Stores" → "Locations", backend-driven
- Footer column heading renamed: EN **Locations** / AR **المواقع** (key `locations`).
- Its links now render from a `locations` config value (future API field): a comma-separated string, e.g. `"Dubai Mall Store, Yas Mall Store"`. Empty/blank ⇒ the whole column is hidden. Default = the two current stores (localized fallbacks when unset).
- Implement as a prop/config consumed by the footer component — one string (or string[]) from the backend.

## [ ] 3. Contact page "Our Stores" cards, backend-driven
- The two store cards (name / address / hours) now render from a `storeCards` config value: entries separated by `;`, fields by `|` → `Name | Address | Hours; Name | Address | Hours`. Empty ⇒ card section hidden. Defaults = current Dubai Mall + Yas Mall content.
- Same pattern as #2: map to a backend list of `{name, address, hours}`.

## [ ] 4. New screen: Order Details (route `orderDetail`)
Entry: **My Orders** — every row's action button is now **Details** (key `details`) → opens this screen for that order (state `orderId`). Max-width 760, vertical stack, gap 18:
1. Back link (chevron + "My Orders") → Orders.
2. Header card (4px gradient top strip): ORDER NUMBER label, order # 22px/800, "Placed on {date}", status chip (Out for Delivery = blue chip / Delivered = green), grand total 22px/800 primary.
3. Items card: title = `itemsShipment` key; rows on --panel (56px thumb, name, "{sub} • Qty: n", line total); then totals block: Subtotal / Shipping FREE (green) / VAT 5% / Total (primary, 20px/800).
4. Two info cards side by side (1fr 1fr, stacks ≤900px): Delivery Details (address block) and Payment (`Visa •••• 4242` etc. + green "Paid ✓").
5. Actions row: **Track Your Order** (gradient, ONLY for the active order) + **Invoice** (outline, see #5) + **Buy Again** (outline primary) — Buy Again appends the order's items to the cart and navigates to Cart with the "Added to cart" toast.
- Per-order data (3 orders with items/prices; totals computed = subtotal × 1.05 VAT): see `orderDefs` in the reference logic. New dict keys: `buyAgain`, `paid`.

## [ ] 5. Tax Invoice modal + print
- **Invoice** button in Order Details opens a modal over a dim backdrop (click-outside or Close to dismiss). The invoice card is ALWAYS paper-white (#fff, dark text) in both themes, max-width 640, radius 16.
- Content: brand header ("CityLight Mobile" in brand blue + tagline, bordered bottom 2px blue) | right block: "TAX INVOICE" (key `taxInvoice`), `INV-CL-99281`, date, `TRN 100234567890003` (LTR) — Bill To strip on #f5f8fd (customer name + address; payment method + green "Paid") — items table (grid `1fr 50px 110px 110px`: Item/Qty/Price/Total; sub-label under item name) — right-aligned totals (Subtotal, Shipping FREE, VAT 5%, Total on 2px blue top border, blue 800) — footer note (key `invoiceNote`).
- Action bar (hidden when printing): **Close** + **Print / PDF** → `window.print()`.
- Print CSS (`@media print`): hide the entire app UI when the invoice is open, show only the invoice, static position, no shadow/radius. (Reference uses `body:has()`-style selector gating + a `data-cl-hide-print` attr on the action bar.)
- New dict keys: `invoiceBtn, taxInvoice, billTo, itemLbl, priceLbl, printBtn, closeLbl, invoiceTagline, invoiceNote`. New state: `invoiceOpen`.

## [ ] 6. Robustness fixes
- Entry animations: use `animation: fade .35s ease` WITHOUT `fill-mode: both` (with `both`, throttled tabs/DOM-capture tools can freeze sections at opacity 0). Never let a fill-mode leave content invisible.
- State persistence: cart/wishlist/lang/theme/route saved to localStorage on every relevant change; guard lifecycle callbacks against undefined prevState.

## [ ] 7. Notifications: expandable details
Each notification card is now an accordion (one open at a time, state `notifOpen`):
- The whole row is clickable (hover = --tint wash) with a rotating `expand_more` chevron at the end.
- Expanding reveals: a detail paragraph on --panel (keys `n1detail`/`n2detail`/`n3detail`) + a contextual gradient action button with a forward arrow: notif 1 → **Track Your Order** (Track screen), notif 2 → **Track Repair** (Repair screen), notif 3 → **Offers** (Browse with offers filter).
- Opening a notification marks IT as read (its unread dot disappears; per-item `notifSeen` map). The header bell's unread dot clears when both unread items are seen OR "Mark all as read" is pressed.

## [ ] 8. Visual elevation pass — apply ALL of these global refinements
Token overrides (these SUPERSEDE the README token table):
- Light: `--bg #f4f6fa` (cool gray, cards now pop) · `--panel #eef1f6` · `--panel2 #e7ebf2` · `--text #15171c` · `--muted #3f4554` · `--faint #6d7488` · `--line #d5dbe8` · `--line2 #e9edf4` · `--btnA #004fb4` · `--btnB #3b82f6` · `--chipText #1a2f7a` · `--tint rgba(0,88,190,.09)` · `--mediaBg #eef2f8` · header `rgba(246,248,252,.85)` · NEW `--glow rgba(33,112,228,.07)`
- Dark: `--bg #0a0e15` · `--card #161d29` · `--panel #101623` · `--panel2 #1c2434` · `--field #1c2536` · `--text #eceff6` · `--muted #b3bcd0` · `--faint #8f98b0` · `--line #313c54` · `--line2 #232d40` · `--pri #a9c6ff` · `--btnA #2563eb` · `--btnB #60a5fa` · `--chip #243456` · `--chipText #c3d3ff` · `--tint rgba(155,187,255,.12)` · header `rgba(10,14,21,.82)` · NEW `--glow rgba(75,139,255,.10)`
- Shadows are now LAYERED: `--shadow: 0 1px 2px rgba(30,58,138,.05), 0 12px 32px rgba(30,58,138,.08)`; `--shadowLg: 0 2px 6px rgba(30,58,138,.05), 0 26px 52px rgba(30,58,138,.17)` (dark equivalents use black at .3–.6).
- App root background: `radial-gradient(1100px 480px at 82% -8%, var(--glow), transparent 62%), var(--bg)` — a faint blue aura top-corner.
- Brand wordmark ("CityLight Mobile" in header + footer): gradient text `linear-gradient(120deg, --btnA, --btnB 75%)` via background-clip:text.
- Hero title: 62px / 800 / letter-spacing -2px. Hero background image: slow Ken Burns loop `scale(1→1.07)` over 14s, ease-in-out, infinite alternate.
- Product image wells (browse cards + product gallery): `radial-gradient(130% 105% at 50% 0%, #ffffff 0%, var(--mediaBg) 78%)` — studio-light effect (white stays literal in dark mode).
- Global element rules: custom thin rounded scrollbar (thumb tinted per theme); `::selection` brand blue; `input/select/textarea:focus` gets a 3px --tint ring; all buttons get `:active { scale(.985) }` press feedback and no tap highlight.
- Drawer + invoice backdrops: `blur(4px)`. Toast: glass style — `rgba(26,30,42,.92)` + `blur(10px)` + 1px `rgba(255,255,255,.1)` border.
- Do NOT add decorative gradient hairlines under the header / above the footer (tried and removed by client request).

---

### Prompt for Claude Code
> Read `design_handoff_citylight_store/CHANGELOG.md` and implement all unchecked items in order, using the updated `CityLight Store.dc.html` in the same folder as the visual/behavioral reference (its bottom script block has the exact dictionaries and data). Verify each item in English + Arabic (RTL) and light + dark before checking it off. Finish with a clean build and no console errors.
