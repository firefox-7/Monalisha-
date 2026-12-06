import { IMAGES, resume } from '../data/resume';
import type { SectionId } from './Navbar';

interface FooterProps {
  visibleSections: readonly SectionId[];
  onNavigate: (sectionId: SectionId | 'top') => void;
  onOpenLogoLightbox: () => void;
}

export function Footer({
  visibleSections,
  onNavigate,
  onOpenLogoLightbox,
}: FooterProps) {
  const links = resume.navLinks.filter((link) =>
    visibleSections.includes(link.id),
  );

  return (
    <footer className="border-t border-[rgba(26,38,57,0.12)] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLogoLightbox}
            aria-label={`Enlarge ${resume.name} logo`}
            title="Tap to enlarge logo"
            className="cursor-zoom-in rounded-full p-0.5 transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <img
              src={IMAGES.logo}
              alt={`${resume.name} logo`}
              className="h-9 w-9 object-contain"
              style={{ mixBlendMode: 'multiply' }}
              draggable={false}
            />
          </button>
          <span className="text-sm text-[#4E5B6E]">{resume.copyright}</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
              }}
              className="text-sm font-medium text-[#4E5B6E] transition-colors hover:text-[#C85A32]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
