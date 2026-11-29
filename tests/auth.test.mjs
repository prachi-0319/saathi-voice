// tests/auth.test.mjs
// Test suite for JWT token signing, verification, tampering, and payload extraction
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from '../src/lib/auth.ts';

describe('Auth Layer: JWT Generation & Verification', () => {
  test('generates valid token with userId and email', () => {
    const payload = { userId: 'u-12345', email: 'test@example.com' };
    const token = signToken(payload);
    assert.ok(typeof token === 'string' && token.length > 20);

    const verified = verifyToken(token);
    assert.ok(verified !== null);
    assert.strictEqual(verified.userId, 'u-12345');
    assert.strictEqual(verified.email, 'test@example.com');
  });

  test('generates valid token with phone number', () => {
    const payload = { userId: 'u-67890', phone: '+919876543210' };
    const token = signToken(payload);
    const verified = verifyToken(token);
    assert.ok(verified !== null);
    assert.strictEqual(verified.userId, 'u-67890');
    assert.strictEqual(verified.phone, '+919876543210');
  });

  test('returns null when verifying tampered token', () => {
    const token = signToken({ userId: 'u-real' });
    const tampered = token.slice(0, -6) + 'abc123';
    assert.strictEqual(verifyToken(tampered), null);
  });

  test('returns null for empty string or malformed token', () => {
    assert.strictEqual(verifyToken(''), null);
    assert.strictEqual(verifyToken('not-a-valid-jwt-token'), null);
    assert.strictEqual(verifyToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.bad.signature'), null);
  });

  test('preserves payload attributes and ignores extra whitespace', () => {
    const payload = { userId: 'u-special-99', email: ' elder@saathi.app ' };
    const token = signToken(payload);
    const verified = verifyToken(token);
    assert.strictEqual(verified.userId, 'u-special-99');
    assert.strictEqual(verified.email, ' elder@saathi.app ');
  });
});
