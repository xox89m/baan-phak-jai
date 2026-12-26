import { useEffect, useRef, useState } from 'react';
import { BreathingModal } from './components/BreathingModal';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { CompanionMascot } from './components/CompanionMascot';
import { CompanionStage } from './components/CompanionStage';
import {
  ArrowBackIcon,
  BrandCloudSealIcon,
  BreatheWaveIcon,
  CharacterAvatarIcon,
  CheckMarkIcon,
  CompanionSwitchIcon,
  DaySunIcon,
  HomeCozyIcon,
  HugArmsIcon,
  LoveLetterIcon,
  MusicNoteIcon,
  NightMoonIcon,
  PaletteLightIcon,
  PhoneCareIcon,
  ResetLoopIcon,
  SendPaperPlaneIcon,
  TopicIcon,
  UserProfileIcon,
  VolumeOnIcon,
} from './components/CustomIcons';
import { EncouragementCardModal } from './components/EncouragementCardModal';
import { HugOverlay } from './components/HugOverlay';
import { LiquidGlassFilters } from './components/LiquidGlassFilters';
import { LivingThemeBackdrop } from './components/LivingThemeBackdrop';
import { MusicPlayerShell } from './components/MusicPlayerShell';
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { WelcomeProfileModal } from './components/WelcomeProfileModal';
import {
  CASUAL_QUICK_REPLIES,
  CHARACTER_PROFILES,
  formatProfileButtonLabel,
  getCharacterProfile,
  getEmotionLabel,
  getUserCallName,
  personalizeName,
  pickFallbackCard,
  pickFallbackComfort,
  QUICK_CHAT_REPLIES,
  TOPIC_OPTIONS,
} from './data/comfortContent';
import {
  applyThemeToDocument,
  ATMOSPHERE_PALETTES,
  loadSavedThemeConfig,
  THEME_CONFIG_STORAGE_KEY,
} from './data/themes';
import type {
  AmbientPreset,
  AtmosphereId,
  CharacterId,
  ChatMessage,
  EncouragementCard,
  NongMekEmotion,
  ThemeConfig,
  ThemeMode,
  TopicOption,
  UserProfile,
} from './types';
import { ambientAudio } from './utils/ambientAudio';
import { characterAudio } from './utils/characterAudio';

type FlowStep = 'select-topic' | 'explore-feelings' | 'chat';

const CHARACTER_STORAGE_KEY = 'baan-phak-jai-character';
const USER_PROFILE_STORAGE_KEY = 'baan-phak-jai-user-profile-v1';

const DEFAULT_USER_PROFILE: UserProfile = {
  gender: 'neutral',
  nickname: '',
  completed: false,
};

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadSavedCharacter(): CharacterId {
  if (typeof window === 'undefined') return 'cloud';
  const saved = window.localStorage.getItem(CHARACTER_STORAGE_KEY);
  if (saved === 'cloud' || saved === 'bird' || saved === 'hamster' || saved === 'dog') {
    return saved;
  }
  return 'cloud';
}

function loadSavedUserProfile(): UserProfile {
  if (typeof window === 'undefined') return DEFAULT_USER_PROFILE;
  try {
    const raw = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    const gender =
      parsed.gender === 'female' || parsed.gender === 'male' || parsed.gender === 'neutral'
        ? parsed.gender
        : 'neutral';
    const nickname = typeof parsed.nickname === 'string' ? parsed.nickname.trim().slice(0, 24) : '';
    const completed = Boolean(parsed.completed);
    return { gender, nickname, completed };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export default function App() {
  // Full 6-Atmosphere + Liquid Glass/Paper/Minimal Theme Studio State
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(loadSavedThemeConfig);
  const lastLightAtmoRef = useRef<AtmosphereId>('warm');
  const lastDarkAtmoRef = useRef<AtmosphereId>('starry');
  const activePalette = ATMOSPHERE_PALETTES[themeConfig.atmosphere];
  const cardThemeMode: ThemeMode = activePalette.isDark ? 'twilight' : 'daylight';

  // Companion character state (persisted in localStorage)
  const [characterId, setCharacterId] = useState<CharacterId>(loadSavedCharacter);
  const character = getCharacterProfile(characterId);

  // User profile (gender style + optional nickname) persisted in localStorage
  const [userProfile, setUserProfile] = useState<UserProfile>(loadSavedUserProfile);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(
    () => !loadSavedUserProfile().completed
  );
  const userCallName = getUserCallName(userProfile);

  // Independent companion activity SFX toggle (separate from background music)
  const [charSfxEnabled, setCharSfxEnabled] = useState<boolean>(() => characterAudio.isEnabled());

  // Audio & Music player state
  const [audioPreset, setAudioPreset] = useState<AmbientPreset>('off');
  const [audioVolume, setAudioVolume] = useState<number>(0.65);
  const [hasActiveYoutube, setHasActiveYoutube] = useState(false);
  const [isMusicOpen, setIsMusicOpen] = useState(false);

  // Flow & Conversation state
  const [step, setStep] = useState<FlowStep>('select-topic');
  const [selectedTopic, setSelectedTopic] = useState<TopicOption | null>(null);
  const [selectedSubFeelings, setSelectedSubFeelings] = useState<string[]>([]);
  const [initialNote, setInitialNote] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  // Companion emotion + interactive head-pat state
  const [emotion, setEmotion] = useState<NongMekEmotion>('greeting');
  const previousEmotionRef = useRef<NongMekEmotion>('greeting');
  const petTimerRef = useRef<number | null>(null);
  const petIndexRef = useRef<number>(0);
  const [petReply, setPetReply] = useState<string | null>(null);

  // Care & Studio modals state
  const [isThemeStudioOpen, setIsThemeStudioOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [isHugOpen, setIsHugOpen] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [hugMessageIndex, setHugMessageIndex] = useState(0);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);

  const [isCardOpen, setIsCardOpen] = useState(false);
  const [cardData, setCardData] = useState<EncouragementCard | null>(null);
  const [isCardLoading, setIsCardLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const customInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Apply theme CSS variables & dark class + persist to localStorage
  useEffect(() => {
    applyThemeToDocument(themeConfig);
    if (ATMOSPHERE_PALETTES[themeConfig.atmosphere].isDark) {
      lastDarkAtmoRef.current = themeConfig.atmosphere;
    } else {
      lastLightAtmoRef.current = themeConfig.atmosphere;
    }
    try {
      window.localStorage.setItem(THEME_CONFIG_STORAGE_KEY, JSON.stringify(themeConfig));
    } catch {
      // ignore storage quota issues
    }
  }, [themeConfig]);

  // Persist selected character in localStorage
  useEffect(() => {
    window.localStorage.setItem(CHARACTER_STORAGE_KEY, characterId);
  }, [characterId]);

  // Clean up audio and timers on unmount
  useEffect(() => {
    return () => {
      if (petTimerRef.current) {
        window.clearTimeout(petTimerRef.current);
      }
      ambientAudio.dispose();
    };
  }, []);

  // Auto-scroll chat to newest message
  useEffect(() => {
    if (step === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isReplying, step]);

  // Auto-focus textarea when choosing "อยากพิมพ์เล่าเอง"
  useEffect(() => {
    if (step === 'explore-feelings' && selectedTopic?.id === 'custom') {
      window.setTimeout(() => customInputRef.current?.focus(), 120);
    }
  }, [step, selectedTopic]);

  const handleQuickLightDarkToggle = () => {
    setThemeConfig((prev) => {
      const currentlyDark = ATMOSPHERE_PALETTES[prev.atmosphere].isDark;
      return {
        ...prev,
        atmosphere: currentlyDark ? lastLightAtmoRef.current : lastDarkAtmoRef.current,
      };
    });
  };

  const handleSelectCharacter = (nextId: CharacterId) => {
    setCharacterId(nextId);
    setPetReply(null);
    if (petTimerRef.current) {
      window.clearTimeout(petTimerRef.current);
      petTimerRef.current = null;
    }
    if (emotion === 'petting') {
      setEmotion(step === 'select-topic' ? 'greeting' : 'listening');
    }
  };

  const handleSaveUserProfile = (nextProfile: UserProfile) => {
    const normalized: UserProfile = {
      gender: nextProfile.gender,
      nickname: nextProfile.nickname.trim().slice(0, 24),
      completed: true,
    };
    setUserProfile(normalized);
    setIsProfileModalOpen(false);
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSkipUserProfile = () => {
    const skipped: UserProfile = { ...userProfile, completed: true };
    setUserProfile(skipped);
    setIsProfileModalOpen(false);
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(skipped));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleToggleCharSfx = () => {
    setCharSfxEnabled((prev) => {
      const next = !prev;
      characterAudio.setEnabled(next);
      if (next) {
        characterAudio.play(characterId, 'petting', { force: true });
      }
      return next;
    });
  };

  const handleSelectAudioPreset = (preset: AmbientPreset) => {
    setAudioPreset(preset);
    ambientAudio.setPreset(preset);
  };

  const handleVolumeChange = (vol: number) => {
    setAudioVolume(vol);
    ambientAudio.setVolume(vol);
  };

  // Interactive Head-Pat ("ลูบหัว")
  const handlePetHead = () => {
    if (emotion !== 'petting') {
      previousEmotionRef.current = emotion;
    }
    setEmotion('petting');
    const pool = character.petMessages;
    const rawReply = pool[petIndexRef.current % pool.length];
    petIndexRef.current += 1;
    setPetReply(personalizeName(rawReply, character.name, userProfile));
    characterAudio.play(characterId, 'petting', { force: true });

    if (petTimerRef.current) {
      window.clearTimeout(petTimerRef.current);
    }
    petTimerRef.current = window.setTimeout(() => {
      setPetReply(null);
      setEmotion((current) =>
        current === 'petting'
          ? previousEmotionRef.current === 'petting'
            ? 'greeting'
            : previousEmotionRef.current
          : current
      );
      petTimerRef.current = null;
    }, 2800);
  };

  const handleSelectTopic = (topic: TopicOption) => {
    setSelectedTopic(topic);
    setSelectedSubFeelings([]);
    setInitialNote('');
    setStep('explore-feelings');
    setEmotion('listening');
  };

  const handleToggleSubFeeling = (feeling: string) => {
    setSelectedSubFeelings((prev) =>
      prev.includes(feeling) ? prev.filter((item) => item !== feeling) : [...prev, feeling]
    );
  };

  const handleResetToHome = () => {
    setStep('select-topic');
    setSelectedTopic(null);
    setSelectedSubFeelings([]);
    setInitialNote('');
    setMessages([]);
    setChatInput('');
    setEmotion('greeting');
  };

  const requestComfortReply = async (params: {
    topic: TopicOption;
    subFeelings: string[];
    userMessage: string;
    history: ChatMessage[];
    turnIndex: number;
    activeCharacterId: CharacterId;
  }) => {
    setIsReplying(true);
    setEmotion('listening');

    const activeProfile = getCharacterProfile(params.activeCharacterId);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const response = await fetch('/api/comfort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          characterId: activeProfile.id,
          characterName: activeProfile.name,
          topicId: params.topic.id,
          topicLabel: params.topic.title,
          subFeelings: params.subFeelings,
          userMessage: params.userMessage,
          history: params.history.map((m) => ({ role: m.role, content: m.content })),
          isInitial: params.turnIndex === 0,
          userGender: userProfile.gender,
          userNickname: userProfile.nickname,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (response.status === 404 || !response.ok || !contentType.includes('application/json')) {
        throw new Error(`API status ${response.status}`);
      }

      const data = (await response.json()) as {
        reply?: string;
        gentleStep?: string;
        emotion?: NongMekEmotion;
      };

      if (!data.reply) {
        throw new Error('Empty reply');
      }

      const nextEmotion: NongMekEmotion = data.emotion ?? 'empathy';
      setEmotion(nextEmotion);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
          gentleStep: data.gentleStep || undefined,
          emotion: nextEmotion,
          characterId: activeProfile.id,
          timestamp: formatTimeNow(),
        },
      ]);
    } catch {
      const fallback = pickFallbackComfort(
        params.topic.id,
        params.turnIndex,
        params.activeCharacterId,
        userProfile,
        params.userMessage
      );
      setEmotion(fallback.emotion);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: fallback.reply,
          gentleStep: fallback.gentleStep || undefined,
          emotion: fallback.emotion,
          characterId: activeProfile.id,
          timestamp: formatTimeNow(),
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsReplying(false);
    }
  };

  const handleSubmitInitialFeelings = async () => {
    if (!selectedTopic || isReplying) return;

    const trimmedNote = initialNote.trim();
    const userDisplayParts: string[] = [];

    if (selectedSubFeelings.length > 0) {
      userDisplayParts.push(selectedSubFeelings.join(' · '));
    }
    if (trimmedNote) {
      userDisplayParts.push(trimmedNote);
    }
    if (userDisplayParts.length === 0) {
      userDisplayParts.push(`วันนี้รู้สึกเกี่ยวกับเรื่อง: ${selectedTopic.title}`);
    }

    const firstUserMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userDisplayParts.join('\n'),
      timestamp: formatTimeNow(),
    };

    setMessages([firstUserMsg]);
    setStep('chat');

    await requestComfortReply({
      topic: selectedTopic,
      subFeelings: selectedSubFeelings,
      userMessage: trimmedNote,
      history: [],
      turnIndex: 0,
      activeCharacterId: characterId,
    });
  };

  const handleSendChatMessage = async (overrideText?: string) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || isReplying) return;

    const activeTopic =
      selectedTopic ??
      TOPIC_OPTIONS.find((t) => t.id === 'custom') ??
      TOPIC_OPTIONS[TOPIC_OPTIONS.length - 1];
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: formatTimeNow(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!overrideText) setChatInput('');

    const assistantTurnCount = messages.filter((m) => m.role === 'assistant').length;

    await requestComfortReply({
      topic: activeTopic,
      subFeelings: selectedSubFeelings,
      userMessage: text,
      history: messages,
      turnIndex: assistantTurnCount,
      activeCharacterId: characterId,
    });
  };

  // Care Feature 1: Request a warm hug
  const handleOpenHug = () => {
    previousEmotionRef.current = emotion === 'petting' ? 'empathy' : emotion;
    setEmotion('hugging');
    setHugCount((c) => c + 1);
    setHugMessageIndex((prev) => (prev + 1) % character.hugMessages.length);
    setIsHugOpen(true);
    ambientAudio.playHugChime();
  };

  const handleHugAgain = () => {
    setHugCount((c) => c + 1);
    setHugMessageIndex((prev) => (prev + 1) % character.hugMessages.length);
    ambientAudio.playHugChime();
  };

  const handleCloseHug = () => {
    setIsHugOpen(false);
    setEmotion(previousEmotionRef.current === 'hugging' ? 'empathy' : previousEmotionRef.current);
  };

  // Care Feature 3: Generate tailored daily encouragement card
  const fetchEncouragementCard = async (forceFallbackShuffle = false) => {
    setIsCardLoading(true);
    const topicLabel = selectedTopic?.title ?? 'วันที่แค่อยากพักใจ';
    const userContext = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .slice(-3)
      .join(' | ');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const res = await fetch('/api/card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          characterId: character.id,
          characterName: character.name,
          topicLabel,
          userGender: userProfile.gender,
          userNickname: userProfile.nickname,
          contextSummary: forceFallbackShuffle
            ? userContext
              ? `${userContext} (ขอข้อความมุมมองใหม่อีกใบ)`
              : 'ขอข้อความกำลังใจมุมมองใหม่อีกใบ'
            : userContext,
        }),
      });

      const contentType = res.headers.get('content-type') ?? '';
      if (res.status === 404 || !res.ok || !contentType.includes('application/json')) {
        throw new Error('Card API unavailable');
      }

      const data = (await res.json()) as EncouragementCard;
      if (!data.quote) throw new Error('Empty quote');
      setCardData({ ...data, topicId: selectedTopic?.id, characterId: character.id });
    } catch {
      setCardData(pickFallbackCard(selectedTopic?.id, character.id, cardData?.quote, userProfile));
    } finally {
      window.clearTimeout(timeoutId);
      setIsCardLoading(false);
    }
  };

  const handleOpenCard = () => {
    setEmotion('cheering');
    setIsCardOpen(true);
    fetchEncouragementCard(false);
  };

  const isAnyMusicActive = audioPreset !== 'off' || hasActiveYoutube;
  const journalPageNumber = String(
    Math.max(1, messages.filter((m) => m.role === 'assistant').length || 1)
  ).padStart(2, '0');

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[var(--ink-primary)] transition-colors duration-500">
      <LiquidGlassFilters />
      <LivingThemeBackdrop
        atmosphere={themeConfig.atmosphere}
        surface={themeConfig.surface}
        lightIntensity={themeConfig.lightIntensity}
      />

      {/* MATURE CALM SANCTUARY TOP BAR (Clear Luminous Liquid Glass Chrome) */}
      <header className="sticky top-0 z-30 mx-auto w-full max-w-[1200px] px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="sanctuary-chrome flex items-center justify-between gap-2 rounded-[22px] px-3.5 py-2.5 sm:px-5 sm:py-3">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={handleResetToHome}
            className="flex min-h-[42px] min-w-0 items-center gap-2.5 rounded-2xl text-left transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-[var(--accent-border)] bg-[var(--accent-soft)]">
              <BrandCloudSealIcon className="h-6 w-6" />
            </span>
            <span className="font-display truncate text-[18px] font-semibold tracking-tight whitespace-nowrap text-[var(--ink-primary)] sm:text-[20px]">
              บ้านพักใจ
            </span>
          </button>

          {/* Right Controls: Home (when inside flow), Theme Studio, Music Player, Quick Light/Dark */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {step !== 'select-topic' && (
              <button
                type="button"
                onClick={handleResetToHome}
                aria-label="กลับหน้าแรก"
                className="sanctuary-subtle glass-interactive inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-4"
              >
                <HomeCozyIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="hidden md:inline">หน้าแรก</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              aria-label="ตั้งค่าโปรไฟล์และสไตล์การคุย"
              title="เปลี่ยนโปรไฟล์ / ชื่อเล่น / สไตล์การคุย"
              className="sanctuary-subtle glass-interactive inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-3.5"
            >
              <UserProfileIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden max-w-[120px] truncate md:inline">
                {formatProfileButtonLabel(userProfile)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsThemeStudioOpen(true)}
              aria-label="ปรับแต่งธีมและแสงเงา"
              className="sanctuary-subtle glass-interactive inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-4"
            >
              <PaletteLightIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden sm:inline">ธีม · {activePalette.name}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMusicOpen((o) => !o)}
              aria-label="เพลงผ่อนคลาย"
              aria-pressed={isAnyMusicActive}
              className={`glass-interactive inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-4 ${
                isAnyMusicActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                  : 'sanctuary-subtle text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {isAnyMusicActive ? (
                <VolumeOnIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              ) : (
                <MusicNoteIcon className="h-4 w-4 shrink-0" />
              )}
              <span className="hidden sm:inline">เพลงผ่อนคลาย</span>
            </button>

            <button
              type="button"
              onClick={handleQuickLightDarkToggle}
              aria-label={
                activePalette.isDark
                  ? 'สลับเป็นบรรยากาศสว่าง'
                  : 'สลับเป็นบรรยากาศกลางคืน'
              }
              title={activePalette.isDark ? 'สลับโหมดสว่าง' : 'สลับโหมดกลางคืน'}
              className="sanctuary-subtle glass-interactive inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {activePalette.isDark ? (
                <DaySunIcon className="h-4 w-4" />
              ) : (
                <NightMoonIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN TWO-COLUMN EDITORIAL SANCTUARY (440px Living Stage | 1fr Listening Space) */}
      <main
        className={`mx-auto w-full max-w-[1200px] flex-1 px-3 py-4 sm:px-6 sm:py-7 ${
          isAnyMusicActive ? 'pb-28' : 'pb-10'
        }`}
      >
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[440px_1fr] lg:gap-7">
          {/* =================================================================
              MOBILE COMPANION SECTION (< 1024px)
              ================================================================= */}
          <div className="lg:hidden">
            {step === 'chat' ? (
              /* Mobile Chat Compact Mini Companion Bar */
              <div className="sanctuary-surface flex items-center justify-between gap-2.5 rounded-[22px] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="sanctuary-subtle flex h-14 w-14 shrink-0 items-center justify-center rounded-full">
                    <CompanionMascot
                      characterId={character.id}
                      characterName={character.name}
                      emotion={emotion}
                      isThinking={isReplying}
                      size="xs"
                      interactive
                      compactPetBubble
                      onPet={handlePetHead}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display truncate text-[15px] font-semibold text-[var(--ink-primary)]">
                      {character.name}
                      <span className="ml-1.5 text-[12px] font-normal text-[var(--ink-muted)]">
                        · แตะลูบหัวได้
                      </span>
                    </p>
                    <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                      {petReply ?? getEmotionLabel(emotion, character.name, userProfile)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsCharacterModalOpen(true)}
                    aria-label="เปลี่ยนเพื่อนรับฟัง"
                    className="sanctuary-subtle inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-primary)]"
                  >
                    <CompanionSwitchIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    aria-label="ขอกอดปลอบ"
                    className="sanctuary-subtle inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--accent)]"
                  >
                    <HugArmsIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBreathingOpen(true)}
                    aria-label="ฝึกหายใจ 4-4-4"
                    className="sanctuary-subtle inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--accent)]"
                  >
                    <BreatheWaveIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCard}
                    aria-label="การ์ดกำลังใจ"
                    className="sanctuary-subtle inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--accent)]"
                  >
                    <LoveLetterIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Mobile Home / Explore Living Companion Stage */
              <div className="sanctuary-surface rounded-[26px] p-4">
                <div className="mb-3 flex items-baseline justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <p className="font-display truncate text-[16px] font-semibold text-[var(--ink-primary)]">
                      {character.name}
                      <span className="ml-1.5 text-[12.5px] font-normal text-[var(--ink-muted)]">
                        · {character.speciesLabel}
                      </span>
                    </p>
                    <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                      {getEmotionLabel(emotion, character.name, userProfile)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCharacterModalOpen(true)}
                    className="shrink-0 text-[12px] font-medium text-[var(--accent)] hover:underline"
                  >
                    ดูทั้งหมด
                  </button>
                </div>

                <CompanionStage
                  characterId={character.id}
                  characterName={character.name}
                  emotion={emotion}
                  isThinking={isReplying}
                  petReply={petReply}
                  onPet={handlePetHead}
                  sfxEnabled={charSfxEnabled}
                  onToggleSfx={handleToggleCharSfx}
                  compact
                />

                {/* 4 Quick Companion Stamps (Clear Liquid Glass Interactive) */}
                <div
                  role="group"
                  aria-label="เลือกเพื่อนรับฟัง 4 ตัวละคร"
                  className="mt-3.5 grid grid-cols-4 gap-2"
                >
                  {CHARACTER_PROFILES.map((item) => {
                    const active = item.id === character.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectCharacter(item.id)}
                        aria-pressed={active}
                        className={`glass-interactive flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-1.5 text-[12px] font-medium transition-all ${
                          active
                            ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'sanctuary-chrome text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <CharacterAvatarIcon characterId={item.id} className="h-8 w-8" />
                        <span className="truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* 3 Care Corner Buttons */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    className="sanctuary-chrome glass-interactive flex min-h-[44px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[13px] font-medium text-[var(--ink-primary)]"
                  >
                    <HugArmsIcon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="truncate">กอดปลอบ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBreathingOpen(true)}
                    className="sanctuary-chrome glass-interactive flex min-h-[44px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[13px] font-medium text-[var(--ink-primary)]"
                  >
                    <BreatheWaveIcon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="truncate">หายใจ</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCard}
                    className="sanctuary-chrome glass-interactive flex min-h-[44px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[13px] font-medium text-[var(--ink-primary)]"
                  >
                    <LoveLetterIcon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="truncate">การ์ดใจ</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* =================================================================
              DESKTOP LEFT COLUMN: AUTONOMOUS LIVING COMPANION STAGE (440px)
              ================================================================= */}
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <div className="sanctuary-surface rounded-[28px] p-5 sm:p-6">
              {/* Quiet Editorial Companion Header */}
              <div className="mb-3.5 flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[19px] font-semibold text-[var(--ink-primary)]">
                    {character.name}
                    <span className="ml-2 text-[13px] font-normal text-[var(--ink-muted)]">
                      · {character.speciesLabel}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                    {getEmotionLabel(emotion, character.name, userProfile)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCharacterModalOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[var(--accent)] transition-opacity hover:underline"
                >
                  <CompanionSwitchIcon className="h-3.5 w-3.5" />
                  <span>ดูทั้งหมด</span>
                </button>
              </div>

              {/* Living Interactive Companion Arena */}
              <CompanionStage
                characterId={character.id}
                characterName={character.name}
                emotion={emotion}
                isThinking={isReplying}
                petReply={petReply}
                onPet={handlePetHead}
                sfxEnabled={charSfxEnabled}
                onToggleSfx={handleToggleCharSfx}
              />

              {/* 4 Quick Companion Stamps (Clear Luminous Liquid Glass Interactive) */}
              <div className="mt-5">
                <p className="mb-2 text-[12px] font-medium text-[var(--ink-muted)]">
                  เลือกเพื่อนรับฟังได้ทุกเวลา
                </p>
                <div
                  role="group"
                  aria-label="เลือกตัวละครอย่างรวดเร็ว"
                  className="grid grid-cols-4 gap-2"
                >
                  {CHARACTER_PROFILES.map((item) => {
                    const active = item.id === character.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectCharacter(item.id)}
                        aria-pressed={active}
                        className={`glass-interactive flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2 text-[12px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                          active
                            ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)] shadow-xs'
                            : 'sanctuary-chrome text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <CharacterAvatarIcon characterId={item.id} className="h-9 w-9" />
                        <span className="truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="my-5 h-px w-full bg-[var(--border-hairline)]" />

              {/* 3 Care Corner Buttons */}
              <div>
                <p className="mb-2.5 text-[12px] font-medium text-[var(--ink-muted)]">
                  มุมพักใจที่ใช้ได้ตลอดเวลา
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    className="sanctuary-chrome glass-interactive flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-[16px] px-2 py-2.5 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <HugArmsIcon className="h-5 w-5 text-[var(--accent)]" />
                    <span className="whitespace-nowrap">ขอกอดปลอบ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsBreathingOpen(true)}
                    className="sanctuary-chrome glass-interactive flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-[16px] px-2 py-2.5 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <BreatheWaveIcon className="h-5 w-5 text-[var(--accent)]" />
                    <span className="whitespace-nowrap">หายใจ 4-4-4</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCard}
                    className="sanctuary-chrome glass-interactive flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-[16px] px-2 py-2.5 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <LoveLetterIcon className="h-5 w-5 text-[var(--accent)]" />
                    <span className="whitespace-nowrap">การ์ดกำลังใจ</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* =================================================================
              RIGHT COLUMN: CALM EDITORIAL LISTENING & LETTER SANCTUARY
              ================================================================= */}
          <section className="min-w-0">
            {/* STEP 1: HOME — 6 Situation Cards */}
            {step === 'select-topic' && (
              <div className="sanctuary-surface animate-fade-up rounded-[28px] p-5 sm:p-8 lg:p-9">
                <div className="max-w-prose">
                  <p className="text-[12.5px] font-medium text-[var(--accent)]">
                    พื้นที่พักใจส่วนตัว · {activePalette.shortLabel}
                  </p>
                  <h1 className="font-display mt-2 text-[23px] leading-[1.45] font-semibold text-balance text-[var(--ink-primary)] sm:text-[28px]">
                    {userProfile.nickname
                      ? `วันนี้เป็นยังไงบ้าง ${userProfile.nickname}... คุยกับ${character.name}ได้นะ`
                      : userProfile.gender === 'male'
                        ? `วันนี้เป็นไงบ้างนาย... เล่าหรือชวน${character.name}คุยได้เลยนะ`
                        : `วันนี้หัวใจเป็นยังไงบ้าง... เล่าให้${character.name}ฟังได้นะ`}
                  </h1>
                  <p className="prose-reading mt-3 text-[var(--ink-secondary)]">
                    ไม่ว่าจะเหนื่อยล้าอยากระบายเรื่องหนักใจ หรือแค่อยากหาเพื่อนชวนคุยเล่นเพลินๆ ก็เลือกหัวข้อด้านล่างได้เลย
                    {character.name}พร้อมอยู่เป็นเพื่อน{userCallName}ตรงนี้เสมอนะ
                  </p>
                </div>

                <div className="my-7 h-px w-full bg-[var(--border-hairline)]" />

                {/* Topic Cards Grid (6 Emotional/Custom Cards + Full-Width Casual Friend Chat Card) */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
                  {TOPIC_OPTIONS.map((topic) => {
                    const isCasual = topic.id === 'casual';
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectTopic(topic)}
                        className={`glass-interactive group flex min-h-[88px] items-center gap-3.5 rounded-[20px] px-4 py-3.5 text-left transition-all duration-200 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                          isCasual
                            ? 'sanctuary-elevated border-[var(--accent-border)] sm:col-span-2'
                            : 'sanctuary-elevated'
                        }`}
                      >
                        <span className="sanctuary-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] transition-transform duration-200 group-hover:scale-105">
                          <TopicIcon topicId={topic.id} className="h-6 w-6" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-[15.5px] leading-snug font-semibold text-[var(--ink-primary)]">
                            {topic.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[13px] text-[var(--ink-secondary)]">
                            {topic.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Warm Personal Comfort Phone (065-912-6024) + 1323 Mental Health Helpline Strip */}
                <div className="sanctuary-subtle mt-7 flex flex-col gap-3.5 rounded-[20px] px-4 py-4 sm:px-5">
                  <p className="font-prose text-[13.5px] leading-[1.75] text-[var(--ink-primary)]">
                    หากไม่สบายใจหรืออยากมีคนรับฟัง โทรมาคุยกันได้ที่{' '}
                    <a
                      href="tel:0659126024"
                      className="font-semibold text-[var(--accent)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent)] tabular-nums"
                    >
                      065-912-6024
                    </a>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href="tel:0659126024"
                      aria-label="โทรมาคุยกันที่เบอร์ 065-912-6024"
                      className="glass-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-[var(--accent-fg)] shadow-xs transition-all hover:brightness-95"
                    >
                      <PhoneCareIcon className="h-4 w-4 shrink-0" />
                      <span className="tabular-nums">โทรคุยกัน 065-912-6024</span>
                    </a>
                    <a
                      href="tel:1323"
                      aria-label="โทรสายด่วนสุขภาพจิต 1323 ฟรี ตลอด 24 ชั่วโมง"
                      className="sanctuary-elevated glass-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                    >
                      <PhoneCareIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="tabular-nums">สายด่วนสุขภาพจิต 1323 (ฟรี ตลอด 24 ชม.)</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: EXPLORE FEELINGS */}
            {step === 'explore-feelings' && selectedTopic && (
              <div className="sanctuary-surface animate-fade-up rounded-[28px] p-5 sm:p-8 lg:p-9">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetToHome}
                      className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
                    >
                      <ArrowBackIcon className="h-3.5 w-3.5" />
                      <span>เปลี่ยนเรื่อง</span>
                    </button>

                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-secondary)]">
                      <TopicIcon topicId={selectedTopic.id} className="h-4 w-4" />
                      <span>{selectedTopic.title}</span>
                    </span>
                  </div>

                  <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">
                    หน้าบันทึก 01
                  </span>
                </div>

                <div className="mt-6 max-w-prose">
                  <h2 className="font-display text-[20px] leading-[1.58] font-semibold text-balance text-[var(--ink-primary)] sm:text-[23px]">
                    “{personalizeName(selectedTopic.followUpQuestion, character.name, userProfile)}”
                  </h2>
                </div>

                {/* Sub-feelings multi-select buttons */}
                <div className="mt-6">
                  <p className="mb-3 text-[13px] font-medium text-[var(--ink-secondary)]">
                    {selectedTopic.id === 'casual'
                      ? 'แตะเลือกเรื่องที่อยากชวนคุยได้เลย (เลือกได้มากกว่า 1 ข้อ หรือข้ามไปพิมพ์เองก็ได้นะ)'
                      : 'แตะเลือกความรู้สึกที่ตรงกับใจตอนนี้ได้เลย (เลือกได้มากกว่า 1 ข้อ หรือข้ามก็ได้นะ)'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTopic.subFeelings.map((feeling) => {
                      const isSelected = selectedSubFeelings.includes(feeling);
                      return (
                        <button
                          key={feeling}
                          type="button"
                          onClick={() => handleToggleSubFeeling(feeling)}
                          aria-pressed={isSelected}
                          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-left text-[13.5px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                            isSelected
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                              : 'sanctuary-subtle text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {isSelected && <CheckMarkIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                          <span>{feeling}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Free-form notebook composer */}
                <div className="mt-6">
                  <label
                    htmlFor="feeling-note"
                    className="block text-[14px] font-medium text-[var(--ink-primary)]"
                  >
                    {selectedTopic.id === 'custom'
                      ? `พิมพ์เรื่องที่อยากระบายให้${character.name}ฟังได้เลย`
                      : selectedTopic.id === 'casual'
                        ? `พิมพ์ชวน${character.name}คุยได้เลย (หรือกดเริ่มคุยเลยก็ได้)`
                        : 'อยากพิมพ์เล่าเพิ่มเติมไหม (ไม่บังคับนะ)'}
                  </label>
                  <textarea
                    ref={customInputRef}
                    id="feeling-note"
                    rows={4}
                    value={initialNote}
                    onChange={(e) => setInitialNote(e.target.value)}
                    placeholder={personalizeName(selectedTopic.placeholder, character.name, userProfile)}
                    className="prose-reading journal-ruled-paper sanctuary-subtle mt-2.5 w-full resize-none rounded-[18px] p-4 text-[var(--ink-primary)] placeholder-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[12.5px] text-[var(--ink-muted)]">
                    ข้อความของ{userCallName}เป็นส่วนตัวและไม่ถูกเปิดเผยให้ใครเห็น
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmitInitialFeelings}
                    disabled={
                      isReplying ||
                      (selectedTopic.id === 'custom' &&
                        !initialNote.trim() &&
                        selectedSubFeelings.length === 0)
                    }
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-[14px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:w-auto"
                  >
                    <span>
                      {selectedTopic.id === 'casual'
                        ? `ชวน${character.name}คุยเลย`
                        : `เล่าให้${character.name}ฟัง`}
                    </span>
                    <SendPaperPlaneIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CALM EDITORIAL CHAT & LETTER SHEET */}
            {step === 'chat' && (
              <div className="sanctuary-surface animate-fade-up flex flex-col overflow-hidden rounded-[28px]">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3.5 sm:px-7 sm:py-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {selectedTopic && (
                      <span className="sanctuary-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                        <TopicIcon topicId={selectedTopic.id} className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-display truncate text-[15.5px] font-semibold text-[var(--ink-primary)] sm:text-[16px]">
                        {selectedTopic ? selectedTopic.title : `คุยกับ${character.name}`}
                      </p>
                      <p className="text-[12px] text-[var(--ink-secondary)]">
                        {character.name}อยู่รับฟังตรงนี้เสมอ ไม่ต้องรีบนะ
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-[12px] text-[var(--ink-muted)] tabular-nums sm:inline">
                      หน้าบันทึก {journalPageNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleResetToHome}
                      className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
                    >
                      <ResetLoopIcon className="h-3.5 w-3.5" />
                      <span>เรื่องใหม่</span>
                    </button>
                  </div>
                </div>

                {/* Conversation Thread */}
                <div className="max-h-[560px] min-h-[340px] space-y-6 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    const msgChar = getCharacterProfile(msg.characterId ?? character.id);
                    return (
                      <div
                        key={msg.id}
                        className={`animate-fade-up flex flex-col ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        {isUser ? (
                          <div className="relative max-w-[90%] rounded-[20px] rounded-tr-[6px] border border-[var(--border-hairline)] bg-[var(--user-bubble-bg)] px-4 py-3.5 shadow-xs sm:max-w-[80%] sm:px-5 sm:py-4">
                            <div className="mb-1.5 flex items-center justify-between gap-4 text-[12px] font-medium text-[var(--ink-secondary)]">
                              <span>{userCallName}เขียนไว้ว่า</span>
                              <span className="tabular-nums opacity-80">{msg.timestamp}</span>
                            </div>
                            <p className="prose-reading whitespace-pre-line text-[var(--ink-primary)]">
                              {msg.content}
                            </p>
                          </div>
                        ) : (
                          <div className="journal-ruled-paper sanctuary-elevated max-w-[96%] rounded-[22px] rounded-tl-[6px] px-5 py-4.5 shadow-xs sm:max-w-[92%] sm:px-6 sm:py-5">
                            <div className="mb-2.5 flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-2">
                              <div className="flex items-center gap-2">
                                <CharacterAvatarIcon characterId={msgChar.id} className="h-6 w-6" />
                                <span className="font-display text-[14px] font-semibold text-[var(--accent)]">
                                  {selectedTopic?.id === 'casual'
                                    ? `ข้อความจาก${msgChar.name}`
                                    : `จดหมายจาก${msgChar.name}`}
                                </span>
                              </div>
                              <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">
                                {msg.timestamp}
                              </span>
                            </div>

                            <p className="prose-reading max-w-prose whitespace-pre-line text-[var(--ink-primary)]">
                              {msg.content}
                            </p>

                            {msg.gentleStep && (
                              <div className="mt-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--step-tint-bg)] px-4 py-3.5">
                                <p className="font-display text-[13px] font-semibold text-[var(--accent)]">
                                  {selectedTopic?.id === 'casual'
                                    ? 'ไอเดียเล็กๆ จากเพื่อน'
                                    : 'ก้าวเล็กๆ ที่ลองทำได้ตอนนี้'}
                                </p>
                                <p className="prose-reading mt-1 max-w-prose text-[var(--ink-primary)]">
                                  {msg.gentleStep}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {isReplying && (
                    <div className="animate-fade-up flex flex-col items-start">
                      <div className="sanctuary-subtle inline-flex items-center gap-2.5 rounded-[20px] rounded-tl-[6px] px-4 py-3 text-[14px] text-[var(--ink-secondary)]">
                        <CharacterAvatarIcon characterId={character.id} className="h-6 w-6" />
                        <span className="font-prose">
                          {character.name}กำลังตั้งใจฟังและพิมพ์ตอบ{userCallName}นะ...
                        </span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Quick Gentle Replies & Composer */}
                <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-4 sm:px-7">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {(selectedTopic?.id === 'casual' ? CASUAL_QUICK_REPLIES : QUICK_CHAT_REPLIES).map(
                      (prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={isReplying}
                          onClick={() => handleSendChatMessage(prompt)}
                          className="sanctuary-subtle min-h-[38px] rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)] disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      )
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendChatMessage();
                    }}
                    className="flex items-end gap-2.5"
                  >
                    <label htmlFor="chat-reply-input" className="sr-only">
                      พิมพ์ข้อความคุยกับ{character.name}
                    </label>
                    <textarea
                      id="chat-reply-input"
                      rows={2}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendChatMessage();
                        }
                      }}
                      placeholder={`เขียนเล่าต่อให้${character.name}ฟังได้เลยนะ...`}
                      className="prose-reading sanctuary-subtle max-h-32 min-h-[48px] flex-1 resize-none rounded-[18px] px-4 py-3 text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isReplying || !chatInput.trim()}
                      aria-label="ส่งข้อความ"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <SendPaperPlaneIcon className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Quiet Persistent Comfort Contact Strip when inside Explore or Chat */}
            {step !== 'select-topic' && (
              <div className="sanctuary-chrome mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] px-4 py-3 text-[12.5px] text-[var(--ink-secondary)] sm:px-5">
                <span className="font-prose text-[var(--ink-primary)]">
                  หากไม่สบายใจหรืออยากมีคนรับฟัง โทรมาคุยกันได้เสมอนะ
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="tel:0659126024"
                    className="sanctuary-elevated glass-interactive inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    <PhoneCareIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="tabular-nums">065-912-6024</span>
                  </a>
                  <a
                    href="tel:1323"
                    className="sanctuary-subtle glass-interactive inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <PhoneCareIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    <span className="tabular-nums">สายด่วน 1323 (ฟรี 24 ชม.)</span>
                  </a>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Bottom Sheets & Modals + Persistent 2-Tab Music Player */}
      <WelcomeProfileModal
        isOpen={isProfileModalOpen}
        initialProfile={userProfile}
        characterId={character.id}
        characterName={character.name}
        onSave={handleSaveUserProfile}
        onSkip={handleSkipUserProfile}
      />

      <ThemeStudioModal
        isOpen={isThemeStudioOpen}
        config={themeConfig}
        onChange={setThemeConfig}
        onClose={() => setIsThemeStudioOpen(false)}
      />

      <CharacterSelectorModal
        isOpen={isCharacterModalOpen}
        selectedCharacterId={character.id}
        onSelect={handleSelectCharacter}
        onClose={() => setIsCharacterModalOpen(false)}
      />

      <HugOverlay
        isOpen={isHugOpen}
        characterId={character.id}
        characterName={character.name}
        message={personalizeName(
          character.hugMessages[hugMessageIndex % character.hugMessages.length],
          character.name,
          userProfile
        )}
        hugCount={hugCount}
        onHugAgain={handleHugAgain}
        onClose={handleCloseHug}
      />

      <BreathingModal
        isOpen={isBreathingOpen}
        characterId={character.id}
        characterName={character.name}
        onClose={() => setIsBreathingOpen(false)}
      />

      <EncouragementCardModal
        isOpen={isCardOpen}
        card={cardData}
        isLoading={isCardLoading}
        theme={cardThemeMode}
        characterId={character.id}
        characterName={character.name}
        onRefresh={() => fetchEncouragementCard(true)}
        onClose={() => setIsCardOpen(false)}
      />

      <MusicPlayerShell
        isOpen={isMusicOpen}
        onOpen={() => setIsMusicOpen(true)}
        onClose={() => setIsMusicOpen(false)}
        preset={audioPreset}
        onSelectPreset={handleSelectAudioPreset}
        volume={audioVolume}
        onVolumeChange={handleVolumeChange}
        hasActiveYoutube={hasActiveYoutube}
        onYoutubeActiveChange={setHasActiveYoutube}
      />
    </div>
  );
}
