// src/lib/rbac.ts
// Role-Based Access Control (RBAC) & Persona capabilities for Saathi
// Distinguishes Elder Mode (calm, accessible, simplified) vs Caregiver Mode (family administration)

export type ProfileRole = 'grandparent' | 'parent' | 'child' | 'other';

export interface ProfileLike {
  id?: string;
  name?: string;
  role?: string;
  language?: string;
  family_id?: string | null;
  is_admin?: boolean | number;
}

/**
 * Elders (grandparents, parents) get a calm, distraction-free voice-first interface.
 */
export function isElderRole(role?: string): boolean {
  if (!role) return false;
  const normalized = role.trim().toLowerCase();
  return normalized === 'grandparent' || normalized === 'parent';
}

/**
 * Caregivers (children, family admins, or explicitly non-elder roles) have management permissions.
 */
export function isCaregiverRole(role?: string, isAdmin?: boolean | number): boolean {
  if (Boolean(isAdmin)) return true;
  if (!role) return false;
  const normalized = role.trim().toLowerCase();
  if (normalized === 'child' || normalized === 'admin') return true;
  return !isElderRole(normalized);
}

/**
 * Evaluates detailed capabilities from profile role and admin status.
 */
export function getRoleCapabilities(role?: string, isAdmin: boolean | number = false) {
  const isElder = isElderRole(role);
  const isCaregiver = isCaregiverRole(role, isAdmin);

  return {
    isElder,
    isCaregiver,
    canManageMembers: isCaregiver,
    canGenerateInvites: isCaregiver,
    hasSimplifiedElderUI: isElder,
    canAccessSettings: true,
    canTriggerEmergency: true,
  };
}

/**
 * Evaluates account-level capabilities (Individual Solo Account vs Family Account).
 */
export function getAccountCapabilities(accountType?: string, familyId?: string | null) {
  const isFamily = (accountType === 'family' || Boolean(familyId)) && Boolean(familyId);
  return {
    isFamily,
    canAccessFamilyFeed: isFamily,
    canShareInvites: isFamily,
    isSoloVoiceAccount: !isFamily,
  };
}
