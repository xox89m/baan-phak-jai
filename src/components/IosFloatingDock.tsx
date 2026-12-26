import {
  AdminCareIcon,
  ChatBubbleDockIcon,
  MemoryBookIcon,
  MusicNoteIcon,
  PaletteLightIcon,
  VolumeOnIcon,
} from './CustomIcons';
import { IosLiquidGlass } from './IosLiquidGlass';

export type DockTabId = 'chat' | 'memory' | 'music' | 'theme' | 'admin';

interface IosFloatingDockProps {
  activeTab: DockTabId;
  onSelectTab: (tab: DockTabId) => void;
  isMusicActive: boolean;
  isAdmin: boolean;
  hasAdminUnread: boolean;
  memoryCount: number;
  className?: string;
}

interface DockItem {
  id: DockTabId;
  label: string;
  ariaLabel: string;
}

/**
 * Apple iOS 26 Floating Liquid Glass Capsule Dock
 * - Authentic 5-layer iOS 26 Liquid Glass capsule (`rounded-full`, ~64–66px tall)
 * - Crisp line icons stacked cleanly above 1-word Thai labels (`flex-col gap-[3px]`)
 * - Spring-animated inner active capsule (`inset-[5px]`, `cubic-bezier(0.32, 0.72, 0, 1)`)
 *   using translucent recessed glass (`bg-black/15` dark, `bg-white/32` light)
 * - Pure white `#FFFFFF` text & icons on dark themes; crisp dark ink on light themes
 */
export function IosFloatingDock({
  activeTab,
  onSelectTab,
  isMusicActive,
  isAdmin,
  hasAdminUnread,
  memoryCount,
  className = '',
}: IosFloatingDockProps) {
  const items: DockItem[] = [
    { id: 'chat', label: 'แชท', ariaLabel: 'หน้าแชทหลัก' },
    {
      id: 'memory',
      label: 'ความทรงจำ',
      ariaLabel: `สมุดความทรงจำและอารมณ์รายวัน (${memoryCount} รายการ)`,
    },
    {
      id: 'music',
      label: 'เพลง',
      ariaLabel: isMusicActive ? 'เครื่องเล่นเพลง (กำลังเล่นอยู่)' : 'เครื่องเล่นเพลง',
    },
    { id: 'theme', label: 'ธีม', ariaLabel: 'ปรับแต่งธีมและพื้นผิว' },
  ];

  if (isAdmin) {
    items.push({
      id: 'admin',
      label: 'แอดมิน',
      ariaLabel: hasAdminUnread ? 'ห้องดูแลแอดมิน (มีข้อความใหม่)' : 'ห้องดูแลแอดมิน',
    });
  }

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeTab)
  );

  return (
    <nav aria-label="แถบนำทางหลัก" className={className}>
      <IosLiquidGlass
        variant="capsule"
        className="h-[64px] w-full sm:h-[66px]"
      >
        <div className="relative h-full w-full p-[5px]">
          <div
            className="relative grid h-full w-full items-center"
            style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          >
            {/* Spring-sliding Inner Active Capsule */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_10px_rgba(24,28,34,0.08)] dark:bg-black/20 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-1px_3px_rgba(0,0,0,0.34)]"
              style={{
                width: `calc(100% / ${items.length})`,
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
                transition: 'transform 420ms cubic-bezier(0.32, 0.72, 0, 1)',
                willChange: 'transform',
              }}
            />

            {items.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.ariaLabel}
                  className={`relative z-10 flex h-full min-h-[44px] w-full cursor-pointer flex-col items-center justify-center gap-[3px] rounded-full px-1.5 transition-all duration-200 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] sm:px-3 ${
                    isActive
                      ? 'text-[var(--ink-primary)] dark:text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] dark:text-white/80 dark:hover:text-white'
                  }`}
                >
                  <span className="relative flex items-center justify-center">
                    {item.id === 'chat' && (
                      <ChatBubbleDockIcon className="h-[20px] w-[20px]" />
                    )}
                    {item.id === 'memory' && (
                      <MemoryBookIcon className="h-[20px] w-[20px]" />
                    )}
                    {item.id === 'music' &&
                      (isMusicActive ? (
                        <VolumeOnIcon className="h-[20px] w-[20px] text-[var(--accent)] dark:text-white" />
                      ) : (
                        <MusicNoteIcon className="h-[20px] w-[20px]" />
                      ))}
                    {item.id === 'theme' && (
                      <PaletteLightIcon className="h-[20px] w-[20px]" />
                    )}
                    {item.id === 'admin' && (
                      <AdminCareIcon className="h-[20px] w-[20px]" />
                    )}

                    {/* Real live unread signal strictly for admin unread rooms */}
                    {item.id === 'admin' && hasAdminUnread && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full bg-[var(--accent)] ring-2 ring-white/80 dark:ring-[#12192B]"
                      />
                    )}
                  </span>

                  <span
                    className={`max-w-full truncate text-[11.5px] leading-none whitespace-nowrap tracking-[-0.01em] sm:text-[12.5px] ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </IosLiquidGlass>
    </nav>
  );
}
