import { useEffect, type ReactNode } from 'react';
import { CloseXIcon } from './CustomIcons';

interface ModalShellProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  contrastSurface?: boolean;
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
  contrastSurface = false,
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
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
        className={`animate-fade-up relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[30px] sm:rounded-[30px] ${
          contrastSurface
            ? 'border border-[#D9C9B6] bg-[#FAF5EA]/96 text-[#2C241E] shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#192031]/95 dark:text-[#F5EFE6]'
            : 'ios26-shell ios26-glass'
        } ${maxWidthClass}`}
      >
        {!contrastSurface && (
          <>
            <span aria-hidden="true" className="ios26-optics ios26-layer-backdrop pointer-events-none absolute inset-0 z-0 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-multiply pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-specular pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-halo pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-meniscus pointer-events-none absolute inset-[5px] z-10 rounded-t-[25px] sm:rounded-[25px]" />
          </>
        )}

        <div className="relative z-20 flex min-h-0 flex-1 flex-col">
          {/* Mobile grab handle visual cue */}
          <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
            <div
              className={`h-1.5 w-11 rounded-full ${
                contrastSurface ? 'bg-[#CBB8A2] dark:bg-white/25' : 'bg-[var(--border-strong)]'
              }`}
            />
          </div>

          {/* Sticky Top Header — ALWAYS visible, never scrolls off-screen */}
          <div
            className={`flex shrink-0 items-center justify-between gap-3 border-b px-5 py-3.5 sm:px-6 sm:py-4 ${
              contrastSurface
                ? 'border-[#DFD0BE] bg-[#F3EADB]/95 dark:border-white/12 dark:bg-[#1F273B]/95'
                : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
            }`}
          >
            <div className="min-w-0">
              <h2
                className={`font-display truncate text-lg font-semibold sm:text-[19px] ${
                  contrastSurface ? 'text-[#2C241E] dark:text-[#F5EFE6]' : 'text-[var(--ink-primary)]'
                }`}
              >
                {title}
              </h2>
              {subtitle && (
                <p
                  className={`mt-0.5 truncate text-[12.5px] ${
                    contrastSurface
                      ? 'text-[#5A4B3F] dark:text-[#C9D2E3]'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={`ปิดหน้าต่าง${title}`}
              className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium whitespace-nowrap transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                contrastSurface
                  ? 'border border-[#D5C3AE] bg-[#FAF5EA] text-[#2C241E] hover:bg-[#EFE4D2] dark:border-white/15 dark:bg-[#273149] dark:text-[#F5EFE6] dark:hover:bg-[#313D59]'
                  : 'ios26-pill-btn text-[var(--ink-primary)]'
              }`}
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
    </div>
  );
}
