import { useEffect, useState } from 'react';
import { DoodleSprite } from './DoodleSprite';

interface BackToTopButtonProps {
  onBackToTop: () => void;
}

export function BackToTopButton({ onBackToTop }: BackToTopButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onBackToTop}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,38,57,0.18)] bg-[#FFFDF9]/95 px-3 py-2 text-xs font-medium text-[#1A2639] shadow-md backdrop-blur-xs transition-transform hover:-translate-y-0.5 hover:border-[#C85A32] hover:text-[#C85A32]"
    >
      <DoodleSprite name="paperPlane" height={22} />
      <span className="hidden sm:inline">Top</span>
    </button>
  );
}
