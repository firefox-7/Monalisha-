import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { IMAGES, resume } from '../data/resume';

interface LogoLightboxProps {
  open: boolean;
  onClose: () => void;
}

export function LogoLightbox({ open, onClose }: LogoLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${resume.name} logo preview`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2639]/65 p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="logo-lightbox-card relative rounded-2xl border border-[rgba(26,38,57,0.12)] bg-white p-6 shadow-2xl sm:p-8"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close logo preview"
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
        >
          <X className="h-4 w-4" />
        </button>

        <img
          src={IMAGES.logo}
          alt={`${resume.name} emblem`}
          className="block h-auto object-contain"
          style={{ width: 'min(80vw, 420px)', maxHeight: '75vh' }}
          draggable={false}
        />
      </div>
    </div>
  );
}
