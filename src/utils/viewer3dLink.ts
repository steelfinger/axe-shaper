import type { GuitarProject } from '../types/guitar';
import { requiredSchemaVersion, SCHEMA_10_KNOB_TYPE_IDS } from '../constants/schema';

// Fragment contract shared with the standalone 3D viewer
// (steelfinger/axe-shape-3D-viewer, deployed at /viewer3d). Never sent over
// the network: everything after "#" stays in the browser. #v=2&d=<payload>
// is a self-contained link — the 3D projection of the project, deflate-raw
// compressed, then base64url encoded. The viewer still accepts legacy #d=
// full-project links. Keep this in sync with that repo's src/core/shareLink.ts.

/**
 * The most a #d= link may carry before compression: the viewer's own
 * `MAX_LINK_PAYLOAD_BYTES`, from the release that caps link decompression
 * (a crafted link could otherwise expand to gigabytes in the tab). Building a
 * larger link would only hand the viewer a link it refuses. Real designs are
 * far below it: the projection carries no guide image.
 */
export const MAX_VIEWER_LINK_PAYLOAD_BYTES = 4 * 1024 * 1024;

/** The design is too large for a #d= link; see `MAX_VIEWER_LINK_PAYLOAD_BYTES`. */
export class ViewerLinkTooLargeError extends Error {
  constructor() {
    super('This design is too large to open in the 3D viewer from a link.');
    this.name = 'ViewerLinkTooLargeError';
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toArrayBuffer(bytes)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * The 3D renderer needs geometry and its own visual inputs, not editor
 * history, project metadata, guide images, grid settings, back routes, or
 * redundant preset ids. Keep this as a normal-shaped project rather than a
 * second save format: the viewer can validate it with its ordinary project
 * reader and old viewers can still open the link.
 */
export type ViewerLinkProject = Pick<
  GuitarProject,
  | 'schemaVersion'
  | 'instrumentType'
  | 'stringCount'
  | 'activeTemplateId'
  | 'contour'
  | 'edgeProfile'
  | 'binding'
  | 'bodyThicknessMm'
  | 'bodyTop'
  | 'neckJointMechanism'
  | 'neckJointGeometry'
  | 'neckPlacement'
  | 'neckPreset'
  | 'bridgePreset'
  | 'pickups'
  | 'pickguards'
  | 'frontRoutes'
  | 'potentiometers'
  | 'switches'
  | 'jacks'
  | 'instrumentAppearance'
> & {
  settings: Pick<GuitarProject['settings'], 'name' | 'finishStyle' | 'bodyColor' | 'pickguardColor' | 'showPickguard' | 'showControls'>;
};

/**
 * The newest schema the viewer pinned in `viewer3d.version` reads. Raise it in
 * the same commit that bumps the pin to a viewer that reads more: until then,
 * a field that needs a newer schema is held out of the handoff, or the viewer
 * would refuse the whole link. v0.1.25 reads 9; v0.1.31 reads 10.
 */
export const PINNED_VIEWER_READ_SCHEMA: number = 10;

export function projectForViewerLink(project: GuitarProject): ViewerLinkProject {
  const { name, finishStyle, bodyColor, pickguardColor, showPickguard, showControls } = project.settings;
  const handoff: ViewerLinkProject = {
    schemaVersion: project.schemaVersion,
    instrumentType: project.instrumentType,
    stringCount: project.stringCount,
    activeTemplateId: project.activeTemplateId,
    settings: { name, finishStyle, bodyColor, pickguardColor, showPickguard, showControls },
    contour: project.contour,
    edgeProfile: project.edgeProfile,
    binding: project.binding,
    bodyThicknessMm: project.bodyThicknessMm,
    bodyTop: project.bodyTop,
    neckJointMechanism: project.neckJointMechanism,
    neckJointGeometry: project.neckJointGeometry,
    neckPlacement: project.neckPlacement,
    neckPreset: project.neckPreset,
    bridgePreset: project.bridgePreset,
    pickups: project.pickups,
    pickguards: project.pickguards,
    frontRoutes: project.frontRoutes,
    potentiometers: project.potentiometers,
    switches: project.switches,
    // An empty list is the same document as none; leave it out.
    jacks: project.jacks?.length ? project.jacks : undefined,
    instrumentAppearance: project.instrumentAppearance,
  };
  // Schema 9's body material and finish: the pinned viewer renders the legacy
  // `settings.finishStyle` instead until it can read them.
  if (PINNED_VIEWER_READ_SCHEMA < 9 && handoff.instrumentAppearance?.body) {
    const { body: _body, ...appearance } = handoff.instrumentAppearance;
    handoff.instrumentAppearance = appearance;
  }
  // Schema 10's knob types and finishes and pickguard finish. Until the pin
  // reads them, knobs go as the family's (`generic`) and a guard as its
  // `colorHex`, which a finish always writes alongside itself.
  if (PINNED_VIEWER_READ_SCHEMA < 10) {
    handoff.potentiometers = handoff.potentiometers?.map(({ knobFinish: _finish, ...pot }) =>
      SCHEMA_10_KNOB_TYPE_IDS.has(pot.knobStyleId) ? { ...pot, knobStyleId: 'generic' } : pot
    );
    handoff.pickguards = handoff.pickguards?.map(({ finish: _finish, ...guard }) => guard);
  }
  // Describe the payload as what it holds: the lowest version that represents
  // *these* fields. Viewers from v0.1.23 read schema 8 and draw jacks, and
  // from v0.1.25 read 9; an older one would refuse the newer stamp, so this
  // must not ship ahead of the `viewer3d.version` pin that carries it.
  return { ...handoff, schemaVersion: requiredSchemaVersion(handoff) };
}

/**
 * Builds the self-contained "/viewer3d/#v=2&d=..." path for a project.
 *
 * The viewer renders the body top from the document's own
 * `bodyTop.construction`, so there is one 3D entry point. Its `?arch=1`
 * prototype tools are not linked from here: they tune values the viewer keeps
 * to itself, and nothing they change can reach a precision 2D plan.
 */
export async function buildViewer3DPath(project: GuitarProject): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(projectForViewerLink(project)));
  if (json.byteLength > MAX_VIEWER_LINK_PAYLOAD_BYTES) throw new ViewerLinkTooLargeError();
  const compressed = await deflate(json);
  return `/viewer3d/#v=2&d=${toBase64Url(compressed)}`;
}
