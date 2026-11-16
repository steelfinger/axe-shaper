import { describe, expect, it } from 'vitest';
import { SHARING_RELEASE, SUPPORT_MANIFESTS, validateRecordedSharingRelease } from '../deployment';

describe('recorded sharing release', () => {
  it('keeps the v1.2.0 web and pinned v0.1.20 viewer at their actual schema 7 ceiling', () => {
    expect(SUPPORT_MANIFESTS['v1.2.0']).toMatchObject({ webReadSchema: 7, viewerReadSchema: 7 });
    expect(SUPPORT_MANIFESTS['v1.2.0'].minimumEditableIpadVersionBySchema[8]).toBeNull();
  });
  it('compares hotfix compatibility against an independent recorded baseline', () => {
    expect(validateRecordedSharingRelease(SHARING_RELEASE)).toEqual([]);
    // v1.3.2 hotfixes may not raise admission to 10 or turn schema 10 authoring on.
    const v132Hotfix = { ...SHARING_RELEASE, releaseTag: 'v1.3.2-web.5', baseCoordinatedTag: 'v1.3.2',
      confirmedIpadVersion: '1.3.2', confirmedIpadEditableSchema: 9, maxAcceptedProjectSchema: 9, schema10Authoring: false };
    expect(validateRecordedSharingRelease(v132Hotfix)).toEqual([]);
    expect(validateRecordedSharingRelease({ ...v132Hotfix, maxAcceptedProjectSchema: 10, confirmedIpadEditableSchema: 10 }))
      .toContain('hotfix-changes-compatibility');
    expect(validateRecordedSharingRelease({ ...v132Hotfix, schema10Authoring: true }))
      .toContain('hotfix-changes-compatibility');
    // And a v1.5.1 hotfix keeps what v1.5.1 admits and authors.
    const v151Hotfix = { ...SHARING_RELEASE, releaseTag: 'v1.5.1-web.1' };
    expect(validateRecordedSharingRelease(v151Hotfix)).toEqual([]);
    expect(validateRecordedSharingRelease({ ...v151Hotfix, schema10Authoring: false }))
      .toContain('hotfix-changes-compatibility');
    expect(validateRecordedSharingRelease({ ...v151Hotfix, schema9Authoring: false }))
      .toContain('hotfix-changes-compatibility');
  });
  it('admits everything schema 10 authoring can write', () => {
    expect(validateRecordedSharingRelease({ ...SHARING_RELEASE, releaseTag: 'v1.5.1', maxAcceptedProjectSchema: 9 }))
      .toContain('authoring-exceeds-admission');
  });
});
