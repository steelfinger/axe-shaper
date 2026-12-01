import { describe, expect, it } from 'vitest';
import { createIngressLimiter, createSharingIngress, INGRESS_WINDOW_MS } from '../ingressLimiter';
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

describe('createIngressLimiter exhausted', () => {
  it('reads the count without adding to it, and treats a zero limit as spent', () => {
    const { now } = clock();
    const limiter = createIngressLimiter({ now });
    expect(limiter.exhausted('a', 2)).toBe(false);
    expect(limiter.size).toBe(0);
    limiter.allow('a', 2);
    expect(limiter.exhausted('a', 2)).toBe(false);
    limiter.allow('a', 2);
    expect(limiter.exhausted('a', 2)).toBe(true);
    expect(limiter.exhausted('unseen', 0)).toBe(true);
  });
});

describe('createIngressLimiter whenFull: admit', () => {
  it('lets an unseen key through, uncounted, instead of refusing it for capacity', () => {
    const { now } = clock();
    const limiter = createIngressLimiter({ maxKeys: 2, whenFull: 'admit', now });
    expect(limiter.allow('a', 1)).toBe(true);
    expect(limiter.allow('b', 1)).toBe(true);
    expect(limiter.allow('c', 1)).toBe(true);
    expect(limiter.allow('c', 1)).toBe(true);
    expect(limiter.size).toBe(2);
    expect(limiter.allow('a', 1)).toBe(false);
  });
});

describe('createSharingIngress', () => {
  it('counts a request against its peer only once its own client limit passes', () => {
    // One client behind a Hosting proxy hammering past its own limit must not
    // spend the proxy's shared budget and get everyone behind it refused.
    const { now } = clock();
    const ingress = createSharingIngress({ perClientPerMinute: { read: 2 }, perPeerPerMinute: 5, now });
    const results = Array.from({ length: 50 }, () => ingress.allow('read', 'noisy', 'proxy'));
    expect(results.filter(Boolean)).toHaveLength(2);
    for (const client of ['b', 'c', 'd']) expect(ingress.allow('read', client, 'proxy')).toBe(true);
    expect(ingress.allow('read', 'e', 'proxy')).toBe(false);
  });
  it('bounds a caller that mints a client key per request by its peer', () => {
    const { now } = clock();
    const ingress = createSharingIngress({ perClientPerMinute: { read: 120 }, perPeerPerMinute: 10, now });
    const results = Array.from({ length: 100 }, (_, index) => ingress.allow('read', `minted-${index}`, 'direct-caller'));
    expect(results.filter(Boolean)).toHaveLength(10);
    expect(ingress.allow('read', 'someone-else', 'hosting-proxy')).toBe(true);
  });
  it('does not let a peer over its limit fill the client map with minted keys', () => {
    // Checking the client first stored every minted key before the peer
    // refused it, so one direct caller could fill the map and lock out every
    // new client on the instance for the rest of the window.
    const { now } = clock();
    const ingress = createSharingIngress({ perClientPerMinute: { read: 120 }, perPeerPerMinute: 10, clientKeys: 20, now });
    for (let index = 0; index < 1_000; index++) ingress.allow('read', `minted-${index}`, 'direct-caller');
    for (let index = 0; index < 10; index++) expect(ingress.allow('read', `real-${index}`, `proxy-${index}`)).toBe(true);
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
