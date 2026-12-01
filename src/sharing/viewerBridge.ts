import type { GuitarProject } from '../types/guitar';
import { BLOCKED_MESSAGES, SHARE_TERMS } from './createShare';
import { shareFailureMessage } from './shareErrors';
import { shareUrl } from './shareLinkClient';
import type { PendingShare, SharePreflight, ShareSendResult } from './shareLinkClient';

/**
 * Create link for the 3D viewer, done here in the editor.
 *
 * The viewer only holds `projectForViewerLink`'s projection of a design - no
 * metadata, a subset of settings - so a link created there would store a
 * reduced design. Instead the viewer tab this editor opened asks over
 * `postMessage`: `hello` returns the consent text and whether the design has
 * changed since View in 3D; `create` runs the same checks, recovery record and
 * key handling as the Share dialog, with this editor's exact project, and
 * returns the short link. Nothing secret crosses; the management key stays in
 * this origin's storage, which the viewer's Manage link reads.
 *
 * Only windows registered by View in 3D, on this origin, are answered. The
 * viewer side is `src/core/editorBridge.ts` in axe-shaper-3D-viewer; the two
 * must agree on `SHARE_BRIDGE` and the message shapes below.
 */
export const SHARE_BRIDGE = Object.freeze({ channel: 'axe-shaper/share', version: 1 } as const);

/**
 * `shown`, when the viewer sends it, is the SHA-256 (hex) of the payload JSON
 * the viewer tab is displaying. Viewers before v0.1.32 do not send it.
 */
export interface ViewerRequest { type: 'hello' | 'create'; requestId: string; shown?: string }

export type BridgeReply = { channel: typeof SHARE_BRIDGE.channel; version: typeof SHARE_BRIDGE.version; requestId: string } & (
  | { type: 'hello'; available: true; title: string; author: string | null; terms: string[]; changedSinceView: boolean }
  | { type: 'hello'; available: false; message: string }
  | { type: 'create'; ok: true; id: string; url: string }
  | { type: 'create'; ok: false; message: string; retryable: boolean }
);

const REQUEST_ID = /^[A-Za-z0-9_-]{8,64}$/;
const DIGEST = /^[0-9a-f]{64}$/;

export function readViewerRequest(data: unknown): ViewerRequest | null {
  if (typeof data !== 'object' || data === null) return null;
  const message = data as Record<string, unknown>;
  if (message.channel !== SHARE_BRIDGE.channel || message.version !== SHARE_BRIDGE.version) return null;
  if (message.type !== 'hello' && message.type !== 'create') return null;
  if (typeof message.requestId !== 'string' || !REQUEST_ID.test(message.requestId)) return null;
  if (message.shown === undefined) return { type: message.type, requestId: message.requestId };
  if (typeof message.shown !== 'string' || !DIGEST.test(message.shown)) return null;
  return { type: message.type, requestId: message.requestId, shown: message.shown };
}

export interface ViewerBridgeDeps {
  origin: string;
  currentProject: () => GuitarProject;
  /** What View in 3D hands the viewer, as JSON, to tell whether the design changed since. */
  viewerProjection: (project: GuitarProject) => string;
  check: (project: GuitarProject) => Promise<SharePreflight>;
  begin: (preflight: Extract<SharePreflight, { ok: true }>) => PendingShare;
  save: (pending: PendingShare, title: string) => boolean;
  send: (pending: PendingShare, title: string) => Promise<ShareSendResult>;
}

interface ViewerTab {
  handoff: string;
  /** SHA-256 (hex) of `handoff`, computed once on first use. */
  handoffDigest?: Promise<string | null>;
  openedProject: string;
  busy: boolean;
  /** A confirmed request whose send failed retryably; a retry resends it rather than creating another. */
  retry?: { pending: PendingShare; title: string };
}

async function sha256Hex(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

const NOT_THIS_VIEW = 'This 3D view is no longer showing the design this editor opened. Reopen View in 3D to share it.';

export interface BridgeEvent { data: unknown; origin: string; source: MessageEventSource | null }

export function createViewerShareBridge(deps: ViewerBridgeDeps) {
  const viewers = new Map<Window, ViewerTab>();
  const reply = (requestId: string, body: Record<string, unknown>) =>
    ({ channel: SHARE_BRIDGE.channel, version: SHARE_BRIDGE.version, requestId, ...body }) as BridgeReply;

  const hello = async (viewer: ViewerTab, requestId: string): Promise<BridgeReply> => {
    const project = deps.currentProject();
    if (JSON.stringify(project) !== viewer.openedProject) return reply(requestId, {
      type: 'hello', available: false,
      message: 'The design has changed since this 3D view was opened. Reopen View in 3D to share the current design.',
    });
    const preflight = await deps.check(project);
    if (!preflight.ok) return reply(requestId, { type: 'hello', available: false, message: BLOCKED_MESSAGES[preflight.reason] });
    return reply(requestId, {
      type: 'hello', available: true, title: project.settings.name, author: project.metadata?.author?.trim() || null,
      terms: [...SHARE_TERMS], changedSinceView: deps.viewerProjection(project) !== viewer.handoff,
    });
  };

  const create = async (viewer: ViewerTab, requestId: string): Promise<BridgeReply> => {
    const failed = (message: string, retryable: boolean) => reply(requestId, { type: 'create', ok: false, message, retryable });
    if (viewer.busy) return failed('A link is already being created for this view.', true);
    viewer.busy = true;
    try {
      let attempt = viewer.retry;
      if (!attempt) {
        const project = deps.currentProject();
        if (JSON.stringify(project) !== viewer.openedProject) {
          return failed('The design has changed since this 3D view was opened. Reopen View in 3D to share the current design.', false);
        }
        const preflight = await deps.check(project);
        if (!preflight.ok) return failed(BLOCKED_MESSAGES[preflight.reason], false);
        if (JSON.stringify(deps.currentProject()) !== viewer.openedProject) {
          return failed('The design has changed since this 3D view was opened. Reopen View in 3D to share the current design.', false);
        }
        attempt = { pending: deps.begin(preflight), title: project.settings.name };
        if (!deps.save(attempt.pending, attempt.title)) {
          return failed('This browser could not save the recovery details, so nothing was uploaded. Allow browser storage or share the project file.', false);
        }
      }
      const result = await deps.send(attempt.pending, attempt.title);
      viewer.retry = !result.ok && result.retryable ? attempt : undefined;
      return result.ok
        ? reply(requestId, { type: 'create', ok: true, id: result.id, url: shareUrl(deps.origin, result.id) })
        : failed(shareFailureMessage(result.code), result.retryable);
    } finally {
      viewer.busy = false;
    }
  };

  return {
    /** Called by View in 3D with the tab it opened and the projection it handed over. */
    register(tab: Window, handoff: string, openedProject: GuitarProject): void {
      for (const known of viewers.keys()) if (known.closed) viewers.delete(known);
      viewers.set(tab, { handoff, openedProject: JSON.stringify(openedProject), busy: false });
    },
    async handle(event: BridgeEvent): Promise<void> {
      if (event.origin !== deps.origin || !event.source) return;
      const tab = event.source as Window;
      const viewer = viewers.get(tab);
      const request = viewer && readViewerRequest(event.data);
      if (!viewer || !request) return;
      // A tab keeps its opener across a reload or a pasted link, so the window
      // alone does not say it still shows what View in 3D handed it. A viewer
      // that reports a different payload is refused before anything is checked
      // or created: the link would store this editor's design under a 3D view
      // of someone else's.
      if (request.shown !== undefined) {
        // A digest this editor cannot compute is a design it cannot vouch
        // for: refuse, rather than reject out of the message handler.
        viewer.handoffDigest ??= sha256Hex(viewer.handoff).catch(() => null);
        if (request.shown !== await viewer.handoffDigest) {
          tab.postMessage(request.type === 'hello'
            ? reply(request.requestId, { type: 'hello', available: false, message: NOT_THIS_VIEW })
            : reply(request.requestId, { type: 'create', ok: false, message: NOT_THIS_VIEW, retryable: false }), deps.origin);
          return;
        }
      }
      const response = request.type === 'hello' ? await hello(viewer, request.requestId) : await create(viewer, request.requestId);
      tab.postMessage(response, deps.origin);
    },
  };
}
