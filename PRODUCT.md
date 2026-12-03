# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Electric guitar and bass enthusiasts, players, daydreamers, and hobbyist
builders who enjoy imagining and designing custom solid-body instruments —
starting from Tero's own use designing guitars for the joy of seeing an idea
come to life, and shared publicly via an MIT-licensed repo. Most users may
never cut wood themselves; they want to invent shapes, experiment with
pickups, hardware, pickguards, and finishes, see the guitar in 3D as if it
already existed, and share it. Users who do want to build (or hand a design to
a custom luthier) get a true-scale plan from the exact same file.

## Product Purpose

Axe Shaper is a creative tool for imagining, shaping, and seeing custom
solid-body electric guitars and basses — grounded in real instrument geometry
so every design looks, proportions, and behaves like a real instrument. Users
start from a blank outline, a calibrated reference photo, or one of 20 built-in
silhouettes, sculpt every curve and piece of hardware, inspect the finished
guitar in interactive 3D, share a snapshot or 3D link, and — whenever they
choose — export a 1:1 true-to-scale printable plan.

## Positioning

The differentiator is **free-form imagination backed by real luthier math**.
Custom-shop configurators lock you into pre-made body shapes; generic drawing
apps and AI image generators produce impossible bridges, warped scale lengths,
and proportions that feel fake. Axe Shaper lets you invent any solid-body
silhouette while keeping scale length, neck pocket, intonation compensation,
and hardware physically interlinked in real millimetres — so the 3D guitar
looks unmistakably real because it *could* actually be built and played in
tune.

## Operating Context

- Design happens freely in the browser (free, MIT open source, no account
  required) or on iPad with Axe Shaper for iPad (a separate, clean-room
  Swift/SwiftUI app on the App Store at 4.99 EUR:
  https://apps.apple.com/app/id6799075557).
- Designs come alive through interactive 3D preview (the companion web 3D
  viewer and native RealityKit preview on iPad), clean image snapshots, and
  unlisted shareable design/3D links.
- Every project saves as a self-contained `.axe.svg` file — carrying the full
  editable project payload inside a 1:1 true-scale printable SVG with a
  100 × 100 mm calibration square — so a design created for fun is also ready
  to print, cut, or send to a builder without starting over.
- The `.axe.svg` format and the golden geometry corpus
  (`tests/golden/geometry-corpus.json`) keep the web and iPad implementations
  in agreement on instrument geometry even though they share no code.
- The iPad app plays a central role as a dedicated, tactile guitar-design
  studio (Apple Pencil curve shaping, camera photo/template tracing, native
  3D preview, offline library) whose preview experience can grow richer over
  time while staying faithful to the shared `.axe.svg` geometry contract.

## Capabilities and Constraints

- All geometry is stored in physical millimetres (`LengthMm`); never inches
  internally.
- Hardware presets (neck, bridge, pickups) are embedded as a full copy inside
  each saved project, not just referenced by id, so a file drawn against
  hardware a later build has never heard of still renders correctly.
- Bezier curve editing (drag anchors/handles, De Casteljau subdivision, live
  symmetry) is a core interaction, not incidental.
- Supports finishes, wood grains (mahogany, flame maple, swamp ash), sunbursts,
  edge profiles/carves, binding, pickguards, and control hardware (knobs,
  switches, output jacks) rendered faithfully in 3D.
- Supports six-string guitar and four-string bass. The bundled library has 20
  blueprints: twelve guitar and eight bass. Acoustic, hollow-body, five-string,
  multiscale, and left-handed instruments are outside the current scope.

## Brand Commitments

- Name: Axe Shaper.
- Canonical public domain: `axeshaper.com`; marketing, social previews,
  support, and App Store URLs should use it.
- Established "Night Bench" dark navy-slate visual system with antique gold
  reserved for active/locked state and JetBrains Mono for physical
  measurements.

## Evidence on Hand

Real product artifacts are on hand: custom saved `.axe.svg` designs, real 3D
viewer renders and screenshots, and real screenshots of the shipping iPad app.
No physical customer builds, testimonials, or third-party endorsements exist to
cite; future design and copy work must not fabricate any.

## Product Principles

1. **Imagination grounded in real geometry** — shaping a dream guitar should
   feel expressive and inviting, while real scale-length, neck-pocket, and
   bridge math makes the result look and behave like a real instrument.
2. **See it like it already exists** — 3D preview, finishes, presentation
   scenes, and sharing are central to the experience, not an afterthought to
   printing.
3. **Ready for the bench without demanding one** — every design stays
   true-to-scale (1:1 printable `.axe.svg` with calibration square) so it can
   always travel from daydream to workshop or custom builder.
4. **One geometry engine, two frontends** — the web app and native iPad app
   agree on instrument geometry via the `.axe.svg` contract and golden corpus,
   even though they share no code.
5. **Precision math stays invisible until needed** — players and dreamers
   shouldn't have to understand intonation compensation to trust that their
   guitar looks and works right.
