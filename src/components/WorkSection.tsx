import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  IMAGES,
  resume,
  type WorkCategory,
  type WorkFilter,
  type WritingSample,
} from '../data/resume';
import {
  getVisibleSamples,
  isPlaceholderValue,
} from '../utils/resumeHelpers';

interface WorkSectionProps {
  activeFilter: WorkFilter;
  onFilterChange: (filter: WorkFilter) => void;
}

const CATEGORY_ARTWORK: Record<WorkCategory, { src: string; alt: string }> = {
  'PR & Campaigns': {
    src: IMAGES.prCard,
    alt: 'Illustration of a megaphone and folded newspaper',
  },
  Stories: {
    src: IMAGES.storyCard,
    alt: 'Illustration of an open storybook with sparkles',
  },
  Articles: {
    src: IMAGES.articleCard,
    alt: 'Illustration of an open notebook and fountain pen',
  },
};

export function WorkSection({ activeFilter, onFilterChange }: WorkSectionProps) {
  const [selectedSample, setSelectedSample] = useState<WritingSample | null>(
    null,
  );
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const allVisible = getVisibleSamples(
    resume.workSection.items,
    'All',
    resume.showPlaceholders,
  );
  const filteredSamples = getVisibleSamples(
    resume.workSection.items,
    activeFilter,
    resume.showPlaceholders,
  );

  const openModal = (sample: WritingSample, opener: HTMLElement | null) => {
    triggerRef.current = opener;
    setSelectedSample(sample);
  };

  const closeModal = () => {
    setSelectedSample(null);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!selectedSample) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSample]);

  if (allVisible.length === 0) return null;

  return (
    <section
      id="work"
      className="scroll-mt-20 border-b border-[rgba(26,38,57,0.08)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A2639] sm:text-3xl">
              {resume.workSection.heading}
            </h2>
            <p className="mt-1 text-sm text-[#4E5B6E]">
              Filter by category and open any sample inline.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter writing samples by category"
            className="flex flex-wrap gap-1.5 sm:gap-2"
          >
            {resume.workSection.filters.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onFilterChange(filter)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-[#C85A32] text-[#FFFDF9]'
                      : 'border border-[rgba(26,38,57,0.14)] bg-[#FFFDF9] text-[#4E5B6E] hover:border-[#C85A32] hover:text-[#1A2639]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 compact cards with matching artwork */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filteredSamples.map((sample) => {
            const art = CATEGORY_ARTWORK[sample.category];
            return (
              <article
                key={sample.id}
                className="editorial-card flex flex-col overflow-hidden"
              >
                <div className="flex items-center gap-4 border-b border-[rgba(26,38,57,0.08)] bg-[#FAF6F0]/70 px-4 py-3.5">
                  <img
                    src={art.src}
                    alt={art.alt}
                    className="h-16 w-16 shrink-0 object-contain"
                    style={{ mixBlendMode: 'multiply' }}
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C85A32]">
                      {sample.category}
                    </span>
                    <h3 className="font-display mt-0.5 truncate text-lg font-medium text-[#1A2639]">
                      {sample.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="flex-1 text-sm leading-relaxed text-[#4E5B6E]">
                    {sample.summary}
                  </p>

                  <div className="mt-4 border-t border-[rgba(26,38,57,0.08)] pt-3">
                    <button
                      type="button"
                      onClick={(e) => openModal(sample, e.currentTarget)}
                      className="text-sm font-semibold text-[#C85A32] transition-colors hover:text-[#A94622]"
                    >
                      Read Sample →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* In-page Writing Sample Modal */}
      {selectedSample && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2639]/45 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(26,38,57,0.1)] px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C85A32]">
                  {selectedSample.category}
                </p>
                <h3
                  id="sample-modal-title"
                  className="font-display mt-1 text-xl font-medium text-[#1A2639] sm:text-2xl"
                >
                  {selectedSample.title}
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeModal}
                aria-label="Close sample modal"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-5 sm:px-6">
              <div className="mb-4 flex items-center gap-4 rounded-lg bg-[#FAF6F0] p-3.5">
                <img
                  src={CATEGORY_ARTWORK[selectedSample.category].src}
                  alt={CATEGORY_ARTWORK[selectedSample.category].alt}
                  className="h-16 w-16 shrink-0 object-contain"
                  style={{ mixBlendMode: 'multiply' }}
                  draggable={false}
                />
                <p className="text-sm font-medium text-[#1A2639]">
                  {selectedSample.summary}
                </p>
              </div>

              <div className="text-sm leading-relaxed text-[#4E5B6E] sm:text-[15px]">
                {!isPlaceholderValue(selectedSample.fullText) ? (
                  <p className="whitespace-pre-line">{selectedSample.fullText}</p>
                ) : (
                  <p className="rounded-md border border-dashed border-[rgba(26,38,57,0.2)] bg-[#FAF6F0]/75 p-4 text-sm italic">
                    {selectedSample.fullText} — update this entry in{' '}
                    <span className="font-mono not-italic text-[#1A2639]">
                      src/data/resume.ts
                    </span>
                    .
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(26,38,57,0.1)] px-5 py-3.5 sm:px-6">
              {selectedSample.externalUrl &&
              /^https?:\/\//i.test(selectedSample.externalUrl) ? (
                <a
                  href={selectedSample.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#C85A32] px-4 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#A94622]"
                >
                  Open Published Link
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-xs text-[#4E5B6E]">
                  Writing Sample Preview
                </span>
              )}

              <button
                type="button"
                onClick={closeModal}
                className="rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0] px-4 py-1.5 text-sm font-medium text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
