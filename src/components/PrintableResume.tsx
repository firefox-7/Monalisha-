import { resume } from '../data/resume';
import { getPrintResumeData } from '../utils/resumeHelpers';

/**
 * Clean one/two-page ATS-friendly A4 print résumé rendered directly from resume.ts.
 * Automatically omits every unfilled [placeholder] field so exported PDFs stay crisp and clean.
 */
export function PrintableResume() {
  const data = getPrintResumeData(resume);

  const contactLine = [
    data.contact.location,
    data.contact.relocation,
    data.contact.email,
    data.contact.phone,
    data.contact.linkedin,
  ].filter((part): part is string => Boolean(part));

  const metaLine = [
    data.snapshot.experience ? `Experience: ${data.snapshot.experience}` : null,
    data.snapshot.availability
      ? `Availability: ${data.snapshot.availability}`
      : null,
  ].filter((part): part is string => Boolean(part));

  return (
    <article
      aria-label="Printable ATS-friendly résumé"
      className="print-only-resume mx-auto max-w-[210mm] bg-white text-[#111827]"
    >
      {/* Header */}
      <header className="border-b-2 border-[#1A2639] pb-3">
        <h1 className="text-[22pt] font-bold leading-tight tracking-tight text-[#111827]">
          {data.name}
        </h1>
        <p className="mt-1 text-[11pt] font-semibold text-[#1A2639]">
          {data.subtitle}
        </p>
        {contactLine.length > 0 && (
          <p className="mt-1.5 text-[9.5pt] text-[#374151]">
            {contactLine.join('  |  ')}
          </p>
        )}
        {metaLine.length > 0 && (
          <p className="mt-0.5 text-[9.5pt] text-[#374151]">
            {metaLine.join('  |  ')}
          </p>
        )}
      </header>

      {/* Summary */}
      <section className="mt-4 print-avoid-break">
        <h2 className="border-b border-[#D1D5DB] pb-1 text-[10.5pt] font-bold uppercase tracking-[0.08em] text-[#1A2639]">
          Professional Summary
        </h2>
        <p className="mt-2 text-[10pt] leading-[1.45] text-[#1F2937]">
          {data.summary}
        </p>
      </section>

      {/* Experience */}
      {data.experience.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-[#D1D5DB] pb-1 text-[10.5pt] font-bold uppercase tracking-[0.08em] text-[#1A2639]">
            Experience
          </h2>
          <div className="mt-2.5 space-y-3">
            {data.experience.map((item) => (
              <div key={item.id} className="print-avoid-break">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[10.5pt] font-bold text-[#111827]">
                    {item.organization}
                  </h3>
                  {item.dates && (
                    <span className="text-[9.5pt] font-medium text-[#4B5563]">
                      {item.dates}
                    </span>
                  )}
                </div>
                {item.role && (
                  <p className="text-[10pt] font-semibold text-[#374151]">
                    {item.role}
                  </p>
                )}
                {item.bullets.length > 0 && (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-[9.8pt] leading-[1.4] text-[#1F2937]">
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <section className="mt-4 print-avoid-break">
          <h2 className="border-b border-[#D1D5DB] pb-1 text-[10.5pt] font-bold uppercase tracking-[0.08em] text-[#1A2639]">
            Education &amp; Qualifications
          </h2>
          <ul className="mt-2 space-y-1.5 text-[10pt] text-[#1F2937]">
            {data.education.map((edu) => (
              <li key={edu.id} className="flex items-baseline justify-between gap-4">
                <span>
                  <strong className="font-semibold text-[#111827]">
                    {edu.degree}
                  </strong>
                  {edu.institute ? ` — ${edu.institute}` : ''}
                  {edu.specialization ? ` (${edu.specialization})` : ''}
                </span>
                {edu.year && (
                  <span className="text-[9.5pt] text-[#4B5563]">{edu.year}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Skills */}
      {data.skills.length > 0 && (
        <section className="mt-4 print-avoid-break">
          <h2 className="border-b border-[#D1D5DB] pb-1 text-[10.5pt] font-bold uppercase tracking-[0.08em] text-[#1A2639]">
            Core Skills
          </h2>
          <p className="mt-2 text-[10pt] leading-[1.45] text-[#1F2937]">
            {data.skills.join('  •  ')}
          </p>
        </section>
      )}

      {/* Selected Writing Samples */}
      {data.samples.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-[#D1D5DB] pb-1 text-[10.5pt] font-bold uppercase tracking-[0.08em] text-[#1A2639]">
            Selected Writing Samples
          </h2>
          <ul className="mt-2 space-y-1.5 text-[9.8pt] leading-[1.4] text-[#1F2937]">
            {data.samples.map((sample) => (
              <li key={sample.id} className="print-avoid-break">
                <strong className="font-semibold text-[#111827]">
                  {sample.title}
                </strong>{' '}
                ({sample.category}) — {sample.summary}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
