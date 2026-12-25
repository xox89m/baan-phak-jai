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
 * - Adapts seamlessly to all 6 atmospheres and Liquid Glass / Paper / Minimal surfaces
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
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
        className={`sanctuary-surface animate-fade-up flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[28px] sm:rounded-[26px] ${maxWidthClass}`}
      >
        {/* Mobile grab handle visual cue */}
        <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Sticky Top Header — ALWAYS visible, never scrolls off-screen */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-5 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold text-[var(--ink-primary)] sm:text-[19px]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-secondary)]">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`ปิดหน้าต่าง${title}`}
            className="sanctuary-subtle inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
