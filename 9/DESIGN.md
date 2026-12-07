---
name: JASS Swiss Kinetic Editorial (Locomotive-Inspired)
version: 1.0
reference_url: https://locomotive.ca/en
colors:
  background: '#fafafc'
  on-background: '#141416'
  surface: '#fafafc'
  surface-container: '#f1f2f5'
  surface-dark: '#141416'
  surface-dark-elevated: '#1b1c1e'
  on-surface: '#141416'
  on-surface-variant: '#3f4349'
  on-dark: '#fafafc'
  on-dark-muted: '#a4a8b0'
  primary: '#fd6262'
  on-primary: '#141416'
  primary-on-light: '#c93434'
  secondary: '#3f4349'
  on-secondary: '#fafafc'
  outline: '#141416'
  outline-subtle: 'rgba(20, 20, 22, 0.16)'
  outline-on-dark: 'rgba(250, 250, 252, 0.22)'
  menu-overlay-bg: '#fd6262'
  menu-overlay-fg: '#141416'
  error: '#c93434'
typography:
  display-hero:
    fontFamily: "'Cormorant Garamond', 'Shippori Mincho', serif"
    fontSize: 'clamp(2.75rem, 6.2vw, 5.25rem)'
    fontWeight: '400'
    lineHeight: '1.08'
    letterSpacing: '-0.02em'
  display-row:
    fontFamily: "'Cormorant Garamond', 'Shippori Mincho', serif"
    fontSize: 'clamp(2.25rem, 6.8vw, 6.5rem)'
    fontWeight: '400'
    lineHeight: '1.05'
    letterSpacing: '-0.025em'
  statement-lg:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: 'clamp(1.5rem, 3.1vw, 2.75rem)'
    fontWeight: '400'
    lineHeight: '1.32'
    letterSpacing: '-0.015em'
  editorial-medium:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: 'clamp(1.125rem, 1.75vw, 1.625rem)'
    fontWeight: '400'
    lineHeight: '1.38'
    letterSpacing: '-0.01em'
  body-base:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: '15px'
    fontWeight: '400'
    lineHeight: '1.65'
    letterSpacing: '0em'
  label-meta:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: '13px'
    fontWeight: '500'
    lineHeight: '1.3'
    letterSpacing: '0.02em'
rounded:
  DEFAULT: '0px'
  none: '0px'
  pill-indicator: '9999px'
spacing:
  unit: 4px
  micro: 14px
  tiny: 20px
  medium: 40px
  large: 80px
  big: 150px
  huge: 200px
  grid-columns: 12
  grid-gutter: 20px
  grid-margin-desktop: 40px
  grid-margin-mobile: 20px
  header-height: 60px
---

# Design System: JASS Swiss Kinetic Editorial (Variant 09 — Locomotive-Inspired)

## 1. Visual Theme & Atmosphere

**JASS Swiss Kinetic Editorial** translates the razor-sharp editorial architecture of **Locomotive (`locomotive.ca`)** into the authentic brand identity of **株式会社JASS (`JASS, inc.`)**. Rather than imitating generic SaaS gradients or corporate card grids, the page relies on extreme typographic scale contrast, crisp `2px` architectural rules, zero border-radius geometry (`0px`), and dramatic polarity shifts between a full-bleed obsidian stage (`#141416`) and an expansive high-contrast alabaster canvas (`#fafafc`).

The mood is **disciplined, kinetic, and quietly confident** — like a contemporary Montreal/Swiss design monograph fused with a precision Japanese performance-marketing studio. Generous structural whitespace (`80px` to `200px` vertical rhythm) gives monumental serif headlines and hard-edged `2px` hairline rows room to breathe, while JASS's measured vermilion signal (`#fd6262`) acts as an electric punctuation mark — mirroring Locomotive's iconic cobalt overlay (`#312DFB`) — appearing in full-screen navigation takeover, interactive row reveals, active conversion-gate states, and key numerical proof points.

> **Reference Provenance:** Structural ratios, spacing tokens (`14 / 20 / 40 / 80 / 150 / 200`), 12-column asymmetric Swiss grid (`gutter: 20px`, `margin: 40px`), `2px solid` ruled lists, and serif/grotesk contrast were extracted directly from live rendered computed styles of `https://locomotive.ca/en` on 2026-12-07. Unobserved states (focus rings, form validation, Japanese line heights) are explicitly engineered for JASS's Japanese/English bilingual readability and WCAG AA accessibility.

---

## 2. Color Palette & Roles

All brand colors strictly inherit the measured palette from [`../docs/jass-brand-and-facts.md`](../docs/jass-brand-and-facts.md). Pure `#000000` / `#ffffff` harshness is softly tuned to JASS's measured obsidian (`#141416`) and subtle cool alabaster (`#fafafc`).

### Primary Foundation
* **Alabaster Paper (`#fafafc`)** — Main document canvas (`background`, `surface`) for all editorial sections below the hero. Keeps contrast crisp while eliminating stark pure-white glare.
* **Obsidian Stage (`#141416`)** — Measured JASS primary dark (`--color_36`). Used for the `100svh` full-bleed hero canvas, primary body ink on light surfaces, `2px` architectural borders, and dark modal/drawers.
* **Slate Inkwell (`#1b1c1e`)** — Elevated dark surface inside the obsidian hero or interactive drawers.
* **Chalk Mist (`#f1f2f5`)** — Subtle recessed fill for interactive hover bands, table/chart wells, and secondary metadata strips on light surfaces.

### Accent & Interactive
* **Vermilion Signal (`#fd6262`)** — Measured JASS brand accent (`--color_18`). Replaces Locomotive's `#312DFB` as the full-screen menu takeover background, active cursor halo/dot, interactive highlight fill on dark surfaces, and key emphasis markers (`約2倍`).
* **Deep Vermilion Ink (`#c93434`)** — Contrast-safe crimson derivative for small/medium accent text and links on `#fafafc` light surfaces (passes WCAG AA 4.5:1+ against `#fafafc`).

### Typography & Text Hierarchy
* **Obsidian Ink (`#141416`)** — Primary headlines, statement copy, ruled-list titles, and footer coordinates on light surfaces.
* **Graphite Secondary (`#3f4349`)** — Measured JASS mid-neutral (`--color_39`). Captions, index numbers `(01)`, legal metadata, and secondary labels on light surfaces.
* **Alabaster Light Ink (`#fafafc`)** — Primary display typography and navigation inside the dark hero.
* **Mist Muted (`#a4a8b0`)** — Secondary captions and status indicators on `#141416` dark surfaces.

### Functional States
* **Rule Border (`#141416`, `2px solid`)** — Primary structural divider for the Featured Services ruled list, asymmetric CTA bars, and section headers.
* **Subtle Divider (`rgba(20, 20, 22, 0.16)`, `1px solid`)** — Internal row dividers inside indexed data/advantage lists and form inputs.
* **Focus Ring (`2px solid #fd6262`, `outline-offset: 3px`)** — High-visibility keyboard focus indicator across both light and dark sections.
* **Validation / Error (`#c93434` on light / `#ff8585` on dark)** — Inline form validation feedback (never claims fake server submission).

---

## 3. Typography Rules

Locomotive's signature tension comes from pairing an **ultra-refined high-contrast display serif** (`LocomotiveNew`) with a **workhorse neo-grotesk** (`HelveticaNowDisplay`) set at a bold, unified `26px` editorial scale. Remarkably, JASS's existing official website already declares `Cormorant Garamond` — making this pairing organically native to JASS.

### Font Pairing (Google Fonts)
1. **Display Serif (Hero H1, Giant Ruled Service Rows, Section Counts `(04)`, Editorial Pull-Numbers):**
   `'Cormorant Garamond', 'Shippori Mincho', serif`
   * Character: High-contrast, architectural, gallery-grade elegance. Weight `400` (regular) and `500` (medium) — never bloated faux-bold.
2. **Neo-Grotesk UI & Editorial Sans (Header Nav, Statements, Body, Lists, Buttons, Coordinates):**
   `'Inter', 'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif`
   * Character: Swiss neutrality, razor-clean legibility at both `26px` editorial scale and `15px` dense details.
   * Always apply `font-variant-numeric: tabular-nums` (`"tnum" 1`) to all market statistics (`4,116億円`, `5,639億円`, `55%`, `200万サイト`, `500万人`).

### Hierarchy & Scale
| Role | Desktop Size | Mobile Size | Weight | Line Height | Tracking | Font |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display (`h1`)** | `clamp(3rem, 5.8vw, 5.25rem)` (~70–84px) | `clamp(2.25rem, 9vw, 3rem)` | `400` | `1.08` | `-0.02em` | Display Serif + Shippori Mincho |
| **Giant Ruled Row (`Service Title`)** | `clamp(2.5rem, 6.4vw, 6.25rem)` (~70–100px) | `clamp(1.75rem, 8vw, 2.5rem)` | `400` | `1.05` | `-0.025em` | Display Serif |
| **Editorial Statement** | `clamp(1.625rem, 3vw, 2.75rem)` (~44px) | `1.375rem` | `400` | `1.32` | `-0.015em` | Neo-Grotesk + Noto Sans JP |
| **Locomotive Medium (`h2`, Nav, Lead `p`, Buttons)** | `clamp(1.25rem, 1.7vw, 1.625rem)` (20–26px) | `1.125rem` (18px) | `400` | `1.3` | `-0.01em` | Neo-Grotesk + Noto Sans JP |
| **Body / Spec Copy** | `15px`–`16px` | `15px` | `400` | `1.65` | `0em` | Neo-Grotesk + Noto Sans JP |
| **Index & Meta Labels** | `13px` | `12px` | `500` | `1.3` | `0.02em` | Inter / Noto Sans JP |

### Spacing Principles
* Japanese body paragraphs maintain `line-height: 1.7` and `font-feature-settings: "palt" 1` on display headings for crisp proportional kerning.
* Never stack more than 3 text hierarchy levels inside a single viewport band.

---

## 4. Component Stylings

### Fixed Minimal Header (`height: 60px`)
* **Layout:** 12-column grid spanning `padding: 0 40px` (`0 20px` on mobile).
  * Col 1–2: Wordmark `JASS, inc.` (plain typographic wordmark, `20px–22px`, no fabricated icon logo).
  * Col 3: Subtle live kinetic scroll-progress glyph or status dot (small `#fd6262` pulse dot + scroll % or minimalist geometric axis mark).
  * Col 7–10: Comma-separated inline navigation links: `Services, Model, Market, Company` (`20px–22px` regular, hover underline wipe).
  * Col 11–12 (right-aligned): Single action link `Contact` (or `ご相談・お問い合わせ`) + mobile `Menu` toggle button.
* **Polarity Adaptation:** Transparent over the `#141416` Hero with `#fafafc` text; smoothly transitions via IntersectionObserver / scroll state to `#141416` text on a crisp translucent `#fafafc` bar (`backdrop-filter: blur(8px)`) once past the hero.
* **Full-Screen Menu Takeover (Mobile & optional Menu trigger):** Inspired directly by Locomotive's `--menu-color-bg: #312DFB`, opens a full-viewport **`#fd6262` Vermilion** takeover with oversized `#141416` navigation links and direct JASSNET portal / phone / email coordinates.

### Giant Ruled Interactive Service Rows (`Featured Services`)
* **Direct Locomotive signature:** Full-width stack of 4 rows representing JASS's 4 business units (`01 JASSNET`, `02 JASS Palette`, `03 JASS Digital Marketing`, `04 Commerce & Consulting`).
* Each row is bounded by `border-top: 2px solid #141416` (last row adds `border-bottom: 2px solid #141416`).
* **Default state:** Monumental centered Display Serif title (`clamp(2.5rem, 6.4vw, 6.25rem)`) flanked by subtle `13px` index (`01`) on the left and Japanese service category tag on the right.
* **Hover & Expand Interaction:**
  * On desktop hover: Row subtly fills with `#141416` (text flips to `#fafafc`, accent index turns `#fd6262`) OR reveals a crisp floating kinetic preview card/diagram tracking the pointer cleanly without layout shift.
  * On click / keyboard Enter (`<button aria-expanded>`): Smoothly expands an inline 12-column editorial drawer directly beneath the title showing the exact verified description, deliverables, and direct action link (e.g., `JASSNET ポータルへ ↗` for `https://asp.jass-inc.com/`). Every visitor can inspect all 4 businesses with zero hidden pages or dead links.

### Asymmetric Action Bars (`Arrow Links`)
* Inspired by Locomotive's `Agency →` / `Careers →` list under the About column (Cols 7–12).
* Full-width of its column, `border-top: 2px solid #141416`, `padding: 16px 0`, flex space-between with label left and `→` or `↗` right.
* Hover shifts the arrow `+8px` right and sweeps a subtle `#fd6262` indicator or inverts the bar cleanly (`transition: transform 280ms cubic-bezier(0.16, 1, 0.3, 1)`).

### Indexed Editorial Data & Advantage Rows (`Title (Count)` Pattern)
* Inspired by Locomotive's `Extras (13)` section:
  * Section header splits left-aligned Display title (`Advantages`, `Market Proof`) and right-aligned oversized count (`(04)`, `(05)`).
  * Sub-blocks use a strict 12-column split: Col 1–5 holds the sticky category heading + concise Japanese summary; Col 7–12 holds `1px solid rgba(20,20,22,0.16)` ruled rows with large tabular figures or crisp single-line insights.

### Interactive Milestone & Return Simulator (Domain-Specific Component)
* Grounded in JASS's core promise ("広告費の約2倍の売上リターンを目指し、成果地点を柔軟に調整"):
* Styled strictly in Swiss editorial `2px` black-framed zero-radius aesthetic (no glowing neon cards!).
* Lets prospective advertisers toggle the **成果地点（Web申込 / 来店 / 本契約）** and **モデル比較（先行投資型 vs 成果報酬型 JASSNET）**, dynamically updating a clean minimalist SVG/Canvas comparison bar and transparent explanation of how post-conversion billing targets ~2x sales return.

### Consultation Drawer / Contact Section (Honest Mailto + Copy Flow)
* Sharp `0px` radius bottom-bordered inputs (`border-bottom: 2px solid #141416`), generous touch targets (`min-height: 48px`).
* **Strict Honesty Rule:** Because this is a static site with no connected backend, submitting constructs a pre-filled `mailto:contact@jass-inc.com` draft and offers a "問い合わせ内容をコピー" (copy to clipboard) helper + direct phone link `050-1721-5801` — **never** displays a fake "送信しました" confirmation.

---

## 5. Layout Principles

### 12-Column Swiss Asymmetric Grid
* `max-width: 100%` fluid viewport with `padding-inline: 40px` desktop (`20px` mobile), matching Locomotive's `--grid-margin: 2.6667rem`.
* `display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 20px;`
* **Signature Column Offsets:**
  * Header Nav & Right Editorial Columns consistently align to **Column 7 (`grid-column: 7 / 13`)** — creating an unmistakable vertical spine down the exact center of the entire webpage!
  * Manifesto visual block aligns to **Column 5–8** (centered 4-column tower) with top-right metadata (`©2024–2026` / `Tokyo · Osaka`) anchored at **Column 11–12**.
  * Asymmetric About/Model block pairs **Column 3–6** (tall minimalist graphic / interactive return model) with **Column 7–12** (editorial prose + `2px` ruled action links).

### Whitespace & Vertical Rhythm
* Follow Locomotive's architectural spacing ladder:
  * Intra-component micro gaps: `14px`–`20px`
  * Container padding & block gaps: `40px`
  * Sub-section separation: `80px` (`52px` mobile)
  * Major chapter breaks: `140px`–`180px` (`80px` mobile)

### Motion & Interaction Craft
* **Smooth Kinetic Feel (Pure Vanilla JS + CSS, Zero Heavy Bloat):**
  * Custom eased reveal choreography (`cubic-bezier(0.16, 1, 0.3, 1)`), line-mask text reveals on hero load and IntersectionObserver scroll entry.
  * Subtle custom cursor indicator on desktop fine pointers (`@media (pointer: fine)`) that expands with contextual micro-labels (`VIEW`, `OPEN`, `↗`) over interactive rows and buttons, gracefully hidden on touch devices.
  * Scroll-linked subtle parallax on the Hero kinetic canvas and Manifesto centerpiece (`prefers-reduced-motion: reduce` respected everywhere).
  * **Performance target:** Zero framework overhead, no heavy external libraries required (lightweight vanilla HTML5 Canvas / SVG for the dark Hero kinetic geometry), crisp 60fps animations using only `transform` and `opacity`.

### Responsive Behavior
* Breakpoints:
  * Desktop wide: `>= 1200px` (full 12-column offsets, Col 7 spine)
  * Tablet: `768px – 1199px` (12-column simplified to 2-column splits)
  * Mobile: `< 768px` (`20px` edge margins, stacked single-column flow, full-screen `#fd6262` menu overlay, `>= 44px` tap targets)

---

## 6. Design System Notes for Implementation

* **Never imitate generic agency templates:** No rounded purple cards, no stock office photos, no fake 5-star testimonials, no fabricated client logos (公式サイトでは `coming soon...`).
* **Keep the Col-7 Vertical Spine razor-sharp:** Notice how Locomotive aligns the header navigation, right editorial text blocks, indexed article lists, and footer columns along the exact same `50%` vertical axis (`grid-column: 7 / 13`). Preserving this single architectural spine is what makes the layout feel effortlessly expensive.
* **Balance English elegance with Japanese clarity:** Display titles and structural anchors can pair refined English labels (`JASSNET`, `Your Sales Growth Partner.`, `Services`, `Market Proof (05)`) with immediate, authoritative Japanese headlines and copy so Japanese B2B decision-makers grasp JASS's exact value proposition within 3 seconds.

---

## 7. v2 Spatial Motion Layer (Spatial Swiss Kinetic)

The v2 layer adds depth without changing the Swiss grammar (0px radius, 2px rules, `#141416` / `#fafafc` / `#fd6262`, Col-7 spine). Depth is expressed through *planes and rules*, never glow.

* **Hero 3D stage:** `.hero` is the camera (`perspective: 1400px`). `.hero__depth` (`preserve-3d`) holds the atmosphere plate at `translateZ(-280px)` (with its protective shade, so copy contrast never shifts) and the projected canvas at `translateZ(-40px)`. The canvas performs true `x, y, z → screen` projection of a wireframe hall and a twisting matte vermilion ribbon through `Web申込 / 来店 / 本契約` to `≈ 2× RETURN`. Fine pointers get ±2.5deg tilt; scroll dollies the camera along Z. Copy stays un-rotated (front layer, counter-parallax only).
* **Services horizontal stage:** ≥1024px with motion allowed, `.hscroll.is-pinned` pins a `100svh` stage and maps vertical scroll to horizontal travel with a short dwell per panel; panels tilt `rotateY(±17deg)`, recede in Z and their photo drifts inversely. The pin only engages when every panel fits (otherwise, and below 1024px or with reduced motion, a native `scroll-snap` carousel with prev/next and `view(inline)` 3D is used). Quick-jump tabs, `← / → / Home / End` and Tab-focus all navigate.
* **Manifesto depth:** outlined `1 : 2×` structural type (back) drifts slower than the `1 → 2×` monument (front) via a named view timeline.
* **Performance Model:** `.gate3d` corridor of 2px-ruled frames in perspective; the vermilion gate slides through Z to the selected conversion point; fine-pointer hover adds a restrained tilt.
* **Market Proof:** two-band data ribbon moving in opposite directions, driven only by scroll (no autoplay, WCAG 2.2.2); bars and data rows "stand up" from `rotateX(34deg)` on entry.
* **Rules:** animate only `transform` / `opacity` / `clip-path`; scroll-driven CSS lives inside `@supports ((animation-timeline: view()) and (animation-range: entry))` with `animation-timeline` / `animation-range` after the `animation` shorthand, plus a light JS fallback; `prefers-reduced-motion: reduce` removes every tilt, parallax and the scroll-jack.
