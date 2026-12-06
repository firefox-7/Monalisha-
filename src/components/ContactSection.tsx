import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { IMAGES, resume } from '../data/resume';
import { saveContactMessage } from '../firebase';
import {
  buildHiringMailto,
  CONTACT_LIMITS,
  isPlaceholderValue,
  resolveVisibleText,
  validateContactSubmission,
} from '../utils/resumeHelpers';

export function ContactSection() {
  const { contactSection, showPlaceholders } = resume;

  const [name, setName] = useState('');
  const [companyRole, setCompanyRole] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'companyRole' | 'email' | 'message', string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedSaved, setConfirmedSaved] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const visibleEmail = resolveVisibleText(contactSection.email, showPlaceholders);
  const visiblePhone = resolveVisibleText(contactSection.phone, showPlaceholders);
  const visibleLinkedin = resolveVisibleText(
    contactSection.linkedin,
    showPlaceholders,
  );
  const visibleLocation = resolveVisibleText(
    contactSection.location,
    showPlaceholders,
  );
  const visibleRelocation = resolveVisibleText(
    contactSection.relocation,
    showPlaceholders,
  );

  const hasRealEmail = !isPlaceholderValue(contactSection.email);

  const handleCopyEmail = async () => {
    if (!hasRealEmail) return;
    try {
      await navigator.clipboard.writeText(contactSection.email.trim());
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback if clipboard API unavailable
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmedSaved(false);
    setFallbackMailto(null);

    const validation = validateContactSubmission({
      name,
      companyRole,
      email,
      message,
      honeypot,
    });

    // Silently discard automated spam honeypot hits without saving or confirming
    if (validation.isSpam) {
      setErrors({});
      return;
    }

    setErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      await saveContactMessage({
        name,
        companyRole,
        email,
        message,
      });
      setConfirmedSaved(true);
      setName('');
      setCompanyRole('');
      setEmail('');
      setMessage('');
    } catch {
      // Never claim sent on error; offer prefilled mailto fallback instead
      const mailto = buildHiringMailto(contactSection.email, {
        name,
        companyRole,
        email,
        message,
      });
      setFallbackMailto(mailto);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left column: Hiring details + envelope illustration */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A2639] sm:text-3xl">
              {contactSection.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5B6E] sm:text-[15px]">
              {contactSection.subline}
            </p>

            <div className="my-5 max-w-[230px]">
              <img
                src={IMAGES.contactEnvelope}
                alt="Wax-sealed cream envelope and flying paper plane"
                className="h-auto w-full object-contain"
                style={{ mixBlendMode: 'multiply' }}
                loading="lazy"
                draggable={false}
              />
            </div>

            <ul className="space-y-3 text-sm text-[#1A2639]">
              {visibleEmail && (
                <li className="flex flex-wrap items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#C85A32]"
                    aria-hidden="true"
                  />
                  {hasRealEmail ? (
                    <>
                      <a
                        href={`mailto:${visibleEmail}`}
                        className="font-medium underline decoration-[rgba(26,38,57,0.25)] underline-offset-4 hover:text-[#C85A32]"
                      >
                        {visibleEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1 rounded border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] px-2 py-0.5 text-xs font-medium text-[#4E5B6E] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3 w-3 text-[#C85A32]" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <span className="text-[#4E5B6E]">{visibleEmail}</span>
                  )}
                </li>
              )}

              {visiblePhone && (
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#C85A32]"
                    aria-hidden="true"
                  />
                  {!isPlaceholderValue(contactSection.phone) ? (
                    <a
                      href={`tel:${visiblePhone}`}
                      className="font-medium underline decoration-[rgba(26,38,57,0.25)] underline-offset-4 hover:text-[#C85A32]"
                    >
                      {visiblePhone}
                    </a>
                  ) : (
                    <span className="text-[#4E5B6E]">{visiblePhone}</span>
                  )}
                </li>
              )}

              {visibleLinkedin && (
                <li className="flex items-center gap-2.5">
                  <Linkedin
                    className="h-4 w-4 shrink-0 text-[#C85A32]"
                    aria-hidden="true"
                  />
                  {!isPlaceholderValue(contactSection.linkedin) &&
                  /^https?:\/\//i.test(visibleLinkedin) ? (
                    <a
                      href={visibleLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline decoration-[rgba(26,38,57,0.25)] underline-offset-4 hover:text-[#C85A32]"
                    >
                      {visibleLinkedin}
                    </a>
                  ) : (
                    <span className="text-[#4E5B6E]">{visibleLinkedin}</span>
                  )}
                </li>
              )}

              {(visibleLocation || visibleRelocation) && (
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C85A32]"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-medium text-[#1A2639]">
                      Location: {visibleLocation ?? ''}
                    </span>
                    {visibleRelocation && (
                      <span className="ml-1.5 text-[#4E5B6E]">
                        {visibleRelocation}
                      </span>
                    )}
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Right column: Hiring inquiry form saved to create-only Firestore collection */}
          <div className="lg:col-span-7">
            <div className="editorial-card p-5 sm:p-7">
              <h3 className="font-display text-xl font-medium text-[#1A2639]">
                {contactSection.formHeading}
              </h3>

              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                {/* Spam honeypot field — invisible to humans */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#1A2639]"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={CONTACT_LIMITS.nameMax}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/60 px-3 py-2 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/65 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#A94622]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company-role"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#1A2639]"
                    >
                      Company / Role
                    </label>
                    <input
                      id="contact-company-role"
                      name="companyRole"
                      type="text"
                      maxLength={CONTACT_LIMITS.companyRoleMax}
                      autoComplete="organization"
                      value={companyRole}
                      onChange={(e) => {
                        setCompanyRole(e.target.value);
                        if (errors.companyRole) {
                          setErrors((p) => ({ ...p, companyRole: undefined }));
                        }
                      }}
                      placeholder="e.g. Editorial Lead, Acme Media"
                      className="mt-1.5 w-full rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/60 px-3 py-2 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/65 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                    />
                    {errors.companyRole && (
                      <p className="mt-1 text-xs text-[#A94622]" role="alert">
                        {errors.companyRole}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#1A2639]"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={CONTACT_LIMITS.emailMax}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/60 px-3 py-2 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/65 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#A94622]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#1A2639]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={CONTACT_LIMITS.messageMax}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((p) => ({ ...p, message: undefined }));
                      }
                    }}
                    placeholder="Share role details, interview availability, or writing test instructions…"
                    className="mt-1.5 w-full resize-y rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/60 px-3 py-2 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/65 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                  <div className="mt-1 flex items-center justify-between">
                    {errors.message ? (
                      <p className="text-xs text-[#A94622]" role="alert">
                        {errors.message}
                      </p>
                    ) : (
                      <span className="text-[11px] text-[#4E5B6E]">
                        Min {CONTACT_LIMITS.messageMin} characters
                      </span>
                    )}
                    <span className="text-[11px] text-[#4E5B6E]">
                      {message.length}/{CONTACT_LIMITS.messageMax}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-md bg-[#C85A32] px-5 py-2.5 text-sm font-medium text-[#FFFDF9] shadow-xs transition-colors hover:bg-[#A94622] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Saving message…' : 'Send Inquiry'}
                  </button>
                </div>

                {/* Confirmed Firestore save state */}
                {confirmedSaved && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#1A2639]"
                  >
                    Your inquiry has been saved. Thank you — Monalisha will respond shortly.
                  </p>
                )}

                {/* Fallback mailto offer if Firestore write does not complete */}
                {fallbackMailto && (
                  <div
                    role="alert"
                    className="rounded-md border border-[rgba(200,90,50,0.35)] bg-[#FAF6F0] p-3.5 text-sm text-[#1A2639]"
                  >
                    <p className="font-medium">
                      Could not save your inquiry right now. You can send it directly via your email app instead:
                    </p>
                    <a
                      href={fallbackMailto}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#1A2639] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[#C85A32]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Prefilled Email
                    </a>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
