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
  readonly size: number;
}

export const INGRESS_WINDOW_MS = 60_000;

export function createIngressLimiter(options: { maxKeys?: number; now?: () => number } = {}): IngressLimiter {
  const maxKeys = options.maxKeys ?? 10_000;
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
        if (entries.size >= maxKeys) return false;
      }
      entries.set(key, { windowStart, count: 1 });
      return limitPerMinute >= 1;
    },
    get size() { return entries.size; },
  };
}
