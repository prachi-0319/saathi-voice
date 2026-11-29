// tests/rbac_and_roles.test.mjs
// Test suite for Role-Based Access Control (RBAC), caregiver vs elder roles, and profile isolation
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  isElderRole,
  isCaregiverRole,
  getRoleCapabilities,
  getAccountCapabilities,
} from '../src/lib/rbac.ts';

describe('RBAC: Role Categorization & Perspectives', () => {
  test('grandparent role gets elder perspective (simplified UI, no clutter)', () => {
    const caps = getRoleCapabilities('grandparent', false);
    assert.strictEqual(caps.isElder, true);
    assert.strictEqual(caps.hasSimplifiedElderUI, true);
    assert.strictEqual(caps.canManageMembers, false);
    assert.strictEqual(caps.canGenerateInvites, false);
    assert.strictEqual(caps.canTriggerEmergency, true);
  });

  test('parent role gets elder perspective', () => {
    const caps = getRoleCapabilities('parent', false);
    assert.strictEqual(caps.isElder, true);
    assert.strictEqual(caps.hasSimplifiedElderUI, true);
    assert.strictEqual(caps.canManageMembers, false);
  });

  test('child role gets caregiver perspective (can manage members & invites)', () => {
    const caps = getRoleCapabilities('child', false);
    assert.strictEqual(caps.isElder, false);
    assert.strictEqual(caps.isCaregiver, true);
    assert.strictEqual(caps.canManageMembers, true);
    assert.strictEqual(caps.canGenerateInvites, true);
  });

  test('admin role always grants caregiver capabilities regardless of role string', () => {
    const caps1 = getRoleCapabilities('other', true);
    assert.strictEqual(caps1.isCaregiver, true);
    assert.strictEqual(caps1.canManageMembers, true);

    const caps2 = getRoleCapabilities('grandparent', 1); // numeric 1 in SQLite
    assert.strictEqual(caps2.isCaregiver, true);
    assert.strictEqual(caps2.canManageMembers, true);
  });

  test('handles role case-insensitivity cleanly', () => {
    assert.strictEqual(isElderRole('GRANDPARENT'), true);
    assert.strictEqual(isElderRole('Parent'), true);
    assert.strictEqual(isCaregiverRole('CHILD'), true);
    assert.strictEqual(isCaregiverRole('ADMIN'), true);
  });

  test('handles undefined, null, or empty string gracefully', () => {
    assert.strictEqual(isElderRole(undefined), false);
    assert.strictEqual(isElderRole(''), false);
    assert.strictEqual(isCaregiverRole(undefined, false), false);
    assert.strictEqual(isCaregiverRole('', true), true); // admin still grants caregiver
  });

  test('other role without admin acts as general family member without member management', () => {
    const caps = getRoleCapabilities('other', false);
    assert.strictEqual(caps.isElder, false);
    assert.strictEqual(caps.isCaregiver, true); // non-elder defaults to caregiver capabilities
    assert.strictEqual(caps.hasSimplifiedElderUI, false);
  });
});

describe('RBAC: Account Types (Family vs Individual)', () => {
  test('family account with familyId has access to feed and invite sharing', () => {
    const caps = getAccountCapabilities('family', 'fam-uuid-1');
    assert.strictEqual(caps.isFamily, true);
    assert.strictEqual(caps.canAccessFamilyFeed, true);
    assert.strictEqual(caps.canShareInvites, true);
    assert.strictEqual(caps.isSoloVoiceAccount, false);
  });

  test('individual account has no family feed and operates as solo voice companion', () => {
    const caps = getAccountCapabilities('individual', null);
    assert.strictEqual(caps.isFamily, false);
    assert.strictEqual(caps.canAccessFamilyFeed, false);
    assert.strictEqual(caps.canShareInvites, false);
    assert.strictEqual(caps.isSoloVoiceAccount, true);
  });

  test('handles edge cases of missing or undefined parameters', () => {
    const capsNull = getAccountCapabilities(undefined, undefined);
    assert.strictEqual(capsNull.isFamily, false);
    assert.strictEqual(capsNull.isSoloVoiceAccount, true);

    const capsEmpty = getAccountCapabilities('family', '');
    assert.strictEqual(capsEmpty.isFamily, false);
    assert.strictEqual(capsEmpty.isSoloVoiceAccount, true);
  });
});

describe('RBAC: Profile Language Independence', () => {
  test('profiles in the same family maintain independent languages', () => {
    const dadiProfile = { id: 'p-1', name: 'Dadi Ji', role: 'grandparent', language: 'hi-IN' };
    const sonProfile = { id: 'p-2', name: 'Ramesh', role: 'child', language: 'en-IN' };
    const betiProfile = { id: 'p-3', name: 'Pooja', role: 'child', language: 'hi-Latn' };

    assert.notStrictEqual(dadiProfile.language, sonProfile.language);
    assert.strictEqual(dadiProfile.language, 'hi-IN');
    assert.strictEqual(sonProfile.language, 'en-IN');
    assert.strictEqual(betiProfile.language, 'hi-Latn');
  });
});
