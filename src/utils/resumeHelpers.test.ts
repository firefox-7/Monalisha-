import test from 'node:test';
import assert from 'node:assert/strict';
import { resume, type ResumeData } from '../data/resume';
import {
  buildHiringMailto,
  buildPersonJsonLd,
  filterVisibleStrings,
  getPrintResumeData,
  getVisibleEducation,
  getVisibleExperience,
  getVisibleSamples,
  hasSubstantiveResumeData,
  isPlaceholderValue,
  serializeVerifiedResumeFacts,
  SlidingWindowRateLimiter,
} from './resumeHelpers';

test('isPlaceholderValue detects empty strings and bracketed placeholders', () => {
  assert.equal(isPlaceholderValue(''), true);
  assert.equal(isPlaceholderValue('   '), true);
  assert.equal(isPlaceholderValue('[Role Title]'), true);
  assert.equal(isPlaceholderValue('[Company] — Government PR Team'), true);
  assert.equal(isPlaceholderValue('Akhya India, Patna'), false);
  assert.equal(isPlaceholderValue('Content Writing'), false);
});

test('showPlaceholders=false hides all unfilled fields, skills, and empty samples', () => {
  const realSkills = filterVisibleStrings(resume.educationSection.skills, false);
  assert.equal(realSkills.includes('[Skill]'), false);
  assert.equal(realSkills.includes('Content Writing'), true);

  const visibleSamples = getVisibleSamples(resume.workSection.items, 'All', false);
  assert.equal(visibleSamples.length, 0);

  const visibleEdu = getVisibleEducation(resume.educationSection.items, false);
  assert.equal(visibleEdu.length, 0);

  const visibleExp = getVisibleExperience(resume.experienceSection.items, false);
  assert.equal(visibleExp.length, 1);
  assert.equal(visibleExp[0].organization, 'Akhya India — Soochna Bhavan, Patna');
  assert.equal(visibleExp[0].role, null);
  assert.equal(visibleExp[0].bullets.length, 0);
});

test('hasSubstantiveResumeData hides AI tools while placeholder data is active', () => {
  assert.equal(hasSubstantiveResumeData(resume), false);

  const filledResume: ResumeData = {
    ...resume,
    showPlaceholders: false,
    contactSection: {
      ...resume.contactSection,
      email: 'monalisha@example.com',
    },
  };
  assert.equal(hasSubstantiveResumeData(filledResume), true);
});

test('getPrintResumeData and buildPersonJsonLd never leak [placeholders]', () => {
  const printData = getPrintResumeData(resume);
  assert.equal(printData.contact.email, null);
  assert.equal(printData.contact.phone, null);
  assert.equal(printData.contact.location, 'Patna, Bihar');
  assert.equal(printData.skills.some((s) => s.includes('[')), false);

  const jsonLd = buildPersonJsonLd(resume, 'https://example.com');
  const knowsAbout = jsonLd.knowsAbout as string[];
  assert.equal(knowsAbout.some((s) => /\[[^\]]+\]/.test(s)), false);
  assert.equal(jsonLd.name, 'Monalisha');
  assert.equal(jsonLd.email, undefined);
});

test('serializeVerifiedResumeFacts excludes placeholders and keeps verified facts', () => {
  const facts = serializeVerifiedResumeFacts(resume);
  assert.equal(facts.includes('[Role Title]'), false);
  assert.equal(facts.includes('[Email]'), false);
  assert.match(facts, /Akhya India/);
  assert.match(facts, /Patna, Bihar/);
});

test('buildHiringMailto omits placeholder recipient email and encodes subject/body', () => {
  const href = buildHiringMailto('[Email]', {
    name: 'Ravi Sharma',
    companyRole: 'Managing Editor, Civic Daily',
    email: 'ravi@civicdaily.in',
    message: 'Interested in interviewing you for a Content Writer role.',
  });
  assert.ok(href.startsWith('mailto:?subject='));
  assert.ok(href.includes('Ravi%20Sharma'));
  assert.equal(href.includes('%5BEmail%5D'), false);
});

test('SlidingWindowRateLimiter enforces request ceiling and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter(2, 10_000);
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 8);
  assert.equal(limiter.check('1.2.3.4', 12_000).allowed, true);
});
