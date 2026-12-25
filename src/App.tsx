import { useEffect, useRef, useState } from 'react';
import { AmbientBackground } from './components/AmbientBackground';
import { BreathingModal } from './components/BreathingModal';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { CompanionMascot } from './components/CompanionMascot';
import {
  ArrowBackIcon,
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
  PhoneCareIcon,
  ResetLoopIcon,
  SendPaperPlaneIcon,
  SparkleHeartIcon,
  TopicIcon,
  VolumeOnIcon,
} from './components/CustomIcons';
import { EncouragementCardModal } from './components/EncouragementCardModal';
import { HugOverlay } from './components/HugOverlay';
import { MusicPlayerShell } from './components/MusicPlayerShell';
import {
  CHARACTER_PROFILES,
  getCharacterProfile,
  getEmotionLabel,
  personalizeName,
  pickFallbackCard,
  pickFallbackComfort,
  QUICK_CHAT_REPLIES,
  TOPIC_OPTIONS,
} from './data/comfortContent';
import type {
  AmbientPreset,
  CharacterId,
  ChatMessage,
  EncouragementCard,
  NongMekEmotion,
  ThemeMode,
  TopicOption,
} from './types';
import { ambientAudio } from './utils/ambientAudio';

type FlowStep = 'select-topic' | 'explore-feelings' | 'chat';

const CHARACTER_STORAGE_KEY = 'baan-phak-jai-character';
const THEME_STORAGE_KEY = 'baan-phak-jai-theme';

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

export default function App() {
  // Theme state (Warm Daylight vs Cozy Twilight)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'daylight';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'twilight' || saved === 'daylight') return saved;
    const hour = new Date().getHours();
    return hour >= 19 || hour < 6 ? 'twilight' : 'daylight';
  });

  // Companion character state (persisted in localStorage)
  const [characterId, setCharacterId] = useState<CharacterId>(loadSavedCharacter);
  const character = getCharacterProfile(characterId);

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

  // Care & utility modals state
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

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'twilight') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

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

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'daylight' ? 'twilight' : 'daylight'));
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
    const reply = pool[petIndexRef.current % pool.length];
    petIndexRef.current += 1;
    setPetReply(reply);
    ambientAudio.playPetChime();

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
          topicLabel: params.topic.title,
          subFeelings: params.subFeelings,
          userMessage: params.userMessage,
          history: params.history.map((m) => ({ role: m.role, content: m.content })),
          isInitial: params.turnIndex === 0,
        }),
      });

      // Instant fallback on static hosting (HTTP 404) or non-JSON/error responses without waiting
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
          gentleStep: data.gentleStep,
          emotion: nextEmotion,
          characterId: activeProfile.id,
          timestamp: formatTimeNow(),
        },
      ]);
    } catch {
      const fallback = pickFallbackComfort(
        params.topic.id,
        params.turnIndex,
        params.activeCharacterId
      );
      setEmotion(fallback.emotion);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: fallback.reply,
          gentleStep: fallback.gentleStep,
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

    const activeTopic = selectedTopic ?? TOPIC_OPTIONS[5];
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
      setCardData(pickFallbackCard(selectedTopic?.id, character.id, cardData?.quote));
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

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[#3b2f2f] transition-colors duration-500 dark:text-[#f6efe9]">
      <AmbientBackground theme={theme} />

      {/* Top Navigation Bar — Mobile-First (360px safe), compact, zero overflow */}
      <header className="sticky top-0 z-30 border-b border-[#ecdcd1]/80 bg-[#fdf8f2]/85 backdrop-blur-md transition-colors duration-500 dark:border-[#322c47]/80 dark:bg-[#171422]/85">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          {/* Left: Brand wordmark + quick Back Home button when inside a conversation */}
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={handleResetToHome}
              className="font-display min-h-[44px] shrink-0 rounded-xl px-1 text-lg font-bold tracking-tight whitespace-nowrap text-[#a85c43] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] sm:text-xl dark:text-[#f2b89a]"
            >
              บ้านพักใจ
            </button>

            {step !== 'select-topic' && (
              <button
                type="button"
                onClick={handleResetToHome}
                aria-label="กลับหน้าแรก"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border border-[#e6d5c8] bg-[#fffaf5] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#6e5858] transition-colors hover:bg-[#f6e8de] hover:text-[#3b2f2f] dark:border-[#3c3454] dark:bg-[#262138] dark:text-[#d8cee8] dark:hover:bg-[#312a47]"
              >
                <HomeCozyIcon className="h-3.5 w-3.5" />
                <span>หน้าแรก</span>
              </button>
            )}
          </div>

          {/* Center: Clean single-line navigation links on desktop */}
          <nav
            aria-label="ทางลัดดูแลใจ"
            className="hidden items-center gap-5 text-sm font-medium text-[#6e5c5c] lg:flex dark:text-[#c7bad6]"
          >
            <button
              type="button"
              onClick={() => setIsCharacterModalOpen(true)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a85c43] hover:underline hover:underline-offset-4 dark:hover:text-[#f2b89a]"
            >
              เปลี่ยนเพื่อนรับฟัง
            </button>
            <button
              type="button"
              onClick={handleOpenHug}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a85c43] hover:underline hover:underline-offset-4 dark:hover:text-[#f2b89a]"
            >
              ขอกอดปลอบ
            </button>
            <button
              type="button"
              onClick={() => setIsBreathingOpen(true)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a85c43] hover:underline hover:underline-offset-4 dark:hover:text-[#f2b89a]"
            >
              ฝึกหายใจ
            </button>
            <button
              type="button"
              onClick={handleOpenCard}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a85c43] hover:underline hover:underline-offset-4 dark:hover:text-[#f2b89a]"
            >
              การ์ดกำลังใจ
            </button>
          </nav>

          {/* Right: Music Player Toggle & Theme Toggle — Thumb-friendly >= 44px */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsMusicOpen((o) => !o)}
              aria-label="เปิดหน้าต่างเพลงผ่อนคลาย"
              aria-pressed={isAnyMusicActive}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] sm:px-3.5 sm:text-sm ${
                isAnyMusicActive
                  ? 'border-[#cfc0ed] bg-[#ece4fa] text-[#554285] dark:border-[#55477d] dark:bg-[#382f57] dark:text-[#e3d9fc]'
                  : 'border-[#e6d5c8] bg-[#fffdf9] text-[#5a4848] hover:bg-[#f8ede4] dark:border-[#3b3454] dark:bg-[#252036] dark:text-[#ede4f5] dark:hover:bg-[#312a47]'
              }`}
            >
              {isAnyMusicActive ? (
                <VolumeOnIcon className="h-4 w-4 shrink-0" />
              ) : (
                <MusicNoteIcon className="h-4 w-4 shrink-0" />
              )}
              <span>เพลง</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme === 'daylight'
                  ? 'สลับเป็นโหมดกลางคืนสบายตา'
                  : 'สลับเป็นโหมดกลางวันอบอุ่น'
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#e6d5c8] bg-[#fffdf9] px-3 py-2 text-xs font-medium whitespace-nowrap text-[#5a4848] shadow-xs transition-colors hover:bg-[#f8ede4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] sm:px-3.5 sm:text-sm dark:border-[#3b3454] dark:bg-[#252036] dark:text-[#ede4f5] dark:hover:bg-[#312a47]"
            >
              {theme === 'daylight' ? (
                <>
                  <NightMoonIcon className="h-4 w-4 shrink-0 text-[#8672b8]" />
                  <span className="hidden xs:inline sm:inline">กลางคืน</span>
                </>
              ) : (
                <>
                  <DaySunIcon className="h-4 w-4 shrink-0 text-[#f5c78e]" />
                  <span className="hidden xs:inline sm:inline">กลางวัน</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-3.5 py-5 sm:px-6 sm:py-9 ${
          isAnyMusicActive && !isMusicOpen ? 'pb-24' : ''
        }`}
      >
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-9">
          {/* Left Sanctuary Column: Interactive Companion + Character Switcher + Care Tools */}
          <aside className="lg:sticky lg:top-22 lg:col-span-5">
            <div className="relative rounded-3xl border border-[#eedfd5] bg-[#fffdf9]/90 p-5 shadow-sm backdrop-blur-sm sm:p-6 dark:border-[#342e4a] dark:bg-[#211d30]/90">
              {/* Top quick companion switcher button */}
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs text-[#8a7676] dark:text-[#a89ab8]">
                  เพื่อนรับฟังของคุณ
                </span>
                <button
                  type="button"
                  onClick={() => setIsCharacterModalOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#a85c43] transition-colors hover:bg-[#f7ece4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:text-[#f2b89a] dark:hover:bg-[#2f2845]"
                >
                  <CompanionSwitchIcon className="h-4 w-4" />
                  <span>เปลี่ยนตัวละคร</span>
                </button>
              </div>

              {/* Interactive Companion Stage (Click / Tap to Pat Head!) */}
              <div className="flex flex-col items-center text-center">
                <CompanionMascot
                  characterId={character.id}
                  characterName={character.name}
                  emotion={emotion}
                  size="md"
                  interactive
                  onPet={handlePetHead}
                  petReply={petReply}
                />

                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#b56c52] dark:text-[#e9b399]">
                  <SparkleHeartIcon className="h-3.5 w-3.5" />
                  <span>แตะที่หัวเพื่อลูบปลอบ</span>
                </p>

                <p className="font-display mt-2 text-lg font-semibold text-[#3b2f2f] dark:text-[#f6efe9]">
                  {character.name} · {character.speciesLabel}
                </p>
                <p className="mt-0.5 text-xs text-[#7c6969] dark:text-[#b8abc8]">
                  {getEmotionLabel(emotion, character.name)}
                </p>
              </div>

              {/* Compact 4-Character Quick Switcher Strip */}
              <div
                role="group"
                aria-label="เลือกตัวละครอย่างรวดเร็ว"
                className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#f7eee7] p-1.5 dark:bg-[#191526]"
              >
                {CHARACTER_PROFILES.map((item) => {
                  const active = item.id === character.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCharacter(item.id)}
                      aria-pressed={active}
                      className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c97a5d] ${
                        active
                          ? 'bg-[#fffdf9] text-[#a85c43] shadow-xs dark:bg-[#302945] dark:text-[#f2b89a]'
                          : 'text-[#746161] hover:text-[#3b2f2f] dark:text-[#b0a2c2] dark:hover:text-[#f6efe9]'
                      }`}
                    >
                      <CharacterAvatarIcon characterId={item.id} className="h-7 w-7" />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle hairline divider */}
              <div className="my-5 h-px w-full bg-[#f0e2d8] dark:bg-[#332c48]" />

              {/* 3 Care Tools */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#8a7676] dark:text-[#a89ab8]">
                  มุมดูแลใจเล็กๆ ใช้ได้ทุกเวลา
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#f2d6c8] bg-[#fdf1e8] px-4 py-2.5 text-sm font-medium text-[#8f4c36] transition-all hover:bg-[#fae4d5] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] lg:justify-start dark:border-[#4b3b4e] dark:bg-[#322638] dark:text-[#f6c4ab] dark:hover:bg-[#3d2e44]"
                  >
                    <HugArmsIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">ขอกอดปลอบหน่อย</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsBreathingOpen(true)}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#dfd5f2] bg-[#f4effc] px-4 py-2.5 text-sm font-medium text-[#584682] transition-all hover:bg-[#eae1f9] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c78bf] lg:justify-start dark:border-[#3e3759] dark:bg-[#2a2540] dark:text-[#d6c9f5] dark:hover:bg-[#352f50]"
                  >
                    <BreatheWaveIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">หายใจลึกๆ ด้วยกัน</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCard}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#eedec6] bg-[#fcf6e8] px-4 py-2.5 text-sm font-medium text-[#7f5c30] transition-all hover:bg-[#f7edd6] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] lg:justify-start dark:border-[#4a413d] dark:bg-[#2e2932] dark:text-[#f2d39b] dark:hover:bg-[#3a333e]"
                  >
                    <LoveLetterIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">รับการ์ดกำลังใจวันนี้</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Conversation Column */}
          <section className="lg:col-span-7">
            {/* STEP 1: Welcome & 6 Situation Buttons (Custom SVG Icons) */}
            {step === 'select-topic' && (
              <div className="animate-fade-up rounded-3xl border border-[#eedfd5] bg-[#fffdf9]/90 p-5 shadow-sm backdrop-blur-sm sm:p-8 dark:border-[#342e4a] dark:bg-[#211d30]/90">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#a86048] dark:text-[#e6b39a]">
                    พื้นที่ปลอดภัยสำหรับความรู้สึกของเธอ
                  </p>
                  <h1 className="font-display mt-2 text-2xl leading-snug font-semibold text-balance text-[#3b2f2f] sm:text-3xl dark:text-[#f6efe9]">
                    {character.greetingLine}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-[#6e5c5c] sm:text-base dark:text-[#c7bad6]">
                    วางเรื่องหนักใจลงตรงนี้ก่อนได้เลยนะ ไม่ต้องฝืนยิ้ม ไม่ต้องรีบเข้มแข็ง
                    ลองเลือกเรื่องที่ใกล้เคียงกับใจเธอตอนนี้ แล้ว{character.name}จะค่อยๆ นั่งฟังเธอเอง
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TOPIC_OPTIONS.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleSelectTopic(topic)}
                      className="group flex min-h-[88px] flex-col items-start justify-center rounded-2xl border border-[#efe0d6] bg-[#fffaf5] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#dfb8a4] hover:bg-[#fdf2e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#38314f] dark:bg-[#272238] dark:hover:border-[#635687] dark:hover:bg-[#2f2944]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/85 shadow-xs transition-transform duration-200 group-hover:scale-105 dark:bg-[#1e1a2e]">
                          <TopicIcon topicId={topic.id} className="h-6 w-6" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-base leading-snug font-semibold text-[#3b2f2f] dark:text-[#f6efe9]">
                            {topic.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#766363] dark:text-[#b8abc8]">
                            {topic.subtitle}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Deep Listening & Sub-feelings + Optional Free Text */}
            {step === 'explore-feelings' && selectedTopic && (
              <div className="animate-fade-up rounded-3xl border border-[#eedfd5] bg-[#fffdf9]/90 p-5 shadow-sm backdrop-blur-sm sm:p-8 dark:border-[#342e4a] dark:bg-[#211d30]/90">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e2d8] pb-4 dark:border-[#332c48]">
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-[#7a6666] transition-colors hover:bg-[#f7ece4] hover:text-[#3b2f2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:text-[#bfb2d1] dark:hover:bg-[#2e2842] dark:hover:text-[#f6efe9]"
                  >
                    <ArrowBackIcon className="h-4 w-4" />
                    <span>กลับหน้าแรก</span>
                  </button>

                  <span className="inline-flex items-center gap-2 text-xs text-[#8a7676] dark:text-[#b3a5c4]">
                    <TopicIcon topicId={selectedTopic.id} className="h-5 w-5" />
                    <span>{selectedTopic.title}</span>
                  </span>
                </div>

                <div className="mt-5">
                  <h2 className="font-display text-xl leading-relaxed font-semibold text-balance text-[#3b2f2f] sm:text-2xl dark:text-[#f6efe9]">
                    “{personalizeName(selectedTopic.followUpQuestion, character.name)}”
                  </h2>
                </div>

                {/* Sub-feelings multi-select */}
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium text-[#7c6969] dark:text-[#b8abc8]">
                    แตะเลือกความรู้สึกที่ตรงกับใจตอนนี้ได้เลย (เลือกได้มากกว่า 1 ข้อ หรือข้ามก็ได้นะ)
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedTopic.subFeelings.map((feeling) => {
                      const isSelected = selectedSubFeelings.includes(feeling);
                      return (
                        <button
                          key={feeling}
                          type="button"
                          onClick={() => handleToggleSubFeeling(feeling)}
                          aria-pressed={isSelected}
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-left text-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] ${
                            isSelected
                              ? 'border-[#d68c70] bg-[#fbe8dc] font-medium text-[#8a4731] shadow-xs dark:border-[#e5a284] dark:bg-[#402d38] dark:text-[#fbd2be]'
                              : 'border-[#eadad0] bg-[#fffaf5] text-[#574646] hover:border-[#dabcae] hover:bg-[#fbf1ea] dark:border-[#3b3454] dark:bg-[#282339] dark:text-[#d8cee8] dark:hover:bg-[#322c47]'
                          }`}
                        >
                          {isSelected && <CheckMarkIcon className="h-4 w-4 shrink-0" />}
                          <span>{feeling}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Free-form textarea */}
                <div className="mt-6">
                  <label
                    htmlFor="feeling-note"
                    className="block text-sm font-medium text-[#5c4a4a] dark:text-[#d7cce6]"
                  >
                    {selectedTopic.id === 'custom'
                      ? `พิมพ์เรื่องที่อยากระบายให้${character.name}ฟังได้เลย`
                      : 'อยากพิมพ์เล่าเพิ่มเติมไหม (ไม่บังคับนะ)'}
                  </label>
                  <textarea
                    ref={customInputRef}
                    id="feeling-note"
                    rows={4}
                    value={initialNote}
                    onChange={(e) => setInitialNote(e.target.value)}
                    placeholder={personalizeName(selectedTopic.placeholder, character.name)}
                    className="mt-2 w-full resize-none rounded-2xl border border-[#e6d4c8] bg-[#fffaf5] p-4 text-sm leading-relaxed text-[#3b2f2f] placeholder-[#9e8c8c] transition-colors focus:border-[#c97a5d] focus:outline-none dark:border-[#3e3656] dark:bg-[#1b1729] dark:text-[#f6efe9] dark:placeholder-[#8d80a1] dark:focus:border-[#e5a284]"
                  />
                </div>

                {/* Submit button */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#8a7676] dark:text-[#a89ab8]">
                    ข้อความของเธอจะไม่ถูกเปิดเผยให้ใครเห็น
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
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#c97a5d] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#b5684c] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] sm:w-auto dark:bg-[#e5a284] dark:text-[#1f1829] dark:hover:bg-[#f0b499]"
                  >
                    <span>เล่าให้{character.name}ฟัง</span>
                    <SendPaperPlaneIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Empathetic Comfort Response & Continuous Chat */}
            {step === 'chat' && (
              <div className="animate-fade-up flex flex-col rounded-3xl border border-[#eedfd5] bg-[#fffdf9]/90 shadow-sm backdrop-blur-sm dark:border-[#342e4a] dark:bg-[#211d30]/90">
                {/* Chat Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e2d8] px-4 py-3.5 sm:px-7 sm:py-4 dark:border-[#332c48]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {selectedTopic && (
                      <TopicIcon topicId={selectedTopic.id} className="h-6 w-6 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-display truncate text-sm font-semibold text-[#3b2f2f] sm:text-base dark:text-[#f6efe9]">
                        {selectedTopic ? selectedTopic.title : `คุยกับ${character.name}`}
                      </p>
                      <p className="text-xs text-[#8a7676] dark:text-[#a89ab8]">
                        คุยต่อได้เรื่อยๆ เลยนะ {character.name}อยู่เป็นเพื่อนตรงนี้
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[#e6d5c8] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#6e5c5c] transition-colors hover:bg-[#f7ece4] hover:text-[#3b2f2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#3e3756] dark:text-[#c7bad6] dark:hover:bg-[#2e2842] dark:hover:text-[#f6efe9]"
                  >
                    <ResetLoopIcon className="h-3.5 w-3.5" />
                    <span>เริ่มคุยเรื่องใหม่</span>
                  </button>
                </div>

                {/* Conversation Thread */}
                <div className="max-h-[540px] min-h-[300px] space-y-5 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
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
                        <div className="mb-1 flex items-center gap-2 text-xs text-[#8e7b7b] dark:text-[#a698b8]">
                          {!isUser && (
                            <CharacterAvatarIcon characterId={msgChar.id} className="h-5 w-5" />
                          )}
                          <span>{isUser ? 'เธอ' : msgChar.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{msg.timestamp}</span>
                        </div>

                        {isUser ? (
                          <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-[#fae7da] px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-[#453333] sm:max-w-[82%] sm:text-base dark:bg-[#3d2e42] dark:text-[#f7eef5]">
                            {msg.content}
                          </div>
                        ) : (
                          <div className="max-w-[95%] rounded-2xl rounded-tl-md border border-[#efe1d7] bg-[#fffaf5] px-4 py-4 text-sm leading-relaxed text-[#3b2f2f] sm:max-w-[90%] sm:px-5 sm:text-base dark:border-[#3a3352] dark:bg-[#28233a] dark:text-[#f3ecf8]">
                            <p className="whitespace-pre-line">{msg.content}</p>

                            {msg.gentleStep && (
                              <div className="mt-4 border-t border-[#efe1d7] pt-3.5 dark:border-[#3a3352]">
                                <p className="font-display text-xs font-semibold text-[#b26247] dark:text-[#f2b89a]">
                                  วิธีดูแลใจเล็กๆ ที่ลองทำได้ตอนนี้
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-[#5c4a4a] dark:text-[#d5c8e6]">
                                  {msg.gentleStep}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Typing / Listening indicator */}
                  {isReplying && (
                    <div className="animate-fade-up flex flex-col items-start">
                      <div className="mb-1 flex items-center gap-2 text-xs text-[#8e7b7b] dark:text-[#a698b8]">
                        <CharacterAvatarIcon characterId={character.id} className="h-5 w-5" />
                        <span>{character.name}</span>
                      </div>
                      <div className="inline-flex items-center gap-3 rounded-2xl rounded-tl-md border border-[#efe1d7] bg-[#fffaf5] px-5 py-3.5 text-sm text-[#6e5c5c] dark:border-[#3a3352] dark:bg-[#28233a] dark:text-[#c7bad6]">
                        <span>{character.name}กำลังตั้งใจรับฟังและตอบเธอนะ...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Quick Gentle Replies & Continuous Chat Composer */}
                <div className="border-t border-[#f0e2d8] bg-[#fcf6f0]/70 px-4 py-4 sm:px-7 dark:border-[#332c48] dark:bg-[#1c182a]/70">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {QUICK_CHAT_REPLIES.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isReplying}
                        onClick={() => handleSendChatMessage(prompt)}
                        className="min-h-[40px] rounded-xl border border-[#e8d7cc] bg-[#fffdf9] px-3 py-1.5 text-xs text-[#665353] transition-colors hover:border-[#d9b29d] hover:bg-[#fdf1e8] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c97a5d] dark:border-[#3a3352] dark:bg-[#262137] dark:text-[#d3c6e3] dark:hover:bg-[#322b47]"
                      >
                        {prompt}
                      </button>
                    ))}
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
                      placeholder={`พิมพ์คุยต่อกับ${character.name}ได้เลยนะ...`}
                      className="max-h-32 min-h-[48px] flex-1 resize-none rounded-2xl border border-[#e6d4c8] bg-[#fffdf9] px-4 py-3 text-sm leading-relaxed text-[#3b2f2f] placeholder-[#9e8c8c] focus:border-[#c97a5d] focus:outline-none dark:border-[#3e3656] dark:bg-[#231e33] dark:text-[#f6efe9] dark:placeholder-[#8d80a1] dark:focus:border-[#e5a284]"
                    />
                    <button
                      type="submit"
                      disabled={isReplying || !chatInput.trim()}
                      aria-label="ส่งข้อความ"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#c97a5d] text-white shadow-sm transition-all hover:bg-[#b5684c] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:bg-[#e5a284] dark:text-[#1f1829] dark:hover:bg-[#f0b499]"
                    >
                      <SendPaperPlaneIcon className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Gentle Polite Mental Health Helpline Footer */}
      <footer className="mt-auto border-t border-[#eedfd5]/80 bg-[#fcf5ee]/75 py-4 backdrop-blur-sm dark:border-[#302a45]/80 dark:bg-[#171422]/75">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#786565] sm:flex-row sm:px-6 sm:text-left dark:text-[#b0a2c2]">
          <p className="leading-relaxed">
            หากวันนี้ความรู้สึกหนักเกินกว่าจะแบกไว้ลำพัง มีผู้เชี่ยวชาญพร้อมรับฟังคุณอย่างปลอดภัยและไม่ตัดสิน
          </p>
          <a
            href="tel:1323"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 font-medium whitespace-nowrap text-[#a85c43] transition-colors hover:bg-[#f5e6dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:text-[#f2b89a] dark:hover:bg-[#2a243d]"
          >
            <PhoneCareIcon className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">สายด่วนสุขภาพจิต 1323 · ฟรี ตลอด 24 ชม.</span>
          </a>
        </div>
      </footer>

      {/* Mobile-First Escapable Modals & Persistent Music Player */}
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
        message={character.hugMessages[hugMessageIndex % character.hugMessages.length]}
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
        theme={theme}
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
