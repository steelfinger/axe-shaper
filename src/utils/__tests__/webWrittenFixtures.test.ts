import { describe, expect, it } from 'vitest';
import bodyAppearanceSvg from '../../../tests/fixtures/web-written-v8/body_appearance.axe.svg?raw';
import { requiredSchemaVersion } from '../../constants/schema';
import { loadProject, withEmbeddedPresets } from '../presets';
import { exportProjectToSVG, extractProjectFromSVG } from '../svgExporter';

// tests/fixtures/web-written-v8/ is what axe-shaper-ios's Scripts/sync-contract.sh
// copies into its AxeShaperTests/Fixtures/WebWritten/ - after deleting every
// file already there. body_appearance.axe.svg used to live only on the iPad
// side, so the next sync would have deleted the fixture its BodyAppearanceTests
// and FixtureGenerationTests read. It lives here now, and this pins that the
// web reads it as the schema 9 file it claims to be.
describe('web-written fixtures', () => {
  it('body_appearance.axe.svg loads as schema 9 with its body appearance and re-saves at 9', () => {
    const loaded = loadProject(extractProjectFromSVG(bodyAppearanceSvg));
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.project.instrumentAppearance?.body).toBeDefined();
    expect(requiredSchemaVersion(loaded.project)).toBe(9);
    const resaved = loadProject(extractProjectFromSVG(exportProjectToSVG(loaded.project)));
    expect(resaved.ok && withEmbeddedPresets(resaved.project).instrumentAppearance?.body)
      .toEqual(loaded.project.instrumentAppearance?.body);
  });
});
