import { describe, expect, it } from 'vitest';
import {
  CALLOUT_COLUMN_MM,
  FRONT_RENDER_MM,
  revealState,
  VIEWBOX_BODY,
  VIEWBOX_BODY_NARROW,
  VIEWBOX_INSTRUMENT,
  window01,
} from '../planReveal';

/** The display plan's `.body-line` bounding box, in plan millimetres. */
const BODY = { x: -165.69, y: -43.6, width: 335.99, height: 470.49 };

const contains = ([x, y, w, h]: readonly number[], box: typeof BODY) =>
  x <= box.x && y <= box.y && x + w >= box.x + box.width && y + h >= box.y + box.height;

describe('revealState', () => {
  it('starts on the whole instrument with nothing drawn', () => {
    const state = revealState(0);
    expect(state.viewBox).toEqual(VIEWBOX_INSTRUMENT);
    expect(state.draw).toBe(0);
    expect(state.renderOpacity).toBe(1);
    expect(state.callouts).toBe(0);
    expect(state.step).toBe(0);
  });

  it('ends on the body with every line drawn and the render left as a ghost', () => {
    const state = revealState(1);
    expect(state.viewBox).toEqual(VIEWBOX_BODY);
    expect(state.draw).toBe(1);
    expect(state.renderOpacity).toBeGreaterThan(0);
    expect(state.renderOpacity).toBeLessThan(0.3);
    expect(state.callouts).toBe(1);
    expect(state.step).toBe(2);
  });

  it('clamps progress outside 0..1', () => {
    expect(revealState(-3)).toEqual(revealState(0));
    expect(revealState(7)).toEqual(revealState(1));
  });

  it('moves through the captions in order', () => {
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map((p) => revealState(p).step);
    expect(steps).toEqual([...steps].sort());
    expect(new Set(steps)).toEqual(new Set([0, 1, 2]));
  });

  it('frames the body on the narrow stage when asked', () => {
    expect(revealState(1, VIEWBOX_BODY_NARROW).viewBox).toEqual(VIEWBOX_BODY_NARROW);
  });
});

describe('framing', () => {
  it('keeps the whole body inside every body framing', () => {
    expect(contains(VIEWBOX_BODY, BODY)).toBe(true);
    expect(contains(VIEWBOX_BODY_NARROW, BODY)).toBe(true);
  });

  it('starts the callout column clear of the body', () => {
    expect(CALLOUT_COLUMN_MM).toBeGreaterThan(BODY.x + BODY.width);
    expect(CALLOUT_COLUMN_MM).toBeLessThan(VIEWBOX_BODY[0] + VIEWBOX_BODY[2]);
  });

  it('places the render over the body and inside the instrument framing', () => {
    const render = [FRONT_RENDER_MM.x, FRONT_RENDER_MM.y, FRONT_RENDER_MM.width, FRONT_RENDER_MM.height];
    expect(contains(render, BODY)).toBe(true);
    expect(contains(VIEWBOX_INSTRUMENT, {
      x: FRONT_RENDER_MM.x, y: FRONT_RENDER_MM.y, width: FRONT_RENDER_MM.width, height: FRONT_RENDER_MM.height,
    })).toBe(true);
  });
});

describe('window01', () => {
  it('is 0 before, 1 after, linear between', () => {
    expect(window01(0.1, 0.2, 0.4)).toBe(0);
    expect(window01(0.3, 0.2, 0.4)).toBeCloseTo(0.5);
    expect(window01(0.9, 0.2, 0.4)).toBe(1);
  });
});
