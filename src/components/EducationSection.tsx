import { IMAGES, resume } from '../data/resume';
import {
  filterVisibleStrings,
  getVisibleEducation,
} from '../utils/resumeHelpers';
import { DoodleSprite } from './DoodleSprite';

export function EducationSection() {
  const { educationSection, showPlaceholders } = resume;
  const qualifications = getVisibleEducation(
    educationSection.items,
    showPlaceholders,
  );
  const skills = filterVisibleStrings(educationSection.skills, showPlaceholders);
  const showPolaroid = Boolean(educationSection.photoUrl) || showPlaceholders;

  if (qualifications.length === 0 && skills.length === 0 && !showPolaroid) {
    return null;
  }

  return (
    <section
      id="education"
      className="scroll-mt-20 border-b border-[rgba(26,38,57,0.08)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Compact books banner */}
        <div className="relative overflow-hidden rounded-xl border border-[rgba(26,38,57,0.12)] bg-[#FAF6F0]">
          <div className="relative flex flex-col md:block">
            <img
              src={IMAGES.aboutBanner}
              alt="Stack of books, fountain pen, and ink bottle"
              className="order-2 h-28 w-full object-cover object-right sm:h-36 md:order-1 md:h-40"
              style={{ mixBlendMode: 'multiply' }}
              loading="lazy"
              draggable={false}
            />
            <div className="order-1 px-5 pt-5 pb-2 md:pointer-events-none md:absolute md:inset-y-0 md:left-0 md:flex md:max-w-md md:flex-col md:justify-center md:px-8 md:py-4">
              <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A2639] sm:text-3xl">
                {educationSection.heading}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#C85A32]">
                Academic Background &amp; Capabilities
              </p>
            </div>
          </div>
        </div>

        {/* Polaroid photo slot + Qualifications + Skills */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {showPolaroid && (
            <div className="lg:col-span-4">
              <figure className="mx-auto max-w-[260px] -rotate-1 rounded-sm border border-[rgba(26,38,57,0.14)] bg-[#FFFDF9] p-3 pb-4 shadow-[0_12px_26px_-18px_rgba(26,38,57,0.34)] transition-transform duration-300 hover:rotate-0 lg:mx-0">
                <div className="flex aspect-[4/4.2] w-full flex-col items-center justify-center overflow-hidden rounded-[2px] border border-dashed border-[rgba(26,38,57,0.2)] bg-[#FAF6F0] px-4 text-center">
                  {educationSection.photoUrl ? (
                    <img
                      src={educationSection.photoUrl}
                      alt={educationSection.photoCaption}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2.5">
                      <DoodleSprite name="penNib" height={38} />
                      <span className="text-xs font-medium text-[#4E5B6E]">
                        [Portrait Photo Slot]
                      </span>
                    </div>
                  )}
                </div>
                <figcaption className="font-note mt-3 text-center text-lg text-[#1A2639]">
                  {educationSection.photoCaption}
                </figcaption>
              </figure>
            </div>
          )}

          <div className={showPolaroid ? 'space-y-6 lg:col-span-8' : 'space-y-6 lg:col-span-12'}>
            {qualifications.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {qualifications.map((item) => (
                  <article key={item.id} className="editorial-card p-4 sm:p-5">
                    <h3 className="font-display text-base font-medium leading-snug text-[#1A2639]">
                      {item.degree}
                    </h3>
                    {item.institute && (
                      <p className="mt-1.5 text-sm text-[#4E5B6E]">
                        {item.institute}
                      </p>
                    )}
                    {item.specialization && (
                      <p className="mt-1 text-xs font-medium text-[#1A2639]">
                        {item.specialization}
                      </p>
                    )}
                    {item.year && (
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C85A32]">
                        {item.year}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}

            {skills.length > 0 && (
              <div className="editorial-card p-5 sm:p-6">
                <h3 className="font-display text-lg font-medium text-[#1A2639]">
                  {educationSection.skillsHeading}
                </h3>
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <li
                      key={`${skill}-${idx}`}
                      className="rounded-md border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] px-3 py-1.5 text-sm font-medium text-[#1A2639]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
