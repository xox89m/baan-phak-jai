import { useEffect, useState } from 'react';
import { YOUTUBE_PRESETS } from '../data/comfortContent';
import type { AmbientPreset } from '../types';
import { parseYoutubeUrl, type ParsedYoutubeTarget } from '../utils/youtubeParser';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseXIcon,
  MusicNoteIcon,
  PlayTriangleIcon,
  RainDropIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  WindNightIcon,
  YoutubePlayIcon,
} from './CustomIcons';

interface MusicPlayerShellProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  preset: AmbientPreset;
  onSelectPreset: (preset: AmbientPreset) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  hasActiveYoutube: boolean;
  onYoutubeActiveChange: (active: boolean) => void;
}

const BUILTIN_PRESETS: Array<{
  id: Exclude<AmbientPreset, 'off'>;
  title: string;
  subtitle: string;
  kind: 'music' | 'rain' | 'wind';
}> = [
  {
    id: 'lofi-rain',
    title: 'โลไฟอุ่นๆ คลอเสียงฝนเบาๆ',
    subtitle: 'คอร์ดเปียโนไฟฟ้าอบอุ่นผสมเสียงฝนตกนอกหน้าต่าง',
    kind: 'rain',
  },
  {
    id: 'lofi',
    title: 'โลไฟกล่อมใจ (Lo-fi Rhodes)',
    subtitle: 'ทำนองช้าๆ อ่อนโยน ชวนวางความคิดหนักๆ ลง',
    kind: 'music',
  },
  {
    id: 'musicbox',
    title: 'กล่องดนตรีก่อนนอน',
    subtitle: 'โน้ตใสเบาๆ ละมุนหูสำหรับเวลาพักสายตา',
    kind: 'music',
  },
  {
    id: 'rain',
    title: 'เสียงฝนตกเบาๆ',
    subtitle: 'เสียงฝนธรรมชาติสม่ำเสมอ ช่วยให้ใจสงบ',
    kind: 'rain',
  },
  {
    id: 'nightwind',
    title: 'เสียงลมกลางคืนแผ่วๆ',
    subtitle: 'สายลมยามค่ำคืนที่พัดผ่านเบาๆ อย่างเงียบสงบ',
    kind: 'wind',
  },
];

const PRESET_SHORT_LABELS: Record<AmbientPreset, string> = {
  off: 'ปิดอยู่',
  'lofi-rain': 'โลไฟ + เสียงฝน',
  lofi: 'โลไฟกล่อมใจ',
  musicbox: 'กล่องดนตรี',
  rain: 'เสียงฝนเบาๆ',
  nightwind: 'ลมกลางคืน',
};

export function MusicPlayerShell({
  isOpen,
  onOpen,
  onClose,
  preset,
  onSelectPreset,
  volume,
  onVolumeChange,
  onYoutubeActiveChange,
}: MusicPlayerShellProps) {
  const [activeTab, setActiveTab] = useState<'builtin' | 'youtube'>('builtin');
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [activeYoutube, setActiveYoutube] = useState<(ParsedYoutubeTarget & { title: string }) | null>(null);

  useEffect(() => {
    onYoutubeActiveChange(activeYoutube !== null);
  }, [activeYoutube, onYoutubeActiveChange]);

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

  const handleLoadYoutubeUrl = (rawUrl: string, customTitle?: string) => {
    const parsed = parseYoutubeUrl(rawUrl);
    if (!parsed) {
      setUrlError('ไม่สามารถอ่านลิงก์ YouTube นี้ได้ ลองวางลิงก์ youtube.com หรือ youtu.be อีกครั้งนะ');
      return;
    }
    setUrlError(null);
    if (preset !== 'off') {
      onSelectPreset('off');
    }
    setActiveYoutube({
      ...parsed,
      title: customTitle || parsed.label,
    });
    setActiveTab('youtube');
  };

  const handleStopYoutube = () => {
    setActiveYoutube(null);
  };

  const handleStopAll = () => {
    onSelectPreset('off');
    setActiveYoutube(null);
  };

  const isAnyAudioPlaying = preset !== 'off' || activeYoutube !== null;

  const miniBarLabel = activeYoutube
    ? activeYoutube.title
    : preset !== 'off'
      ? `${PRESET_SHORT_LABELS[preset]} · ไม่มีโฆษณา`
      : '';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <div
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? 'true' : undefined}
        aria-label={isOpen ? 'เครื่องเล่นเพลงผ่อนคลาย' : undefined}
        className={
          isOpen
            ? 'fixed inset-0 z-50 flex items-end justify-center pointer-events-none sm:items-center sm:p-4'
            : 'pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0'
        }
      >
        <div
          className={
            isOpen
              ? 'sanctuary-surface animate-fade-up pointer-events-auto flex max-h-[85dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[26px]'
              : ''
          }
        >
          {isOpen && (
            <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <div className="h-1.5 w-11 rounded-full bg-[var(--border-strong)]" />
            </div>
          )}

          {isOpen && (
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-5 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <h2 className="font-display truncate text-lg font-semibold text-[var(--ink-primary)] sm:text-[19px]">
                  เสียงและเพลงผ่อนคลาย
                </h2>
                <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-secondary)]">
                  เลือกฟังเสียงในตัวแบบไม่มีโฆษณา หรือเปิดเพลงจาก YouTube
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างเครื่องเล่นเพลง"
                className="sanctuary-subtle inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <CloseXIcon className="h-4 w-4" />
                <span>ปิด</span>
              </button>
            </div>
          )}

          {isOpen && (
            <div className="shrink-0 border-b border-[var(--border-hairline)] px-5 py-3 sm:px-6">
              <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('builtin')}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all sm:text-[14px] ${
                    activeTab === 'builtin'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <MusicNoteIcon className="h-4 w-4" />
                  <span>เพลงในตัว (ไม่มีโฆษณา)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('youtube')}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all sm:text-[14px] ${
                    activeTab === 'youtube'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <YoutubePlayIcon className="h-4 w-4" />
                  <span>เปิดจาก YouTube</span>
                </button>
              </div>
            </div>
          )}

          <div
            className={
              isOpen
                ? 'flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6'
                : ''
            }
          >
            {isOpen && activeTab === 'builtin' && (
              <div className="space-y-4">
                <div className="sanctuary-subtle flex items-center justify-between gap-3 rounded-[18px] px-4 py-3">
                  <div className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--ink-primary)]">
                    {preset === 'off' ? (
                      <VolumeOffIcon className="h-4 w-4 text-[var(--ink-muted)]" />
                    ) : (
                      <VolumeOnIcon className="h-4 w-4 text-[var(--accent)]" />
                    )}
                    <span>ระดับเสียง</span>
                  </div>
                  <div className="flex flex-1 items-center gap-3 pl-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(volume * 100)}
                      onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                      aria-label="ปรับระดับเสียงเพลงผ่อนคลาย"
                      className="h-2 w-full cursor-pointer accent-[var(--accent)]"
                    />
                    <span className="w-10 text-right text-[12.5px] text-[var(--ink-secondary)] tabular-nums">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {BUILTIN_PRESETS.map((item) => {
                    const active = preset === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (active) {
                            onSelectPreset('off');
                          } else {
                            setActiveYoutube(null);
                            onSelectPreset(item.id);
                          }
                        }}
                        className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[18px] px-4 py-3 text-left transition-all ${
                          active
                            ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'sanctuary-subtle text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="sanctuary-elevated flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] text-[var(--accent)]">
                            {item.kind === 'rain' ? (
                              <RainDropIcon className="h-5 w-5" />
                            ) : item.kind === 'wind' ? (
                              <WindNightIcon className="h-5 w-5" />
                            ) : (
                              <MusicNoteIcon className="h-5 w-5" />
                            )}
                          </span>
                          <div>
                            <p className="text-[14px] font-medium">{item.title}</p>
                            <p className="mt-0.5 text-[12.5px] text-[var(--ink-secondary)]">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-[12.5px] font-semibold whitespace-nowrap text-[var(--accent)]">
                          {active ? 'กำลังเล่น · หยุด' : 'เปิดฟัง'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px] text-[var(--ink-muted)]">
                  <span>สร้างเสียงด้วยระบบในเบราว์เซอร์ ไม่มีโฆษณา 100%</span>
                  {preset !== 'off' && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                      <span>พับเก็บแล้วกลับไปคุยต่อ</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className={isOpen && activeTab === 'youtube' ? 'space-y-4' : ''}>
              {isOpen && activeTab === 'youtube' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleLoadYoutubeUrl(urlInput);
                  }}
                  className="space-y-2"
                >
                  <label
                    htmlFor="youtube-url-input"
                    className="block text-[13px] font-medium text-[var(--ink-secondary)]"
                  >
                    วางลิงก์ YouTube (รองรับ watch, youtu.be, shorts และ playlist)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="youtube-url-input"
                      type="url"
                      value={urlInput}
                      onChange={(e) => {
                        setUrlInput(e.target.value);
                        if (urlError) setUrlError(null);
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="sanctuary-subtle min-h-[44px] flex-1 rounded-full px-4 py-2 text-[14px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-[14px] font-semibold whitespace-nowrap text-[var(--accent-fg)] transition-all hover:brightness-95"
                    >
                      <PlayTriangleIcon className="h-4 w-4" />
                      <span>เปิดเพลง</span>
                    </button>
                  </div>
                  {urlError && (
                    <p className="text-[12.5px] text-rose-600 dark:text-rose-300">{urlError}</p>
                  )}
                </form>
              )}

              {activeYoutube && (
                <div className={isOpen && activeTab === 'youtube' ? 'space-y-2.5' : ''}>
                  <div
                    className={
                      isOpen && activeTab === 'youtube'
                        ? 'overflow-hidden rounded-[18px] border border-[var(--border-hairline)] bg-black'
                        : 'h-px w-px overflow-hidden'
                    }
                  >
                    <iframe
                      key={activeYoutube.embedUrl}
                      src={activeYoutube.embedUrl}
                      title={activeYoutube.title}
                      className={isOpen && activeTab === 'youtube' ? 'aspect-video w-full' : 'h-px w-px'}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>

                  {isOpen && activeTab === 'youtube' && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-[13px] font-medium text-[var(--ink-primary)] transition-colors hover:brightness-97"
                      >
                        <ChevronDownIcon className="h-4 w-4" />
                        <span>พับเก็บเป็นแถบเล็กเพื่อคุยต่อ</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleStopYoutube}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)]"
                      >
                        <CloseXIcon className="h-3.5 w-3.5" />
                        <span>หยุดเล่น YouTube</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {isOpen && activeTab === 'youtube' && (
                <>
                  <div className="space-y-2">
                    <p className="text-[13px] font-medium text-[var(--ink-secondary)]">
                      รายการเพลงบรรยากาศผ่อนคลายที่เตรียมไว้ให้
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {YOUTUBE_PRESETS.map((track) => (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            setUrlInput(track.url);
                            handleLoadYoutubeUrl(track.url, track.title);
                          }}
                          className="sanctuary-subtle flex min-h-[56px] items-center justify-between gap-3 rounded-[18px] px-4 py-2.5 text-left transition-colors hover:border-[var(--border-strong)]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                              {track.title}
                            </p>
                            <p className="truncate text-[12.5px] text-[var(--ink-secondary)]">
                              {track.subtitle}
                            </p>
                          </div>
                          <PlayTriangleIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="font-prose sanctuary-subtle rounded-[16px] px-4 py-3 text-[13px] leading-[1.75] text-[var(--ink-secondary)]">
                    เครื่องเล่นนี้เชื่อมต่อแบบโหมดเพิ่มความเป็นส่วนตัว (youtube-nocookie.com)
                    อย่างไรก็ตามการแสดงโฆษณาขึ้นอยู่กับเงื่อนไขของ YouTube
                    หากต้องการฟังเพลงผ่อนคลายแบบไม่มีโฆษณาแน่นอน แนะนำเลือกแท็บ
                    “เพลงในตัว (ไม่มีโฆษณา)” ได้เลยนะ
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Collapsible Mini-Bar at bottom while chatting */}
      {!isOpen && isAnyAudioPlaying && (
        <div className="fixed right-3 bottom-3 left-3 z-40 mx-auto max-w-[1160px] pb-[env(safe-area-inset-bottom)]">
          <div className="sanctuary-surface flex items-center justify-between gap-3 rounded-[20px] px-4 py-2.5">
            <button
              type="button"
              onClick={onOpen}
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                {activeYoutube ? (
                  <YoutubePlayIcon className="h-4 w-4" />
                ) : (
                  <MusicNoteIcon className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-[var(--ink-primary)] sm:text-[14px]">
                  {miniBarLabel}
                </p>
                <p className="text-[12px] text-[var(--ink-secondary)]">
                  {activeYoutube
                    ? 'กำลังเล่นจาก YouTube · แตะเพื่อเปิดหน้าต่างเพลง'
                    : 'ไม่มีโฆษณา 100% · แตะเพื่อเปิดเครื่องเล่นหรือปรับเสียง'}
                </p>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onOpen}
                aria-label="เปิดเครื่องเล่นเพลง"
                className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              >
                <ChevronUpIcon className="h-3.5 w-3.5" />
                <span>เปิดเครื่องเล่น</span>
              </button>
              <button
                type="button"
                onClick={handleStopAll}
                aria-label="ปิดเพลง"
                className="sanctuary-subtle inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              >
                <CloseXIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
