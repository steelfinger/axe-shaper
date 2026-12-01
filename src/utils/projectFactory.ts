import { REFERENCE_TEMPLATES } from '../constants/templates';
import { BASE_SCHEMA_VERSION, requiredSchemaVersion } from '../constants/schema';
import type { GuitarProject, InstrumentType, ReferenceTemplate } from '../types/guitar';
import { defaultStringCount } from './instrument';
import {
  bridgePresetFields,
  convertLegacyNeckJointToCustom,
  defaultNeckJointMechanism,
  isTemplateCompatible,
  neckPresetFieldsForNewTemplate,
  withBundledNeckJointContract,
} from './presets';
import { projectNameFromTemplate } from './projectNaming';
import { getUserTemplate, userTemplateInstrument } from './userTemplates';
import { legacyInstrumentAppearance } from './instrumentAppearance';

/**
 * The one place a new project is constructed.
 *
 * It used to be a module-level `INITIAL_PROJECT` literal in `App.tsx`, which
 * had two problems beyond not taking a blueprint: it hardcoded the S-style
 * body, and it was evaluated at *import* time, so `metadata.created` was the
 * timestamp of the page load rather than of the project. Both go away here.
 *
 * The instrument axis comes from the chosen blueprint, not from a parameter -
 * a body belongs to exactly one instrument, so letting a caller pass a
 * conflicting `instrumentType` would create a second answer to a question the
 * blueprint already settles. The New Design screen (milestone W3) picks the
 * *blueprint*; the Guitar/Bass control there filters which blueprints it can
 * pick from.
 */

/** The blueprint a new design starts on when the caller has no opinion. */
export const DEFAULT_TEMPLATE_ID = 's_style';

export const DEFAULT_APP_VERSION = '1.0.0';
export const DEFAULT_AUTHOR = 'Axe Shaper Luthier';

const FALLBACK_APPEARANCE = {
  finishStyle: 'sunburst' as const,
  bodyColor: '#3b82f6',
};

interface CreateProjectOptions {
  /** A built-in blueprint id or a user template id. Defaults to `DEFAULT_TEMPLATE_ID`. */
  templateId?: string;
  /** Overrides the default name derived from the blueprint. */
  name?: string;
  author?: string;
  /** Injectable so tests and fixtures can pin a timestamp. */
  now?: () => Date;
}

type TemplateSource = Pick<
  ReferenceTemplate,
  | 'name'
  | 'neckPresetId'
  | 'bridgePresetId'
  | 'defaultAnchors'
  | 'edgeProfile'
  | 'bodyThicknessMm'
  | 'bodyTop'
  | 'binding'
  | 'defaultPickups'
  | 'defaultPotentiometers'
  | 'defaultSwitches'
  | 'defaultJacks'
  | 'defaultPickguards'
  | 'defaultFrontRoutes'
  | 'defaultBackRoutes'
  | 'defaultInstrumentAppearance'
> & {
  /** User templates predate blueprint-authored settings defaults. */
  defaultSettings?: ReferenceTemplate['defaultSettings'];
  defaultInstrumentAppearance?: ReferenceTemplate['defaultInstrumentAppearance'];
  instrumentType: InstrumentType;
  stringCount: number;
};

/**
 * The template a new project starts from, as a built-in blueprint or a
 * user-saved one, falling back to the default blueprint for an id neither
 * table knows. A user template carries no instrument axis on disk (see
 * `utils/userTemplates.ts`), so its instrument is a default-when-absent read.
 */
function templateSource(templateId: string): TemplateSource {
  const builtIn = REFERENCE_TEMPLATES[templateId];
  if (builtIn) return builtIn;

  const saved = getUserTemplate(templateId);
  if (saved) return { ...saved, ...userTemplateInstrument(saved) };

  return REFERENCE_TEMPLATES[DEFAULT_TEMPLATE_ID];
}

export function createProject(options: CreateProjectOptions = {}): GuitarProject {
  const templateId = options.templateId ?? DEFAULT_TEMPLATE_ID;
  const template = templateSource(templateId);
  const timestamp = (options.now?.() ?? new Date()).toISOString();

  const project: GuitarProject = {
    // Replaced below once the rest of the project exists: the version a save
    // stamps depends on which optional fields the blueprint brought with it
    // (`requiredSchemaVersion`, `constants/schema.ts`), and those are set
    // further down. The floor stands in until then so the object is never
    // typed with a version no build writes.
    schemaVersion: BASE_SCHEMA_VERSION,
    appVersion: DEFAULT_APP_VERSION,
    instrumentType: template.instrumentType,
    stringCount: template.stringCount ?? defaultStringCount(template.instrumentType),
    metadata: {
      created: timestamp,
      modified: timestamp,
      author: options.author ?? DEFAULT_AUTHOR,
    },
    settings: {
      name: options.name ?? projectNameFromTemplate(template.name),
      unitDisplay: 'mm',
      canvasOrientation: 'vertical',
      symmetry: {
        mode: 'none',
        sourceSide: 'left',
      },
      showCenterAxis: true,
      showGhostGuide: true,
      showHardwareCavities: true,
      showControls: true,
      showDimensions: true,
      showGrid: true,
      gridSizeMm: 50,
      snapToGridEnabled: false,
      ...structuredClone(template.defaultSettings ?? FALLBACK_APPEARANCE),
      secondaryColor: '#f59e0b',
      bodyFillOpacity: 0.35,
      pickguardEnabled: true,
      pickguardColor: '#ffffff',
    },
    activeTemplateId: templateId,
    // Deep-copied for the same reason handleSelectTemplate copies: the
    // template tables are module-level singletons, and the editor mutates the
    // project's contour in place on every drag.
    contour: {
      anchors: structuredClone(template.defaultAnchors),
      closed: true,
    },
    edgeProfile: template.edgeProfile ? structuredClone(template.edgeProfile) : undefined,
    bodyThicknessMm: template.bodyThicknessMm,
    bodyTop: template.bodyTop ? structuredClone(template.bodyTop) : undefined,
    binding: template.binding ? structuredClone(template.binding) : undefined,
    instrumentAppearance: structuredClone(
      template.defaultInstrumentAppearance ?? legacyInstrumentAppearance(templateId, template.instrumentType)
    ),
    ...neckPresetFieldsForNewTemplate(template.neckPresetId, templateId, template.instrumentType),
    neckJointMechanism: defaultNeckJointMechanism(templateId),
    ...bridgePresetFields(template.bridgePresetId),
    pickups: structuredClone(template.defaultPickups),
    potentiometers: structuredClone(template.defaultPotentiometers ?? []),
    switches: structuredClone(template.defaultSwitches ?? []),
    // Only when the template has jacks, so a jack-free design stays free of
    // the key (an empty list is dropped on save anyway).
    ...(template.defaultJacks?.length ? { jacks: structuredClone(template.defaultJacks) } : {}),
    pickguards: structuredClone(template.defaultPickguards ?? []),
    frontRoutes: structuredClone(template.defaultFrontRoutes ?? []),
    backRoutes: structuredClone(template.defaultBackRoutes ?? []),
  };

  const withBlueprintJoint = REFERENCE_TEMPLATES[templateId]
    ? withBundledNeckJointContract(project)
    : project;
  return { ...withBlueprintJoint, schemaVersion: requiredSchemaVersion(withBlueprintJoint) };
}

/**
 * `prev` re-based onto another blueprint or user template, or `null` when the
 * template is unknown or belongs to another instrument (switching instrument
 * is New..., not a switch - see `isTemplateCompatible`).
 *
 * Everything that describes the body comes from the template; the document's
 * identity (instrument, settings other than the name, metadata) stays.
 *
 * The v7 neck joint (`neckJointGeometry` / `neckPlacement`) is part of the
 * body, not the document. Spreading `prev` used to carry the previous
 * blueprint's joint across the switch, and `withEmbeddedPresets` derives
 * `nutToBodyEdgeMm` from `neckPlacement` - so an S-style -> PRS switch moved
 * the bridge ~58mm on a 1:1 drawing and drew the S-style's pocket. The joint
 * is therefore dropped and re-derived exactly as `createProject` derives it
 * for a fresh design on the same template. A user template stores no joint:
 * fresh designs from one stay legacy, and so does a legacy document switched
 * to one, but a document that already carries the v7 pair keeps the pair,
 * re-frozen from the new template's neck, rather than being demoted (a file
 * stamped 7 without the pair is refused at save).
 */
export function switchingToTemplate(prev: GuitarProject, templateId: string): GuitarProject | null {
  const builtIn = REFERENCE_TEMPLATES[templateId];
  const template = switchableTemplate(prev, templateId);
  if (!template) return null;

  const neckJointMechanism = defaultNeckJointMechanism(templateId);
  const { neckJointGeometry: previousJoint, neckPlacement: previousPlacement, ...rest } = prev;

  const switched: GuitarProject = {
    ...rest,
    activeTemplateId: templateId,
    // Appearance is an authored part of a blueprint too. Keeping the old
    // value made a Strat-to-SG switch retain its maple neck and Strat
    // headstock in 3D. Older user templates have no authored appearance, so
    // resolve their established fallback from the template they name.
    instrumentAppearance: structuredClone(
      template.defaultInstrumentAppearance
        ?? legacyInstrumentAppearance(templateId, prev.instrumentType, neckJointMechanism)
    ),
    // Resolved fresh from this build's table rather than carrying over the
    // previous embedded copy. Remaps the template's legacy neckPresetId to its
    // curated equivalent so the Neck picker lands on one of the offered rows.
    ...neckPresetFieldsForNewTemplate(template.neckPresetId, templateId, prev.instrumentType),
    neckJointMechanism,
    ...bridgePresetFields(template.bridgePresetId),
    contour: {
      anchors: structuredClone(template.defaultAnchors),
      closed: true,
    },
    // A blueprint's edge treatment belongs to its outline. This also restores
    // every bevelIntensity embedded in defaultAnchors; a blueprint with no
    // profile explicitly returns the body to Slab.
    edgeProfile: template.edgeProfile ? structuredClone(template.edgeProfile) : undefined,
    // Missing stays missing so legacy templates keep the viewer's documented
    // 45mm fallback rather than being rewritten.
    bodyThicknessMm: template.bodyThicknessMm,
    bodyTop: template.bodyTop ? structuredClone(template.bodyTop) : undefined,
    // An absent binding explicitly clears a choice made on the previous body.
    binding: template.binding ? structuredClone(template.binding) : undefined,
    pickups: structuredClone(template.defaultPickups),
    potentiometers: structuredClone(template.defaultPotentiometers ?? []),
    switches: structuredClone(template.defaultSwitches ?? []),
    // An empty list: applying a jack-free template clears a previous body's jacks.
    jacks: structuredClone(template.defaultJacks ?? []),
    pickguards: structuredClone(template.defaultPickguards ?? []),
    frontRoutes: structuredClone(template.defaultFrontRoutes ?? []),
    backRoutes: structuredClone(template.defaultBackRoutes ?? []),
    settings: {
      ...prev.settings,
      name: projectNameFromTemplate(template.name),
    },
  };

  const result = builtIn ? withBundledNeckJointContract(switched)
    : previousJoint || previousPlacement ? convertLegacyNeckJointToCustom(switched) : switched;
  // Restamped as `createProject` does, so a schema 3-6 document switched to a
  // blueprint carrying the v7 pair does not hold its old version in memory.
  return { ...result, schemaVersion: requiredSchemaVersion(result) };
}

/**
 * The template `switchingToTemplate` would apply, or null when it would
 * refuse: unknown, or for another instrument. The guard that matters most is
 * for a *user* template: it stores preset ids with no embedded copy, so
 * applying a bass one to a guitar project would resolve its neck and bridge
 * straight out of the catalogue. Cheap - it builds nothing.
 */
export function switchableTemplate(prev: GuitarProject, templateId: string): ReferenceTemplate | null {
  const template = REFERENCE_TEMPLATES[templateId] ?? getUserTemplate(templateId);
  return template && isTemplateCompatible(template, prev) ? template : null;
}
