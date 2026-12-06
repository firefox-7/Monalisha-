import { useEffect, useRef, useState } from 'react';
import { resume } from '../data/resume';
import { getVisibleExperience } from '../utils/resumeHelpers';

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [lineDrawn, setLineDrawn] = useState(false);

  const entries = getVisibleExperience(
    resume.experienceSection.items,
    resume.showPlaceholders,
  );

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setLineDrawn(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLineDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (entries.length === 0) return null;

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="scroll-mt-20 border-b border-[rgba(26,38,57,0.08)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A2639] sm:text-3xl">
            {resume.experienceSection.heading}
          </h2>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E5B6E]">
            Career Timeline
          </span>
        </div>

        <div className="relative pl-7 sm:pl-9">
          {/* Self-drawing vertical ink timeline SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 4 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-2 left-2 top-2 w-1"
          >
            <line
              x1="2"
              y1="0"
              x2="2"
              y2="100"
              stroke="rgba(26,38,57,0.14)"
              strokeWidth="2"
            />
            <line
              x1="2"
              y1="0"
              x2="2"
              y2="100"
              pathLength={1}
              stroke="#C85A32"
              strokeWidth="2"
              className={`timeline-ink-path ${lineDrawn ? 'is-drawn' : ''}`}
            />
          </svg>

          <ol className="space-y-5">
            {entries.map((entry, idx) => (
              <li key={entry.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] top-6 h-3 w-3 rounded-full border-2 border-[#FAF6F0] sm:-left-[33px] ${
                    idx === 0 ? 'bg-[#C85A32]' : 'bg-[#1A2639]'
                  }`}
                />

                <article className="editorial-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-medium text-[#1A2639] sm:text-xl">
                      {entry.organization}
                    </h3>
                    {entry.dates && (
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4E5B6E]">
                        {entry.dates}
                      </span>
                    )}
                  </div>

                  {entry.role && (
                    <p className="mt-1 text-sm font-semibold text-[#C85A32]">
                      {entry.role}
                    </p>
                  )}

                  {entry.bullets.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#4E5B6E] sm:text-[15px]">
                      {entry.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
