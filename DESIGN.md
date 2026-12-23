---
name: Jaseena K — Portfolio
direction: "Monochrome" — black and white, poster typography
tokens:
  colors:
    bg: "#070708"
    surface: "#111112"
    elevated: "#18181A"
    line: "#232325"
    line-strong: "#333336"
    ink: "#F5F5F5"
    muted: "#A3A3A8"        # 7.9:1 on bg
    faint: "#5E5E63"        # decorative only, fails AA for text
    accent: "#F5F5F5"       # white signal: fills carry black text (19:1)
    accent-soft: "#D4D4D8"  # soft white for small accent text (13:1 on bg)
    cyan: "#A1A1AA"         # secondary grey; token name kept for compatibility
    success: "#3DDC97"
    danger: "#FF7A85"
    warning: "#FFC45C"
  typography:
    display: Anton 400 (uppercase for display sizes)
    script: Kaushan Script 400 (hero greeting only)
    body: Manrope 400–800
    mono: JetBrains Mono 400
    brand: Poppins 300/600 (preloader wordmark only)
  radius: { xs: 4, sm: 8, md: 12, lg: 20, xl: 28, pill: 999 }
  spacing: { base: 4, gutter: "clamp(1.25rem, 4vw, 3.5rem)", section: "clamp(6rem, 12vw, 11rem)" }
  motion:
    ease-out-expo: "cubic-bezier(0.16, 1, 0.3, 1)"
    ease-in-out-quart: "cubic-bezier(0.76, 0, 0.24, 1)"
---

# DESIGN.md

The design system for Jaseena K’s portfolio. Tokens live in `src/app/globals.css` (`@theme`) and
`src/lib/motion.ts`; this document explains how to use them.

## 1. Visual theme and atmosphere

**"Monochrome."** Black stage, white signal, poster typography (switched from red at the owner's request, to read less "gamer"). The landing page follows the owner’s reference:

- a giant silver **AI ENGINEER** set behind a cut-out portrait (edges feathered, soft glow, no hard rim);
- a white rim light around the figure;
- directly beneath the word, the name section: a brush-script "Hello, I’m" over a large condensed name.

The hero carries one action only, "Explore Projects".

The palette is black, white and greys. The only hues are semantic: form errors are red, "Under development"
is amber and the "currently working" dot is green.

Atmosphere comes from static means only: soft white radial glows, a fixed SVG grain and column guides. None of
these animate.

## 2. Colour palette and roles

| Role | Token | Use |
|---|---|---|
| Canvas | `bg` | Page background |
| Surface ladder | `surface` → `elevated` | Cards, panels, inputs |
| Hairlines | `line`, `line-strong` | Dividers, borders, tracks |
| Text | `ink`, `muted` | Headings and body |
| Signal | `accent` (white) | Primary button fills, active states, borders and glows |
| Signal (small) | `accent-soft` | Small emphasised text, tags |
| Grey | `cyan` (#A1A1AA) | Gradient partner and secondary highlights |

Rules:
- **Primary buttons are white pills with black text.** Anything that sits on a white fill is black, so it
  never disappears.
- **Accent words in headings are white outlines** (`accent-word`: transparent fill, 0.035em white stroke).
  This keeps the emphasis without a colour. Use them on large display type only; small accents (such as the
  logo "K") use `text-muted`.
- Text selection is black on white.

## 3. Typography

| Style | Utility | Spec |
|---|---|---|
| Hero name | — | Anton, `clamp(3.25rem, 6.6vw, 7rem)`, uppercase |
| Giant word | — | Anton, `clamp(11rem, 24.5vw, 27rem)`, `text-gradient-ember` (white fading to grey) |
| Section heading | `text-display-lg` | Anton `clamp(2rem, 3.6vw, 3.25rem)`, uppercase, lh 1 (medium, by owner request) |
| Project title | — | Anton, flagship `clamp(2.2rem, 3.4vw, 3rem)`, others `clamp(1.9rem, 2.9vw, 2.6rem)` |
| Display | `text-display-xl` / `-md` | Anton |
| Title | `text-title` | Manrope 700, `clamp(1.05rem, 1.2vw, 1.2rem)` |
| Lead (sub-heading) / body | `text-lead`, — | Manrope, lead `clamp(1rem, 1.15vw, 1.15rem)` |
| Label | `text-label` | JetBrains Mono 0.75rem, uppercase, tracking 0.08em |
| Accent word | `accent-word` | One word per heading, as a white outline |
| Greeting | `font-script` | Kaushan Script, hero only |

- Only the landing hero uses oversized type. Everything below it stays at the medium scale above.
- Anton is condensed, so it is never given negative tracking and never set in a synthetic bold.
- Long paragraphs (the About intro) use Manrope, not Anton.
- **Preloader wordmark**: "jaseena" in Poppins 600, lowercase, graphite, lit by a travelling white
  light. The light’s position is the real loading progress.

## 4. Components

- **Buttons**: pills, 48px min height. `primary` is a white pill with black text and a soft white glow on hover; `secondary` is a hairline
  on glass; icon controls are 44px round.
- **Label box**: a 2px white left rule, an opaque dark backing and two lines of tracked caps (white, then
  soft white). Used in the hero.
- **Index rail**, **section header**, **tags** and **expandable**: unchanged in structure, recoloured
  through tokens.
- **Project cards**: the three projects sit side by side as cards (3 columns on desktop, 2 on tablet, 1 on
  mobile). Each card has a static illustrative thumbnail, status chip, title, tagline and the first four
  stack tags. The whole card opens a details dialog that morphs from the card with a shared-layout spring.
  It holds the interactive preview, overview, scope, contributions, features, the RAG pipeline (which plays
  once in view) and verified links.
- **Dialog behaviour**: portalled to `<body>` so it sits above the nav. Focus is trapped, Escape closes it,
  and focus returns to the card. The page is locked while it is open, and the dialog scrolls natively
  (`data-lenis-prevent`). Honesty labels ("Under development", the Salonee scope line) stay visible on the
  cards.
- **Illustrative notice**: every mocked product visual carries an "Illustrative preview" pill.

## 5. Layout principles

- **12-column grid** inside `shell` (max 1440px). Compositions are asymmetric.
- **Desktop hero layers**, back to front:

  | Layer | Content |
  |---|---|
  | z0 | Giant word |
  | z10 | Portrait (bottom-anchored, offset right of centre) |
  | z30 | Name block directly under the word (left) with "Explore Projects" beneath it; facts column (right) |

- **Name below the word.** The name block’s top offset is derived from the word’s own geometry (top 13svh,
  height = font-size × 0.82), so the two never overlap at any viewport size.
- **Mobile hero**: the giant word, then the name block, then the portrait, with "Explore Projects" over its
  darkened base.
- Grids declare `grid-cols-1` on mobile and give children `min-w-0`.

## 6. Depth and elevation

There are no structural shadows. Depth comes from the surface ladder, hairlines and a soft white glow. The hero
portrait carries a two-layer `drop-shadow` rim light, and a blurred white radial sits behind the figure.

## 7. Motion

| Pattern | Where | Notes |
|---|---|---|
| Letter rise | Giant word | Letters rise in sequence, after the preloader |
| Curtain reveal | Hero portrait | Clip-path from the bottom, plus a rise; triggered by the preloader, not by scroll |
| Idle float | Hero portrait | CSS `float-bob`, 7s |
| Pointer parallax | Hero | Word −26px, portrait +16px, text +7px (mouse only) |
| Scroll depth | Hero | Word recedes fastest, portrait slowest, then the stage fades |
| Smooth scroll | Whole page | Wheel and trackpad scrolling are native, for zero delay (smoothing at lerp 0.1 and then 0.2 both felt laggy to the owner). Lenis eases wheel and trackpad input. It is driven by the GSAP ticker and synced to ScrollTrigger. Touch keeps native momentum. It is off for reduced motion and paused during the preloader. Same-page links glide over 1s and still update the URL and focus. |
| Masked word reveal | Section headings | Staggered 60ms |
| Scroll reveal | All content below the hero | Fade-up of 40px plus a 4px blur that sharpens (`fadeUp`). Groups stagger their items with `riseIn` (tech-stack rows, cards, contact rows, footer columns). Large visuals rise and scale with `panelIn` (tech map, approach panel). All fire once, as content enters the viewport. |
| Scrubbed progress | Experience, pipeline | GSAP ScrollTrigger, no pinning |
| Magnetic / tilt | CTAs / Contextify preview | Mouse only |

- **Reduced motion.** `MotionConfig reducedMotion="user"`, GSAP `matchMedia`, CSS
  `prefers-reduced-motion`. The portrait float and every CSS loop stop.
- **Pause control.** The ⏸ icon in the nav (`MotionToggle`) sets `html[data-motion="paused"]`. That stops the
  every CSS loop: the portrait float, diagram flows and pulses.
- **Scroll smoothness rules.** No `backdrop-filter` on fixed elements over scrolling content; the nav uses
  a near-opaque tint. Never scale a filtered image on scroll; translate only. Reveals animate transform and
  opacity only. Decorative loops (flows, pulses) pause while the page is scrolling (`html[data-scrolling]`).
  Measured at a steady 60fps with 0% janky frames, even with the CPU slowed 6×.
- **Never put a scroll trigger on a zero-area element** (`scaleX(0)`, `clip-path: inset(100%)`). Trigger
  on an unclipped parent.

## 8. Do’s and don’ts

**Do**
- Keep one outlined accent word per heading.
- Label every illustrative visual as illustrative.
- Use only facts from the CV in the hero (no invented stats like "years of experience").

**Don’t**
- Show skill percentages.
- Put white or light text on a white fill (use black), or use outlines below ~24px.
- Animate width, height or top/left.
- Use `transition: all`.
- Alter the subject in the portrait. The cut-out removes only the background, using Apple Vision on-device
  segmentation. Both the hero and the About portrait use it on themed backdrops (About: near-black, a white
  key light, and the first name set large behind the head). The original photo is kept in `src/assets` and
  `public/images` for Open Graph and structured data.

## 9. Responsive behaviour

| Breakpoint | Behaviour |
|---|---|
| ≥ 1024px | Layered hero, sticky side columns, horizontal pipeline |
| 768–1023px | Stacked hero (word, then name, then portrait), 2-up grids |
| < 768px | Single column, compact CTAs, tech-stack accordion above the map, vertical pipeline, full-screen menu |

- **Tech stack opens on scroll.** All six layers start collapsed. When the list reaches the nav it pins, and each
  half-screen of scrolling opens the next layer and closes the previous one (+ turns to ×); the map highlights it and
  a counter shows "02 / 06". Scrolling back up reverses it; clicking a layer scrolls to its step.
  - *full*: every header stays visible while pinned (desktop, tablets, tall phones).
  - *focus*: on shorter screens only the open layer shows while pinned, so the tallest layer still fits.
  - *manual*: with reduced motion, or a screen too short even for focus, it is a click-to-open accordion.
  Closed panels stay in the DOM but are `inert`.
- **Hero type is height-aware.** The giant word uses `min(21vw, 36svh)` on mobile and
  `min(clamp(9.5rem, 21.5vw, 24rem), 38svh)` on desktop, and starts at `max(13svh, 5rem)`. Landscape phones
  and short laptops therefore keep the name above the fold and the word clear of the nav.
- **Tap targets.** Text links in the footer and contact details have a minimum height of 40–44px.
- Audited at 320×568, 360×740, 414×896, 844×390 (landscape), 768×1024, 1024×768 and 1920×1080: no horizontal
  overflow at any size.


