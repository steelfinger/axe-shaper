/**
 * Scroll maths for the landing page's "same guitar, two truths" sequence,
 * kept free of `window` so it can be unit tested.
 *
 * Everything is in the plan's own coordinate system: physical millimetres,
 * X = 0 on the body centreline, Y = 0 on the neck joint line, Y growing toward
 * the tail (see CLAUDE.md, "Coordinate system").
 */

export type ViewBox = readonly [x: number, y: number, width: number, height: number];

/**
 * Where the viewer's front-view render of the marketing S-style sits in plan
 * millimetres. Measured, not eyeballed: the render's body silhouette spans
 * 698 x 976 px and the plan's `.body-line` spans 335.99 x 470.49 mm, so
 * 2.076 px/mm on both axes (perspective error under 0.2%), with the body's
 * left edge on X = -165.69 and the treble horn's tip on Y = -43.6. See
 * public/photos/README.md for how the render was captured.
 */
export const FRONT_RENDER_MM = { x: -173.88, y: -572.5, width: 351.64, height: 1006.74 } as const;

/** Whole instrument, headstock to strap button, with breathing room. */
export const VIEWBOX_INSTRUMENT: ViewBox = [-235, -600, 470, 1060];
/**
 * The body, framed for reading the drawing, with a column to its right for
 * the measurement callouts (their labels start at X = CALLOUT_COLUMN_MM).
 */
export const VIEWBOX_BODY: ViewBox = [-188, -78, 560, 530];
/** The body alone, for a stage too narrow to carry the callout column. */
export const VIEWBOX_BODY_NARROW: ViewBox = [-182, -66, 364, 506];
/** Plan X where every callout label starts: clear of the widest point of the body. */
export const CALLOUT_COLUMN_MM = 192;

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** 0 before `start`, 1 after `end`, linear between. */
export function window01(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / (end - start));
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function lerpViewBox(a: ViewBox, b: ViewBox, t: number): ViewBox {
  return [0, 1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * t) as unknown as ViewBox;
}

export interface RevealState {
  /** The SVG viewBox for this moment of the sequence. */
  viewBox: ViewBox;
  /** 0 = nothing of the plan drawn, 1 = every line drawn. */
  draw: number;
  /** Opacity of the 3D render layer. */
  renderOpacity: number;
  /** 0..1 fade for the measurement callouts. */
  callouts: number;
  /** Which of the three captions is current. */
  step: 0 | 1 | 2;
}

/**
 * One scroll progress (0 at the top of the sequence, 1 at its end) drives
 * three overlapping moves: the camera closes from the whole instrument onto
 * the body, the plan draws itself over the render, and the measurements land.
 * The render never fully disappears - it stays as a ghost under the drawing,
 * because the point is that they are the same object.
 */
export function revealState(progress: number, bodyViewBox: ViewBox = VIEWBOX_BODY): RevealState {
  const p = clamp01(progress);
  const zoom = easeInOutCubic(window01(p, 0.08, 0.42));
  const draw = easeInOutCubic(window01(p, 0.34, 0.74));
  const callouts = window01(p, 0.72, 0.86);
  return {
    viewBox: lerpViewBox(VIEWBOX_INSTRUMENT, bodyViewBox, zoom),
    draw,
    renderOpacity: 1 - 0.84 * draw,
    callouts,
    step: p < 0.34 ? 0 : p < 0.72 ? 1 : 2,
  };
}
