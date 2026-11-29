import { describe, expect, it } from 'vitest';
import { createIngressLimiter, INGRESS_WINDOW_MS } from '../ingressLimiter';
import { clientAddress, peerAddress } from '../hostingBridge';

function clock(start = 10 * INGRESS_WINDOW_MS) {
  let time = start;
  return { now: () => time, advance: (ms: number) => { time += ms; } };
}

describe('createIngressLimiter', () => {
  it('counts per key in fixed windows and resets at the boundary', () => {
    const { now, advance } = clock();
    const limiter = createIngressLimiter({ now });
    expect([1, 2, 3].map(() => limiter.allow('a', 2))).toEqual([true, true, false]);
    expect(limiter.allow('b', 2)).toBe(true);
    advance(INGRESS_WINDOW_MS);
    expect(limiter.allow('a', 2)).toBe(true);
  });

  it('never resets a live counter when the map fills up', () => {
    // The old limiter cleared itself past 10,000 keys, so minting keys reset
    // everyone's counter, including the minter's own real one.
    const { now } = clock();
    const limiter = createIngressLimiter({ maxKeys: 100, now });
    expect(limiter.allow('victim', 1)).toBe(true);
    expect(limiter.allow('victim', 1)).toBe(false);
    for (let index = 0; index < 1_000; index++) limiter.allow(`minted-${index}`, 1_000);
    expect(limiter.size).toBe(100);
    expect(limiter.allow('victim', 1)).toBe(false);
  });

  it('refuses a new key while full of live entries, and makes room from finished windows', () => {
    const { now, advance } = clock();
    const limiter = createIngressLimiter({ maxKeys: 3, now });
    for (const key of ['a', 'b', 'c']) expect(limiter.allow(key, 10)).toBe(true);
    expect(limiter.allow('d', 10)).toBe(false);
    expect(limiter.allow('a', 10)).toBe(true);
    advance(INGRESS_WINDOW_MS);
    expect(limiter.allow('d', 10)).toBe(true);
    expect(limiter.size).toBe(1);
  });
});

describe('forwarded addresses', () => {
  it('reads the client as the second-to-last hop and the peer as the last', () => {
    // Through Hosting: exactly "<client>, <hosting proxy>".
    expect(clientAddress('203.0.113.7, 35.0.0.1')).toBe('203.0.113.7');
    expect(peerAddress('203.0.113.7, 35.0.0.1')).toBe('35.0.0.1');
    // A direct call with a forged entry: the client is forgeable, the peer is not.
    expect(clientAddress('1.1.1.1, 9.9.9.9, 198.51.100.4')).toBe('9.9.9.9');
    expect(peerAddress('1.1.1.1, 9.9.9.9, 198.51.100.4')).toBe('198.51.100.4');
  });
  it('has neither without two hops', () => {
    for (const header of [undefined, '', '198.51.100.4', ' , ']) {
      expect(clientAddress(header)).toBeNull();
      expect(peerAddress(header)).toBeNull();
    }
  });
});
