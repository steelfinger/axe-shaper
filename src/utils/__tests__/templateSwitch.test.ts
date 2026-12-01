import { describe, expect, it } from 'vitest';
import { REFERENCE_TEMPLATES } from '../../constants/templates';
import { createProject, switchingToTemplate } from '../projectFactory';
import { resolveBridgePreset, resolveNeckPreset, withEmbeddedPresets } from '../presets';
import { requiredSchemaVersion } from '../../constants/schema';
import { getSaddleYMm } from '../scaleMath';
import type { GuitarProject } from '../../types/guitar';

const NOW = () => new Date('2026-11-29T00:00:00.000Z');

/** What a save writes, reduced to the fields that place the joint and the bridge. */
function placementOf(project: GuitarProject) {
  const saved = withEmbeddedPresets(project);
  const neck = resolveNeckPreset(saved);
  return {
    neckJointMechanism: saved.neckJointMechanism,
    neckJointGeometry: saved.neckJointGeometry,
    neckPlacement: saved.neckPlacement,
    binding: saved.binding,
    nutToBodyEdgeMm: neck.nutToBodyEdgeMm,
    saddleYMm: getSaddleYMm(neck, resolveBridgePreset(saved)),
    schemaVersion: saved.schemaVersion,
  };
}

const ids = Object.keys(REFERENCE_TEMPLATES);
const pairs = ids.flatMap((from) => ids
  .filter((to) => to !== from
    && REFERENCE_TEMPLATES[to].instrumentType === REFERENCE_TEMPLATES[from].instrumentType
    && (REFERENCE_TEMPLATES[to].stringCount ?? 0) === (REFERENCE_TEMPLATES[from].stringCount ?? 0))
  .map((to) => [from, to] as const));

describe('switching blueprint', () => {
  it('covers switches whose joint or bridge position genuinely differs', () => {
    // Guards the test itself: if every blueprint shared one joint, a switch
    // that kept the old one would pass trivially.
    const differing = pairs.filter(([from, to]) =>
      placementOf(createProject({ templateId: from, now: NOW })).saddleYMm
        !== placementOf(createProject({ templateId: to, now: NOW })).saddleYMm);
    expect(differing.length).toBeGreaterThan(0);
    expect(pairs.some(([from, to]) => from === 's_style' && to === 'sg_style')).toBe(true);
  });

  it.each(pairs)('%s -> %s places the joint and bridge exactly as a fresh design', (from, to) => {
    const switched = switchingToTemplate(createProject({ templateId: from, now: NOW }), to);
    expect(switched).not.toBeNull();
    expect(placementOf(switched!)).toEqual(placementOf(createProject({ templateId: to, now: NOW })));
  });

  it('reset after a custom joint edit returns to the blueprint joint', () => {
    const fresh = createProject({ templateId: 'sg_style', now: NOW });
    const edited: GuitarProject = {
      ...fresh,
      neckPlacement: { ...fresh.neckPlacement!, mode: 'custom', jointToReferenceFretMm: fresh.neckPlacement!.jointToReferenceFretMm + 20 },
    };
    expect(placementOf(switchingToTemplate(edited, 'sg_style')!)).toEqual(placementOf(fresh));
  });

  it('leaves the in-memory schema version matching the switched fields', () => {
    const { neckJointGeometry: _geometry, neckPlacement: _placement, ...legacy } = createProject({ templateId: 's_style', now: NOW });
    const opened: GuitarProject = { ...legacy, schemaVersion: 3 };
    const switched = switchingToTemplate(opened, 'sg_style')!;
    expect(switched.neckPlacement).toBeDefined();
    expect(switched.schemaVersion).toBe(requiredSchemaVersion(switched));
    expect(switched.schemaVersion).toBeGreaterThanOrEqual(7);
  });

  it('refuses a template for another instrument', () => {
    const guitar = createProject({ templateId: 's_style', now: NOW });
    const bassId = ids.find((id) => REFERENCE_TEMPLATES[id].instrumentType === 'bass')!;
    expect(switchingToTemplate(guitar, bassId)).toBeNull();
    expect(switchingToTemplate(guitar, 'no_such_template')).toBeNull();
  });
});
