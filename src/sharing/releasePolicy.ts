/** Deployment recency comes from the release ledger, never SemVer sorting. */
const VERSION = '(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)';
const TAG = new RegExp(`^(v${VERSION})(?:-web\\.([1-9]\\d*))?$`);
const IPAD_VERSION = new RegExp(`^${VERSION}$`);

export function parseSharingReleaseTag(tag: string): { baseCoordinatedTag: string; hotfix: boolean } | null {
  const match = TAG.exec(tag);
  return match ? { baseCoordinatedTag: match[1], hotfix: !!match[2] } : null;
}

/** Compatibility portion of the eventual complete deployment manifest. */
export interface SharingReleasePolicy {
  releaseTag: string;
  baseCoordinatedTag: string;
  confirmedIpadVersion: string;
  confirmedIpadEditableSchema: number;
  maxAcceptedProjectSchema: number;
  serverReadSchema: number;
  webReadSchema: number;
  viewerReadSchema: number;
  /** The release lane's `VITE_SCHEMA_9_AUTHORING`: jacks (8) and body material (9). */
  schema9Authoring: boolean;
  /**
   * The release lane's `VITE_SCHEMA_10_AUTHORING`: knob types and finishes and
   * the pickguard finish (10). Absent in records that predate it, read as off.
   */
  schema10Authoring?: boolean;
}

export type ReleasePolicyError = 'invalid-release-tag' | 'invalid-ipad-version' | 'coordinated-version-mismatch' | 'invalid-schema' |
  'schema-exceeds-reader' | 'schema-exceeds-ipad' | 'authoring-exceeds-admission' | 'hotfix-changes-compatibility';

/** Pure policy check. Supplied iPad evidence must still be verified before deployment. */
export function validateSharingReleasePolicy(
  policy: SharingReleasePolicy,
  basePolicy?: SharingReleasePolicy,
): ReleasePolicyError[] {
  const errors = new Set<ReleasePolicyError>();
  const tag = parseSharingReleaseTag(policy.releaseTag);
  if (!tag || tag.baseCoordinatedTag !== policy.baseCoordinatedTag) errors.add('invalid-release-tag');
  if (!IPAD_VERSION.test(policy.confirmedIpadVersion)) errors.add('invalid-ipad-version');
  if (tag && tag.baseCoordinatedTag !== `v${policy.confirmedIpadVersion}`) errors.add('coordinated-version-mismatch');
  const ceilings = [policy.confirmedIpadEditableSchema, policy.maxAcceptedProjectSchema,
    policy.serverReadSchema, policy.webReadSchema, policy.viewerReadSchema];
  if (ceilings.some(value => !Number.isSafeInteger(value) || value < 3)) errors.add('invalid-schema');
  if ([policy.serverReadSchema, policy.webReadSchema, policy.viewerReadSchema]
    .some(value => value < policy.maxAcceptedProjectSchema)) errors.add('schema-exceeds-reader');
  if (policy.maxAcceptedProjectSchema > policy.confirmedIpadEditableSchema) errors.add('schema-exceeds-ipad');
  // Authoring writes up to 9, so admission has to accept everything it can write.
  if (policy.schema9Authoring && policy.maxAcceptedProjectSchema < 9) errors.add('authoring-exceeds-admission');
  if (policy.schema10Authoring && (!policy.schema9Authoring || policy.maxAcceptedProjectSchema < 10)) {
    errors.add('authoring-exceeds-admission');
  }
  if (tag?.hotfix && (!basePolicy || basePolicy.releaseTag !== tag.baseCoordinatedTag ||
    basePolicy.baseCoordinatedTag !== tag.baseCoordinatedTag ||
    policy.maxAcceptedProjectSchema !== basePolicy.maxAcceptedProjectSchema ||
    policy.schema9Authoring !== basePolicy.schema9Authoring ||
    !!policy.schema10Authoring !== !!basePolicy.schema10Authoring ||
    policy.confirmedIpadVersion !== basePolicy.confirmedIpadVersion ||
    policy.confirmedIpadEditableSchema !== basePolicy.confirmedIpadEditableSchema)) {
    errors.add('hotfix-changes-compatibility');
  }
  return [...errors];
}
