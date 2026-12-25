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
    // Stop built-in music when starting YouTube so sounds don't clash unintentionally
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
      {/* Backdrop when drawer is expanded */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1c1713]/62 backdrop-blur-sm"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      {/* Persistent Container: Full Modal/Bottom-Sheet when open, hidden wrapper holding live YouTube iframe when minimized */}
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
              ? 'paper-sheet animate-fade-up pointer-events-auto flex max-h-[85dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#dfd2be] bg-[#fffdf8] sm:rounded-3xl dark:border-[#3e362f] dark:bg-[#28231e]'
              : ''
          }
        >
          {/* Mobile grab handle */}
          {isOpen && (
            <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <div className="h-1.5 w-11 rounded-full bg-[#dfd2be] dark:bg-[#494038]" />
            </div>
          )}

          {/* Sticky Header — ALWAYS reachable */}
          {isOpen && (
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ebe0cf] px-5 py-3.5 sm:px-6 sm:py-4 dark:border-[#383029]">
              <div className="min-w-0">
                <h2 className="font-display truncate text-lg font-semibold text-[#352c26] sm:text-xl dark:text-[#f2e8d8]">
                  เสียงและเพลงผ่อนคลาย
                </h2>
                <p className="mt-0.5 truncate text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                  เลือกฟังเสียงในตัวแบบไม่มีโฆษณา หรือเปิดเพลงจาก YouTube
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างเครื่องเล่นเพลง"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#dfd2be] bg-[#f9f3e8] px-3.5 py-2 text-sm font-medium whitespace-nowrap text-[#4e4138] transition-colors hover:bg-[#f2e6d6] hover:text-[#352c26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#453c34] dark:bg-[#312b25] dark:text-[#f2e8d8] dark:hover:bg-[#3c342d]"
              >
                <CloseXIcon className="h-4 w-4" />
                <span>ปิด</span>
              </button>
            </div>
          )}

          {/* Tabs */}
          {isOpen && (
            <div className="shrink-0 border-b border-[#ebe0cf] px-5 py-3 sm:px-6 dark:border-[#383029]">
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#f3eadc] p-1 dark:bg-[#1f1b17]">
                <button
                  type="button"
                  onClick={() => setActiveTab('builtin')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap transition-all sm:text-sm ${
                    activeTab === 'builtin'
                      ? 'bg-[#fffdf8] text-[#a3573d] shadow-xs dark:bg-[#342d26] dark:text-[#e9b392]'
                      : 'text-[#6b5d52] hover:text-[#352c26] dark:text-[#beb1a0] dark:hover:text-[#f2e8d8]'
                  }`}
                >
                  <MusicNoteIcon className="h-4 w-4" />
                  <span>เพลงในตัว (ไม่มีโฆษณา)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('youtube')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap transition-all sm:text-sm ${
                    activeTab === 'youtube'
                      ? 'bg-[#fffdf8] text-[#a3573d] shadow-xs dark:bg-[#342d26] dark:text-[#e9b392]'
                      : 'text-[#6b5d52] hover:text-[#352c26] dark:text-[#beb1a0] dark:hover:text-[#f2e8d8]'
                  }`}
                >
                  <YoutubePlayIcon className="h-4 w-4" />
                  <span>เปิดจาก YouTube</span>
                </button>
              </div>
            </div>
          )}

          {/* Scrollable Body */}
          <div
            className={
              isOpen
                ? 'flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6'
                : ''
            }
          >
            {/* TAB 1: Built-in 100% Ad-free Web Audio */}
            {isOpen && activeTab === 'builtin' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebe0cf] bg-[#f8f1e4] px-4 py-3 dark:border-[#3c342d] dark:bg-[#221e1a]">
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#4d4037] dark:text-[#ece2d2]">
                    {preset === 'off' ? (
                      <VolumeOffIcon className="h-4 w-4 text-[#8c7d70]" />
                    ) : (
                      <VolumeOnIcon className="h-4 w-4 text-[#b56549] dark:text-[#e4a27e]" />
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
                      className="h-2 w-full cursor-pointer accent-[#b56549] dark:accent-[#e4a27e]"
                    />
                    <span className="w-10 text-right text-xs text-[#6b5d52] tabular-nums dark:text-[#beb1a0]">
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
                        className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                          active
                            ? 'border-[#d38d6f] bg-[#f8e7da] text-[#7a3f2b] dark:border-[#e4a27e] dark:bg-[#3a2d26] dark:text-[#f8cfb7]'
                            : 'border-[#e6dac8] bg-[#f9f3e8] text-[#3c322b] hover:bg-[#f3eadc] dark:border-[#3e362f] dark:bg-[#2f2923] dark:text-[#f2e8d8] dark:hover:bg-[#373029]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#ebe0cf] bg-[#fffdf8] text-[#b56549] dark:border-[#443b33] dark:bg-[#221e1a] dark:text-[#e4a27e]">
                            {item.kind === 'rain' ? (
                              <RainDropIcon className="h-5 w-5" />
                            ) : item.kind === 'wind' ? (
                              <WindNightIcon className="h-5 w-5" />
                            ) : (
                              <MusicNoteIcon className="h-5 w-5" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#6b5d52] dark:text-[#beb1a0]">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-xs font-medium whitespace-nowrap">
                          {active ? 'กำลังเล่น · หยุด' : 'เปิดฟัง'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#7c6d60] dark:text-[#a89b8b]">
                  <span>สร้างเสียงด้วยระบบในเบราว์เซอร์ ไม่มีโฆษณา 100%</span>
                  {preset !== 'off' && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 font-medium text-[#a3573d] hover:bg-[#f4e8dc] dark:text-[#e9b392] dark:hover:bg-[#362f28]"
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                      <span>พับเก็บแล้วกลับไปคุยต่อ</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: YouTube Player — iframe stays mounted even when collapsed so audio continues! */}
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
                    className="block text-xs font-medium text-[#6b5d52] dark:text-[#beb1a0]"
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
                      className="min-h-[44px] flex-1 rounded-2xl border border-[#dfd2be] bg-[#faf4e8] px-3.5 py-2 text-sm text-[#352c26] placeholder-[#958678] focus:border-[#b56549] focus:outline-none dark:border-[#433b33] dark:bg-[#201c18] dark:text-[#f2e8d8] dark:placeholder-[#8c7f70] dark:focus:border-[#e4a27e]"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#b56549] px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-[#9f553c] dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
                    >
                      <PlayTriangleIcon className="h-4 w-4" />
                      <span>เปิดเพลง</span>
                    </button>
                  </div>
                  {urlError && (
                    <p className="text-xs text-[#b54d42] dark:text-[#f09d95]">{urlError}</p>
                  )}
                </form>
              )}

              {/* Active YouTube Embed — stays mounted whenever activeYoutube !== null */}
              {activeYoutube && (
                <div className={isOpen && activeTab === 'youtube' ? 'space-y-2.5' : ''}>
                  <div
                    className={
                      isOpen && activeTab === 'youtube'
                        ? 'overflow-hidden rounded-2xl border border-[#dfd2be] bg-black dark:border-[#433b33]'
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
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#f5e8dc] px-3.5 py-2 text-xs font-medium text-[#7d432e] transition-colors hover:bg-[#eddac8] dark:bg-[#3a2d26] dark:text-[#f4c8af] dark:hover:bg-[#46362e]"
                      >
                        <ChevronDownIcon className="h-4 w-4" />
                        <span>พับเก็บเป็นแถบเล็กเพื่อคุยต่อ</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleStopYoutube}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#7a695c] transition-colors hover:bg-[#f4ebdc] dark:text-[#beb1a0] dark:hover:bg-[#342d26]"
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
                  {/* Curated Relaxing Presets */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#6b5d52] dark:text-[#beb1a0]">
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
                          className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-[#e6dac8] bg-[#f9f3e8] px-4 py-2.5 text-left transition-colors hover:bg-[#f3eadc] dark:border-[#3e362f] dark:bg-[#2f2923] dark:hover:bg-[#373029]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#352c26] dark:text-[#f2e8d8]">
                              {track.title}
                            </p>
                            <p className="truncate text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                              {track.subtitle}
                            </p>
                          </div>
                          <PlayTriangleIcon className="h-4 w-4 shrink-0 text-[#b56549] dark:text-[#e4a27e]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Polite privacy & ad disclaimer */}
                  <p className="rounded-2xl border border-[#ebe0cf] bg-[#faf4e8] px-4 py-3 text-xs leading-[1.75] text-[#6b5d52] dark:border-[#3b332c] dark:bg-[#221e1a] dark:text-[#beb1a0]">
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
        <div className="fixed right-3 bottom-3 left-3 z-40 mx-auto max-w-xl pb-[env(safe-area-inset-bottom)]">
          <div className="paper-sheet flex items-center justify-between gap-3 rounded-2xl border border-[#dfd2be] bg-[#fffdf8]/95 px-4 py-2.5 backdrop-blur-md dark:border-[#433b33] dark:bg-[#28231e]/95">
            <button
              type="button"
              onClick={onOpen}
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f8e7da] text-[#a8593f] dark:bg-[#3a2d26] dark:text-[#e9b392]">
                {activeYoutube ? (
                  <YoutubePlayIcon className="h-4 w-4" />
                ) : (
                  <MusicNoteIcon className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#352c26] sm:text-sm dark:text-[#f2e8d8]">
                  {miniBarLabel}
                </p>
                <p className="text-[11px] text-[#7c6d60] dark:text-[#a89b8b]">
                  แตะเพื่อเปิดหน้าต่างเพลงหรือปรับเสียง
                </p>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onOpen}
                aria-label="ขยายเครื่องเล่นเพลง"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#dfd2be] bg-[#f9f3e8] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#4e4138] hover:bg-[#f2e6d6] dark:border-[#453c34] dark:bg-[#312b25] dark:text-[#f2e8d8] dark:hover:bg-[#3c342d]"
              >
                <ChevronUpIcon className="h-3.5 w-3.5" />
                <span>ขยาย</span>
              </button>
              <button
                type="button"
                onClick={handleStopAll}
                aria-label="ปิดเพลง"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#7a695c] hover:bg-[#f4ebdc] hover:text-[#352c26] dark:text-[#beb1a0] dark:hover:bg-[#342d26]"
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
