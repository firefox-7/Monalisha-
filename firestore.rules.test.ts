import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Static verification suite for the "Dirty Dozen" invariants in firestore.rules
 * and blueprint-synchronized ContactMessage validation helpers.
 */
import { validateContactSubmission, CONTACT_LIMITS } from './src/utils/resumeHelpers';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');

test('firestore.rules enforces default-deny, create-only contactMessages, and zero public reads', () => {
  const rulesText = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesText, /match \/contactMessages\/\{messageId\}/);
  assert.match(rulesText, /allow get, list, update, delete: if false;/);
  assert.match(rulesText, /data\.keys\(\)\.hasAll\(\['name', 'companyRole', 'email', 'message', 'createdAt'\]\)/);
  assert.match(rulesText, /data\.keys\(\)\.hasOnly\(\['name', 'companyRole', 'email', 'message', 'createdAt'\]\)/);
  assert.match(rulesText, /data\.createdAt == request\.time/);
  assert.match(rulesText, /isValidId\(messageId\)/);
});

test('Dirty Dozen payload validation rejects invalid, oversized, short, and honeypot submissions', () => {
  // Missing / empty required fields
  assert.equal(
    validateContactSubmission({
      name: '',
      companyRole: 'Acme Editorial',
      email: 'recruiter@acme.com',
      message: 'We have a full-time content writer role open.',
      honeypot: '',
    }).valid,
    false,
  );

  // Invalid email format
  assert.equal(
    validateContactSubmission({
      name: 'Priya',
      companyRole: 'HR Lead',
      email: 'not-an-email',
      message: 'We have a full-time content writer role open.',
      honeypot: '',
    }).valid,
    false,
  );

  // Short message (< 10 chars)
  assert.equal(
    validateContactSubmission({
      name: 'Priya',
      companyRole: 'HR Lead',
      email: 'priya@company.com',
      message: 'Hello',
      honeypot: '',
    }).valid,
    false,
  );

  // Oversized message (> 2000 chars)
  assert.equal(
    validateContactSubmission({
      name: 'Priya',
      companyRole: 'HR Lead',
      email: 'priya@company.com',
      message: 'a'.repeat(CONTACT_LIMITS.messageMax + 1),
      honeypot: '',
    }).valid,
    false,
  );

  // Spam honeypot triggered
  const botResult = validateContactSubmission({
    name: 'Spammer',
    companyRole: 'Bot',
    email: 'bot@spam.example',
    message: 'Buy cheap backlinks right now on our site!',
    honeypot: 'https://spam.example',
  });
  assert.equal(botResult.valid, false);
  assert.equal(botResult.isSpam, true);

  // Valid recruiter payload passes
  const goodResult = validateContactSubmission({
    name: 'Ananya Verma',
    companyRole: 'Editorial Lead, Civic Press',
    email: 'ananya@civicpress.in',
    message: 'We would love to schedule an interview for our Content Writer opening.',
    honeypot: '',
  });
  assert.equal(goodResult.valid, true);
  assert.equal(goodResult.isSpam, false);
});
