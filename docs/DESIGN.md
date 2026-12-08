---
name: JASS Swiss Kinetic Editorial (Locomotive-Inspired)
version: 6.0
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
  scale: '12 / 14 / 16 / 20 / 28 / 40 / 64 / 120 px (8 steps, nothing below 12px)'
  display-hero-ja:
    fontFamily: "'Shippori Mincho', serif"
    fontSize: 'clamp(2.75rem, 5.2vw, 4.75rem) desktop / clamp(1.85rem, 7.2vw, 2.5rem) mobile'
    fontWeight: '500'
    lineHeight: '1.22'
  hero-signature-en:
    fontFamily: "'Cormorant Garamond', serif"
    fontStyle: 'italic'
    fontSize: '20px'
  display-section:
    fontFamily: "'Cormorant Garamond', serif"
    fontSize: 'clamp(40px, 6vw, 120px)'
    lineHeight: '1.02'
  display-section-ja:
    fontFamily: "'Shippori Mincho', serif"
    fontSize: 'clamp(28px, 4.6vw, 64px)'
    fontWeight: '500'
  numerals:
    fontFamily: "'Inter', sans-serif"
    fontVariantNumeric: 'tabular-nums lining-nums'
  body-base:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: '16px'
    lineHeight: '1.75'
  label-meta:
    fontFamily: "'Inter', 'Noto Sans JP', sans-serif"
    fontSize: '12px'
    fontWeight: '500'
    letterSpacing: '0.04em'
  header:
    wordmark: '20px / 600'
    links: '14px / 500 (nav, JASSNET ログイン ↗, Contact, Menu)'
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

## 7. v3 Definitive Layer (supersedes v2)

v3 keeps the Swiss grammar (0px radius, 2px rules, `#141416` / `#fafafc` / `#fd6262`) and replaces every v2 tilt with flat, sharp type and frames. Sections 3–4 above describe the v1 baseline; where they differ, **this section wins**.

### 7.1 Type & hierarchy
* **8-step scale only:** `12 / 14 / 16 / 20 / 28 / 40 / 64 / 120px` (CSS tokens `--t-12` … `--t-120`; fluid clamps only between neighbouring steps). Nothing below 12px anywhere (verified).
* **Hero:** the Japanese value proposition is the protagonist — `Shippori Mincho 500`, `clamp(2.75rem, 5.2vw, 4.75rem)` (mobile `clamp(1.85rem, 7.2vw, 2.5rem)`). `Your Sales Growth Partner.` is a 20px Cormorant italic signature above it. The business list (`.hero__intro`) is gone.
* **Header:** wordmark `JASS, inc.` 20px/600 leads; nav, `JASSNET ログイン ↗` (`https://asp.jass-inc.com/`), `Contact` and `Menu` are 14px.
* **Numerals:** every figure (`.num`, `.merit__idx`, market values, ratio, tabs) is Inter with `tabular-nums lining-nums` — no Cormorant old-style "o1".

### 7.2 Copy roles (one message, one place)
| Section | Role | Key copy |
| --- | --- | --- |
| Hero | Promise | 「広告費は、成果が出てから払う。」 / 「かけた広告費の約2倍の売上リターンを目標に、成果地点から1社ずつ設計します。」 / CTA `成果地点を相談する →` |
| 02 Why | Dilemma & philosophy | 「伸びている会社ほど、広告費が足りない。」 Q1/Q2 → 「先に払う広告から、成果に払う広告へ。」 → 1 : 約2×（目標）→ 「成果地点も、広告費も、最初に決めきらなくていい。走りながら、1社ごとに組み替えていく。」 |
| 03 Services | Value + short spec | lead 1–2 sentences + 2–3 facts per business; no 後払い / 2倍 / 55% repeats |
| 04 Model | Home of 後払い & 成果地点 | 「成果の定義は、運用しながら磨ける。」 + 4 benefit headlines |
| 05 Market | Home of every figure | each official number appears exactly once |
| 07 Contact | Ask | 「増やしたいのは、申し込みですか。来店ですか。」 |

Removed: 「無料相談」, 「売上に直結した成果にのみ」, 「日々の暮らしに寄り添う」, `Partners & Cases — Coming soon...`, UI-instruction lead text, the red `How this form works` box (replaced by a calm 1–2 line note under the buttons). 「約2倍」 is always paired with 「目標」.

### 7.3 Motion system
1. **Intro "1 → 2× Vermilion Aperture" (0.9s):** inline `<head>` CSS + script; first visit per session only (`sessionStorage`), off under `prefers-reduced-motion`, skipped by pointer / key / wheel / touch / scroll, `pointer-events: none`, CSS self-destructs at 1.25s. A small (28px) `1` turns into a vermilion `2×` as a `#fd6262` line flashes across, then two curtains open from that line with `clip-path: inset()`. The hero H1 is painted underneath from the first frame (`opacity: 1`, no transform) and is the LCP element.
2. **Hero WebGL2 shader (raw, zero dependencies):** fragment-shader raymarching of an obsidian architectural hall with a floating frosted-glass / obsidian prism; one vermilion beam enters and leaves as **two** amplified beams (1 → 2). Fresnel rim light, frosted transmission, polished-floor reflection, caustic pools, film grain, filmic tonemap. Pointer moves only the light source and refraction spread; scroll dollies the camera into the light. Starts after `load` + idle, cross-fades over the `hero-atmosphere.webp` poster, DPR ≤ 1.5 with adaptive resolution, pauses off-screen / hidden tab, falls back to the poster on no-WebGL2, context loss or reduced motion. No text or diagrams in the scene.
3. **Services — flat horizontal stage:** cards, 2px rules and text are never rotated or scaled. ≥1024px (min-height 640px, motion OK, content fits) → sticky pinned horizontal slide; otherwise native scroll-snap carousel. Depth = the photo drifting against the travel inside its fixed frame + a `clip-path` opening on change + a **vermilion light line** that runs along the cards' top edge across the boundary into the next business (and draws the active card's top rule). Tabs `01 JASSNET / 02 JASS Palette / 03 Digital Marketing / 04 Commerce` (short names below 1280px; never ellipsised). Mobile card order: name → facts → image; panel numbers appear only in the tabs.
4. **Model — conversion ladder (DOM/CSS, no canvas):** five aligned columns 表示 → クリック → Web申込 → 来店 → 本契約 with conceptual bar heights. The chosen gate (radios, or clicking a column) turns its bar vermilion, greys the columns before it (¥0) and hatches the ones after it (対象外). The 成果地点 marker and the JASSNET lane's `¥ 後払い` cell slide on the same `--gi` column axis; the 先行投資型 lane stays one solid bar. Motion is CSS transitions only.
5. **Manifesto 1 : 2× bars:** extruded (front / top / end faces) ink and vermilion bars grow in an exact 1 : 2 ratio via `animation-timeline` (`@supports ((animation-timeline: view()) and (animation-range: entry))`) with a light JS fallback.

Removed in v3: the 2D canvas wireframe hall / ribbon / labels / particles in the hero, Services `rotateY(±17deg)` cover-flow, `.gate3d` CSS corridor, Market `rotateX(34deg)` stand-up, the two-band data ribbon.

### 7.4 Verification (headless Chrome, 1440 / 768 / 390 × normal + reduced motion)
Horizontal overflow 0px · console errors 0 · images 5/5 · WebGL2 shader compiled & rendering with 0 errors (poster-only under reduced motion) · min font 12px · contrast AA (0 failures) · intro plays once, skips on key press, absent on second visit · LCP = hero copy · Services tabs never clipped, card transforms `none` · funnel drag → 本契約 and click → 来店 update radios and lanes.

## 8. v4 Hero Layer — "Branching Sculpture Field" (supersedes the 7.3 hero shader only)

Everything outside the hero (header, 0.9s intro, copy, type, Services hscroll, Model funnel, fact rules) is unchanged from v3.

- **Stack**: Three.js r187, local ES modules in `js/vendor/` (`three.module.js` + `three.core.js`, `RoomEnvironment.js`, `RoundedBoxGeometry.js`) via `<script type="importmap">`. `js/hero3d.js` is a small module that `import()`s Three.js only after `load` + `requestIdleCallback` (LCP stays the H1; the raw WebGL2 prism shader was removed from `main.js`).
- **Modules (PC 22 / tablet 18 / SP 13)**: chamfered `RoundedBoxGeometry` kit merged per body — 3-axis cross connector (+ inlaid hub), flat chamfered cross (+ centre button), **Y-branch 1 → 2** (+ stem ring), lathe-turned chamfered cylinder connector with a precise central groove (+ inlay ring). Three hero-scale pieces (×1.4–1.6) push off the frame edges.
- **PBR (`MeshPhysicalMaterial`)**: obsidian `#141416` gloss / `#1c1e24` satin (`clearcoat 1.0 / 0.1`) ≈45% · chalk ceramic `#f2f3f7` / `#d6d9e0` (`roughness 0.18, clearcoat 0.85`) ≈30% · vermilion `#fd6262` / `#e84646` (`roughness 0.14, clearcoat 1.0`) ≈25%. Accent inlays cross families (vermilion on obsidian, obsidian on chalk, chalk on vermilion).
- **Studio light**: `PMREMGenerator` + `RoomEnvironment` softbox reflections, warm key with soft shadows (r187 removed `PCFSoftShadowMap` — it now warns and falls back — so the equivalent `PCFShadowMap` + `shadow.radius = 5` Vogel-disk PCF is used), vermilion rim + warm back rim, cool hemisphere fill, `ACESFilmicToneMapping` (exposure 0.98), fog only behind the cluster.
- **Physics (fixed 120 Hz)**: anisotropic spring toward the attractor, sphere–sphere collision (positional correction + restitution 0.32 impulse + tangential slip → spin), linear/angular damping toward a slow idle spin, gentle float noise. The copy block is a soft no-go zone (bodies are pushed right/up out of it).
- **Interaction**: pointer / touch = force repulsor (sphere swept along the view ray, so every depth layer reacts) + a vermilion point-light glow that follows it; click / tap (not on links) = shockwave pulse that blooms the field and lets it regather; scroll = camera dolly-in + orbit.
- **Composition**: PC attractor at NDC ≈ (+0.19, +0.12) → world `x ≈ +1.4` (centre-right); SP/tablet portrait at top-centre (NDC y ≈ +0.44). Shade: header veil ≥ 0.84 under the 60px bar, bottom-up + left-in gradients + a soft ellipse behind the copy; SP adds a scrim that travels with `.hero__body`.
- **Budget**: DPR cap 1.75 (PC) / 1.5 (SP, coarse pointer), adaptive DPR scale down to 0.6× when frames exceed 24ms, shadow map 2048 / 1024.
- **Lifecycle**: poster `assets/hero-atmosphere.webp` → cross-fade on first frame (`.is-gl-live`). `.hero { content-visibility: auto; contain-intrinsic-size: auto 100vw auto 100svh }` + `contentvisibilityautostatechange`, `IntersectionObserver` fallback and `visibilitychange` stop physics + rendering completely off-screen. Reduced motion: field settled offline (1,100 steps) and one composed still frame rendered, no loop. No WebGL2: poster only.

### 8.1 Verification (headless Chrome 158, GPU, 1440 / 768 / 390 × normal + reduced motion)
Console errors 0 · warnings 0 · horizontal overflow 0px · 60fps · pointer sweep moves bodies 0.40–0.95 avg (max 1.0–3.3) vs 0.07–0.09 drift without input · click pulse 1.2–1.5 avg displacement · loop stops off-screen (0 frames) and resumes on return · real-pixel contrast (copy hidden, 98th-percentile bg pixel) 0 AA failures · worst case with a pure-white backdrop behind every glyph still AA (min 5.81:1 body copy, 3.73:1 H1 large text, ≥11.5:1 header) · LCP = H1 (`.hero__line`, ~1.0s) before Three.js is requested (~1.55s, after `load`) · no-WebGL2 → poster only, 0 errors · Services pinned hscroll (≥1024) and Model funnel radios unchanged. Previews: `preview/hero-1440.png`, `preview/hero-390.png`.

## 9. v6 "Concrete Performance Agency" Layer (current — supersedes the hero, Services visuals, Manifesto visual, Company visual and form behaviour above)

Direction: less abstract, more like an ad agency. Each visual now shows the actual product, flow or operation. No photography is left on the page (the unused images in `assets/` stay in place). Type, colour, grid, header, Services slider/tabs, the Model funnel and the facts are unchanged.

- **Hero: 3D conversion-flow stage** (`js/hero3d.js`, Three.js r187 local via importmap)
  - Four `CanvasTexture` plates, 1024×1320, drawn with `MeshBasicMaterial` (`toneMapped:false`):
    - STEP 01 MEDIA & SNS
    - STEP 02 LP & WEB申込
    - STEP 03 VISIT / 来店
    - STEP 04 CONTRACT / 本契約
  - Each plate is a small UI drawing: post card, LP form, booking calendar, contract check.
  - The selected conversion point gets:
    - lift in Z, then turns to face front at ×1.08
    - a `#fd6262` lock-on frame and converging corner brackets
    - the label 「ここが成果地点（1件ごとに後払い）」
    - an impact ring
  - Earlier steps carry a calm dark badge 「広告費 ¥0（通過のみ）」. Later steps recede.
  - A vermilion light path (`TubeGeometry` + `setDrawRange`) is drawn from STEP 01 and lands on the selected step, with traffic pulses.
  - The stage is fitted to `[data-hero-zone]` (iterative projected-bounds fit + `setViewOffset`).
  - Layout: PC has the stage on the right, the copy at lower left, and the console at lower right. SP stacks stage → console → copy.
- **Hero console** (`.hero__console`): Conversion Point 成果地点を選ぶ
  - Radios `name="hero-gate"`: Web申込 / 来店 / 本契約.
  - The `aria-live` readout states the selected point and that earlier steps cost ¥0.
  - Clicking or tapping a plate (≤10px movement, not on UI) selects through the same radios.
  - Wiring: `main.js` sets `.hero[data-gate]` and dispatches `jass:herogate`, which `hero3d.js` listens for.
- **Hero poster** (replaces the studio-architecture photo): an HTML/CSS version of the same four-plate flow (`.pflow`, `.pcard`).
  - Driven by `.hero[data-gate]` (gate frame, pass badges, `--run` path length).
  - Cross-fades to the 3D on the first frame (`.is-gl-live`).
  - Stays as-is with no WebGL2. With reduced motion, one still frame is rendered.
- **Hero lifecycle** (kept from earlier versions):
  - Visibility flags (`content-visibility`, IntersectionObserver, `visibilitychange`); the loop stops off-screen.
  - `RoomEnvironment` is disposed after PMREM.
  - Context lost/restore handling.
  - DPR cap 1.75 / 1.5 with adaptive scaling.
- **Services UI mocks** (replace the four photos): live HTML/CSS inside the 4:3 frame with the 2px border (`role="img"` + `aria-label`, app bar tagged 「UIイメージ」).
  - JASSNET ASP console: advertiser → JASSNET → affiliate flow, conversion-point chips, 01–04 steps, results table. 「200万サイト／500万人」 is explicitly labelled as ASP-market figures.
  - Palette SNS view: #PR post, post → follower → review wave, tracking.
  - Digital LP: tracking-tag strip, booking calendar and slots, HOT PEPPER BEAUTY sync (prevents double booking).
  - Commerce: EC product list (femcare) + advisory areas A/B/C.
  - Fitting: `.panel__frame { container-type: size }` with `cqi`/`cqh`. Compact (`max-width:459px`) hides `.mock__x`. Short (`max-height:469px`) hides `.mock__tall`. The ASP step strip needs ≥580px height. Text is never below 12px.
  - On mobile the mock comes before the body text (`grid-template-areas: "fig" "body"`).
- **Manifesto diagram** (`figure.phase`, replaces the growth photo): Phase 1 (Web申込 as the conversion point) → 実データを見て見直し → Phase 2 (来店/本契約, unit price re-set on a slider track).
  - Captioned as an illustration: conversion points and unit prices are designed per company.
  - At ≥1200px the diagram takes cols 1–8 and the statement cols 8–13.
- **Company locations** (`.hq`, replaces the architecture photo and its caption): 株式会社JASS wordmark + *Your Sales Growth Partner.*
  - Locations (02): 01 Tokyo HQ 恵比寿 / 02 Osaka 江之子島, shown as coordinate-style rows linked TYO ··· OSA.
- **Contact form**:
  - `data-endpoint=""` is empty by default, so the form stays honest: a mailer draft (labelled as not yet sent), one-click copy, and a phone link (050-1721-5801).
  - When an endpoint is set: `fetch` POST with JSON and a 15s timeout, with the button disabled while sending.
    - HTTP 2xx: 「送信が完了しました」, then `form.reset()`.
    - Anything else: an error with the status code plus the copy/phone fallbacks.
  - A completion message is never shown without a 2xx response.

### 9.1 Verification (headless Chrome, GPU/D3D11, 1440 / 768 / 390 × normal + reduced motion)
- **All six runs:**
  - Console errors 0, horizontal overflow 0, minimum font 12px, AA contrast failures 0, service mocks clipped 0 (in the pinned hscroll state as well).
  - Hero:
    - Switching to 来店 lifts STEP 03 to the highest Z (lockT and pathT reach 1, readout updated).
    - A direct 3D click on STEP 04 selects 本契約.
    - Reduced motion runs in `still` mode.
- **Form:** endpoint 200 shows completion, 500 shows an error and no completion, an empty endpoint gives the mailer draft notice.
- **No WebGL2:** the poster follows the gate.
- **Previews:** `preview/hero-1440.png`, `hero-visit-1440.png`, `hero-390.png`, `manifesto-1440.png`, `services-panel-1440.png`, `services-390.png`, `company-1440.png`.
