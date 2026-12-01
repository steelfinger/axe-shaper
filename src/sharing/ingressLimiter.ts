/**
 * Per-instance fixed-window request counters for the sharing bridge
 * (functions/src/index.ts). Cheap and approximate by design: `maxInstances`
 * bounds the total, and creation is also bounded by single-use App Check
 * tokens and the stored daily quotas.
 *
 * The map is bounded without ever resetting counters that are still live.
 * It used to `clear()` itself past 10,000 keys, which let anyone who could
 * mint keys (a direct caller choosing its own forwarded address) reset every
 * client's counter, their own real one included. Now a full map first drops
 * entries from finished windows, at most once per window so a flood cannot
 * turn it into a scan per request; if it is still full, a key it has not
 * seen this window is refused until the next one. Existing clients keep
 * their counts.
 */
export interface IngressLimiter {
  /** Counts one request against `key` and says whether it is within `limitPerMinute`. */
  allow(key: string, limitPerMinute: number): boolean;
  /** Whether `key` has already used `limitPerMinute` this window. Counts nothing and stores nothing. */
  exhausted(key: string, limitPerMinute: number): boolean;
  readonly size: number;
}

export const INGRESS_WINDOW_MS = 60_000;

export function createIngressLimiter(options: {
  maxKeys?: number;
  /**
   * What a full map does with a key it has not seen this window: `refuse` it
   * (the default), or `admit` it without counting. `admit` suits keys a caller
   * cannot mint (connecting peers), where refusing for capacity would turn
   * away everyone behind a new Hosting proxy.
   */
  whenFull?: 'refuse' | 'admit';
  now?: () => number;
} = {}): IngressLimiter {
  const maxKeys = options.maxKeys ?? 10_000;
  const admitWhenFull = options.whenFull === 'admit';
  const now = options.now ?? Date.now;
  const entries = new Map<string, { windowStart: number; count: number }>();
  let sweptWindow = -1;
  return {
    allow(key, limitPerMinute) {
      const time = now();
      const windowStart = time - (time % INGRESS_WINDOW_MS);
      const entry = entries.get(key);
      if (entry && entry.windowStart === windowStart) return ++entry.count <= limitPerMinute;
      if (!entry && entries.size >= maxKeys) {
        if (sweptWindow !== windowStart) {
          sweptWindow = windowStart;
          for (const [staleKey, stale] of entries) if (stale.windowStart !== windowStart) entries.delete(staleKey);
        }
        if (entries.size >= maxKeys) return admitWhenFull;
      }
      entries.set(key, { windowStart, count: 1 });
      return limitPerMinute >= 1;
    },
    exhausted(key, limitPerMinute) {
      // A zero limit admits nothing, as `allow` says for it.
      if (limitPerMinute < 1) return true;
      const time = now();
      const entry = entries.get(key);
      return entry !== undefined && entry.windowStart === time - (time % INGRESS_WINDOW_MS)
        && entry.count >= limitPerMinute;
    },
    get size() { return entries.size; },
  };
}

/**
 * The sharing bridge's two ceilings. A peer that has already used its limit
 * this window is refused before anything else - without that, each refused
 * request still stored its (possibly minted) client key first, so one direct
 * caller could fill the client map in a window and lock out every new client
 * on the instance. Otherwise the client's own per-kind limit is counted
 * first, and only a request that passes it counts against its connecting
 * peer. Counting the peer first let one client behind a Hosting proxy spend
 * that proxy's shared budget with requests its own limit was already
 * refusing, and so get everyone behind the proxy refused too.
 *
 * Clients and peers keep separate maps. A client key can be minted (a direct
 * caller picks its forwarded client address), so the client map refuses keys
 * it has not seen once full; since a peer adds at most its own limit of new
 * client keys per window, filling it takes dozens of real addresses. A peer
 * cannot be minted, so the peer map is never the reason a request is refused
 * for capacity.
 */
export function createSharingIngress<Kind extends string>(options: {
  perClientPerMinute: Record<Kind, number>;
  perPeerPerMinute: number;
  clientKeys?: number;
  now?: () => number;
}) {
  const clients = createIngressLimiter({ maxKeys: options.clientKeys ?? 50_000, now: options.now });
  const peers = createIngressLimiter({ maxKeys: 10_000, whenFull: 'admit', now: options.now });
  return {
    allow(kind: Kind, clientKey: string, peerKey?: string): boolean {
      if (peerKey !== undefined && peers.exhausted(peerKey, options.perPeerPerMinute)) return false;
      if (!clients.allow(`${kind}:${clientKey}`, options.perClientPerMinute[kind])) return false;
      return peerKey === undefined || peers.allow(peerKey, options.perPeerPerMinute);
    },
  };
}
