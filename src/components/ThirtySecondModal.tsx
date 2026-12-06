import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Mail, MapPin, X } from 'lucide-react';
import { resume } from '../data/resume';
import {
  filterVisibleStrings,
  getVisibleExperience,
  isPlaceholderValue,
  resolveVisibleText,
} from '../utils/resumeHelpers';

interface ThirtySecondModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadResume: () => void;
  onJumpToContact: () => void;
}

export function ThirtySecondModal({
  open,
  onClose,
  onDownloadResume,
  onJumpToContact,
}: ThirtySecondModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const { showPlaceholders } = resume;
  const experience = getVisibleExperience(
    resume.experienceSection.items,
    showPlaceholders,
  );
  const skills = filterVisibleStrings(
    resume.educationSection.skills,
    showPlaceholders,
  );
  const email = resolveVisibleText(resume.contactSection.email, showPlaceholders);
  const phone = resolveVisibleText(resume.contactSection.phone, showPlaceholders);
  const availability = resolveVisibleText(
    resume.snapshot.availability,
    showPlaceholders,
  );
  const experienceYears = resolveVisibleText(
    resume.snapshot.experience,
    showPlaceholders,
  );
  const hasRealEmail = !isPlaceholderValue(resume.contactSection.email);

  const handleCopyEmail = async () => {
    if (!hasRealEmail) return;
    try {
      await navigator.clipboard.writeText(resume.contactSection.email.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="thirty-second-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2639]/50 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(26,38,57,0.1)] bg-[#FAF6F0] px-5 py-4 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A32]">
              <span className="h-2 w-2 rounded-full bg-[#C85A32]" aria-hidden="true" />
              {resume.statusBadge}
            </span>
            <h2
              id="thirty-second-title"
              className="font-display mt-0.5 text-2xl font-semibold text-[#1A2639]"
            >
              {resume.name} — 30-Second Recruiter Summary
            </h2>
            <p className="text-sm font-medium text-[#4E5B6E]">
              {resume.subtitle}
            </p>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close 30-second summary"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] text-[#1A2639] hover:border-[#C85A32] hover:text-[#C85A32]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* One-screen recruiter summary body */}
        <div className="space-y-4 overflow-y-auto px-5 py-4 text-sm sm:px-6 sm:py-5">
          <p className="leading-relaxed text-[#1A2639]">{resume.summary}</p>

          <div className="grid grid-cols-1 gap-3 rounded-lg border border-[rgba(26,38,57,0.1)] bg-[#FAF6F0]/75 p-3.5 sm:grid-cols-3">
            {experienceYears && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4E5B6E]">
                  Experience
                </p>
                <p className="mt-0.5 font-semibold text-[#1A2639]">
                  {experienceYears}
                </p>
              </div>
            )}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4E5B6E]">
                Location
              </p>
              <p className="mt-0.5 flex items-center gap-1 font-semibold text-[#1A2639]">
                <MapPin className="h-3.5 w-3.5 text-[#C85A32]" aria-hidden="true" />
                {resume.contactSection.location}
              </p>
            </div>
            {availability && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4E5B6E]">
                  Availability
                </p>
                <p className="mt-0.5 font-semibold text-[#1A2639]">
                  {availability}
                </p>
              </div>
            )}
          </div>

          {experience.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C85A32]">
                Experience Highlights
              </h3>
              <ul className="mt-2 space-y-2">
                {experience.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-md border border-[rgba(26,38,57,0.1)] bg-[#FFFDF9] px-3.5 py-2.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-[#1A2639]">
                        {item.organization}
                      </span>
                      {item.dates && (
                        <span className="text-xs text-[#4E5B6E]">
                          {item.dates}
                        </span>
                      )}
                    </div>
                    {item.role && (
                      <p className="text-xs font-medium text-[#C85A32]">
                        {item.role}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C85A32]">
                Key Skills
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="rounded border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] px-2.5 py-1 text-xs font-medium text-[#1A2639]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(email || phone) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgba(26,38,57,0.1)] pt-3 text-xs text-[#4E5B6E]">
              {email && (
                <span className="inline-flex items-center gap-1.5">
                  <strong className="text-[#1A2639]">Email:</strong> {email}
                  {hasRealEmail && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="ml-1 inline-flex items-center gap-1 rounded border border-[rgba(26,38,57,0.16)] px-1.5 py-0.5 text-[11px] font-medium text-[#1A2639] hover:border-[#C85A32] hover:text-[#C85A32]"
                    >
                      {copied ? (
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
                  )}
                </span>
              )}
              {phone && (
                <span>
                  <strong className="text-[#1A2639]">Phone:</strong> {phone}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer CTAs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(26,38,57,0.1)] bg-[#FAF6F0] px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDownloadResume();
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#C85A32] px-4 py-2 text-sm font-medium text-[#FFFDF9] hover:bg-[#A94622]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {resume.hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToContact();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(26,38,57,0.2)] bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#1A2639] hover:border-[#C85A32] hover:text-[#C85A32]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {resume.hero.secondaryCta}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#4E5B6E] hover:text-[#1A2639]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
