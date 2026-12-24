# PT Hub Design System & Concept (`DESIGN.md`)

## Phase 0: Brief
- **Subject:** PT Hub, a curated boutique storefront in Barnala offering three distinct product worlds: Women's Dresses, Artificial Jewellery, and Smart Chinese Finds (home organizers and clever everyday tools).
- **Audience:** Shoppers looking for honest, video-backed fashion, jewellery, and home utility finds they can preview before buying directly over WhatsApp (UPI and bank transfer).
- **Job:** Present each item clearly in daylight motion, make filtering and saving favorites effortless, and turn interest into direct WhatsApp orders.
- **Constraints:** Preserve the existing Next.js 16 App Router architecture, MongoDB/Mongoose product catalog, Cloudinary video streaming, authentication (`/login`), admin portal (`/dashboard`, `/dashboard/add`, `/dashboard/edit/[id]`), favorites, search, saved searches, recently viewed, CSV import/export, and WhatsApp checkout logic.

## Phase 1: Concept Generation

Three concepts from different territories:

| Territory | Concept | Anchor (Subject-Specific Fact) | Signature Moment | O / F / Fe / P |
|---|---|---|---|---|
| Material (World of the Objects) | **Stone Plinth Showroom:** Three material worlds (Cloth, Ornament, Object) staged on pale limestone and powder-slate silk, inspired directly by the storefront's real daylight photography. | All four existing studio photos share travertine stone, veined marble, powder-blue silk, and daylight minimalism. | Hover-expanding Three-World triptych with subtle scroll-linked image glide. | 4 / 5 / 5 / 2 |
| Process (How PT Hub Works) | **The Daylight Lookbook Counter:** Unlike cold e-commerce grids with blind checkout, PT Hub acts as a private daylight lookbook counter. Visitors watch real video proof of every item before claiming it straight from the Barnala counter on WhatsApp. | Every product in MongoDB is video-first (Cloudinary WebM lookbooks) and ordered personally on WhatsApp with COD/UPI. | Sticky showroom narrative that transitions smoothly across Dresses, Jewellery, and Chinese Finds, paired with continuous curtain transitions and live video quick-view modals. | 5 / 5 / 4 / 1 |
| Formal (Strict System) | **Triptych Datum:** Every section locks to a rigid three-column horizontal rule across desktop and collapses to a single ledger on phone. | Three product categories: Dresses, Jewellery, Utilities. | Horizontal datum rule moves dynamically as you filter categories. | 3 / 4 / 4 / 3 |

**Selected Concept:** **The Daylight Lookbook Counter** (Process metaphor anchored in PT Hub's real video-first WhatsApp shopping model, dressed in the Stone Plinth Showroom's real sunlit marble, travertine, and powder-slate silk palette).

### Concept Card
```text
Idea:        A daylight lookbook counter where every dress, ornament, and smart home tool is inspected in real motion before being claimed on WhatsApp.
Metaphor:    Sunlit boutique showroom table, silk drapes, lookbook plates, and direct counter service.
Signature:   Full-bleed daylight hero handing into an expanding Three-Worlds triptych, plus a sticky editorial showroom narrative that shifts between Dresses, Jewellery, and Chinese Finds on scroll.
Emotion:     Calm, sunlit, trustworthy, tactile, refined.
Motion verb: Drape and settle (weighted editorial glide, silk curtain wipes, clipped image scales, zero bouncy gimmicks).
Screenshot:  The hero lockup over sunlit marble silk motion, or the sticky Three-Worlds editorial spread pairing draped dresses, kundan jewellery, and slate organizers.
```

## Phase 2: Art Direction System

### Palette (Sampled directly from PT Hub's daylight photography)
- **Ground (`--c-bg`):** `#F6F5F1` (warm sunlit limestone / alabaster)
- **Surface (`--c-surface`):** `#FFFFFF` (gallery plate white)
- **Ink (`--c-fg`):** `#11161E` (deep architectural slate charcoal)
- **Muted (`--c-muted`):** `#525B68` (slate neutral, AA contrast > 6.4:1 on `#F6F5F1`)
- **Hairline (`--c-line`):** `rgba(17, 22, 30, 0.12)` (architectural stone divider)
- **Accent (`--c-accent`):** `#234B6E` (powder-slate sapphire from silk drapes & organizers, AA > 8.5:1 on white)
- **Accent Soft (`--c-accent-soft`):** `#E6EDF2` (mist silk tint)
- **Warm Highlight (`--c-warm`):** `#8B6D43` (antique champagne brass from kundan jewellery & brass dress racks)
- **Curtain (`--c-curtain`):** `#11161E` (deep slate ink transition curtain)

### Typography
- **Display:** `Bodoni Moda` (`next/font/google`, optical sizes, weights 400, 500, 600, normal + italic). High-fashion boutique editorial contrast with crisp negative tracking (`-0.03em` to `-0.04em`) and tight leading (`0.92` to `1.04`).
- **Body / UI:** `Hanken Grotesk` (`next/font/google`, weights 300, 400, 500, 600, 700). Clean, legible modern grotesk for body copy (16 to 17 px, leading 1.55), navigation, and controls.
- **Figures / Tabular data:** `font-variant-numeric: tabular-nums` on prices, ratings, counts, and sequential step numbers.

### Grid, Shape, and Rhythm
- 12-column responsive fluid layout (`max-width: 1440px`, fluid gutter `clamp(1rem, 2.5vw, 3rem)`).
- **Shape rule:** Crisp architectural edges with restrained micro-radius (`4px` to `10px` on cards/frames, full pill reserved strictly for compact filter chips/status tags where appropriate, zero puffy SaaS cards).
- **Section rhythm:** Alternates tightly paced rails, generous full-bleed plates, and airy asymmetric splits so no two neighboring sections share the same silhouette.

### Motion Language & Interruptibility
- **Single clock:** GSAP Ticker drives Lenis smooth scroll and ScrollTrigger; no rogue `requestAnimationFrame` loops or layout-property scroll animations.
- **Easing family:** `ease.out` (`expo.out`) for draped entrances, `ease.inOut` (`expo.inOut`) for silk curtain page transitions, `ease.soft` (`power3.out`) for tactile hover/press states.
- **Idle breathing:** Subtle ambient parallax/light drift on hero film and continuous velocity-linked customer quote marquee, pausing on hover/focus and disabling cleanly under `prefers-reduced-motion`.
- **Interruptibility contract (`/interrupt-ui`):** Every interactive transition (ProductModal, Filters Drawer, Dialogs, Search Modal, Floating Concierge, FAQ Accordion, Category Tabs, Mobile Dock, Page Curtain) animates from its current visual state with zero `isAnimating` locks, zero blocking overlays during exit (`pointer-events: none`), no `mode="wait"` traps, Base UI `data-starting-style` / `data-ending-style` CSS transitions on Dialogs, and smooth `grid-template-rows` transitions on FAQ disclosures.
- **Micro-interactions (one per role):**
  - Primary CTAs: background flood fill from bottom/left + subtle directional arrow nudge.
  - Navigation links: crisp hairline underline draw (`background-size`) + active state underline.
  - Cards & lookbook plates: inner image scale inside clipped frame + quick-view caption lift.
  - Inline links: underline at rest rising smoothly on hover.
  - All hover treatments scoped inside `@media (hover: hover)` with matching `:focus-visible` states and crisp `prefers-reduced-motion` static indicators.

### Home Page Composition Plan (9 Distinct Sections)
1. **Opening Hero (Poster / Full-bleed film):** Edge-to-edge daylight silk video, optical top scrim for transparent header, bottom-left editorial lockup (`Modern style, filmed in daylight.`), single short sentence, primary CTA, subtle scroll indicator.
2. **Three Worlds Triptych (Interactive expanding columns):** Real photos for Dresses, Jewellery, and Chinese Finds. Desktop columns smoothly flex on hover/focus; mobile displays rich vertical plates with zero cramping.
3. **Latest Arrivals (Filterable gallery wall):** Real MongoDB catalog preview with animated underline/pill category tabs (`layoutId`), crisp stone-framed product cards with video badges, wishlist heart, quick-view trigger, and direct catalog link.
4. **Showroom Lookbook Story (Sticky narrative):** Desktop sticky editorial frame crossfading real photography as three concise chapters scroll past (Dresses, Jewellery, Chinese Finds); clean stacked layout on mobile.
5. **How Ordering Works (Sequential 3-step horizontal rail):** True sequence (01 Watch the real clip, 02 Confirm on WhatsApp, 03 Pay via UPI or bank transfer).
6. **Why Shop PT Hub (Hairline editorial ledger):** Architectural border-ruled rows replacing generic icon boxes, detailing real video proof, physical inspection, Barnala care, and transparent pricing.
7. **Customer Stories (Velocity marquee):** Real customer reviews from Barnala in refined editorial quote plates that drift gently and pause on pointer/focus.
8. **Questions (Asymmetric 2-column split):** Sticky intro left, interruptible smooth accordion right.
9. **Direct Concierge Band + Finale Footer:** Dark slate full-bleed contact invitation over `bg-hero.jpg` leading into the architectural footer with oversized `PT Hub` display lockup, real navigation links, and colophon.

### Genericness Test Notes
- Replaced generic Tailwind `bg-blue-600` → `from-blue-600 to-indigo-600` SaaS gradients with `#234B6E` slate sapphire and `#F6F5F1` sunlit limestone sampled from the real photography.
- Replaced tracked uppercase pill eyebrows above every section heading with clean typographic contrast and generous negative space.
- Replaced 4-column SaaS feature cards with a hairline-ruled editorial ledger.
- Replaced centered modal-like hero copy over a dark wash with an asymmetric bottom-anchored editorial film poster composition.
- Added designed `not-found.tsx`, `sitemap.ts`, `robots.ts`, JSON-LD structured data, skip link, and proper page metadata.
