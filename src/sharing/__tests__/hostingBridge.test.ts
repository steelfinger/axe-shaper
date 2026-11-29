import { describe, expect, it } from 'vitest';
import { bridgeBodyRefusal } from '../hostingBridge';
import { MAX_CREATION_REQUEST_BYTES } from '../sharingContract';

describe('bridgeBodyRefusal', () => {
  it('lets an empty body through for every method', () => {
    for (const method of ['GET', 'HEAD', 'POST', 'DELETE']) expect(bridgeBodyRefusal(method, 0)).toBeNull();
  });
  it('refuses an oversized body before it is copied, whatever the method', () => {
    for (const method of ['POST', 'GET', 'DELETE']) {
      expect(bridgeBodyRefusal(method, MAX_CREATION_REQUEST_BYTES + 1)).toBe('too-large');
      expect(bridgeBodyRefusal(method, 10 * 1024 * 1024)).toBe('too-large');
    }
    expect(bridgeBodyRefusal('POST', MAX_CREATION_REQUEST_BYTES)).toBeNull();
  });
  it('refuses a GET or HEAD body, which cannot become a Fetch Request', () => {
    expect(bridgeBodyRefusal('GET', 2)).toBe('malformed-request');
    expect(bridgeBodyRefusal('HEAD', 2)).toBe('malformed-request');
    expect(() => new Request('https://example.test/', { method: 'GET', body: 'x' })).toThrow(TypeError);
    expect(bridgeBodyRefusal('DELETE', 2)).toBeNull();
  });
});
