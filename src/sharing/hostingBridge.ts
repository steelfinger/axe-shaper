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
