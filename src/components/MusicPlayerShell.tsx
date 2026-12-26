import { useCallback, useEffect, useRef, useState } from 'react';
import { YOUTUBE_PRESETS } from '../data/comfortContent';
import type { AmbientPreset, MusicSearchItem } from '../types';
import { loadYoutubeIframeApi, type YTPlayerInstance } from '../utils/youtubeIframeApi';
import { parseYoutubeUrl } from '../utils/youtubeParser';
import { ambientAudio } from '../utils/ambientAudio';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseXIcon,
  ExternalLinkIcon,
  MusicNoteIcon,
  PauseBarsIcon,
  PhoneCareIcon,
  PlayTriangleIcon,
  RainDropIcon,
  ResetLoopIcon,
  SearchLensIcon,
  SkipNextIcon,
  SleepTimerIcon,
  SpinnerRingIcon,
  VideoFrameIcon,
  VideoHideIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  WindNightIcon,
  YoutubePlayIcon,
} from './CustomIcons';
import { IosLiquidGlass } from './IosLiquidGlass';

export const FEATURED_PHONE_NUMBER_TRACK: MusicSearchItem = {
  videoId: 'Sl9_iXdaBEQ',
  title: 'โทรมาที่เบอร์นี้ (Phone Number)',
  channel: 'BLVCKHEART (แบล็คฮาร์ท)',
  duration: 'เพลงแนะนำ',
  thumbnail: 'https://i.ytimg.com/vi/Sl9_iXdaBEQ/mqdefault.jpg',
};

const FEATURED_FALLBACK_QUERY = 'BLVCKHEART โทรมาที่เบอร์นี้';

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
  featuredPlayTrigger?: number;
}

const QUICK_MOOD_CHIPS: string[] = [
  'โทรมาที่เบอร์นี้ - BLVCKHEART',
  'เพลงไทยฟังสบาย',
  'Lo-fi อ่านหนังสือ',
  'เปียโนผ่อนคลาย',
  'Studio Ghibli Piano',
  'Acoustic ยามดึก',
  'เสียงฝนก่อนนอน',
];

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

const CURATED_INITIAL_TRACKS: MusicSearchItem[] = YOUTUBE_PRESETS.map((preset) => {
  const parsed = parseYoutubeUrl(preset.url);
  const videoId = parsed?.videoId ?? 'jfKfPfyJRdk';
  return {
    videoId,
    title: preset.title,
    channel: preset.subtitle,
    duration: videoId === 'jfKfPfyJRdk' || videoId === '28KRPhVzCus' ? 'สด' : 'เพลงบรรเลง',
    thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
  };
});

type YoutubePlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
type SleepDurationMinutes = 0 | 15 | 30 | 60;

const SLEEP_TIMER_OPTIONS: Array<{ minutes: SleepDurationMinutes; label: string }> = [
  { minutes: 0, label: 'ปิด' },
  { minutes: 15, label: '15 นาที' },
  { minutes: 30, label: '30 นาที' },
  { minutes: 60, label: '60 นาที' },
];

function formatSleepCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const MAX_CONSECUTIVE_SKIPS = 5;

function buildYoutubeWatchUrl(track: MusicSearchItem): string {
  if (track.videoId) {
    const base = `https://www.youtube.com/watch?v=${encodeURIComponent(track.videoId)}`;
    return track.listId ? `${base}&list=${encodeURIComponent(track.listId)}` : base;
  }
  if (track.listId) {
    return `https://www.youtube.com/playlist?list=${encodeURIComponent(track.listId)}`;
  }
  return 'https://www.youtube.com';
}

function TrackThumbnail({
  src,
  alt,
  duration,
  sizeClass = 'h-[54px] w-24 sm:h-[62px] sm:w-[110px]',
}: {
  src: string;
  alt: string;
  duration?: string;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] ${sizeClass}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)]">
          <MusicNoteIcon className="h-5 w-5" />
        </div>
      )}
      {duration && (
        <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-white tabular-nums">
          {duration}
        </span>
      )}
    </div>
  );
}

export function MusicPlayerShell({
  isOpen,
  onOpen,
  onClose,
  preset,
  onSelectPreset,
  volume,
  onVolumeChange,
  onYoutubeActiveChange,
  featuredPlayTrigger = 0,
}: MusicPlayerShellProps) {
  const [activeTab, setActiveTab] = useState<'youtube' | 'builtin'>('youtube');

  // Search state
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MusicSearchItem[]>(CURATED_INITIAL_TRACKS);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearchedOnce, setHasSearchedOnce] = useState(false);

  // Persistent YouTube playback state
  const [activeTrack, setActiveTrack] = useState<MusicSearchItem | null>(null);
  const [queue, setQueue] = useState<MusicSearchItem[]>(CURATED_INITIAL_TRACKS);
  const [playbackStatus, setPlaybackStatus] = useState<YoutubePlaybackStatus>('idle');
  const [showMiniVideo, setShowMiniVideo] = useState(true);
  const [playerNotice, setPlayerNotice] = useState<string | null>(null);
  const [failedVideoIds, setFailedVideoIds] = useState<string[]>([]);
  const [useDirectIframeFallback, setUseDirectIframeFallback] = useState(false);

  // Refs for YT.Player lifecycle (so iframe NEVER unmounts when modal opens/closes)
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytPlayerReadyRef = useRef(false);
  const activeTrackRef = useRef<MusicSearchItem | null>(null);
  const queueRef = useRef<MusicSearchItem[]>(CURATED_INITIAL_TRACKS);
  const failedIdsRef = useRef<Set<string>>(new Set());
  const consecutiveSkipCountRef = useRef(0);
  const autoSkipTimerRef = useRef<number | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const volumeRef = useRef(volume);
  const featuredFallbackAttemptedRef = useRef(false);
  const lastHandledFeaturedTriggerRef = useRef(0);

  // Bedtime Sleep Timer state (lives at top level so timer stays active after modal closes)
  const [sleepMinutes, setSleepMinutes] = useState<SleepDurationMinutes>(0);
  const [sleepEndMs, setSleepEndMs] = useState<number | null>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const sleepFadeFactorRef = useRef<number>(1);
  const onSelectPresetRef = useRef(onSelectPreset);
  onSelectPresetRef.current = onSelectPreset;

  useEffect(() => {
    volumeRef.current = volume;
    if (ytPlayerRef.current && ytPlayerReadyRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(volume * 100 * sleepFadeFactorRef.current));
      } catch {
        // ignore if player is initializing
      }
    }
  }, [volume]);

  useEffect(() => {
    activeTrackRef.current = activeTrack;
    onYoutubeActiveChange(activeTrack !== null);
  }, [activeTrack, onYoutubeActiveChange]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  // Preload official YouTube IFrame API when modal opens so clicks play inside user gesture
  useEffect(() => {
    if (isOpen) {
      loadYoutubeIframeApi().catch(() => {
        // Fallback iframe will handle it if needed
      });
    }
  }, [isOpen]);

  // Modal Escape key & body scroll lock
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

  const clearAutoSkipTimer = useCallback(() => {
    if (autoSkipTimerRef.current !== null) {
      window.clearTimeout(autoSkipTimerRef.current);
      autoSkipTimerRef.current = null;
    }
  }, []);

  const destroyYtPlayer = useCallback(() => {
    clearAutoSkipTimer();
    ytPlayerReadyRef.current = false;
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.stopVideo();
        ytPlayerRef.current.destroy();
      } catch {
        // ignore cleanup errors
      }
      ytPlayerRef.current = null;
    }
    if (ytContainerRef.current) {
      ytContainerRef.current.replaceChildren();
    }
  }, [clearAutoSkipTimer]);

  const resetSleepFade = useCallback(() => {
    sleepFadeFactorRef.current = 1;
    ambientAudio.setFadeMultiplier(1);
    if (ytPlayerRef.current && ytPlayerReadyRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(volumeRef.current * 100));
      } catch {
        // ignore
      }
    }
  }, []);

  const handleSelectSleepTimer = useCallback(
    (minutes: SleepDurationMinutes) => {
      resetSleepFade();
      if (minutes === 0) {
        setSleepMinutes(0);
        setSleepEndMs(null);
        setSleepRemainingSec(null);
        return;
      }
      const endMs = Date.now() + minutes * 60 * 1000;
      setSleepMinutes(minutes);
      setSleepEndMs(endMs);
      setSleepRemainingSec(minutes * 60);
    },
    [resetSleepFade]
  );

  // Cleanup on full component unmount
  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      ambientAudio.setFadeMultiplier(1);
      destroyYtPlayer();
    };
  }, [destroyYtPlayer]);

  const stopYoutubePlayback = useCallback(() => {
    destroyYtPlayer();
    setActiveTrack(null);
    setPlaybackStatus('idle');
    setPlayerNotice(null);
    setUseDirectIframeFallback(false);
    consecutiveSkipCountRef.current = 0;
  }, [destroyYtPlayer]);

  // Bedtime Sleep Timer tick & smooth 10-second fade-out for both built-in Web Audio & YouTube
  useEffect(() => {
    if (sleepEndMs === null) return;

    const tick = () => {
      const remainingMs = sleepEndMs - Date.now();
      if (remainingMs <= 0) {
        sleepFadeFactorRef.current = 1;
        setSleepEndMs(null);
        setSleepMinutes(0);
        setSleepRemainingSec(null);

        // Stop built-in ambient audio & restore fade multiplier for next manual play
        onSelectPresetRef.current('off');
        ambientAudio.setFadeMultiplier(1);

        // Pause YouTube smoothly and restore saved volume for next manual play
        if (ytPlayerRef.current && ytPlayerReadyRef.current) {
          try {
            ytPlayerRef.current.pauseVideo();
            ytPlayerRef.current.setVolume(Math.round(volumeRef.current * 100));
            setPlaybackStatus('paused');
          } catch {
            stopYoutubePlayback();
          }
        } else if (activeTrackRef.current) {
          stopYoutubePlayback();
        }
        return;
      }

      setSleepRemainingSec(Math.ceil(remainingMs / 1000));

      if (remainingMs <= 10_000) {
        const factor = Math.max(0, Math.min(1, remainingMs / 10_000));
        sleepFadeFactorRef.current = factor;
        ambientAudio.setFadeMultiplier(factor);
        if (ytPlayerRef.current && ytPlayerReadyRef.current) {
          try {
            ytPlayerRef.current.setVolume(Math.round(volumeRef.current * 100 * factor));
          } catch {
            // ignore
          }
        }
      } else if (sleepFadeFactorRef.current !== 1) {
        resetSleepFade();
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [sleepEndMs, resetSleepFade, stopYoutubePlayback]);

  // Forward-declared ref so YT.Player callbacks always call the latest playTrack / skip handler
  const handleEmbedErrorRef = useRef<(errorCode: number) => void>(() => {});
  const handleTrackEndedRef = useRef<() => void>(() => {});

  const mountOrLoadTrackInPlayer = useCallback(
    async (track: MusicSearchItem) => {
      setUseDirectIframeFallback(false);
      setPlaybackStatus('loading');

      // If YT.Player is already mounted and ready, reuse the existing iframe (best for mobile autoplay!)
      if (ytPlayerRef.current && ytPlayerReadyRef.current) {
        try {
          if (track.videoId) {
            ytPlayerRef.current.loadVideoById(track.videoId);
          } else if (track.listId) {
            ytPlayerRef.current.loadPlaylist({ list: track.listId, listType: 'playlist', index: 0 });
          }
          ytPlayerRef.current.playVideo();
          return;
        } catch {
          destroyYtPlayer();
        }
      }

      try {
        const YT = await loadYoutubeIframeApi();
        const hostEl = ytContainerRef.current;
        if (!hostEl) return;

        // If user stopped playback while API was loading, abort
        if (!activeTrackRef.current) return;

        destroyYtPlayer();

        // Create a dedicated child div for YT.Player to replace with an <iframe>
        const targetNode = document.createElement('div');
        targetNode.style.width = '100%';
        targetNode.style.height = '100%';
        hostEl.appendChild(targetNode);

        const playerVars: Record<string, string | number> = {
          autoplay: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        };

        if (track.listId) {
          playerVars.listType = 'playlist';
          playerVars.list = track.listId;
        }

        const player = new YT.Player(targetNode, {
          width: '100%',
          height: '100%',
          host: 'https://www.youtube.com',
          videoId: track.videoId || undefined,
          playerVars,
          events: {
            onReady: (event) => {
              ytPlayerReadyRef.current = true;
              try {
                const iframe = event.target.getIframe();
                if (iframe) {
                  iframe.setAttribute(
                    'allow',
                    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                  );
                  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                  iframe.style.width = '100%';
                  iframe.style.height = '100%';
                  iframe.style.border = '0';
                }
                event.target.setVolume(Math.round(volumeRef.current * 100));
                event.target.playVideo();
              } catch {
                // ignore
              }
            },
            onStateChange: (event) => {
              const state = event.data;
              if (state === 1) {
                consecutiveSkipCountRef.current = 0;
                setPlaybackStatus('playing');
                setPlayerNotice(null);
              } else if (state === 2) {
                setPlaybackStatus('paused');
              } else if (state === 3) {
                setPlaybackStatus('loading');
              } else if (state === 0) {
                handleTrackEndedRef.current();
              }
            },
            onError: (event) => {
              const code = typeof event.data === 'number' ? event.data : 150;
              handleEmbedErrorRef.current(code);
            },
          },
        });

        ytPlayerRef.current = player;
      } catch {
        // If YouTube IFrame API script is blocked, use standard direct iframe fallback
        setUseDirectIframeFallback(true);
        setPlaybackStatus('playing');
      }
    },
    [destroyYtPlayer]
  );

  const playTrack = useCallback(
    (track: MusicSearchItem, nextQueue?: MusicSearchItem[], options?: { keepNotice?: boolean }) => {
      clearAutoSkipTimer();
      const wasIdle = activeTrackRef.current === null;
      if (preset !== 'off') {
        onSelectPreset('off');
      }
      if (nextQueue && nextQueue.length > 0) {
        setQueue(nextQueue);
        queueRef.current = nextQueue;
      }
      if (!options?.keepNotice) {
        setPlayerNotice(null);
        consecutiveSkipCountRef.current = 0;
      }
      setActiveTrack(track);
      activeTrackRef.current = track;
      if (wasIdle) {
        setShowMiniVideo(true);
      }

      // Call synchronously when player host is already mounted to preserve mobile click gesture
      if (ytContainerRef.current) {
        void mountOrLoadTrackInPlayer(track);
      } else {
        window.setTimeout(() => {
          if (
            activeTrackRef.current?.videoId === track.videoId &&
            activeTrackRef.current?.listId === track.listId
          ) {
            void mountOrLoadTrackInPlayer(track);
          }
        }, 30);
      }
    },
    [clearAutoSkipTimer, mountOrLoadTrackInPlayer, onSelectPreset, preset]
  );

  const findNextPlayableTrack = useCallback((current: MusicSearchItem | null, list: MusicSearchItem[]) => {
    if (list.length === 0) return null;
    const currentIdx = current
      ? list.findIndex((item) => item.videoId === current.videoId && item.listId === current.listId)
      : -1;

    for (let offset = 1; offset <= list.length; offset += 1) {
      const candidate = list[(currentIdx + offset + list.length) % list.length];
      if (!candidate) continue;
      if (current && candidate.videoId === current.videoId && candidate.listId === current.listId) {
        continue;
      }
      if (!failedIdsRef.current.has(candidate.videoId)) {
        return candidate;
      }
    }
    return null;
  }, []);

  const handleNextTrack = useCallback(() => {
    const current = activeTrackRef.current;
    const list = queueRef.current.length > 0 ? queueRef.current : CURATED_INITIAL_TRACKS;
    const next = findNextPlayableTrack(current, list);
    if (next) {
      playTrack(next, list);
    } else {
      // Fallback to curated embeddable tracks if everything in current queue was exhausted
      const curatedNext = findNextPlayableTrack(current, CURATED_INITIAL_TRACKS);
      if (curatedNext) {
        playTrack(curatedNext, CURATED_INITIAL_TRACKS);
      }
    }
  }, [findNextPlayableTrack, playTrack]);

  const searchAndPlayFeaturedFallback = useCallback(async () => {
    setPlaybackStatus('loading');
    setPlayerNotice('กำลังค้นหาเวอร์ชันที่ฝังได้ของ "โทรมาที่เบอร์นี้ — BLVCKHEART" ให้โดยอัตโนมัติ...');

    try {
      const response = await fetch(
        `/api/music/search?q=${encodeURIComponent(FEATURED_FALLBACK_QUERY)}`
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as { results?: MusicSearchItem[] };
      const items = Array.isArray(data.results) ? data.results : [];
      const playable = items.filter(
        (item) => item.videoId && !failedIdsRef.current.has(item.videoId)
      );

      if (playable.length > 0) {
        setSearchResults(items);
        setActiveQuery(FEATURED_FALLBACK_QUERY);
        setHasSearchedOnce(true);
        playTrack(playable[0], playable, { keepNotice: true });
        return true;
      }
    } catch {
      // fall through to standard queue fallback
    }
    return false;
  }, [playTrack]);

  // Wire up onEnded & onError callbacks
  useEffect(() => {
    handleTrackEndedRef.current = () => {
      handleNextTrack();
    };

    handleEmbedErrorRef.current = (errorCode: number) => {
      const current = activeTrackRef.current;
      if (!current) return;

      if (current.videoId) {
        failedIdsRef.current.add(current.videoId);
        setFailedVideoIds(Array.from(failedIdsRef.current));
      }

      const isEmbedRestricted = errorCode === 101 || errorCode === 150 || errorCode === 100;

      // Dedicated automatic fallback for featured track "โทรมาที่เบอร์นี้ (Phone Number) — BLVCKHEART"
      if (
        current.videoId === FEATURED_PHONE_NUMBER_TRACK.videoId &&
        isEmbedRestricted &&
        !featuredFallbackAttemptedRef.current
      ) {
        featuredFallbackAttemptedRef.current = true;
        consecutiveSkipCountRef.current += 1;
        void searchAndPlayFeaturedFallback().then((switched) => {
          if (!switched) {
            const fallbackNext = findNextPlayableTrack(current, CURATED_INITIAL_TRACKS);
            if (fallbackNext) {
              playTrack(fallbackNext, CURATED_INITIAL_TRACKS, { keepNotice: true });
            } else {
              setPlaybackStatus('error');
            }
          }
        });
        return;
      }

      const list = queueRef.current;
      const nextTrack = findNextPlayableTrack(current, list);

      if (nextTrack && consecutiveSkipCountRef.current < MAX_CONSECUTIVE_SKIPS) {
        consecutiveSkipCountRef.current += 1;
        setPlaybackStatus('loading');
        setPlayerNotice(
          isEmbedRestricted
            ? 'คลิปนี้ไม่อนุญาตให้เล่นนอก YouTube กำลังลองเวอร์ชันถัดไปให้...'
            : 'คลิปนี้โหลดไม่สำเร็จ กำลังสลับไปเล่นเพลงถัดไปให้...'
        );

        clearAutoSkipTimer();
        autoSkipTimerRef.current = window.setTimeout(() => {
          playTrack(nextTrack, list, { keepNotice: true });
        }, 900);
      } else {
        setPlaybackStatus('error');
        setPlayerNotice(
          isEmbedRestricted
            ? 'คลิปนี้ไม่อนุญาตให้เล่นนอก YouTube ลองกด "ลองเวอร์ชันอื่น" หรือเปิดฟังบน YouTube ได้เลยนะ'
            : 'ไม่สามารถเล่นคลิปนี้ในหน้าเว็บได้ ลองเลือกเวอร์ชันอื่นหรือเปิดบน YouTube ได้เลยนะ'
        );
      }
    };
  }, [
    clearAutoSkipTimer,
    findNextPlayableTrack,
    handleNextTrack,
    playTrack,
    searchAndPlayFeaturedFallback,
  ]);

  const handlePlayFeaturedTrack = useCallback(() => {
    featuredFallbackAttemptedRef.current = false;
    if (failedIdsRef.current.has(FEATURED_PHONE_NUMBER_TRACK.videoId)) {
      featuredFallbackAttemptedRef.current = true;
      void searchAndPlayFeaturedFallback();
      return;
    }
    playTrack(FEATURED_PHONE_NUMBER_TRACK, [
      FEATURED_PHONE_NUMBER_TRACK,
      ...CURATED_INITIAL_TRACKS,
    ]);
  }, [playTrack, searchAndPlayFeaturedFallback]);

  // Allow Hero / top-level triggers to play "โทรมาที่เบอร์นี้ — BLVCKHEART" immediately
  useEffect(() => {
    if (featuredPlayTrigger > 0 && featuredPlayTrigger !== lastHandledFeaturedTriggerRef.current) {
      lastHandledFeaturedTriggerRef.current = featuredPlayTrigger;
      handlePlayFeaturedTrack();
    }
  }, [featuredPlayTrigger, handlePlayFeaturedTrack]);

  const performSearch = useCallback(async (rawQuery: string, autoPlayFirst = false) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setSearchError(null);
      setSearchResults(CURATED_INITIAL_TRACKS);
      setActiveQuery('');
      return;
    }

    // Direct YouTube URL support in the exact same search box
    const parsedUrl = parseYoutubeUrl(trimmed);
    if (parsedUrl) {
      setSearchError(null);
      const directTrack: MusicSearchItem = {
        videoId: parsedUrl.videoId ?? '',
        listId: parsedUrl.listId ?? undefined,
        title: parsedUrl.label,
        channel: 'ลิงก์ YouTube ที่คุณวาง',
        duration: parsedUrl.kind === 'playlist' ? 'เพลย์ลิสต์' : 'ลิงก์ตรง',
        thumbnail: parsedUrl.thumbnail,
      };
      playTrack(directTrack, [directTrack, ...CURATED_INITIAL_TRACKS]);
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    setIsSearching(true);
    setSearchError(null);
    setActiveQuery(trimmed);
    setHasSearchedOnce(true);

    try {
      const response = await fetch(`/api/music/search?q=${encodeURIComponent(trimmed)}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        results?: MusicSearchItem[];
        source?: string;
      };

      const items = Array.isArray(data.results) && data.results.length > 0
        ? data.results
        : CURATED_INITIAL_TRACKS;

      setSearchResults(items);

      if (autoPlayFirst && items.length > 0) {
        const firstPlayable = items.find((t) => !failedIdsRef.current.has(t.videoId)) ?? items[0];
        playTrack(firstPlayable, items);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setSearchResults(CURATED_INITIAL_TRACKS);
      setSearchError('เชื่อมต่อค้นหาช้ากว่าปกติ เลยแสดงรายการเพลงผ่อนคลายที่พร้อมฟังทันทีให้ก่อนนะ');
    } finally {
      window.clearTimeout(timeoutId);
      if (searchAbortRef.current === controller) {
        setIsSearching(false);
      }
    }
  }, [playTrack]);

  const handleTryAnotherVersion = useCallback(() => {
    const current = activeTrackRef.current;
    const nextInQueue = findNextPlayableTrack(current, queueRef.current);
    if (nextInQueue) {
      playTrack(nextInQueue, queueRef.current);
      return;
    }

    // Search for cover / acoustic / audio version of the current query or title
    const baseQuery = (activeQuery || current?.title || 'เพลงผ่อนคลาย').slice(0, 60);
    const altQuery = `${baseQuery} acoustic cover`;
    setSearchInput(altQuery);
    setPlayerNotice('กำลังค้นหาเวอร์ชันอื่นที่เล่นได้ให้...');
    void performSearch(altQuery, true);
  }, [activeQuery, findNextPlayableTrack, performSearch, playTrack]);

  const handleTogglePlayPause = () => {
    if (!ytPlayerRef.current || !ytPlayerReadyRef.current) {
      if (activeTrack) {
        void mountOrLoadTrackInPlayer(activeTrack);
      }
      return;
    }

    try {
      if (playbackStatus === 'playing') {
        ytPlayerRef.current.pauseVideo();
        setPlaybackStatus('paused');
      } else {
        ytPlayerRef.current.playVideo();
        setPlaybackStatus('playing');
      }
    } catch {
      if (activeTrack) {
        void mountOrLoadTrackInPlayer(activeTrack);
      }
    }
  };

  const handleStopAll = () => {
    resetSleepFade();
    setSleepMinutes(0);
    setSleepEndMs(null);
    setSleepRemainingSec(null);
    onSelectPreset('off');
    stopYoutubePlayback();
  };

  const handleOpenSearchTab = () => {
    setActiveTab('youtube');
    onOpen();
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);
  };

  const isAnyAudioPlaying = preset !== 'off' || activeTrack !== null;

  const directFallbackEmbedUrl = activeTrack
    ? activeTrack.videoId
      ? `https://www.youtube.com/embed/${encodeURIComponent(activeTrack.videoId)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`
      : activeTrack.listId
        ? `https://www.youtube.com/embed/videoseries?listType=playlist&list=${encodeURIComponent(activeTrack.listId)}&autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`
        : ''
    : '';

  const playbackStatusText =
    playbackStatus === 'playing'
      ? 'กำลังเล่น'
      : playbackStatus === 'paused'
        ? 'หยุดชั่วคราว'
        : playbackStatus === 'loading'
          ? 'กำลังเริ่มเล่น...'
          : playbackStatus === 'error'
            ? 'ต้องเลือกเวอร์ชันอื่น'
            : 'พร้อมเล่น';

  return (
    <>
      {/* ===================================================================
          MUSIC SEARCH & BUILT-IN AUDIO MODAL (Unmounts cleanly on close)
          =================================================================== */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="เครื่องเล่นเพลงและค้นหาเพลง"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <div
            className={`ios26-shell ios26-glass animate-fade-up relative flex w-full max-w-2xl flex-col overflow-hidden rounded-t-[30px] sm:rounded-[30px] ${
              isAnyAudioPlaying ? 'mb-[84px] max-h-[calc(86dvh-84px)] sm:mb-[76px] sm:max-h-[calc(86dvh-76px)]' : 'max-h-[86dvh]'
            }`}
          >
            {/* 5-Layer Apple iOS 26 Optical Glass Stack (auto-hidden on Paper/Minimal surfaces) */}
            <span aria-hidden="true" className="ios26-optics ios26-layer-backdrop pointer-events-none absolute inset-0 z-0 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-multiply pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-specular pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-halo pointer-events-none absolute inset-0 z-10 rounded-t-[30px] sm:rounded-[30px]" />
            <span aria-hidden="true" className="ios26-optics ios26-layer-meniscus pointer-events-none absolute inset-[5px] z-10 rounded-t-[25px] sm:rounded-[25px]" />

            <div className="relative z-20 flex min-h-0 flex-1 flex-col">
              {/* Mobile grab handle */}
              <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
                <div className="h-1.5 w-11 rounded-full bg-[var(--border-strong)]" />
              </div>

              {/* Sticky Top Header — ALWAYS accessible on mobile */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-5 py-3.5 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <h2 className="font-display truncate text-lg font-semibold text-[var(--ink-primary)] sm:text-[19px]">
                    เสียงและเพลงผ่อนคลาย
                  </h2>
                  <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-secondary)]">
                    ค้นหาเพลง YouTube ได้ทันที หรือเปิดเพลงผ่อนคลายในตัวแบบไม่มีโฆษณา
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ปิดหน้าต่างเครื่องเล่นเพลง"
                  className="ios26-pill-btn inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <CloseXIcon className="h-4 w-4" />
                  <span>ปิด</span>
                </button>
              </div>

            {/* 2-Tab Switcher */}
            <div className="shrink-0 border-b border-[var(--border-hairline)] px-5 py-3 sm:px-6">
              <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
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
                  <span>ค้นหาเพลง YouTube</span>
                </button>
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
              </div>

              {/* Compact Bedtime Sleep Timer Bar */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ink-secondary)]">
                  <SleepTimerIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>ตั้งเวลาปิดเพลง</span>
                  {sleepRemainingSec !== null && sleepRemainingSec > 0 && (
                    <span className="ml-1 inline-flex items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--accent)] tabular-nums">
                      {formatSleepCountdown(sleepRemainingSec)}
                      {sleepRemainingSec <= 10 ? ' · ค่อยๆ เบาลง' : ''}
                    </span>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="ตั้งเวลาปิดเพลงอัตโนมัติ"
                  className="flex flex-wrap items-center gap-1"
                >
                  {SLEEP_TIMER_OPTIONS.map((opt) => {
                    const active = sleepMinutes === opt.minutes;
                    return (
                      <button
                        key={opt.minutes}
                        type="button"
                        onClick={() => handleSelectSleepTimer(opt.minutes)}
                        aria-pressed={active}
                        className={`min-h-[32px] rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                            : 'sanctuary-subtle text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Scrollable Modal Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6">
              {/* TAB 1: YOUTUBE MUSIC SEARCH */}
              {activeTab === 'youtube' && (
                <div className="space-y-4">
                  {/* Featured Sanctuary Track Card: โทรมาที่เบอร์นี้ (Phone Number) — BLVCKHEART */}
                  {(() => {
                    const isFeaturedActive =
                      activeTrack !== null &&
                      (activeTrack.videoId === FEATURED_PHONE_NUMBER_TRACK.videoId ||
                        activeTrack.title.includes('โทรมาที่เบอร์นี้'));
                    return (
                      <div className="sanctuary-elevated rounded-[20px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 sm:p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <TrackThumbnail
                            src={FEATURED_PHONE_NUMBER_TRACK.thumbnail}
                            alt={FEATURED_PHONE_NUMBER_TRACK.title}
                            duration="แนะนำ"
                            sizeClass="h-[74px] w-full sm:h-[76px] sm:w-[132px]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[11.5px] font-semibold text-[var(--accent)]">
                              เพลงแนะนำประจำบ้านพักใจ
                            </p>
                            <h3 className="font-display mt-0.5 truncate text-[15.5px] font-semibold text-[var(--ink-primary)] sm:text-[16.5px]">
                              {FEATURED_PHONE_NUMBER_TRACK.title}
                            </h3>
                            <p className="truncate text-[12.5px] font-medium text-[var(--ink-secondary)]">
                              {FEATURED_PHONE_NUMBER_TRACK.channel}
                            </p>
                            <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                              ถ้าไม่สบายใจ ลองเปิดเพลงนี้ฟัง หรือโทรมาที่{' '}
                              <a
                                href="tel:0659126024"
                                className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] underline decoration-[var(--accent-border)] underline-offset-2 tabular-nums hover:decoration-[var(--accent)]"
                              >
                                <PhoneCareIcon className="h-3 w-3 shrink-0" />
                                <span>065-912-6024</span>
                              </a>{' '}
                              นะ
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                            <button
                              type="button"
                              onClick={() => {
                                if (isFeaturedActive) {
                                  handleTogglePlayPause();
                                } else {
                                  handlePlayFeaturedTrack();
                                }
                              }}
                              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-[var(--accent-fg)] shadow-xs transition-all hover:brightness-95 active:scale-[0.98] sm:w-auto"
                            >
                              {isFeaturedActive && playbackStatus === 'loading' ? (
                                <SpinnerRingIcon className="h-4 w-4" />
                              ) : isFeaturedActive && playbackStatus === 'playing' ? (
                                <PauseBarsIcon className="h-4 w-4" />
                              ) : (
                                <PlayTriangleIcon className="h-4 w-4" />
                              )}
                              <span>
                                {isFeaturedActive && playbackStatus === 'playing'
                                  ? 'หยุดชั่วคราว'
                                  : isFeaturedActive && playbackStatus === 'loading'
                                    ? 'กำลังเปิด...'
                                    : 'เปิดฟังเลย'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Single Unified Search Bar (Song/Artist/Genre + Direct YouTube URL) */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void performSearch(searchInput, false);
                    }}
                    className="space-y-2.5"
                  >
                    <label htmlFor="music-search-input" className="sr-only">
                      พิมพ์ชื่อเพลง ศิลปิน แนวเพลง หรือวางลิงก์ YouTube
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <SearchLensIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                        <input
                          ref={searchInputRef}
                          id="music-search-input"
                          type="text"
                          value={searchInput}
                          onChange={(e) => {
                            setSearchInput(e.target.value);
                            if (searchError) setSearchError(null);
                          }}
                          placeholder="พิมพ์ชื่อเพลง ศิลปิน หรือแนวเพลง..."
                          className="sanctuary-subtle min-h-[46px] w-full rounded-full py-2.5 pr-9 pl-10 text-[14px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                        />
                        {searchInput && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchInput('');
                              setSearchError(null);
                              searchInputRef.current?.focus();
                            }}
                            aria-label="ล้างคำค้นหา"
                            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                          >
                            <CloseXIcon className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={isSearching}
                        className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-[14px] font-semibold whitespace-nowrap text-[var(--accent-fg)] transition-all hover:brightness-95 active:scale-[0.98] disabled:opacity-60 sm:px-5"
                      >
                        {isSearching ? (
                          <SpinnerRingIcon className="h-4 w-4" />
                        ) : (
                          <SearchLensIcon className="h-4 w-4" />
                        )}
                        <span>ค้นหา</span>
                      </button>
                    </div>

                    {/* Quick Mood Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {QUICK_MOOD_CHIPS.map((chip) => {
                        const isSelectedChip = activeQuery === chip;
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => {
                              setSearchInput(chip);
                              void performSearch(chip, false);
                            }}
                            className={`min-h-[36px] rounded-full border px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                              isSelectedChip
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                                : 'sanctuary-subtle text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </form>

                  {/* Active Player Notice inside Modal (e.g. Error 101/150 auto-skip) */}
                  {playerNotice && activeTrack && (
                    <div className="sanctuary-subtle flex flex-wrap items-center justify-between gap-2.5 rounded-[16px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-[13px] text-[var(--ink-primary)]">
                      <p className="min-w-0 flex-1 leading-relaxed">{playerNotice}</p>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={handleTryAnotherVersion}
                          className="sanctuary-elevated inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] hover:border-[var(--accent)]"
                        >
                          <ResetLoopIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                          <span>ลองเวอร์ชันอื่น</span>
                        </button>
                        <a
                          href={buildYoutubeWatchUrl(activeTrack)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sanctuary-elevated inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--accent)] hover:border-[var(--accent)]"
                        >
                          <ExternalLinkIcon className="h-3.5 w-3.5" />
                          <span>เปิดบน YouTube</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {searchError && (
                    <p className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-[12.5px] text-[var(--ink-secondary)]">
                      {searchError}
                    </p>
                  )}

                  {/* Search Results Header */}
                  <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--ink-secondary)]">
                    <span>
                      {isSearching
                        ? `กำลังค้นหา "${activeQuery}"...`
                        : hasSearchedOnce && activeQuery
                          ? `ผลการค้นหาสำหรับ "${activeQuery}" (${searchResults.length} รายการ)`
                          : 'เพลงบรรยากาศผ่อนคลายพร้อมฟังทันที (หรือพิมพ์ค้นหาด้านบน)'}
                    </span>
                    {activeTrack && (
                      <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center gap-1 font-medium whitespace-nowrap text-[var(--accent)] hover:underline"
                      >
                        <ChevronDownIcon className="h-3.5 w-3.5" />
                        <span>พับหน้าต่างแล้วฟังต่อ</span>
                      </button>
                    )}
                  </div>

                  {/* Loading Skeleton */}
                  {isSearching ? (
                    <div className="space-y-2.5">
                      {[1, 2, 3, 4].map((slot) => (
                        <div
                          key={slot}
                          className="sanctuary-subtle flex items-center gap-3 rounded-[16px] p-2.5"
                        >
                          <div className="h-[54px] w-24 shrink-0 animate-pulse rounded-[12px] bg-[var(--border-hairline)] sm:h-[62px] sm:w-[110px]" />
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="h-3.5 w-3/4 animate-pulse rounded bg-[var(--border-hairline)]" />
                            <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--border-hairline)]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Search Results List */
                    <div className="space-y-2">
                      {searchResults.map((track) => {
                        const isCurrent =
                          activeTrack !== null &&
                          activeTrack.videoId === track.videoId &&
                          activeTrack.listId === track.listId;
                        const isFailed = failedVideoIds.includes(track.videoId);

                        return (
                          <div
                            key={`${track.videoId}-${track.listId ?? ''}`}
                            className={`flex items-center gap-3 rounded-[16px] p-2.5 transition-all ${
                              isCurrent
                                ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'sanctuary-subtle hover:border-[var(--border-strong)]'
                            } ${isFailed ? 'opacity-65' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (isCurrent) {
                                  handleTogglePlayPause();
                                } else {
                                  playTrack(track, searchResults);
                                }
                              }}
                              className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                            >
                              <TrackThumbnail
                                src={track.thumbnail}
                                alt={track.title}
                                duration={track.duration}
                              />

                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-[13.5px] leading-snug font-medium text-[var(--ink-primary)] sm:text-[14px]">
                                  {track.title}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--ink-secondary)]">
                                  <span className="truncate">{track.channel}</span>
                                  {isCurrent && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-semibold text-[var(--accent)]">
                                        {playbackStatusText}
                                      </span>
                                    </>
                                  )}
                                  {isFailed && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>ปิดการฝังจากเจ้าของคลิป</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center gap-1.5">
                              {isFailed ? (
                                <a
                                  href={buildYoutubeWatchUrl(track)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`เปิด ${track.title} บน YouTube`}
                                  className="sanctuary-elevated inline-flex h-10 items-center gap-1 rounded-full px-3 text-[12px] font-medium whitespace-nowrap text-[var(--accent)] hover:border-[var(--accent)]"
                                >
                                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                                  <span className="hidden sm:inline">YouTube</span>
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isCurrent) {
                                      handleTogglePlayPause();
                                    } else {
                                      playTrack(track, searchResults);
                                    }
                                  }}
                                  aria-label={
                                    isCurrent && playbackStatus === 'playing'
                                      ? `หยุดชั่วคราว ${track.title}`
                                      : `เล่น ${track.title}`
                                  }
                                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all active:scale-[0.96] ${
                                    isCurrent
                                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                                      : 'sanctuary-elevated text-[var(--accent)] hover:border-[var(--accent)]'
                                  }`}
                                >
                                  {isCurrent && playbackStatus === 'loading' ? (
                                    <SpinnerRingIcon className="h-4 w-4" />
                                  ) : isCurrent && playbackStatus === 'playing' ? (
                                    <PauseBarsIcon className="h-4 w-4" />
                                  ) : (
                                    <PlayTriangleIcon className="h-4 w-4" />
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <p className="font-prose sanctuary-subtle rounded-[16px] px-4 py-3 text-[12.5px] leading-[1.7] text-[var(--ink-secondary)]">
                    เมื่อกดเล่นแล้วสามารถปิดหน้าต่างนี้เพื่อกลับไปคุยกับเพื่อนรับฟังได้ทันที เพลงจะเล่นต่อเนื่องในแถบด้านล่าง
                    และรองรับการวางลิงก์ YouTube ลงในช่องค้นหาด้านบนได้ด้วยนะ
                  </p>
                </div>
              )}

              {/* TAB 2: BUILT-IN AD-FREE WEB AUDIO PRESETS */}
              {activeTab === 'builtin' && (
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
                              stopYoutubePlayback();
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
            </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          PERSISTENT TOP-LEVEL YOUTUBE PLAYER & FLOATING MINI-PLAYER BAR
          Never unmounts when the Music Modal closes so playback never stops!
          =================================================================== */}
      {activeTrack && (
        <div
          className={
            showMiniVideo
              ? `fixed right-3 z-[80] w-[224px] overflow-hidden rounded-[22px] border border-white/30 bg-black shadow-2xl transition-[bottom] duration-200 sm:right-5 sm:w-[280px] ${
                  isOpen
                    ? 'bottom-[92px] lg:bottom-[94px]'
                    : 'bottom-[calc(162px+env(safe-area-inset-bottom))] lg:bottom-[94px]'
                }`
              : 'pointer-events-none fixed -right-[9999px] -bottom-[9999px] z-0 h-[1px] w-[1px] overflow-hidden opacity-0'
          }
          aria-hidden={!showMiniVideo}
        >
          {showMiniVideo && (
            <div className="flex items-center justify-between gap-2 bg-black/90 px-2.5 py-1.5 text-[11px] text-white/95">
              <span className="truncate font-medium">{activeTrack.title}</span>
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={buildYoutubeWatchUrl(activeTrack)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="เปิดบน YouTube"
                  aria-label="เปิดเพลงนี้บน YouTube"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25"
                >
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowMiniVideo(false)}
                  title="ซ่อนจอวิดีโอเล็ก"
                  aria-label="ซ่อนจอวิดีโอเล็ก"
                  className="inline-flex h-6 items-center gap-1 rounded-full bg-white/10 px-2 text-[11px] text-white hover:bg-white/25"
                >
                  <span>ซ่อนจอ</span>
                </button>
              </div>
            </div>
          )}

          {/* Persistent iframe mount host (inner box stays 200x112 so audio never pauses, while outer box clips to 1x1 opacity-0 off-screen when hidden) */}
          <div className={showMiniVideo ? 'relative z-10 aspect-video w-full bg-black' : 'h-[112px] w-[200px] bg-black'}>
            {useDirectIframeFallback && directFallbackEmbedUrl ? (
              <iframe
                key={directFallbackEmbedUrl}
                src={directFallbackEmbedUrl}
                title={activeTrack.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div ref={ytContainerRef} className="h-full w-full" />
            )}
          </div>
        </div>
      )}

      {/* Persistent Bottom Mini-Player Control Bar (Apple iOS 26 5-Layer Liquid Glass) */}
      {isAnyAudioPlaying && (
        <div
          className={`fixed right-3 left-3 z-[70] mx-auto max-w-[1160px] transition-[bottom] duration-200 ${
            isOpen
              ? 'bottom-3 pb-[env(safe-area-inset-bottom)] lg:bottom-4'
              : 'bottom-[calc(84px+env(safe-area-inset-bottom))] lg:bottom-4 lg:pb-[env(safe-area-inset-bottom)]'
          }`}
        >
          <IosLiquidGlass
            variant="card"
            className="rounded-[26px] sm:rounded-[28px]"
          >
            <div className="flex flex-col gap-2 px-3.5 py-2.5 sm:px-4">
              {/* Compact inline error / auto-skip notice inside Mini-Bar when modal is closed */}
              {!isOpen && playerNotice && activeTrack && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2 text-[12px] text-[var(--ink-secondary)]">
                  <span className="min-w-0 flex-1 truncate text-[var(--ink-primary)]">{playerNotice}</span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleTryAnotherVersion}
                      className="ios26-pill-btn inline-flex min-h-[30px] items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[var(--ink-primary)]"
                    >
                      <ResetLoopIcon className="h-3 w-3 text-[var(--accent)]" />
                      <span>ลองเวอร์ชันอื่น</span>
                    </button>
                    <a
                      href={buildYoutubeWatchUrl(activeTrack)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ios26-pill-btn inline-flex min-h-[30px] items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[var(--accent)]"
                    >
                      <ExternalLinkIcon className="h-3 w-3" />
                      <span>เปิดบน YouTube</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                {/* Track / Preset Info */}
                <button
                  type="button"
                  onClick={activeTrack ? handleOpenSearchTab : onOpen}
                  className="flex min-h-[42px] min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  {activeTrack ? (
                    <TrackThumbnail
                      src={activeTrack.thumbnail}
                      alt={activeTrack.title}
                      sizeClass="h-10 w-[70px] rounded-[12px]"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <MusicNoteIcon className="h-4 w-4" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[var(--ink-primary)] sm:text-[14px]">
                      {activeTrack
                        ? activeTrack.title
                        : `${PRESET_SHORT_LABELS[preset]} · ไม่มีโฆษณา`}
                    </p>
                    <p className="truncate text-[11.5px] text-[var(--ink-secondary)] sm:text-[12px]">
                      {activeTrack
                        ? `${activeTrack.channel} · ${playbackStatusText}`
                        : 'เพลงในตัวไม่มีโฆษณา 100% · แตะเพื่อปรับเสียง'}
                    </p>
                  </div>
                </button>

                {/* Controls */}
                {activeTrack ? (
                  <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    {sleepRemainingSec !== null && sleepRemainingSec > 0 && (
                      <button
                        type="button"
                        onClick={onOpen}
                        aria-label={`ปิดเพลงอัตโนมัติใน ${formatSleepCountdown(sleepRemainingSec)}`}
                        title="ตั้งเวลาปิดเพลงอัตโนมัติ"
                        className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 text-[11.5px] font-semibold whitespace-nowrap text-[var(--accent)] tabular-nums transition-colors hover:brightness-95"
                      >
                        <SleepTimerIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatSleepCountdown(sleepRemainingSec)}</span>
                      </button>
                    )}
                    {/* Play / Pause */}
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={playbackStatus === 'playing' ? 'หยุดเพลงชั่วคราว' : 'เล่นเพลงต่อ'}
                      title={playbackStatus === 'playing' ? 'หยุดชั่วคราว' : 'เล่น'}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm transition-transform active:scale-[0.95]"
                    >
                      {playbackStatus === 'loading' ? (
                        <SpinnerRingIcon className="h-4 w-4" />
                      ) : playbackStatus === 'playing' ? (
                        <PauseBarsIcon className="h-4 w-4" />
                      ) : (
                        <PlayTriangleIcon className="h-4 w-4" />
                      )}
                    </button>

                    {/* Next Track */}
                    <button
                      type="button"
                      onClick={handleNextTrack}
                      aria-label="เพลงถัดไป"
                      title="เพลงถัดไป"
                      className="ios26-pill-btn inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-primary)] transition-all active:scale-[0.95]"
                    >
                      <SkipNextIcon className="h-4 w-4" />
                    </button>

                    {/* Show / Hide Mini Video Preview */}
                    <button
                      type="button"
                      onClick={() => setShowMiniVideo((prev) => !prev)}
                      aria-label={showMiniVideo ? 'ซ่อนจอวิดีโอเล็ก' : 'แสดงจอวิดีโอเล็ก'}
                      title={showMiniVideo ? 'ซ่อนจอวิดีโอเล็ก' : 'แสดงจอวิดีโอเล็ก'}
                      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap transition-all sm:px-3 ${
                        showMiniVideo
                          ? 'ios26-pill-btn ios26-pill-btn-active text-[var(--accent)]'
                          : 'ios26-pill-btn text-[var(--ink-primary)]'
                      }`}
                    >
                      {showMiniVideo ? (
                        <VideoHideIcon className="h-4 w-4" />
                      ) : (
                        <VideoFrameIcon className="h-4 w-4" />
                      )}
                      <span className="hidden md:inline">
                        {showMiniVideo ? 'ซ่อนจอวิดีโอ' : 'แสดงจอวิดีโอ'}
                      </span>
                    </button>

                    {/* Search Other Songs */}
                    <button
                      type="button"
                      onClick={handleOpenSearchTab}
                      aria-label="ค้นหาเพลงอื่น"
                      title="ค้นหาเพลงอื่น"
                      className="ios26-pill-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all sm:px-3"
                    >
                      <SearchLensIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span className="hidden sm:inline">ค้นหาเพลงอื่น</span>
                    </button>

                    {/* Close / Stop Music */}
                    <button
                      type="button"
                      onClick={handleStopAll}
                      aria-label="ปิดเพลง"
                      title="ปิดเพลง"
                      className="ios26-pill-btn inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-primary)] transition-all active:scale-[0.95]"
                    >
                      <CloseXIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-1.5">
                    {sleepRemainingSec !== null && sleepRemainingSec > 0 && (
                      <button
                        type="button"
                        onClick={onOpen}
                        aria-label={`ปิดเพลงอัตโนมัติใน ${formatSleepCountdown(sleepRemainingSec)}`}
                        title="ตั้งเวลาปิดเพลงอัตโนมัติ"
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[var(--accent)] tabular-nums transition-colors hover:brightness-95"
                      >
                        <SleepTimerIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatSleepCountdown(sleepRemainingSec)}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onOpen}
                      aria-label="เปิดเครื่องเล่นเพลง"
                      className="ios26-pill-btn inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)]"
                    >
                      <ChevronUpIcon className="h-3.5 w-3.5" />
                      <span>เปิดเครื่องเล่น</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStopAll}
                      aria-label="ปิดเพลง"
                      className="ios26-pill-btn inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[var(--ink-primary)]"
                    >
                      <CloseXIcon className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </IosLiquidGlass>
        </div>
      )}
    </>
  );
}
