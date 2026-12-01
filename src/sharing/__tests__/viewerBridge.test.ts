import { describe, expect, it, vi } from 'vitest';
import requestFixture from '../../../tests/fixtures/sharing/creation-v1.json';
import type { GuitarProject } from '../../types/guitar';
import { SHARE_TERMS } from '../createShare';
import type { PendingShare, SharePreflight, ShareSendResult } from '../shareLinkClient';
import { SHARE_BRIDGE, createViewerShareBridge, readViewerRequest } from '../viewerBridge';
import type { BridgeReply, ViewerBridgeDeps } from '../viewerBridge';

const origin = 'https://axeshaper.com';
const base = requestFixture.project as unknown as GuitarProject;
const ready = { ok: true, project: base, digest: requestFixture.projectDigest, policyRevision: 'project-upload-v3' } as unknown as SharePreflight;
const pending: PendingShare = { body: '{}', managementSecret: 'A'.repeat(43), deadline: 1 };

function tab() {
  const sent: BridgeReply[] = [];
  return { sent, window: { closed: false, postMessage: (message: BridgeReply, target: string) => { if (target === origin) sent.push(message); } } as unknown as Window };
}

function bridge(overrides: Partial<ViewerBridgeDeps> = {}) {
  let project = { ...base, settings: { ...base.settings, name: 'Flame Maple' }, metadata: { ...base.metadata, author: ' Tero ' } } as GuitarProject;
  const calls = { begun: 0, saved: 0, sent: 0 };
  const deps: ViewerBridgeDeps = {
    origin,
    currentProject: () => project,
    viewerProjection: (current) => JSON.stringify(current.settings),
    check: async () => ready,
    begin: () => { calls.begun++; return pending; },
    save: () => { calls.saved++; return true; },
    send: async (): Promise<ShareSendResult> => { calls.sent++; return { ok: true, id: 'AbCdEfGhIjKlMnOpQrSt', createdAt: '2026-10-26T00:00:00Z' }; },
    ...overrides,
  };
  const instance = createViewerShareBridge(deps);
  return { instance, calls, project: () => project, edit: (name: string) => { project = { ...project, settings: { ...project.settings, name } }; },
    handoff: () => JSON.stringify(project.settings) };
}

const message = (type: string, requestId = 'request-0001') => ({ channel: SHARE_BRIDGE.channel, version: SHARE_BRIDGE.version, type, requestId });

describe('viewer share bridge', () => {
  it('accepts only well-formed requests on its channel', () => {
    expect(readViewerRequest(message('hello'))).toEqual({ type: 'hello', requestId: 'request-0001' });
    expect(readViewerRequest({ ...message('hello'), version: 2 })).toBeNull();
    expect(readViewerRequest({ ...message('hello'), channel: 'other' })).toBeNull();
    expect(readViewerRequest(message('delete'))).toBeNull();
    expect(readViewerRequest(message('create', 'x'))).toBeNull();
    expect(readViewerRequest('hello')).toBeNull();
  });

  it('reads the shown-payload digest when sent, and refuses a malformed one', () => {
    const shown = 'b'.repeat(64);
    expect(readViewerRequest({ ...message('hello'), shown })).toEqual({ type: 'hello', requestId: 'request-0001', shown });
    expect(readViewerRequest({ ...message('hello'), shown: 'B'.repeat(64) })).toBeNull();
    expect(readViewerRequest({ ...message('hello'), shown: 7 })).toBeNull();
  });

  it('refuses a viewer tab that reports a design other than the one handed to it', async () => {
    const { instance, handoff, project, calls } = bridge();
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    const handed = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(handoff()))),
      (byte) => byte.toString(16).padStart(2, '0')).join('');
    await instance.handle({ data: { ...message('hello'), shown: handed }, origin, source: viewer.window });
    expect(viewer.sent[0]).toMatchObject({ type: 'hello', available: true });
    const other = 'c'.repeat(64);
    await instance.handle({ data: { ...message('hello', 'request-0002'), shown: other }, origin, source: viewer.window });
    expect(viewer.sent[1]).toMatchObject({ type: 'hello', available: false, message: expect.stringContaining('no longer showing') });
    await instance.handle({ data: { ...message('create', 'request-0003'), shown: other }, origin, source: viewer.window });
    expect(viewer.sent[2]).toMatchObject({ type: 'create', ok: false, retryable: false });
    expect(calls).toEqual({ begun: 0, saved: 0, sent: 0 });
    await instance.handle({ data: { ...message('create', 'request-0004'), shown: handed }, origin, source: viewer.window });
    expect(viewer.sent[3]).toMatchObject({ type: 'create', ok: true });
  });

  it('refuses, rather than throwing, when it cannot compute the digest', async () => {
    const { instance, handoff, project } = bridge();
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    const digest = vi.spyOn(crypto.subtle, 'digest').mockRejectedValue(new Error('no subtle crypto'));
    try {
      await instance.handle({ data: { ...message('hello'), shown: 'a'.repeat(64) }, origin, source: viewer.window });
      expect(viewer.sent[0]).toMatchObject({ type: 'hello', available: false });
    } finally {
      digest.mockRestore();
    }
  });

  it('answers hello with consent text and asks for a new view after an edit', async () => {
    const { instance, edit, handoff, project } = bridge();
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('hello'), origin, source: viewer.window });
    expect(viewer.sent[0]).toEqual({ ...message('hello'), available: true, title: 'Flame Maple', author: 'Tero',
      terms: [...SHARE_TERMS], changedSinceView: false });
    edit('Flame Maple v2');
    await instance.handle({ data: message('hello', 'request-0002'), origin, source: viewer.window });
    expect(viewer.sent[1]).toMatchObject({ available: false, message: expect.stringContaining('Reopen View in 3D') });
  });

  it('does not upload a changed design after the confirmation was displayed', async () => {
    const { instance, edit, handoff, calls, project } = bridge();
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('hello'), origin, source: viewer.window });
    edit('A different design');
    await instance.handle({ data: message('create', 'request-0002'), origin, source: viewer.window });
    expect(viewer.sent[1]).toMatchObject({ ok: false, message: expect.stringContaining('Reopen View in 3D') });
    expect(calls.sent).toBe(0);
  });

  it('ignores other origins, unregistered windows and malformed messages', async () => {
    const { instance, handoff, project } = bridge();
    const viewer = tab();
    const stranger = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('hello'), origin: 'https://evil.example', source: viewer.window });
    await instance.handle({ data: message('hello'), origin, source: stranger.window });
    await instance.handle({ data: { type: 'hello' }, origin, source: viewer.window });
    expect(viewer.sent).toEqual([]);
    expect(stranger.sent).toEqual([]);
  });

  it('reports why a design cannot be shared', async () => {
    const { instance, handoff, calls, project } = bridge({ check: async () => ({ ok: false, reason: 'paused' }) });
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('hello'), origin, source: viewer.window });
    await instance.handle({ data: message('create', 'request-0002'), origin, source: viewer.window });
    expect(viewer.sent[0]).toMatchObject({ available: false, message: expect.stringContaining('paused') });
    expect(viewer.sent[1]).toMatchObject({ ok: false, retryable: false });
    expect(calls.begun).toBe(0);
  });

  it('creates the link from the editor project and returns only the short link', async () => {
    const { instance, handoff, calls, project } = bridge();
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('create'), origin, source: viewer.window });
    expect(viewer.sent[0]).toEqual({ ...message('create'), ok: true, id: 'AbCdEfGhIjKlMnOpQrSt', url: `${origin}/share/AbCdEfGhIjKlMnOpQrSt` });
    expect(JSON.stringify(viewer.sent[0])).not.toContain(pending.managementSecret);
    expect(calls).toEqual({ begun: 1, saved: 1, sent: 1 });
  });

  it('never uploads when the recovery record cannot be saved', async () => {
    const { instance, handoff, calls, project } = bridge({ save: () => false });
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('create'), origin, source: viewer.window });
    expect(viewer.sent[0]).toMatchObject({ ok: false, retryable: false });
    expect(calls.sent).toBe(0);
  });

  it('retries the same confirmed request after a retryable failure', async () => {
    const results: ShareSendResult[] = [{ ok: false, code: 'network', retryable: true },
      { ok: true, id: 'AbCdEfGhIjKlMnOpQrSt', createdAt: '2026-10-26T00:00:00Z' }];
    const { instance, handoff, calls, project } = bridge({ send: async () => { calls.sent++; return results.shift()!; } });
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    await instance.handle({ data: message('create'), origin, source: viewer.window });
    await instance.handle({ data: message('create', 'request-0002'), origin, source: viewer.window });
    expect(viewer.sent[0]).toMatchObject({ ok: false, retryable: true });
    expect(viewer.sent[1]).toMatchObject({ ok: true });
    expect(calls.begun).toBe(1);
    expect(calls.sent).toBe(2);
  });

  it('refuses a second create while one is in flight', async () => {
    let finish: (result: ShareSendResult) => void = () => undefined;
    const { instance, handoff, calls, project } = bridge({ send: () => { calls.sent++; return new Promise(resolve => { finish = resolve; }); } });
    const viewer = tab();
    instance.register(viewer.window, handoff(), project());
    const first = instance.handle({ data: message('create'), origin, source: viewer.window });
    await new Promise(resolve => setTimeout(resolve, 0));
    await instance.handle({ data: message('create', 'request-0002'), origin, source: viewer.window });
    finish({ ok: true, id: 'AbCdEfGhIjKlMnOpQrSt', createdAt: '2026-10-26T00:00:00Z' });
    await first;
    expect(viewer.sent.map(reply => reply.requestId)).toEqual(['request-0002', 'request-0001']);
    expect(viewer.sent[0]).toMatchObject({ ok: false, retryable: true });
    expect(calls.sent).toBe(1);
  });
});
