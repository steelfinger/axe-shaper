# Marketing images

Every image here is our own product output; none needs attribution. The
Unsplash workshop photographs the page used to carry were retired with the
December 2026 landing page and removed.

## Product screenshots

- `axe-shaper-ipad-editor.webp` — our own screenshot of Axe Shaper for iPad,
  no attribution needed. The custom S-style with pots and a jack (the same
  project as the hero and the plan) under edit, the Fender Blade switch
  selected. Source was a 2000x1499 (4:3) iPad capture supplied by the
  maintainer in December 2026, replacing an earlier 2732x2048 iPad Pro shot;
  Lanczos-resized to 1600x1199 and encoded `cwebp -q 88 -sharp_yuv -m 6`; q88 is
  indistinguishable from the source on the UI text at 200% zoom, and lower
  quality starts to mush the inspector labels.

  The 4:3 ratio is load-bearing. `.ipad-screen` and `.ipad-hero-screen` in
  `src/styles/index.css` declare it so the shot fills the device frame with
  `object-fit: cover` and no letterboxing; a replacement capture from a
  differently-shaped iPad needs those two rules updated to match, or `cover`
  will silently crop the status bar or the inspector.

- `hero-guitar-nebula-1844.webp` / `hero-guitar-nebula-1000.webp` — our own
  3D render of the hero's custom S-style (the same project as
  `public/marketing/custom-s-style-plan.axe.svg`: the flame-maple sunburst
  with three pots and an output jack), no attribution needed. Supplied as a
  1844x1314 render in the Space scene; the 1000px copy is a Lanczos resize, and
  both are encoded `cwebp -q 80 -sharp_yuv -m 6`. It sits behind a dark
  scrim and a mask, so q80 costs nothing visible. `.stage-hero-render`
  declares the 1844 / 1314 ratio and anchors it to the left of the first
  viewport with the copy set into the sky under the neck, so it assumes the
  body is lower left and the headstock top right. A differently framed render
  needs the copy column checked for collisions at 1024, 1440 and 1920 wide.

- `viewer3d-p-bass-koli.webp` — our own capture of the pinned 3D viewer
  (v0.1.32), no attribution needed. A custom design, "Custom P-Style Tilted
  Bass" (34 in scale, contoured edge, one split-coil pickup, two controls, an
  output jack), opened as a shared design in the Koli scene. Supplied by the
  maintainer as a 1600x1143 WebP (December 2026) and used as delivered,
  replacing the earlier capture of the unedited P-Style Bass blueprint. The
  viewer's own chrome stays in the shot on purpose; `.viewer3d-shot` shows it
  whole, so a replacement can be any ratio as long as the `width`/`height`
  attributes in `MarketingSite.tsx` are updated to match.

- `s-style-front-3d.webp` - our own capture of the pinned 3D viewer
  (v0.1.32), the same custom S-style from the viewer's **Front** camera in the
  Studio scene, cut out on transparency for the landing page's render-to-plan
  sequence (`PlanReveal`). Captured with
  `scripts/capture-marketing-front-render.mjs` at device scale 3, then cut out
  and cropped: `magick front.png -crop 730x2090+1285+430` for the instrument,
  a mask from `-fuzz 4% -opaque` on the scene's flat `srgb(19,21,24)`, eroded
  1px and blurred 0.8px, and `cwebp -q 86 -alpha_q 90 -sharp_yuv -m 6`.

  It is **placed in plan millimetres, not pixels**: `FRONT_RENDER_MM` in
  `src/utils/planReveal.ts`. The render's body silhouette measured 698 x 976
  px against the plan's `.body-line` 335.99 x 470.49 mm, 2.076 px/mm both
  ways, so the Front camera's perspective error is under 0.2% and the plan's
  outline lands on the rendered body. Recapturing it, or changing the plan's
  body, means measuring both again and moving `FRONT_RENDER_MM` with them.
