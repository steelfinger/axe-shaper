import { describe, expect, it } from 'vitest';
import { bridgeBodyRefusal, isSharePagePath, SHARE_PAGE_METHODS } from '../hostingBridge';
import { renderShareErrorPage } from '../landingPage';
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

describe('share page routing', () => {
  it('answers GET and HEAD on share pages', () => {
    expect([...SHARE_PAGE_METHODS]).toEqual(['GET', 'HEAD']);
  });
  it('tells HTML share pages from the JSON API', () => {
    expect(isSharePagePath('/share/A0000000000000000001')).toBe(true);
    expect(isSharePagePath('/share/A0000000000000000001/3d')).toBe(true);
    expect(isSharePagePath('/api/shares/A0000000000000000001')).toBe(false);
    expect(isSharePagePath('/api/sharing-status')).toBe(false);
  });
  it('renders a refused body on a share page with the refusal\'s own status', () => {
    expect(renderShareErrorPage('malformed-request', 'https://example.test').status).toBe(400);
    expect(renderShareErrorPage('too-large', 'https://example.test').status).toBe(413);
    expect(renderShareErrorPage('quota-exceeded', 'https://example.test').status).toBe(429);
    expect(renderShareErrorPage('unavailable', 'https://example.test').status).toBe(503);
  });
});
