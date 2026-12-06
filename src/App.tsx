import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackToTopButton } from './components/BackToTopButton';
import { ContactSection } from './components/ContactSection';
import { DeskHero } from './components/DeskHero';
import { EducationSection } from './components/EducationSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { LogoLightbox } from './components/LogoLightbox';
import { Navbar, type SectionId } from './components/Navbar';
import { PrintableResume } from './components/PrintableResume';
import { RecruiterToolsSection } from './components/RecruiterToolsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { ThirtySecondModal } from './components/ThirtySecondModal';
import { WorkSection } from './components/WorkSection';
import { resume, type WorkFilter } from './data/resume';
import {
  buildPersonJsonLd,
  filterVisibleStrings,
  getVisibleEducation,
  getVisibleExperience,
  getVisibleSamples,
} from './utils/resumeHelpers';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId | 'top'>('top');
  const [workFilter, setWorkFilter] = useState<WorkFilter>('All');
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [logoLightboxOpen, setLogoLightboxOpen] = useState(false);

  const visibleSections = useMemo<SectionId[]>(() => {
    const ids: SectionId[] = [];
    if (
      getVisibleExperience(
        resume.experienceSection.items,
        resume.showPlaceholders,
      ).length > 0
    ) {
      ids.push('experience');
    }
    if (
      getVisibleEducation(
        resume.educationSection.items,
        resume.showPlaceholders,
      ).length > 0 ||
      filterVisibleStrings(
        resume.educationSection.skills,
        resume.showPlaceholders,
      ).length > 0 ||
      Boolean(resume.educationSection.photoUrl) ||
      resume.showPlaceholders
    ) {
      ids.push('education');
    }
    if (
      getVisibleSamples(
        resume.workSection.items,
        'All',
        resume.showPlaceholders,
      ).length > 0
    ) {
      ids.push('work');
    }
    ids.push('contact');
    return ids;
  }, []);

  const scrollToSection = useCallback((sectionId: SectionId | 'top') => {
    setActiveSection(sectionId);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const handleDownloadResume = useCallback(() => {
    window.print();
  }, []);

  const handleOpenStories = useCallback(() => {
    setWorkFilter('Stories');
    scrollToSection('work');
  }, [scrollToSection]);

  // Keep dynamic SEO title & Person JSON-LD synced strictly with real data in resume.ts
  useEffect(() => {
    document.title = resume.seo.title;
    const pageUrl = window.location.origin + window.location.pathname;
    const jsonLd = buildPersonJsonLd(resume, pageUrl);
    let scriptEl = document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"]',
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLd);
  }, []);

  // Track active nav section via IntersectionObserver
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = visibleSections
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const ratios = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestId: SectionId | null = null;
        let bestRatio = 0;
        for (const id of visibleSections) {
          const ratio = ratios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveSection(bestId);
        } else if (window.scrollY < 160) {
          setActiveSection('top');
        }
      },
      {
        rootMargin: '-18% 0px -48% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visibleSections]);

  return (
    <ErrorBoundary>
      {/* Interactive Screen Portfolio */}
      <div className="screen-only-app min-h-screen text-[#1A2639]">
        <ScrollProgressBar />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#1A2639] focus:px-4 py-2 text-sm font-medium text-[#FFFDF9]"
        >
          Skip to content
        </a>

        <Navbar
          activeSection={activeSection}
          visibleSections={visibleSections}
          onNavigate={scrollToSection}
          onDownloadResume={handleDownloadResume}
          onOpenLogoLightbox={() => setLogoLightboxOpen(true)}
        />

        <main id="main-content">
          <DeskHero
            onDownloadResume={handleDownloadResume}
            onContactForHiring={() => scrollToSection('contact')}
            onOpenQuickView={() => setQuickViewOpen(true)}
            onOpenStories={handleOpenStories}
          />

          <ExperienceSection />

          <EducationSection />

          <WorkSection
            activeFilter={workFilter}
            onFilterChange={setWorkFilter}
          />

          <RecruiterToolsSection />

          <ContactSection />
        </main>

        <Footer
          visibleSections={visibleSections}
          onNavigate={scrollToSection}
          onOpenLogoLightbox={() => setLogoLightboxOpen(true)}
        />

        <BackToTopButton onBackToTop={() => scrollToSection('top')} />

        <LogoLightbox
          open={logoLightboxOpen}
          onClose={() => setLogoLightboxOpen(false)}
        />

        <ThirtySecondModal
          open={quickViewOpen}
          onClose={() => setQuickViewOpen(false)}
          onDownloadResume={handleDownloadResume}
          onJumpToContact={() => scrollToSection('contact')}
        />
      </div>

      {/* ATS-Friendly A4 Print Résumé (Save as PDF via print dialog, zero placeholders) */}
      <PrintableResume />
    </ErrorBoundary>
  );
}
