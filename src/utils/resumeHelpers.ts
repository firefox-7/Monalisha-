import type {
  EducationEntry,
  ExperienceEntry,
  ResumeData,
  WorkFilter,
  WritingSample,
} from '../data/resume';

/**
 * Verbatim volumetric limits synchronized with firebase-blueprint.json and firestore.rules
 */
export const CONTACT_LIMITS = {
  nameMin: 1,
  nameMax: 120,
  companyRoleMax: 160,
  emailMin: 5,
  emailMax: 180,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  messageMin: 10,
  messageMax: 2000,
} as const;

export const AI_LIMITS = {
  maxQuestionLength: 240,
  maxJdLength: 4000,
  rateLimitMaxRequests: 12,
  rateLimitWindowMs: 60_000,
} as const;

export const UNKNOWN_FACT_REPLY = 'Not listed. Please contact Monalisha.';
export const UNSUPPORTED_JD_LABEL = 'Not listed on résumé';

/**
 * Returns true if a string is empty or contains a bracketed [placeholder] marker.
 */
export function isPlaceholderValue(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /\[[^\]]+\]/.test(trimmed);
}

/**
 * Returns the field value if visible, or null when showPlaceholders is false
 * and the value is empty or still a [placeholder].
 */
export function resolveVisibleText(
  value: string,
  showPlaceholders: boolean,
): string | null {
  if (!value.trim()) return null;
  if (!showPlaceholders && isPlaceholderValue(value)) return null;
  return value.trim();
}

/**
 * Returns visible strings from an array according to showPlaceholders.
 */
export function filterVisibleStrings(
  items: readonly string[],
  showPlaceholders: boolean,
): string[] {
  return items
    .map((item) => resolveVisibleText(item, showPlaceholders))
    .filter((item): item is string => item !== null);
}

export interface VisibleExperienceEntry {
  id: string;
  organization: string;
  role: string | null;
  dates: string | null;
  bullets: string[];
}

export function getVisibleExperience(
  items: readonly ExperienceEntry[],
  showPlaceholders: boolean,
): VisibleExperienceEntry[] {
  const result: VisibleExperienceEntry[] = [];
  for (const item of items) {
    const organization = resolveVisibleText(item.organization, showPlaceholders);
    const role = resolveVisibleText(item.role, showPlaceholders);
    const dates = resolveVisibleText(item.dates, showPlaceholders);
    const bullets = filterVisibleStrings(item.bullets, showPlaceholders);

    if (!organization && !role && bullets.length === 0) continue;
    if (!showPlaceholders && !organization) continue;

    result.push({
      id: item.id,
      organization: organization ?? item.organization,
      role,
      dates,
      bullets,
    });
  }
  return result;
}

export interface VisibleEducationEntry {
  id: string;
  degree: string;
  institute: string | null;
  year: string | null;
  specialization: string | null;
}

export function getVisibleEducation(
  items: readonly EducationEntry[],
  showPlaceholders: boolean,
): VisibleEducationEntry[] {
  const result: VisibleEducationEntry[] = [];
  for (const item of items) {
    const degree = resolveVisibleText(item.degree, showPlaceholders);
    const institute = resolveVisibleText(item.institute, showPlaceholders);
    const year = resolveVisibleText(item.year, showPlaceholders);
    const specialization = resolveVisibleText(
      item.specialization,
      showPlaceholders,
    );
    if (!degree && !institute && !year) continue;
    result.push({
      id: item.id,
      degree: degree ?? '',
      institute,
      year,
      specialization,
    });
  }
  return result;
}

export function getVisibleSamples(
  items: readonly WritingSample[],
  filter: WorkFilter,
  showPlaceholders: boolean,
): WritingSample[] {
  return items.filter((item) => {
    if (filter !== 'All' && item.category !== filter) return false;
    if (showPlaceholders) return true;
    return !isPlaceholderValue(item.title) || !isPlaceholderValue(item.summary);
  });
}

/**
 * Determines whether the résumé has been populated beyond initial placeholders.
 * Both Gemini recruiter tools remain hidden while resume data is still placeholders.
 */
export function hasSubstantiveResumeData(data: ResumeData): boolean {
  if (data.showPlaceholders) return false;

  const hasRealRole = data.experienceSection.items.some(
    (entry) =>
      !isPlaceholderValue(entry.organization) && !isPlaceholderValue(entry.role),
  );
  const hasRealEducation = data.educationSection.items.some(
    (entry) =>
      !isPlaceholderValue(entry.degree) && !isPlaceholderValue(entry.institute),
  );
  const hasRealContact =
    !isPlaceholderValue(data.contactSection.email) ||
    !isPlaceholderValue(data.contactSection.phone) ||
    !isPlaceholderValue(data.contactSection.linkedin);

  return hasRealRole || hasRealEducation || hasRealContact;
}

/**
 * Builds clean ATS-friendly print résumé data with ALL [placeholders] stripped.
 */
export function getPrintResumeData(data: ResumeData) {
  const realEmail = !isPlaceholderValue(data.contactSection.email)
    ? data.contactSection.email.trim()
    : null;
  const realPhone = !isPlaceholderValue(data.contactSection.phone)
    ? data.contactSection.phone.trim()
    : null;
  const realLinkedin = !isPlaceholderValue(data.contactSection.linkedin)
    ? data.contactSection.linkedin.trim()
    : null;
  const realLocation = !isPlaceholderValue(data.contactSection.location)
    ? data.contactSection.location.trim()
    : null;
  const realRelocation = !isPlaceholderValue(data.contactSection.relocation)
    ? data.contactSection.relocation.trim()
    : null;

  const realExperienceYears = !isPlaceholderValue(data.snapshot.experience)
    ? data.snapshot.experience.trim()
    : null;
  const realAvailability = !isPlaceholderValue(data.snapshot.availability)
    ? data.snapshot.availability.trim()
    : null;

  return {
    name: data.name,
    subtitle: data.subtitle,
    statusBadge: data.statusBadge,
    summary: data.summary,
    contact: {
      email: realEmail,
      phone: realPhone,
      linkedin: realLinkedin,
      location: realLocation,
      relocation: realRelocation,
    },
    snapshot: {
      experience: realExperienceYears,
      currentRole: !isPlaceholderValue(data.snapshot.currentRole)
        ? data.snapshot.currentRole.trim()
        : null,
      focus: !isPlaceholderValue(data.snapshot.focus)
        ? data.snapshot.focus.trim()
        : null,
      availability: realAvailability,
    },
    experience: getVisibleExperience(data.experienceSection.items, false),
    education: getVisibleEducation(data.educationSection.items, false),
    skills: filterVisibleStrings(data.educationSection.skills, false),
    samples: getVisibleSamples(data.workSection.items, 'All', false),
  };
}

/**
 * Builds Schema.org Person structured data using ONLY real non-placeholder fields.
 */
export function buildPersonJsonLd(
  data: ResumeData,
  pageUrl?: string,
): Record<string, unknown> {
  const printData = getPrintResumeData(data);
  const person: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: printData.name,
    jobTitle: printData.subtitle,
    description: printData.summary,
  };

  if (pageUrl) {
    person.url = pageUrl;
  }

  if (printData.contact.location) {
    const parts = printData.contact.location.split(',').map((s) => s.trim());
    person.address = {
      '@type': 'PostalAddress',
      addressLocality: parts[0] || printData.contact.location,
      ...(parts[1] ? { addressRegion: parts[1] } : {}),
      addressCountry: 'IN',
    };
  }

  if (printData.snapshot.currentRole) {
    person.worksFor = {
      '@type': 'Organization',
      name: printData.snapshot.currentRole,
    };
  }

  if (printData.skills.length > 0) {
    person.knowsAbout = printData.skills;
  }

  if (printData.contact.email) {
    person.email = `mailto:${printData.contact.email}`;
  }

  if (printData.contact.linkedin && /^https?:\/\//i.test(printData.contact.linkedin)) {
    person.sameAs = [printData.contact.linkedin];
  }

  return person;
}

/**
 * Serializes ONLY verified non-placeholder facts from resume.ts for server-side Gemini grounding.
 */
export function serializeVerifiedResumeFacts(data: ResumeData): string {
  const clean = getPrintResumeData(data);
  const lines: string[] = [
    `Name: ${clean.name}`,
    `Status: ${clean.statusBadge}`,
    `Headline: ${clean.subtitle}`,
    `Summary: ${clean.summary}`,
  ];

  if (clean.snapshot.experience) {
    lines.push(`Experience: ${clean.snapshot.experience}`);
  }
  if (clean.snapshot.currentRole) {
    lines.push(`Current Role / Workplace: ${clean.snapshot.currentRole}`);
  }
  if (clean.snapshot.focus) {
    lines.push(`Focus Areas: ${clean.snapshot.focus}`);
  }
  if (clean.snapshot.availability) {
    lines.push(`Availability: ${clean.snapshot.availability}`);
  }
  if (clean.contact.location) {
    lines.push(`Location: ${clean.contact.location}`);
  }
  if (clean.contact.relocation) {
    lines.push(`Relocation: ${clean.contact.relocation}`);
  }
  if (clean.contact.email) {
    lines.push(`Email: ${clean.contact.email}`);
  }
  if (clean.contact.linkedin) {
    lines.push(`LinkedIn: ${clean.contact.linkedin}`);
  }

  if (clean.experience.length > 0) {
    lines.push('\nExperience Timeline:');
    for (const exp of clean.experience) {
      const headerParts = [exp.organization, exp.role, exp.dates].filter(Boolean);
      lines.push(`- ${headerParts.join(' | ')}`);
      for (const bullet of exp.bullets) {
        lines.push(`  * ${bullet}`);
      }
    }
  }

  if (clean.education.length > 0) {
    lines.push('\nEducation & Qualifications:');
    for (const edu of clean.education) {
      const parts = [
        edu.degree,
        edu.institute,
        edu.year,
        edu.specialization,
      ].filter(Boolean);
      lines.push(`- ${parts.join(', ')}`);
    }
  }

  if (clean.skills.length > 0) {
    lines.push(`\nSkills: ${clean.skills.join(', ')}`);
  }

  if (clean.samples.length > 0) {
    lines.push('\nWriting Samples:');
    for (const sample of clean.samples) {
      lines.push(`- [${sample.category}] ${sample.title}: ${sample.summary}`);
    }
  }

  return lines.join('\n');
}

export interface ContactSubmissionInput {
  name: string;
  companyRole: string;
  email: string;
  message: string;
  honeypot: string;
}

export interface ContactValidationOutcome {
  valid: boolean;
  isSpam: boolean;
  errors: Partial<Record<'name' | 'companyRole' | 'email' | 'message', string>>;
}

export function validateContactSubmission(
  input: ContactSubmissionInput,
): ContactValidationOutcome {
  if (input.honeypot.trim().length > 0) {
    return { valid: false, isSpam: true, errors: {} };
  }

  const errors: Partial<Record<'name' | 'companyRole' | 'email' | 'message', string>> = {};
  const name = input.name.trim();
  const companyRole = input.companyRole.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < CONTACT_LIMITS.nameMin) {
    errors.name = 'Please enter your name.';
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`;
  }

  if (companyRole.length > CONTACT_LIMITS.companyRoleMax) {
    errors.companyRole = `Company / Role must be ${CONTACT_LIMITS.companyRoleMax} characters or fewer.`;
  }

  if (email.length < CONTACT_LIMITS.emailMin || !CONTACT_LIMITS.emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  } else if (email.length > CONTACT_LIMITS.emailMax) {
    errors.email = `Email must be ${CONTACT_LIMITS.emailMax} characters or fewer.`;
  }

  if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = `Please write at least ${CONTACT_LIMITS.messageMin} characters.`;
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    isSpam: false,
    errors,
  };
}

export function buildHiringMailto(
  recipientEmail: string,
  input: Pick<ContactSubmissionInput, 'name' | 'companyRole' | 'email' | 'message'>,
): string {
  const cleanRecipient = isPlaceholderValue(recipientEmail)
    ? ''
    : recipientEmail.trim();
  const roleSuffix = input.companyRole.trim()
    ? ` (${input.companyRole.trim()})`
    : '';
  const subject = `Hiring Inquiry from ${input.name.trim()}${roleSuffix}`;
  const bodyLines = [
    input.message.trim(),
    '',
    `— ${input.name.trim()}${roleSuffix}`,
    `Reply to: ${input.email.trim()}`,
  ];
  return `mailto:${encodeURIComponent(cleanRecipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

/**
 * Simple in-memory sliding-window rate limiter for server-side Gemini endpoints.
 */
export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number = AI_LIMITS.rateLimitMaxRequests,
    private readonly windowMs: number = AI_LIMITS.rateLimitWindowMs,
  ) {}

  public check(key: string, nowMs = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const cutoff = nowMs - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, retryAfterSec };
    }

    recent.push(nowMs);
    this.hits.set(key, recent);
    return { allowed: true, retryAfterSec: 0 };
  }
}
