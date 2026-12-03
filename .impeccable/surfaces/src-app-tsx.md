---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/MarketingSite.tsx","src/components/PlanReveal.tsx","src/components/SpinViewer.tsx","src/components/WelcomeModal.tsx","src/components/AboutModal.tsx","src/components/Header.tsx"]
---

Scope: Public marketing home at `/`, dedicated iPad showcase at `/ipad`, supporting trust pages (`/privacy`, `/support`), and first-run/help surfaces inside `/app`. Visitor mode is Persuade on public routes and Operate in the editor.

Audience/job/action: Electric guitar and bass players, dreamers, and curious tinkerers who want to imagine and design a custom instrument and see it look real in 3D without needing a woodworking shop. Secondary audience: hobbyist luthiers who also want a 1:1 printable plan. They should feel the joy of inventing a guitar that does not exist yet, see real 3D output, understand that real underlying geometry is why imagined guitars look authentic (and buildable), then try the free web editor or buy Axe Shaper for iPad.

Proof/content: Real Axe Shaper output only: the flame-maple custom S-style in the Space scene (hero), the same S-style from the viewer's Front camera aligned to its own plan (`PlanReveal`), the custom P-style bass ("Custom P-Style Tilted Bass") Koli viewer capture, the shipping iPad screenshot, and the downloadable `.axe.svg`. The live pinned viewer itself, loaded with that S-style, behind "Spin it in 3D". No stock photography.

## Direction contract

THESIS: The 3D guitar and its true-scale plan are the same object; the page proves it by turning one into the other. Refuses the split hero with an image card, stat tiles and same-size feature cards.

OWN-WORLD: Night Bench: `#05060a`/`#0f1117` void, fog `#f0f4f8` type, hairline `rgba(255,255,255,0.08)` rules, slate controls, JetBrains Mono only for measured numbers, plan linework in fog with teal routes, blue bridge and lavender back routes, and antique gold spent once: the saddle line and its callout.

STORY: See a guitar that does not exist floating in space → spin the real thing in the viewer → scroll and watch the render become its own drawing, measured to the millimetre → stage any design in a scene and share it → take it to iPad → open the editor.

FIRST VIEWPORT: Full-bleed render, body lower left, neck reaching top right, masked into the void. Copy set into the sky under the neck at the right rail: two-tone headline (muted "Imagine a guitar.", fog "See it like it's real."), lede, fog-white "Design in your browser" primary, glass "Spin it in 3D" opening the live viewer full screen. Caption lower left with the mono spec. Stacks image-over-copy below 980px.

FORM: Signature interaction: pinned scroll sequence, camera closes from instrument to body while the plan draws itself line by line over the render, then four mono callouts land in a column (gold for the saddle). Motion: one hero arrival, then scroll-driven only. seed: none (roll skipped: a precise, user-pinned brief inside the established Night Bench world, which new-work section 3 shapes directly without concept-seed)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
