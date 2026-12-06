import { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { IMAGES, resume } from '../data/resume';

export type SectionId = (typeof resume.navLinks)[number]['id'];

interface NavbarProps {
  activeSection: SectionId | 'top';
  visibleSections: readonly SectionId[];
  onNavigate: (sectionId: SectionId | 'top') => void;
  onDownloadResume: () => void;
  onOpenLogoLightbox: () => void;
}

export function Navbar({
  activeSection,
  visibleSections,
  onNavigate,
  onDownloadResume,
  onOpenLogoLightbox,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navItems = resume.navLinks.filter((link) =>
    visibleSections.includes(link.id),
  );

  const handleLinkClick = (sectionId: SectionId | 'top') => {
    setMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(26,38,57,0.12)] bg-[#FAF6F0]/94 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
        {/* Brand: tappable logo (opens enlarged preview) + Monalisha */}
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
              className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
              style={{ mixBlendMode: 'multiply' }}
              draggable={false}
            />
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('top');
            }}
            className="font-display rounded-md py-1 text-lg font-medium tracking-tight text-[#1A2639] transition-colors hover:text-[#C85A32]"
          >
            {resume.name}
          </a>
        </div>

        {/* Desktop links */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#C85A32]'
                    : 'text-[#4E5B6E] hover:text-[#1A2639]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C85A32] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Download Résumé button + mobile menu toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onDownloadResume}
            className="hidden items-center gap-1.5 rounded-md bg-[#C85A32] px-4 py-2 text-sm font-medium text-[#FFFDF9] shadow-xs transition-colors hover:bg-[#A94622] md:inline-flex"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {resume.hero.primaryCta}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[rgba(26,38,57,0.1)] bg-[#FAF6F0] px-4 pb-4 pt-2.5 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FFFDF9] text-[#C85A32] ring-1 ring-[rgba(200,90,50,0.24)]'
                      : 'text-[#1A2639] hover:bg-[#FFFDF9]/80'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDownloadResume();
              }}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md bg-[#C85A32] px-4 py-2.5 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#A94622]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {resume.hero.primaryCta}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
