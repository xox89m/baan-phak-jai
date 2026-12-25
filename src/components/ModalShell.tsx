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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1713]/62 backdrop-blur-sm sm:items-center sm:p-4"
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
        className={`paper-sheet animate-fade-up flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#dfd2be] bg-[#fffdf8] sm:rounded-3xl dark:border-[#3e362f] dark:bg-[#28231e] ${maxWidthClass}`}
      >
        {/* Mobile grab handle visual cue */}
        <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-[#dfd2be] dark:bg-[#494038]" />
        </div>

        {/* Sticky Top Header — ALWAYS visible, never scrolls off-screen */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ebe0cf] px-5 py-3.5 sm:px-6 sm:py-4 dark:border-[#383029]">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold text-[#352c26] sm:text-xl dark:text-[#f2e8d8]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`ปิดหน้าต่าง${title}`}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#dfd2be] bg-[#f9f3e8] px-3.5 py-2 text-sm font-medium whitespace-nowrap text-[#4e4138] transition-colors hover:bg-[#f2e6d6] hover:text-[#352c26] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#453c34] dark:bg-[#312b25] dark:text-[#f2e8d8] dark:hover:bg-[#3c342d]"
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
