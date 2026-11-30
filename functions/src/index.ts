import { createHmac } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getAppCheck } from 'firebase-admin/app-check';
import { getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { defineInt, defineSecret, defineString } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';
import type { Request as FunctionsRequest } from 'firebase-functions/v2/https';
import { UPLOAD_POLICY_REVISION } from '../../src/sharing/projectAdmission';
import { renderShareErrorPage, renderShareLandingPage } from '../../src/sharing/landingPage';
import type { LandingPage } from '../../src/sharing/landingPage';
import { createSharingHttpHandler } from '../../src/sharing/sharingHttp';
import type { SharingRequestKind } from '../../src/sharing/sharingHttp';
import { isShareId, SharingContractError } from '../../src/sharing/sharingContract';
import type { ProjectDigest } from '../../src/sharing/sharingContract';
import { createSnapshotService } from '../../src/sharing/snapshotService';
import type { SnapshotStore } from '../../src/sharing/snapshotService';
import { assertSharingDeployment } from '../../src/sharing/deployment';
import { bridgeBodyRefusal, clientAddress, isSharePagePath, peerAddress, SHARE_PAGE_METHODS } from '../../src/sharing/hostingBridge';
import { createSharingIngress } from '../../src/sharing/ingressLimiter';
import type { SharingErrorCode } from '../../src/sharing/sharingContract';
import { createFirestoreSnapshotStore } from './firestoreSnapshotStore';

/**
 * The sharing API behind Hosting's `/api/**` and `/share/**` rewrites:
 * staging through firebase.staging.json, production (since v1.3.2-web.1)
 * through firebase.sharing-production.json.
 */
const RELEASE_TAG = defineString('SHARING_RELEASE_TAG');
const MAX_SCHEMA = defineInt('SHARING_MAX_ACCEPTED_SCHEMA');
/** HMAC key that turns the client IP into an opaque quota key. Never stored with records. */
const CLIENT_KEY_SECRET = defineSecret('SHARING_CLIENT_KEY_SECRET');
/**
 * Hosting sites allowed to front this API. Hosting sets X-Forwarded-Host to the
 * site domain; the direct cloudfunctions.net / run.app URLs do not, so this
 * refuses casual direct calls. It is not authentication: a direct caller can
 * forge both headers and pick its own quota key. It should not be able to
 * forge the last forwarded hop, its own address, so `PEER_PER_MINUTE` bounds
 * it however many keys it invents. That is inferred from the Hosting path
 * (the 2026-10-12 staging check saw Google's front end append the Hosting
 * proxy); it still needs checking with a direct run.app call, and if it does
 * not hold, the peer ceiling bounds nothing. Creation also needs a single-use App Check token, so
 * forged keys still cost one attestation each; the global daily cap bounds
 * the rest.
 */
const HOSTING_SITES = defineString('SHARING_HOSTING_SITES');
/** Absolute origin for canonical and social-card URLs. Never taken from a request Host header. */
const PUBLIC_ORIGIN = defineString('SHARING_PUBLIC_ORIGIN');

initializeApp();

/** Ingress limits per instance and client key. `maxInstances` bounds the total. */
const INGRESS_PER_MINUTE: Record<SharingRequestKind, number> = { create: 6, status: 60, read: 120, manage: 30, revoke: 10 };
/**
 * All requests from one connecting peer (`peerAddress`), per instance. Far
 * above what one client's own limits allow (226 a minute across every kind),
 * because through Hosting the peer is a Hosting proxy that many clients
 * share; a direct caller's peer is its own address, so this bounds it however
 * many client keys it invents. Raise it if real traffic through one Hosting
 * proxy ever meets it: a refusal here is a 429 for everyone behind that proxy.
 */
const PEER_PER_MINUTE = 1_200;
const ingress = createSharingIngress({ perClientPerMinute: INGRESS_PER_MINUTE, perPeerPerMinute: PEER_PER_MINUTE });

/** The service answers every storage failure with a fixed `unavailable`; the cause goes to private logs only. */
function loggedStore(store: SnapshotStore): SnapshotStore {
  return {
    async transaction(action, options) {
      try { return await store.transaction(action, options); } catch (error) {
        if (!(error instanceof SharingContractError)) logger.error('sharing store transaction failed', error);
        throw error;
      }
    },
  };
}

let runtime: { service: ReturnType<typeof createSnapshotService>; handler: ReturnType<typeof createSharingHttpHandler> } | undefined;
function sharingRuntime() {
  if (runtime) return runtime;
  assertSharingDeployment(RELEASE_TAG.value(), MAX_SCHEMA.value());
  const service = createSnapshotService({
    releaseTag: RELEASE_TAG.value(),
    admission: { revision: UPLOAD_POLICY_REVISION, maxAcceptedProjectSchema: MAX_SCHEMA.value() },
    quotas: { globalPerDay: 100, clientPerHour: 10, clientPerDay: 25 },
  }, { store: loggedStore(createFirestoreSnapshotStore(getFirestore())) });
  const handler = createSharingHttpHandler({
    service,
    async verifyAppCheck(token) {
      // Single-use: a consumed token (a replay) is refused like an invalid one.
      // Only a token that fails verification returns false; an outage of the
      // verification service throws, so the adapter answers 503, not 401.
      let result;
      try { result = await getAppCheck().verifyToken(token, { consume: true }); } catch (error) {
        const code = (error as { code?: string }).code;
        if (code === 'app-check/invalid-argument' || code === 'app-check/app-check-token-expired') return false;
        // The adapter turns this into a fixed 503; the cause belongs in private logs.
        logger.error('App Check verification failed', { code, detail: (error as Error).message });
        throw error;
      }
      return !result.alreadyConsumed;
    },
    async allowRequest(kind, context) { return ingress.allow(kind, context.clientKey, context.peerKey); },
  });
  runtime = { service, handler };
  return runtime;
}

function jsonError(code: SharingErrorCode): Response {
  return new Response(JSON.stringify({ error: { code } }), { status: new SharingContractError(code).status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function htmlResponse(page: LandingPage): Response {
  return new Response(page.html, { status: page.status, headers: page.headers });
}

/**
 * `/share/:id` (the landing page) and `/share/:id/3d` (a redirect into the
 * pinned viewer's complete-snapshot `?share=` route).
 * Null for anything else, which goes to the JSON API adapter.
 */
async function sharePage(req: FunctionsRequest, clientKey: string, peerKey: string): Promise<Response | null> {
  const match = /^\/share\/([^/]+)(\/3d)?\/?$/.exec(req.path);
  if (!match) return null;
  const origin = PUBLIC_ORIGIN.value();
  if (!SHARE_PAGE_METHODS.includes(req.method)) {
    return new Response(null, { status: 405, headers: { Allow: SHARE_PAGE_METHODS.join(', ') } });
  }
  if (!ingress.allow('read', clientKey, peerKey)) return htmlResponse(renderShareErrorPage('quota-exceeded', origin));
  if (!isShareId(match[1])) return htmlResponse(renderShareErrorPage('invalid-id', origin));
  try {
    const envelope = await sharingRuntime().service.read(match[1]);
    if (!match[2]) return htmlResponse(renderShareLandingPage(envelope, origin));
    return new Response(null, { status: 302, headers: {
      Location: `/viewer3d/?share=${envelope.id}`, 'Cache-Control': 'public, max-age=300, s-maxage=300',
      'Referrer-Policy': 'same-origin',
    } });
  } catch (error) {
    return htmlResponse(renderShareErrorPage(error instanceof SharingContractError ? error.code : 'unavailable', origin));
  }
}

/** Express (already buffered by the Functions framework) -> Fetch Request. */
function toFetchRequest(req: FunctionsRequest, signal: AbortSignal): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(name, value);
    else if (Array.isArray(value)) for (const item of value) headers.append(name, item);
  }
  const raw = req.rawBody as Buffer | undefined;
  // The adapter contract: an absent or zero-byte body is null, never an empty
  // stream. A view of the framework's buffer rather than a second copy here;
  // Request still makes one copy of it while being built. The caller has
  // already refused anything over the creation limit (`bridgeBodyRefusal`),
  // so that copy is at most 512 KiB.
  const body = raw && raw.byteLength > 0 ? new Uint8Array(raw.buffer as ArrayBuffer, raw.byteOffset, raw.byteLength) : null;
  if (body) headers.set('content-length', String(body.byteLength));
  return new Request(new URL(req.originalUrl, `https://${req.hostname}`), { method: req.method, headers, body, signal });
}

export const sharingApi = onRequest({
  region: 'europe-north1',
  maxInstances: 2,
  concurrency: 20,
  timeoutSeconds: 20,
  // The framework buffers each body (up to its 10 MiB parser limit) before
  // this code can refuse it, so 20 concurrent maximum-size posts hold about
  // 200 MiB on their own: 256 MiB left no headroom.
  memory: '512MiB',
  invoker: 'public',
  secrets: [CLIENT_KEY_SECRET],
}, async (req, res) => {
  const abort = new AbortController();
  res.on('close', () => { if (!res.writableFinished) abort.abort(); });
  let response: Response;
  const address = clientAddress(req.get('x-forwarded-for'));
  const peer = peerAddress(req.get('x-forwarded-for'));
  if (!address || !peer || !HOSTING_SITES.value().split(',').includes(req.get('x-forwarded-host') ?? '')) {
    logger.warn('sharing request without a trusted client address');
    response = new Response(JSON.stringify({ error: { code: 'unavailable' } }), { status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  } else {
    const clientKey = `sha256:${createHmac('sha256', CLIENT_KEY_SECRET.value()).update(address).digest('hex')}` as ProjectDigest;
    const bodyRefusal = bridgeBodyRefusal(req.method, (req.rawBody as Buffer | undefined)?.byteLength ?? 0);
    try {
      if (bodyRefusal) {
        response = isSharePagePath(req.path)
          ? htmlResponse(renderShareErrorPage(bodyRefusal, PUBLIC_ORIGIN.value()))
          : jsonError(bodyRefusal);
      } else {
        response = await sharePage(req, clientKey, peer)
          ?? await sharingRuntime().handler(toFetchRequest(req, abort.signal), { clientKey, peerKey: peer });
      }
    } catch (error) {
      logger.error('sharing handler failed', error);
      response = new Response(JSON.stringify({ error: { code: 'unavailable' } }), { status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
  }
  res.status(response.status);
  response.headers.forEach((value, name) => res.setHeader(name, value));
  res.send(Buffer.from(await response.arrayBuffer()));
});
