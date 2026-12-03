---
name: Axe Shaper
description: A dark studio for imagining and designing electric guitars and basses in 2D and 3D, backed by true-scale geometry.
colors:
  bg-primary: "#0f1117"
  bg-secondary: "#161922"
  bg-tertiary: "#1e2230"
  bg-hover: "#282d3f"
  void-deep: "#05060a"
  panel-bg: "rgba(22, 25, 34, 0.85)"
  panel-border: "rgba(255, 255, 255, 0.08)"
  text-primary: "#f0f4f8"
  text-secondary: "#94a3b8"
  text-muted: "#64748b"
  text-on-image: "#b8c4d3"
  text-on-image-muted: "#a3b0c2"
  accent-gold: "#d1a53d"
  accent-blue: "#38bdf8"
  accent-green: "#10b981"
  accent-red: "#ef4444"
  accent-purple: "#a855f7"
  route-front-screen: "#5eead4"
  route-front-print: "#ccfbf1"
  route-back-screen: "#d8b4fe"
  route-back-print: "#f3e8ff"
  route-neck-screen: "#cbd5e1"
  route-neck-print: "#e5e7eb"
  route-bridge-screen: "#7dd3fc"
  paper-plan: "#f5f3eb"
  paper-screen: "#eeece4"
typography:
  marketing-display:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(3rem, 5.4vw, 5.6rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  marketing-headline:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2rem, 3.4vw, 3.2rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  marketing-step:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.5rem, 2.5vw, 2.35rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.032em"
  title:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 600
    letterSpacing: "0.05em"
    fontFeature: "uppercase"
  mono:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "0.78rem"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "30px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "linear-gradient(135deg, #2563eb, #1d4ed8)"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "linear-gradient(135deg, #1d4ed8, #1e40af)"
  button-accent:
    backgroundColor: "linear-gradient(135deg, #059669, #047857)"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-accent-hover:
    backgroundColor: "linear-gradient(135deg, #047857, #065f46)"
  button-ghost:
    backgroundColor: "{colors.bg-tertiary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-ghost-hover:
    backgroundColor: "{colors.bg-hover}"
  button-marketing:
    backgroundColor: "{colors.text-primary}"
    textColor: "{colors.bg-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-marketing-secondary:
    backgroundColor: "{colors.bg-tertiary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-marketing-secondary-hover:
    backgroundColor: "{colors.bg-hover}"
  button-marketing-glass:
    backgroundColor: "rgba(10, 12, 18, 0.5)"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-marketing-glass-hover:
    backgroundColor: "rgba(10, 12, 18, 0.7)"
  button-marketing-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-marketing-quiet-hover:
    backgroundColor: "rgba(255, 255, 255, 0.04)"
---

# Design System: Axe Shaper

## Overview

**Creative North Star: "The Luthier's Night Bench"**

Axe Shaper reads like a workshop after hours: a dark room, one warm
antique-gold work-light, and precision instruments laid out on dark glass.
The chrome around the canvas is quiet on purpose — near-black slate panels,
hairline borders, no ornament — so the only thing asking for attention is the
gold accent marking whatever is *currently live*: the active tab, the
selected template, a locked anchor. The mood is precise, quiet, and
technical, closer to a well-made measuring tool than a creative app; it
should never read as playful or as generic SaaS chrome.

**Key Characteristics:**
- Near-black navy-slate surfaces (`#0f1117` → `#282d3f`) with a single warm
  antique-gold accent (`#d1a53d`) reserved for "this is active/current/locked."
  A cooler sky-blue and emerald green carry secondary, purpose-specific
  signals (focus/info, save/confirm) rather than competing for the same
  attention gold owns.
- Flat, bordered structural chrome; floating overlays get glass treatment.
  See the Floating Glass Rule in Elevation & Depth.
- JetBrains Mono for every physical/numeric readout (zoom %, scale bar,
  coordinates), Inter for everything else — the split makes measurement text
  visually distinct from UI copy at a glance.
- Tactile, confident controls: buttons read as solid and clickable, sized for
  a tool used for long sessions.
- Public surfaces are built from real product output only: a 3D render from
  the app's own viewer, the live viewer itself, shipping iPad screenshots, and
  the true-scale plan of the same custom guitar, drawn on the dark bench in the
  editor's own construction colours. Paper belongs only to the real printable
  plan, never as ambient decoration.
- The split guitar/axe mark is the recognizable brand signature: simplified at
  chrome scale, materially textured when it has enough room to read.

## Colors

Dark navy-slate neutrals dominate; color is spent narrowly and each hue has
exactly one job.

### Primary
- **Antique Gold** (`#d1a53d`): the "this is active" signal — active sidebar
  tab, selected template card, locked anchor point, the brand badge, the
  neck-pocket joint line on canvas. On the public plan reveal it is spent
  exactly once: the saddle line and its callout. Never decorative.

### Secondary
- **Sky Blue** (`#38bdf8`): focus and information — input focus rings, the
  primary save/confirm button gradient (`#2563eb`→`#1d4ed8`), selected Bezier
  nodes/handles, the centerline axis on canvas, and the public keyboard focus
  outline.
- **Bridge Sky** (`#7dd3fc`): a drawing colour, not an interface signal — the
  bridge rout in plan linework on a dark ground. Paler than Sky Blue so a drawn
  bridge never reads as a focused or selected control.
- **Emerald Green** (`#10b981`): the save/confirm action — the header's Save
  button gradient (`#059669`→`#047857`), default (unselected) Bezier handles.
- **Signal Red** (`#ef4444`): destructive actions only — delete buttons on
  saved templates and layer shapes. The deep figured crimson inside the brand
  mark is identity artwork, not an additional interface status color.

### Tertiary
- **Violet Purple** (`#a855f7`, canvas-drawn variant `#9333ea`): a rare
  overlay color for the live bridge/neck hardware preview outline. Not a
  fourth primary action color — it appears in exactly one place.

### Neutral
- **Void** (`#0f1117`): app background, public page ground, canvas backdrop
  (`#0b0c10` on the canvas itself, slightly darker still).
- **Deep Void** (`#05060a`): the ground a full-bleed render is masked into,
  and the colour of the scrims that keep nav and copy legible over it. It sits
  one step below Void so the render's own black space reads as continuous with
  the page.
- **Slate** (`#161922`): header, sidebar, inspector — the docked structural
  panels.
- **Slate Raised** (`#1e2230`): cards and inputs sitting on top of slate
  (`.panel-section`, `.form-input`, `.btn`).
- **Slate Hover** (`#282d3f`): hover state for raised surfaces.
- **Hairline Border** (`rgba(255,255,255,0.08)`): the only border color in
  the system (`--panel-border`) — see the Don't about `--border-color` below.
- **Fog / Ash / Slate Text** (`#f0f4f8` / `#94a3b8` / `#64748b`): primary,
  secondary, and muted text, in that order of emphasis.
- **Lit Ash / Lit Slate** (`#b8c4d3` / `#a3b0c2`): secondary and tertiary text
  set directly over a render or photograph (hero lede, hero note, render
  caption, the viewer-load error). Plain Ash sinks into the image's mid-tones;
  these are one step brighter and only for text over imagery, never on a flat
  slate ground.
- **Plan Paper / Screen Paper** (`#f5f3eb` / `#eeece4`): the printable artifact
  and its native-device preview. These warm near-whites belong only to a real
  output or work surface; they are not alternate page backgrounds.

### Named Rules
**The Gold Is Truth Rule.** The antique-gold accent always means "this is the
current, active, or locked one." It is never used for a button that isn't the
active state of a toggle, never for decoration. Its rarity across an
otherwise near-monochrome UI is what makes it legible at a glance.

**The One Gold Line Rule.** On a public page gold is spent once, on the single
fact the geometry decides: the saddle line the scale length places, and its
callout. No gold CTA, headline, rule, glow or second callout.

**The One Drawing Rule.** A plan drawn anywhere in Axe Shaper, editor canvas or
public page, uses one construction palette per ground. A public drawing that
picks its own lavender or slate is a second drawing of the same guitar.

## Typography

**Body/UI Font:** Inter (with system-ui, -apple-system, sans-serif)
**Label/Mono Font:** JetBrains Mono (physical readouts only)

**Character:** A plain, technical grotesque doing all the talking — no
display face, no decorative headline type. Precision comes from restraint
and the mono/sans split, not from typographic flourish.

### Hierarchy
- **Marketing Display** (700, `clamp(3rem, 5.4vw, 5.6rem)`, 0.98, -0.04em):
  the public hero statement only. It keeps the same technical sans voice
  but uses physical scale rather than introducing a decorative display face.
  A two-tone line is allowed: the setup in fog at 66% (`rgba(240,244,248,0.66)`)
  and the payoff in full fog. Over imagery it carries a soft dark text-shadow
  (`0 2px 28px rgba(5,6,10,0.55)`) for legibility, not glow.
- **Marketing Headline** (700, `clamp(2rem, 3.4vw, 3.2rem)`, 1.08, -0.035em):
  public section headings, max `16ch`, balanced wrap.
- **Marketing Step** (700, `clamp(1.5rem, 2.5vw, 2.35rem)`, 1.08, -0.032em):
  the scroll-sequence captions, max `17ch`; `1.35rem` when stacked.
- **Title** (700, 1.15rem, -0.02em): the "Axe Shaper" brand wordmark — the
  only place this weight/size combination appears.
- **Section Label** (600, 0.85rem, 0.05em, uppercase): panel section
  headings (`.section-title`), form labels.
- **Body** (400–500, 0.78–0.9rem): panel copy, template names, modal text.
  Public ledes run larger (`clamp(0.98rem, 1.3vw, 1.12rem)`, 1.65, max `46–48ch`).
- **Small Label** (600–800, 0.7–0.78rem, often uppercase): badges (`2D
  Luthier`), category tags, calibration units.
- **Numeric/Mono** (400–500, 0.68–0.8rem, JetBrains Mono): zoom percentage,
  scale-bar text, plan callout values, the render's spec line, file sizes —
  anything that states a physical quantity.

### Named Rules
**The Mono-Means-Measured Rule.** If a piece of text states a physical
quantity the user could act on with a ruler or a router, it is set in
JetBrains Mono. Everything else — labels, copy, names — is Inter.

## Layout

A fixed three-column CSS grid, not a fluid app shell: `56px` header row over
`320px` sidebar / flexible canvas / `300px` inspector columns
(`grid-template-columns: 320px 1fr 300px`). This is a professional-tool
layout, not a responsive marketing page — it assumes a desktop viewport wide
enough to show all three columns at once, and no breakpoint currently
collapses it. Panel interiors run a `16px` padding rhythm
(`.sidebar-content`, `.app-inspector`), with `12–14px` for nested cards
(`.panel-section`) and `20px` for the header's horizontal padding. Floating
overlays center themselves independently of the grid (calibration card:
top-centered; canvas toolbar: bottom-centered).

Public pages use a separate responsive composition: a `1240px` maximum outer
rail for navigation, hero copy and the plan reveal, narrowing to `1120px` for
reading sections. The home page's first viewport is full-bleed: the render
fills the stage (`min-height: max(660px, min(100svh, 1040px))`) on Deep Void,
masked to transparency toward its right, top and bottom edges rather than
framed; the nav lies over it; the copy column (`min(540px, 38vw)`) sits at the
right rail in the dark space the render leaves; the render's caption sits at
the left rail near the bottom. Below `980px` the stage stacks render, caption,
copy, and below `700px` all public flows become a single column. The public
site changes the page layout, never the editor grid.

The plan reveal is a tall section (`330vh`; `300vh` stacked) whose inner stage
pins at `100svh` while scroll drives it: captions on the left (`0.82fr`), the
drawing on the right (`1.18fr`), shifting to `0.7fr / 1.3fr` at `1200px` and
to drawing-over-caption at `980px`, where only the current caption is shown.
With reduced motion it is an ordinary section: the finished drawing, every
caption at full emphasis, no pin.

Public section rhythm is one token, `--section-pad`
(`clamp(76px, 7.5vw, 112px)`), applied top and bottom to every public section.
Hand-tuned per-section padding drifted to 150/150, 20/150, 80/170 and left a
full screen of nothing between the proof strip and the next heading; a single
step keeps the scroll cadence even.

## Elevation & Depth

Hybrid, split by **docking**, not by z-order or by what's underneath.
Anything docked to a layout edge — header, sidebar, inspector — stays flat: a
`1px` hairline border (`--panel-border`) and nothing else, no shadow, no
blur. Anything floating free of the grid — the canvas toolbar, the
calibration card, modals — gets glass treatment: `var(--panel-bg)` at 85%
opacity, `backdrop-filter: blur(12px)`, and `--shadow-lg`
(`0 10px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.5)`).
On public pages, the iPad mockup is a literal object on the bench and may cast
a deeper directional shadow (`0 35px 65px -25px rgba(0,0,0,0.85)`); a 3D render
is never framed or shadowed but masked into the void, so the instrument
appears to float in the page's own darkness. Surrounding marketing sections
remain flat and separated by hairlines. The one public control that floats
over imagery, the glass CTA, takes a lighter blur (`10px`) and no shadow.

### Shadow Vocabulary
- **`--shadow-lg`** (`0 10px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.5)`):
  the only shadow token; used exclusively on floating/undocked surfaces.

### Named Rules
**The Floating Glass Rule.** Blur and shadow are reserved for elements that
float free of the layout's edges — toolbars, calibration cards, modals, and a
public control set directly over a render. Anything docked to a grid edge
(header, sidebar, inspector) stays flat with a border only, regardless of
whether it happens to sit visually over the canvas.

## Shapes

Two radius families. Structural UI (buttons, inputs, small badges) uses the
small end of the scale (`--radius-sm`, 6px). Cards, panels, and modals use
the medium step (`--radius-md`, 10px); nothing in the app currently reaches
for `--radius-lg` (14px) as a container radius. The one deliberate exception
is the floating canvas toolbar, which breaks the scale entirely with a full
`30px` pill — floating controls read as a distinct, movable object rather
than a docked panel.

### Named Rules
**The Toolbar Pill Rule.** The bottom-centered canvas toolbar is the one
element allowed a full pill radius; every other **interface container** uses
the sm/md radius scale. A second pill-shaped control surface anywhere else
would read as a second toolbar. Literal depicted hardware is exempt: the iPad
mockup follows the device silhouette rather than the UI container scale.

## Components

### Buttons
- **Shape:** 6px radius (`--radius-sm`), 1px border in `--panel-border`.
- **Default (`.btn`):** `--bg-tertiary` background, `--text-primary` text —
  the tactile, neutral base every other variant builds on.
- **Primary (`.btn-primary`):** blue gradient (`#2563eb`→`#1d4ed8`), white
  text, 600 weight — used for the active state of a segmented toggle (unit
  switch, orientation switch), not for a standalone CTA.
- **Accent (`.btn-accent`):** green gradient (`#059669`→`#047857`) — reserved
  for the header's Save action; the only green button in the app.
- **Hover:** background steps one tone lighter (`--bg-hover`, or the darker
  half of the variant's own gradient); border brightens to `rgba(255,255,255,0.2)`.
- **Small (`.btn-sm`):** `5px 10px` padding, `0.78rem` — the default size for
  icon-plus-label toolbar buttons.
- **Disabled:** `opacity: 0.4`, cursor `not-allowed`; no color change.

### Marketing CTA
All public actions share one shape: `44px` minimum height, `10px 16px`
padding, 6px radius, Inter 650 at `0.86rem`, a lucide icon at `17px`.
- **Primary:** fog-white fill on the dark bench with void text. Public
  conversion uses contrast, not a new accent color. One per view.
- **Secondary:** raised slate with the shared hairline border; the
  take-away action (download) when it sits on a flat ground.
- **Glass:** for a control set over a render: translucent void
  (`rgba(10,12,18,0.5)`), a brighter `rgba(255,255,255,0.24)` border that
  reaches `0.42` on hover, `10px` backdrop blur. Only over imagery; on a flat
  ground it would be a slower-loading Secondary.
- **Quiet:** transparent fill with the hairline border, hover tint
  `rgba(255,255,255,0.04)` — the lesser of two actions beside a Secondary.
- **Detail:** a measured detail inside the button (`40 KB .axe.svg`) is mono
  `0.68rem` in Ash.
- **Busy:** a button that loads something heavy (the 3D viewer) sets
  `aria-busy`, drops to 80% opacity and stops lifting.
- **Hover / Focus:** a one-pixel lift on hover and the shared sky-blue keyboard
  focus outline (`2px`, `3px` offset).

### Render Caption
A render on a public page carries its own caption, set at the rail beside the
image rather than over the instrument: the design's name in fog 600, its spec
line in mono `0.68rem` (wrapping only at the `·` separators, never inside a
measurement), and a provenance line saying which Axe Shaper output made it.
Caption text over imagery uses Lit Slate.

### Cards / Containers
- **Corner Style:** `--radius-md` (10px).
- **Background:** `--bg-tertiary` on a `--bg-secondary` panel (one tone up
  from the surface it sits on).
- **Border:** `1px solid --panel-border`; template/list cards swap this for
  `1px solid --accent-gold` plus a faint gold tint background
  (`rgba(209,165,61,0.12)`) when selected.
- **Shadow:** none — see Elevation & Depth; cards are docked-panel content,
  not floating.

### Inputs / Fields
- **Style:** `--bg-primary` background (one tone *darker* than its
  surrounding panel, reading as an inset well), `1px --panel-border`,
  `--radius-sm`.
- **Focus:** border shifts to `--accent-blue`; no glow or outline ring.

### Brand Mark
- **Chrome scale:** use the transparent simplified mark at `24–28px` beside the
  Axe Shaper name. Never place the opaque gray-backed small source asset there.
- **Feature scale:** the textured transparent mark may reach `140–220px` when
  bridging a digital artifact and a physical workshop image. Centre it on the
  seam where the two images overlap; parked on one of them it stops bridging
  anything and reads as a sticker.
- **Wordmark:** keep “Axe Shaper” as accessible HTML text. The supplied metallic
  text image has an opaque gray field and is not the primary web wordmark.

### Navigation (Sidebar Tabs)
- **Style:** flex row of equal-width tabs, `0.75rem` label, `--text-muted` at
  rest, 2px bottom border transparent.
- **Active:** text and bottom border both switch to `--accent-gold`, with a
  faint gold-tinted background (`rgba(209,165,61,0.05)`) — the same gold
  language as the active-template card.
- **Structure:** `Body`, `Hardware`, `Layers`, `Guide`. Body groups physical
  construction, plan visibility and outline editing; Hardware groups neck, bridge
  and pickups; Layers groups editable body layers with canvas visibility and
  snapping; Guide contains reference-image calibration and transforms.
- **Appearance placement:** the Body tab retains the `Body Fill` slider under
  Plan visibility for tracing. Body materials and finishes live in Instrument
  Appearance, with no finish chooser in the sidebar.
- **Document actions:** choosing a blueprint is not a tool tab because it
  replaces settings across several groups. Keep it in the header's
  `Blueprint…` chooser, alongside New, Open, Save and other document actions.

### Modals
- **Backdrop:** `rgba(0,0,0,0.75)` with `blur(4px)`.
- **Panel:** `--bg-secondary`, `--radius-md`, `0 20px 40px rgba(0,0,0,0.5)`
  shadow — a heavier shadow than `--shadow-lg`, appropriate to a modal being
  the topmost floating layer in the app.
- **Footer:** one tone up (`--bg-tertiary`) to separate actions from body
  copy.
- **Instrument Appearance:** a compact tool form with Body first and Neck &
  headstock second, grouped by fieldset legends and the existing hairline
  border. Body offers mahogany, flame maple and swamp ash, then natural/clear,
  single-color, two-color or three-color sunburst finishes. Native color inputs
  and a finish-opacity slider appear only for colored finishes; sunburst
  opacity affects the inner colors while the outer edge stays opaque. Keep
  the existing form tokens and neck controls. These project appearance settings
  affect the 3D preview, not the printable plan.
- **Appearance layout:** paired fields use two columns with a `14px` gap,
  stacking into one column at `480px` and below; color fields wrap at the same
  breakpoint. The modal scrolls within the viewport.

### Viewer Layer
The live 3D viewer opened from a public page is a full-screen native
`<dialog>`, not a card: the viewer owns drag and wheel, so it gets the whole
viewport and page scroll is locked behind it. A single flat bar on Void
(`56px`, hairline bottom border) names what is loaded with its spec in Ash and
carries the exits as raised-slate buttons (`40px` high, `44px` minimum width);
the iframe fills the rest. Backdrop `rgba(5,6,10,0.8)`. It arrives with a
`420ms` fade-and-settle from `0.985` scale, removed under reduced motion.

### Canvas Workspace (signature component)
The Bezier editing surface is the product, and it has its own deliberate
color language, independent of the chrome palette above:
- **Anchor points:** `#2563eb` blue by default with a white stroke; antique
  gold (`--accent-gold`) when locked; cyan-blue (`--accent-blue`) when
  selected.
- **Bezier handles:** emerald (`--accent-green`) by default, cyan-blue when
  selected, connected to their anchor by a thin dashed line.
- **Centerline axis (X=0):** cyan-blue, labeled, low-opacity.
- **Neck-pocket joint line (Y=0):** antique gold, labeled, low-opacity — the
  one place gold marks a fixed reference rather than a UI active-state.
- **Body outline:** violet-purple when active/hovered, near-white at 15%
  opacity as the faint "ghost" reference outline.
- **Dimension/calibration overlays:** antique-gold dashed lines and tick
  marks.
- **Editable route layers:** front routes use bright teal on the dark canvas
  and pale teal (`#ccfbf1`) on paper; back routes use light lavender and pale
  lavender (`#f3e8ff`) with a dashed outline. The dash difference is required,
  not decorative: it keeps front and back cavities identifiable on grayscale
  and monochrome prints. Both use the same 1.5px screen outline and 0.3mm
  physical print outline on web and iOS.
- **Neck pocket:** this manufacturing-critical cavity uses a pale neutral-gray
  fill (`#e5e7eb` on paper) with a dark solid outline. It carries the stronger
  2px screen / 0.4mm print weight so it remains the primary rout in colour and
  monochrome output without competing with the front/back route hues.

### Plan Reveal (public signature component)
The public proof that the render and the plan are one object: the front-view
render of a real design placed under its own plan at measured plan
coordinates, then the plan drawn over it as the page scrolls.
- **Coordinates:** the SVG works in plan millimetres, like the file. The
  render is an `<image>` at its measured plan rectangle and the camera is a
  `viewBox` interpolated from the whole instrument to the body. Strokes are
  in plan millimetres too: body outline `1.5`, routes and bridge `1.1`,
  default detail `0.9`, controls `0.8`, saddle line `1`.
- **Linework on a dark ground:** body outline in fog, pickguard and edge inset
  as fog at 50% / 34%, front and pickup routes in Route Teal, back routes in
  lavender (dashed), the bridge rout in Bridge Sky, controls and hardware in a
  pale slate, the centre axis in fog at 22% (dashed), and the saddle line in
  gold (dashed). It is the editor canvas's construction palette, not a new
  one; see The One Drawing Rule.
- **Draw order:** outline first, then pickguard, pocket, routes, bridge,
  controls, the way a person draws. Solid lines draw on along their length;
  dashed lines fade in instead, because a dash pattern cannot also be a
  draw-on dash.
- **Callouts:** a column at a fixed plan X (`192mm`), each with a hairline
  leader (`rgba(240,244,248,0.45)`) from a `6px` fog dot ringed in Void to a
  mono value (`0.8rem`, 500, fog) over an Inter label (`0.72rem`, Ash). The
  saddle callout alone is gold — value, leader and dot. Every number is read
  off the plan file, not rounded for effect.
- **Captions:** an ordered list of three steps; the current one at fog / Ash,
  the others quieted by colour (not by opacity), so they stay readable while
  out of focus. Changes ease over `420ms`.
- **Narrow stage:** below a `540px` stage the drawing frames the body alone
  and the callouts become a two-column figure list inside the measuring step
  (hairline top rules; the saddle row spans both columns with a gold rule and
  gold value), replacing that step's paragraph so the drawing loses no height.

## Do's and Don'ts

### Do:
- **Do** reserve the antique-gold accent exclusively for "this is the
  active/current/locked one" (The Gold Is Truth Rule) — never as a
  decorative accent.
- **Do** keep docked structural chrome (header, sidebar, inspector) flat —
  border only, no shadow or blur (The Floating Glass Rule).
- **Do** set any physical/numeric readout in JetBrains Mono (The
  Mono-Means-Measured Rule).
- **Do** size lucide icons explicitly per context: `15px` inside `.btn-sm`,
  `16–18px` in headers and modals, `20px` for the brand mark, `17px` in
  marketing CTAs.
- **Do** use the app's own exported drawing when a public surface needs visual
  proof; the printable artifact should be recognizable without marketing copy.
- **Do** prefer real saved product artifacts (3D renders, real 3D viewer
  captures, shipping iPad screenshots, and the matching custom `.axe.svg` plan)
  over any other imagery on public pages. The custom S-style project
  (`public/marketing/custom-s-style-plan.axe.svg`, schemaVersion 9 with control
  hardware, output jack, and flame-maple sunburst finish) connects the hero's
  3D render directly to the downloadable true-scale plan.
- **Do** keep the displayed plan and the downloadable one as separate files.
  They want opposite things: a plan drawn on a web page is far below 1:1, so a
  print-weight `0.4mm` outline lands well under one CSS pixel and vanishes,
  while a line heavy enough to read on screen is a line you cut to the middle
  of inaccurately. The printable `.axe.svg` stays the source of truth;
  `scripts/build-marketing-plan.ts` derives a display copy with no project
  payload. Geometry is identical between them.
- **Do** check what a physical stroke actually measures on screen before
  trusting it, at the smallest stage the drawing is shown on. Primary
  structure should clear `1 CSS px`; dashed secondary guides may sit just
  under, which reads as hierarchy rather than as a defect.
- **Do** frame a plan by a `viewBox` in plan millimetres and place any render
  under it at its measured plan rectangle, so outline and render coincide
  because they are the same object, not because they were nudged into place.
- **Do** mask a full-bleed render into Deep Void and set copy in the dark
  space it leaves, with Lit Ash / Lit Slate for secondary text and a scrim only
  where the copy or nav needs it.
- **Do** quiet secondary or out-of-focus text by colour rather than opacity,
  and keep it at `4.5:1` or better on its ground at body size (`3:1` only for
  large headings).
- **Do** give every scroll-driven sequence a reduced-motion form that shows
  its finished state in place.

### Don't:
- **Don't** add a CSS background pattern to the canvas container to imply a
  grid — it won't scale with zoom and will misrepresent millimetres; the real
  grid is drawn on the canvas itself (there's a comment to this effect in the
  code already).
- **Don't** introduce a new border token; `--panel-border` is the established
  hairline everywhere.
- **Don't** style a lucide icon with Tailwind-style class names — this project
  has no Tailwind installed. Use an explicit `size={}` prop and CSS variables.
- **Don't** give purple a second job — it's reserved for the live
  bridge/neck hardware preview overlay on canvas, nowhere else.
- **Don't** reach for `--radius-lg` (14px) on an interface container without a
  reason; the pill radius belongs to the canvas toolbar alone (The Toolbar
  Pill Rule). Literal device silhouettes are not interface containers.
- **Don't** use plan paper as a generic light section background. It denotes a
  real printable or editable work surface.
- **Don't** spend gold on public-page ambience. A page-wide gold glow, gold
  trim on the sheet tab, and gold eyebrows on every chain item made gold read as
  "Axe Shaper brand" and cancelled the one card actually marked current. The
  bench lamp is a neutral warm white (`rgba(255,244,224,0.055)`); gold stays
  reserved for state and, on a public page, for the one gold line (The One Gold
  Line Rule).
- **Don't** let a decorative radial gradient fade inside a box narrower than its
  own stop radius - it clips to a hard vertical seam. Anchor the glow to the
  full page width so the fade completes on screen.
- **Don't** invent a second palette for plan linework on a public page. Dark
  ground linework uses the editor's screen construction colours
  (`src/constants/planDrawingStyle.ts`), with Bridge Sky as the one addition,
  so the drawing a visitor sees is the drawing the editor shows (The One
  Drawing Rule).
- **Don't** use stock or documentary workshop photography on public pages, and
  don't let a headline claim an outcome the project has not achieved. "Proven
  at the bench" beside photos of real guitar bodies read as a case study when
  there were no builds to cite; headlines state design intent, never validated
  results.
- **Don't** present the composite marketing illustration as an actual product
  screenshot; its interface is illustrative. It is reserved for social-preview
  artwork until replaced by a verified product montage.
