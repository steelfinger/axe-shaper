import { MAX_CREATION_REQUEST_BYTES } from './sharingContract';
import type { SharingErrorCode } from './sharingContract';

/**
 * Why the Hosting bridge (functions/src/index.ts) must answer a request
 * itself instead of building a Fetch `Request` from it, or `null` to go on.
 *
 * Checked on the byte length the Functions framework already buffered
 * (`rawBody`, up to its 10 MiB parser limit), before anything copies it. The
 * HTTP adapter would refuse the same oversized body later, but only after the
 * bridge had copied all of it: at `concurrency: 20` on 256 MiB, a handful of
 * concurrent 10 MiB posts could run an instance out of memory.
 *
 * A GET or HEAD with a body cannot become a Fetch `Request` at all (the
 * constructor throws a TypeError, which surfaced as a 503); the adapter's own
 * rule for a body on a non-creation route is `malformed-request`.
 */
export function bridgeBodyRefusal(method: string, byteLength: number): SharingErrorCode | null {
  if (byteLength <= 0) return null;
  if (byteLength > MAX_CREATION_REQUEST_BYTES) return 'too-large';
  if (method === 'GET' || method === 'HEAD') return 'malformed-request';
  return null;
}

function forwardedHops(forwardedFor: string | undefined): string[] {
  return (forwardedFor ?? '').split(',').map(hop => hop.trim()).filter(Boolean);
}

/**
 * The client address behind Firebase Hosting. Verified on staging (2026-10-12):
 * Hosting discards any client-sent X-Forwarded-For and the Function receives
 * exactly "<client>, <hosting proxy>". Direct calls keep caller-sent entries on
 * the left, so take the second-to-last hop, never the leftmost. A direct
 * caller can still choose this value; see `peerAddress`.
 */
export function clientAddress(forwardedFor: string | undefined): string | null {
  const hops = forwardedHops(forwardedFor);
  return hops.length >= 2 ? hops[hops.length - 2] : null;
}

/**
 * The address that actually connected to the Function: the last hop, which
 * Google's front end appends (the same staging check saw it append the
 * Hosting proxy). Through Hosting it is a Hosting proxy shared by many
 * clients; for a direct call to the run.app URL it is the caller's own
 * address, which the caller cannot choose. Counting requests per peer is what
 * bounds a direct caller that invents a new client address on every request.
 */
export function peerAddress(forwardedFor: string | undefined): string | null {
  const hops = forwardedHops(forwardedFor);
  return hops.length >= 2 ? hops[hops.length - 1] : null;
}

/**
 * Methods a share page answers. HEAD is GET without the body (Express drops
 * it on send); link checkers and unfurlers probe with it, and a 405 read as
 * a broken link.
 */
export const SHARE_PAGE_METHODS: readonly string[] = Object.freeze(['GET', 'HEAD']);

/** `/share/:id` and `/share/:id/3d` answer with HTML pages, errors included; everything else is the JSON API. */
export function isSharePagePath(path: string): boolean {
  return path.startsWith('/share/');
}
