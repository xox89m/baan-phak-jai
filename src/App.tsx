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
  WashiTapeStrip,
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
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[#352c26] transition-colors duration-500 dark:text-[#f2e8d8]">
      <AmbientBackground theme={theme} />

      {/* Top Navigation Bar — Mobile-First (360px safe), warm parchment / dark lamp-lit ink */}
      <header className="sticky top-0 z-30 border-b border-[#dfd2be]/85 bg-[#f7f1e5]/88 backdrop-blur-md transition-colors duration-500 dark:border-[#39322b]/85 dark:bg-[#1d1a17]/88">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          {/* Left: Brand wordmark + quick Back Home button when inside a conversation */}
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={handleResetToHome}
              className="font-display min-h-[44px] shrink-0 rounded-xl px-1 text-lg font-bold tracking-tight whitespace-nowrap text-[#a3573d] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] sm:text-xl dark:text-[#e9b392]"
            >
              บ้านพักใจ
            </button>

            {step !== 'select-topic' && (
              <button
                type="button"
                onClick={handleResetToHome}
                aria-label="กลับหน้าแรก"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border border-[#dfd2be] bg-[#fffdf8] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#5a4d43] transition-colors hover:bg-[#f4ebdc] hover:text-[#352c26] dark:border-[#433b33] dark:bg-[#2c2721] dark:text-[#e5dac9] dark:hover:bg-[#373029]"
              >
                <HomeCozyIcon className="h-3.5 w-3.5" />
                <span>หน้าแรก</span>
              </button>
            )}
          </div>

          {/* Center: Clean single-line navigation links on desktop */}
          <nav
            aria-label="ทางลัดดูแลใจ"
            className="hidden items-center gap-5 text-sm font-medium text-[#6b5d52] lg:flex dark:text-[#beb1a0]"
          >
            <button
              type="button"
              onClick={() => setIsCharacterModalOpen(true)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a3573d] hover:underline hover:underline-offset-4 dark:hover:text-[#e9b392]"
            >
              เปลี่ยนเพื่อนรับฟัง
            </button>
            <button
              type="button"
              onClick={handleOpenHug}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a3573d] hover:underline hover:underline-offset-4 dark:hover:text-[#e9b392]"
            >
              ขอกอดปลอบ
            </button>
            <button
              type="button"
              onClick={() => setIsBreathingOpen(true)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a3573d] hover:underline hover:underline-offset-4 dark:hover:text-[#e9b392]"
            >
              ฝึกหายใจ
            </button>
            <button
              type="button"
              onClick={handleOpenCard}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#a3573d] hover:underline hover:underline-offset-4 dark:hover:text-[#e9b392]"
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
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] sm:px-3.5 sm:text-sm ${
                isAnyMusicActive
                  ? 'border-[#c5d4be] bg-[#ebf2e6] text-[#455c42] dark:border-[#4b5b49] dark:bg-[#2a3329] dark:text-[#cde0c9]'
                  : 'border-[#dfd2be] bg-[#fffdf8] text-[#4e4138] hover:bg-[#f4ebdc] dark:border-[#433b33] dark:bg-[#2c2721] dark:text-[#ece2d2] dark:hover:bg-[#373029]'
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
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#dfd2be] bg-[#fffdf8] px-3 py-2 text-xs font-medium whitespace-nowrap text-[#4e4138] shadow-xs transition-colors hover:bg-[#f4ebdc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] sm:px-3.5 sm:text-sm dark:border-[#433b33] dark:bg-[#2c2721] dark:text-[#ece2d2] dark:hover:bg-[#373029]"
            >
              {theme === 'daylight' ? (
                <>
                  <NightMoonIcon className="h-4 w-4 shrink-0 text-[#7d6d96]" />
                  <span className="hidden xs:inline sm:inline">กลางคืน</span>
                </>
              ) : (
                <>
                  <DaySunIcon className="h-4 w-4 shrink-0 text-[#f1c283]" />
                  <span className="hidden xs:inline sm:inline">กลางวัน</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-3.5 py-6 sm:px-6 sm:py-10 ${
          isAnyMusicActive && !isMusicOpen ? 'pb-24' : ''
        }`}
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-9">
          {/* Left Sanctuary Column: Interactive Storybook Companion + Switcher + Care Tools */}
          <aside className="lg:sticky lg:top-22 lg:col-span-5">
            <div className="paper-sheet relative rounded-3xl border border-[#dfd2be] bg-[#fffdf8]/95 p-5 sm:p-6 dark:border-[#3e362f] dark:bg-[#28231e]/95">
              {/* Subtle decorative washi tape accent */}
              <div
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 -rotate-1"
                aria-hidden="true"
              >
                <WashiTapeStrip tone="sage" className="h-6 w-24 opacity-85" />
              </div>

              {/* Top quick companion switcher button */}
              <div className="mb-2 flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-medium text-[#7c6d60] dark:text-[#a89b8b]">
                  เพื่อนรับฟังของคุณ
                </span>
                <button
                  type="button"
                  onClick={() => setIsCharacterModalOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#a3573d] transition-colors hover:bg-[#f4e8dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:text-[#e9b392] dark:hover:bg-[#362f28]"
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
                  isThinking={isReplying}
                  size="md"
                  interactive
                  onPet={handlePetHead}
                  petReply={petReply}
                />

                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#a85c42] dark:text-[#e4a27e]">
                  <SparkleHeartIcon className="h-3.5 w-3.5" />
                  <span>แตะที่หัวเพื่อลูบปลอบ</span>
                </p>

                <p className="font-display mt-2 text-lg font-semibold text-[#352c26] dark:text-[#f2e8d8]">
                  {character.name} · {character.speciesLabel}
                </p>
                <p className="mt-0.5 text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                  {getEmotionLabel(emotion, character.name)}
                </p>
              </div>

              {/* Compact 4-Character Quick Switcher Strip */}
              <div
                role="group"
                aria-label="เลือกตัวละครอย่างรวดเร็ว"
                className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl border border-[#ebe0cf] bg-[#f4ebdc] p-1.5 dark:border-[#383029] dark:bg-[#1f1b17]"
              >
                {CHARACTER_PROFILES.map((item) => {
                  const active = item.id === character.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCharacter(item.id)}
                      aria-pressed={active}
                      className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b56549] ${
                        active
                          ? 'bg-[#fffdf8] text-[#a3573d] shadow-xs dark:bg-[#342d26] dark:text-[#e9b392]'
                          : 'text-[#6b5d52] hover:text-[#352c26] dark:text-[#b5a796] dark:hover:text-[#f2e8d8]'
                      }`}
                    >
                      <CharacterAvatarIcon characterId={item.id} className="h-7 w-7" />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle paper hairline divider */}
              <div className="my-5 h-px w-full bg-[#ebe0cf] dark:bg-[#3a322b]" />

              {/* 3 Care Tools */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#7c6d60] dark:text-[#a89b8b]">
                  มุมดูแลใจเล็กๆ ใช้ได้ทุกเวลา
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#e7cbb6] bg-[#f9ece1] px-4 py-2.5 text-sm font-medium text-[#7f432e] transition-all hover:bg-[#f4e0cf] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] lg:justify-start dark:border-[#553f34] dark:bg-[#382b24] dark:text-[#f4c8af] dark:hover:bg-[#44342b]"
                  >
                    <HugArmsIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">ขอกอดปลอบหน่อย</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsBreathingOpen(true)}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#cedac6] bg-[#eef3ea] px-4 py-2.5 text-sm font-medium text-[#465d43] transition-all hover:bg-[#e3ecdc] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b8667] lg:justify-start dark:border-[#3d4a3d] dark:bg-[#262e26] dark:text-[#c7dbc4] dark:hover:bg-[#303a30]"
                  >
                    <BreatheWaveIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">หายใจลึกๆ ด้วยกัน</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCard}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#e4d3b1] bg-[#faf3e0] px-4 py-2.5 text-sm font-medium text-[#76562b] transition-all hover:bg-[#f4e9cb] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] lg:justify-start dark:border-[#524633] dark:bg-[#342d22] dark:text-[#edd09c] dark:hover:bg-[#403729]"
                  >
                    <LoveLetterIcon className="h-5 w-5" />
                    <span className="whitespace-nowrap">รับการ์ดกำลังใจวันนี้</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Conversation Journal Column */}
          <section className="lg:col-span-7">
            {/* STEP 1: Welcome & 6 Situation Cards */}
            {step === 'select-topic' && (
              <div className="paper-sheet animate-fade-up rounded-3xl border border-[#dfd2be] bg-[#fffdf8]/95 p-5 sm:p-8 dark:border-[#3e362f] dark:bg-[#28231e]/95">
                <div className="max-w-prose">
                  <p className="text-xs font-medium tracking-wide text-[#a3573d] dark:text-[#e4a27e]">
                    พื้นที่ปลอดภัยสำหรับความรู้สึกของเธอ
                  </p>
                  <h1 className="font-display mt-2 text-2xl leading-[1.45] font-semibold text-balance text-[#352c26] sm:text-[28px] dark:text-[#f2e8d8]">
                    {character.greetingLine}
                  </h1>
                  <p className="mt-3 text-[15px] leading-[1.85] text-[#5e5147] sm:text-base dark:text-[#cfc2b1]">
                    วางเรื่องหนักใจลงตรงนี้ก่อนได้เลยนะ ไม่ต้องฝืนยิ้ม ไม่ต้องรีบเข้มแข็ง
                    ลองเลือกเรื่องที่ใกล้เคียงกับใจเธอตอนนี้ แล้ว{character.name}จะค่อยๆ นั่งฟังเธอเอง
                  </p>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {TOPIC_OPTIONS.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleSelectTopic(topic)}
                      className="group flex min-h-[92px] flex-col items-start justify-center rounded-2xl border border-[#e6dac8] bg-[#faf4e8] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfa98e] hover:bg-[#f5ebdc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#3e362f] dark:bg-[#2f2923] dark:hover:border-[#5d4e42] dark:hover:bg-[#38312a]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#ebe0cf] bg-[#fffdf8] shadow-xs transition-transform duration-200 group-hover:scale-105 dark:border-[#443b33] dark:bg-[#221e1a]">
                          <TopicIcon topicId={topic.id} className="h-6 w-6" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-base leading-snug font-semibold text-[#352c26] dark:text-[#f2e8d8]">
                            {topic.title}
                          </p>
                          <p className="mt-1 text-xs leading-[1.7] text-[#6b5d52] dark:text-[#beb1a0]">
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
              <div className="paper-sheet animate-fade-up rounded-3xl border border-[#dfd2be] bg-[#fffdf8]/95 p-5 sm:p-8 dark:border-[#3e362f] dark:bg-[#28231e]/95">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe0cf] pb-4 dark:border-[#3a322b]">
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-[#6b5d52] transition-colors hover:bg-[#f4ebdc] hover:text-[#352c26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:text-[#beb1a0] dark:hover:bg-[#352e27] dark:hover:text-[#f2e8d8]"
                  >
                    <ArrowBackIcon className="h-4 w-4" />
                    <span>กลับหน้าแรก</span>
                  </button>

                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#7c6d60] dark:text-[#b5a796]">
                    <TopicIcon topicId={selectedTopic.id} className="h-5 w-5" />
                    <span>{selectedTopic.title}</span>
                  </span>
                </div>

                <div className="mt-5 max-w-prose">
                  <h2 className="font-display text-xl leading-[1.6] font-semibold text-balance text-[#352c26] sm:text-2xl dark:text-[#f2e8d8]">
                    “{personalizeName(selectedTopic.followUpQuestion, character.name)}”
                  </h2>
                </div>

                {/* Sub-feelings multi-select */}
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium text-[#6b5d52] dark:text-[#beb1a0]">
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
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-left text-[15px] leading-snug transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] ${
                            isSelected
                              ? 'border-[#d38d6f] bg-[#f8e7da] font-medium text-[#7a3f2b] shadow-xs dark:border-[#e4a27e] dark:bg-[#3a2d26] dark:text-[#f8cfb7]'
                              : 'border-[#e4d7c4] bg-[#faf4e8] text-[#4c4037] hover:border-[#cfa98e] hover:bg-[#f4eadd] dark:border-[#3e362f] dark:bg-[#2f2923] dark:text-[#dfd3c2] dark:hover:bg-[#38312a]'
                          }`}
                        >
                          {isSelected && <CheckMarkIcon className="h-4 w-4 shrink-0" />}
                          <span>{feeling}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Free-form journal textarea */}
                <div className="mt-6">
                  <label
                    htmlFor="feeling-note"
                    className="block text-sm font-medium text-[#4f4239] dark:text-[#dfd3c2]"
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
                    className="mt-2 w-full resize-none rounded-2xl border border-[#dfd2be] bg-[#faf4e8] p-4 text-[15px] leading-[1.85] text-[#352c26] placeholder-[#958678] transition-colors focus:border-[#b56549] focus:bg-[#fffdf8] focus:outline-none sm:text-base dark:border-[#433b33] dark:bg-[#201c18] dark:text-[#f2e8d8] dark:placeholder-[#8c7f70] dark:focus:border-[#e4a27e]"
                  />
                </div>

                {/* Submit button */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#7c6d60] dark:text-[#a89b8b]">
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
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#b56549] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#9f553c] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] sm:w-auto dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
                  >
                    <span>เล่าให้{character.name}ฟัง</span>
                    <SendPaperPlaneIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Empathetic Comfort Response & Continuous Journal Chat */}
            {step === 'chat' && (
              <div className="paper-sheet animate-fade-up flex flex-col overflow-hidden rounded-3xl border border-[#dfd2be] bg-[#fffdf8]/95 dark:border-[#3e362f] dark:bg-[#28231e]/95">
                {/* Chat Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe0cf] px-4 py-3.5 sm:px-7 sm:py-4 dark:border-[#3a322b]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {selectedTopic && (
                      <TopicIcon topicId={selectedTopic.id} className="h-6 w-6 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-display truncate text-sm font-semibold text-[#352c26] sm:text-base dark:text-[#f2e8d8]">
                        {selectedTopic ? selectedTopic.title : `คุยกับ${character.name}`}
                      </p>
                      <p className="text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                        คุยต่อได้เรื่อยๆ เลยนะ {character.name}อยู่เป็นเพื่อนตรงนี้
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[#dfd2be] bg-[#f9f3e8] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#5a4d43] transition-colors hover:bg-[#f2e6d6] hover:text-[#352c26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#433b33] dark:bg-[#312b25] dark:text-[#e5dac9] dark:hover:bg-[#3c342d]"
                  >
                    <ResetLoopIcon className="h-3.5 w-3.5" />
                    <span>เริ่มคุยเรื่องใหม่</span>
                  </button>
                </div>

                {/* Conversation Thread */}
                <div className="max-h-[560px] min-h-[320px] space-y-6 overflow-y-auto px-4 py-6 sm:px-7 sm:py-7">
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
                        <div className="mb-1.5 flex items-center gap-2 text-xs text-[#7c6d60] dark:text-[#a89b8b]">
                          {!isUser && (
                            <CharacterAvatarIcon characterId={msgChar.id} className="h-5 w-5" />
                          )}
                          <span className="font-medium">{isUser ? 'เธอ' : msgChar.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{msg.timestamp}</span>
                        </div>

                        {isUser ? (
                          <div className="max-w-[88%] rounded-2xl rounded-tr-md border border-[#e7cbb6] bg-[#f6e4d5] px-4 py-3.5 text-[15px] leading-[1.85] whitespace-pre-line text-[#3a2f28] sm:max-w-[80%] sm:px-5 sm:text-base dark:border-[#524036] dark:bg-[#3b2e27] dark:text-[#f4eadc]">
                            {msg.content}
                          </div>
                        ) : (
                          <div className="journal-ruled-paper max-w-[96%] rounded-2xl rounded-tl-md border border-[#dfd2be] bg-[#faf5ea] px-5 py-4.5 text-[15px] leading-[1.85] text-[#352c26] sm:max-w-[92%] sm:px-6 sm:py-5 sm:text-base dark:border-[#40372f] dark:bg-[#231f1b] dark:text-[#f2e8d8]">
                            <p className="max-w-prose whitespace-pre-line">{msg.content}</p>

                            {msg.gentleStep && (
                              <div className="mt-4.5 border-t border-dashed border-[#d9c8b0] pt-4 dark:border-[#463d34]">
                                <div className="rounded-xl bg-[#fffdf8]/90 px-4 py-3 dark:bg-[#2d2721]/90">
                                  <p className="font-display text-xs font-semibold text-[#a3573d] dark:text-[#e9b392]">
                                    วิธีดูแลใจเล็กๆ ที่ลองทำได้ตอนนี้
                                  </p>
                                  <p className="mt-1.5 max-w-prose text-[15px] leading-[1.85] text-[#55483f] dark:text-[#dfd3c2]">
                                    {msg.gentleStep}
                                  </p>
                                </div>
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
                      <div className="mb-1.5 flex items-center gap-2 text-xs text-[#7c6d60] dark:text-[#a89b8b]">
                        <CharacterAvatarIcon characterId={character.id} className="h-5 w-5" />
                        <span className="font-medium">{character.name}</span>
                      </div>
                      <div className="inline-flex items-center gap-3 rounded-2xl rounded-tl-md border border-[#dfd2be] bg-[#faf5ea] px-5 py-3.5 text-sm leading-relaxed text-[#6b5d52] dark:border-[#40372f] dark:bg-[#231f1b] dark:text-[#beb1a0]">
                        <span>{character.name}กำลังตั้งใจรับฟังและค่อยๆ เรียบเรียงคำตอบให้เธอนะ...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Quick Gentle Replies & Continuous Chat Composer */}
                <div className="border-t border-[#ebe0cf] bg-[#f7f0e3]/85 px-4 py-4 sm:px-7 dark:border-[#3a322b] dark:bg-[#201c18]/85">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {QUICK_CHAT_REPLIES.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isReplying}
                        onClick={() => handleSendChatMessage(prompt)}
                        className="min-h-[40px] rounded-xl border border-[#dfd2be] bg-[#fffdf8] px-3 py-1.5 text-xs text-[#594c42] transition-colors hover:border-[#cfa98e] hover:bg-[#f8ede1] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b56549] dark:border-[#413931] dark:bg-[#2c2721] dark:text-[#dfd3c2] dark:hover:bg-[#38312a]"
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
                      className="max-h-32 min-h-[48px] flex-1 resize-none rounded-2xl border border-[#dfd2be] bg-[#fffdf8] px-4 py-3 text-[15px] leading-[1.75] text-[#352c26] placeholder-[#958678] focus:border-[#b56549] focus:outline-none dark:border-[#433b33] dark:bg-[#28231e] dark:text-[#f2e8d8] dark:placeholder-[#8c7f70] dark:focus:border-[#e4a27e]"
                    />
                    <button
                      type="submit"
                      disabled={isReplying || !chatInput.trim()}
                      aria-label="ส่งข้อความ"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#b56549] text-white shadow-sm transition-all hover:bg-[#9f553c] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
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
      <footer className="mt-auto border-t border-[#dfd2be]/85 bg-[#f4ebdc]/80 py-4 backdrop-blur-sm dark:border-[#39322b]/85 dark:bg-[#1a1714]/85">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#6b5d52] sm:flex-row sm:px-6 sm:text-left dark:text-[#beb1a0]">
          <p className="leading-[1.75]">
            หากวันนี้ความรู้สึกหนักเกินกว่าจะแบกไว้ลำพัง มีผู้เชี่ยวชาญพร้อมรับฟังคุณอย่างปลอดภัยและไม่ตัดสิน
          </p>
          <a
            href="tel:1323"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 font-medium whitespace-nowrap text-[#a3573d] transition-colors hover:bg-[#ebdecb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:text-[#e9b392] dark:hover:bg-[#2d2721]"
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
