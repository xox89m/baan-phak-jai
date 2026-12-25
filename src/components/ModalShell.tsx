import { useEffect, type ReactNode } from 'react';
import { CloseXIcon } from './CustomIcons';

interface ModalShellProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Mobile-first escapable Modal / Bottom-Sheet Shell:
 * - Guaranteed max-h-[85dvh] flex-col container so header & close button never scroll off-screen
 * - Sticky top header with large >= 44x44px "ปิด" button (X icon + label)
 * - Scrollable inner body with overscroll-contain and safe-area bottom inset
 * - Backdrop click and Escape key always close
 */
export function ModalShell({
  isOpen,
  title,
  subtitle,
  onClose,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e1626]/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`animate-fade-up flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#e8d5c8] bg-[#fffdf9] shadow-2xl sm:rounded-3xl dark:border-[#3c3454] dark:bg-[#211d30] ${maxWidthClass}`}
      >
        {/* Mobile grab handle visual cue */}
        <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-[#e3d1c5] dark:bg-[#41395a]" />
        </div>

        {/* Sticky Top Header — ALWAYS visible, never scrolls off-screen */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#f0e2d8] px-5 py-3.5 sm:px-6 sm:py-4 dark:border-[#332c48]">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold text-[#3b2f2f] sm:text-xl dark:text-[#f6efe9]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-[#8a7676] dark:text-[#a89ab8]">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`ปิดหน้าต่าง${title}`}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#e6d5c8] bg-[#fffaf5] px-3.5 py-2 text-sm font-medium whitespace-nowrap text-[#5a4747] transition-colors hover:bg-[#f6e8de] hover:text-[#3b2f2f] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#403859] dark:bg-[#2a243d] dark:text-[#ece3f5] dark:hover:bg-[#352e4d]"
          >
            <CloseXIcon className="h-4 w-4" />
            <span>ปิด</span>
          </button>
        </div>

        {/* Scrollable Inner Content with Safe Area Bottom Padding */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6">
          {children}
        </div>
      </div>
    </div>
  );
}
