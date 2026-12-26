import type { User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BreathingModal } from './components/BreathingModal';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { CompanionMascot } from './components/CompanionMascot';
import { CompanionStage } from './components/CompanionStage';
import {
  BrandCloudSealIcon,
  BreatheWaveIcon,
  CharacterAvatarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseXIcon,
  CloudSyncIcon,
  CompanionSwitchIcon,
  DaySunIcon,
  GlassSurfaceIcon,
  GoogleGIcon,
  HugArmsIcon,
  LogOutIcon,
  LoveLetterIcon,
  MemoryBookIcon,
  MusicNoteIcon,
  NightMoonIcon,
  PaletteLightIcon,
  PhoneCareIcon,
  ResetLoopIcon,
  SendPaperPlaneIcon,
  SpinnerRingIcon,
  UserProfileIcon,
  VolumeOnIcon,
} from './components/CustomIcons';
import { EncouragementCardModal } from './components/EncouragementCardModal';
import { HugOverlay } from './components/HugOverlay';
import { LiquidGlassFilters } from './components/LiquidGlassFilters';
import { LivingThemeBackdrop } from './components/LivingThemeBackdrop';
import { MemoryModal } from './components/MemoryModal';
import { MusicPlayerShell } from './components/MusicPlayerShell';
import { SanctuaryHero } from './components/SanctuaryHero';
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { WelcomeProfileModal } from './components/WelcomeProfileModal';
import {
  buildWelcomeChatMessage,
  CHARACTER_PROFILES,
  CHAT_STARTER_CHIPS,
  getCharacterProfile,
  getEmotionLabel,
  getUserCallName,
  personalizeName,
  pickFallbackCard,
  pickFallbackComfort,
  TOPIC_OPTIONS,
} from './data/comfortContent';
import {
  applyThemeToDocument,
  ATMOSPHERE_PALETTES,
  DEFAULT_THEME_CONFIG,
  loadSavedThemeConfig,
  THEME_CONFIG_STORAGE_KEY,
} from './data/themes';
import {
  consumeGoogleRedirectResult,
  mapAuthErrorToThai,
  signInWithGoogle,
  signOutAccount,
  subscribeToAuth,
} from './lib/firebase';
import {
  addCloudMemory,
  appendCloudMessage,
  clearAllCloudMemories,
  clearAllCloudMessages,
  clearGuestMemories,
  clearGuestMessages,
  deleteCloudMemory,
  filterNewUniqueMemories,
  loadGuestMemories,
  loadGuestMessages,
  loadGuestSummary,
  saveGuestMemories,
  saveGuestMessages,
  saveGuestSummary,
  syncAndMigrateUserOnLogin,
  updateCloudUserFields,
} from './lib/firestoreStore';
import type {
  AmbientPreset,
  AtmosphereId,
  CharacterId,
  ChatMessage,
  EncouragementCard,
  NewMemoryDraft,
  NongMekEmotion,
  SurfaceStyle,
  ThemeConfig,
  ThemeMode,
  TopicId,
  UserMemory,
  UserProfile,
} from './types';
import { ambientAudio } from './utils/ambientAudio';
import { characterAudio } from './utils/characterAudio';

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

function mergeCloudThemeConfig(
  base: ThemeConfig,
  cloud?: Partial<ThemeConfig>
): ThemeConfig {
  if (!cloud) return base;
  const validAtmos: AtmosphereId[] = ['warm', 'minimal', 'starry', 'sea', 'ocean', 'nature'];
  const validSurfaces: SurfaceStyle[] = ['glass', 'paper', 'minimal'];
  return {
    atmosphere:
      typeof cloud.atmosphere === 'string' && validAtmos.includes(cloud.atmosphere as AtmosphereId)
        ? (cloud.atmosphere as AtmosphereId)
        : base.atmosphere,
    surface:
      typeof cloud.surface === 'string' && validSurfaces.includes(cloud.surface as SurfaceStyle)
        ? (cloud.surface as SurfaceStyle)
        : base.surface,
    customAccent:
      typeof cloud.customAccent === 'string' || cloud.customAccent === null
        ? cloud.customAccent
        : base.customAccent,
    glassBlur:
      typeof cloud.glassBlur === 'number' && Number.isFinite(cloud.glassBlur)
        ? Math.max(4, Math.min(36, cloud.glassBlur))
        : base.glassBlur,
    glassOpacity:
      typeof cloud.glassOpacity === 'number' && Number.isFinite(cloud.glassOpacity)
        ? Math.max(0.35, Math.min(0.96, cloud.glassOpacity))
        : base.glassOpacity,
    lightIntensity:
      typeof cloud.lightIntensity === 'number' && Number.isFinite(cloud.lightIntensity)
        ? Math.max(0, Math.min(100, cloud.lightIntensity))
        : base.lightIntensity,
    fontSize: cloud.fontSize === 'large' ? 'large' : DEFAULT_THEME_CONFIG.fontSize,
  };
}

export default function App() {
  // Editorial WebGL 2 Liquid Ripple Cover + Featured Song Trigger
  const [showHero, setShowHero] = useState(true);
  const [featuredPlayTrigger, setFeaturedPlayTrigger] = useState(0);

  // Full 6-Atmosphere + Liquid Glass/Paper/Minimal Theme Studio State
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(loadSavedThemeConfig);
  const lastLightAtmoRef = useRef<AtmosphereId>('warm');
  const lastDarkAtmoRef = useRef<AtmosphereId>('starry');
  const activePalette = ATMOSPHERE_PALETTES[themeConfig.atmosphere];
  const cardThemeMode: ThemeMode = activePalette.isDark ? 'twilight' : 'daylight';

  // Companion character state
  const [characterId, setCharacterId] = useState<CharacterId>(loadSavedCharacter);
  const character = getCharacterProfile(characterId);

  // User profile (gender style + optional nickname)
  const [userProfile, setUserProfile] = useState<UserProfile>(loadSavedUserProfile);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(
    () => !loadSavedUserProfile().completed
  );
  const userCallName = getUserCallName(userProfile);

  // Firebase Authentication & Cloud Firestore sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const isHydratingCloudRef = useRef(false);
  const themeSyncTimerRef = useRef<number | null>(null);

  // Long-Term Memories & Session Summary (Cloud when signed in, localStorage when Guest)
  const [memories, setMemories] = useState<UserMemory[]>(loadGuestMemories);
  const [lastSummary, setLastSummary] = useState<string>(loadGuestSummary);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);

  // Chat-First Conversation State
  const [activeTopicId, setActiveTopicId] = useState<TopicId>('custom');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = loadGuestMessages();
    if (saved.length > 0) return saved;
    return [
      buildWelcomeChatMessage(
        loadSavedCharacter(),
        loadSavedUserProfile(),
        loadGuestMemories(),
        loadGuestSummary()
      ),
    ];
  });
  const [chatInput, setChatInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  // Mobile collapsible companion stage state
  const [isMobileStageExpanded, setIsMobileStageExpanded] = useState(false);

  // Latest state refs for async Auth / Cloud sync callbacks
  const userProfileRef = useRef(userProfile);
  const characterIdRef = useRef(characterId);
  const themeConfigRef = useRef(themeConfig);
  const messagesRef = useRef(messages);
  const memoriesRef = useRef(memories);
  const lastSummaryRef = useRef(lastSummary);
  userProfileRef.current = userProfile;
  characterIdRef.current = characterId;
  themeConfigRef.current = themeConfig;
  messagesRef.current = messages;
  memoriesRef.current = memories;
  lastSummaryRef.current = lastSummary;

  // Independent companion activity SFX toggle
  const [charSfxEnabled, setCharSfxEnabled] = useState<boolean>(() => characterAudio.isEnabled());

  // Audio & Music player state
  const [audioPreset, setAudioPreset] = useState<AmbientPreset>('off');
  const [audioVolume, setAudioVolume] = useState<number>(0.65);
  const [hasActiveYoutube, setHasActiveYoutube] = useState(false);
  const [isMusicOpen, setIsMusicOpen] = useState(false);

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
  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Apply theme CSS variables & dark class + persist to localStorage (+ debounced Cloud sync)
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

    if (authUser && !isHydratingCloudRef.current) {
      if (themeSyncTimerRef.current) {
        window.clearTimeout(themeSyncTimerRef.current);
      }
      const uid = authUser.uid;
      themeSyncTimerRef.current = window.setTimeout(() => {
        updateCloudUserFields(uid, { themeConfig }).catch(() => {
          // keep local copy if offline
        });
      }, 700);
    }
  }, [themeConfig, authUser]);

  // Persist selected character locally
  useEffect(() => {
    try {
      window.localStorage.setItem(CHARACTER_STORAGE_KEY, characterId);
    } catch {
      // ignore
    }
  }, [characterId]);

  // Persist Guest messages, memories, and summary locally when signed out
  useEffect(() => {
    if (!authUser) {
      saveGuestMessages(messages);
    }
  }, [messages, authUser]);

  useEffect(() => {
    if (!authUser) {
      saveGuestMemories(memories);
    }
  }, [memories, authUser]);

  useEffect(() => {
    if (!authUser) {
      saveGuestSummary(lastSummary);
    }
  }, [lastSummary, authUser]);

  // Subscribe to Firebase Auth & hydrate/migrate Cloud Firestore data automatically
  useEffect(() => {
    let active = true;
    consumeGoogleRedirectResult().catch(() => {});

    const unsubscribe = subscribeToAuth(async (user) => {
      if (!active) return;

      if (!user) {
        setAuthUser(null);
        setIsAccountMenuOpen(false);
        return;
      }

      setAuthUser(user);
      setAvatarLoadError(false);
      setAuthError(null);
      setIsCloudSyncing(true);
      isHydratingCloudRef.current = true;

      try {
        const snapshot = await syncAndMigrateUserOnLogin({
          user,
          localProfile: userProfileRef.current,
          localCompanionId: characterIdRef.current,
          localThemeConfig: themeConfigRef.current,
          guestMessages: messagesRef.current,
          guestMemories: memoriesRef.current,
          guestSummary: lastSummaryRef.current,
        });

        if (!active) return;

        setUserProfile(snapshot.profile);
        try {
          window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(snapshot.profile));
        } catch {
          // ignore
        }

        setCharacterId(snapshot.companionId);
        setMemories(snapshot.memories);
        setLastSummary(snapshot.lastSummary);

        if (snapshot.themeConfig) {
          setThemeConfig((prev) => mergeCloudThemeConfig(prev, snapshot.themeConfig));
        }

        if (snapshot.messages.length > 0) {
          setMessages(snapshot.messages);
        } else {
          setMessages([
            buildWelcomeChatMessage(
              snapshot.companionId,
              snapshot.profile,
              snapshot.memories,
              snapshot.lastSummary
            ),
          ]);
        }

        // If returning cloud user already completed setup, don't block them with Welcome modal
        if (!snapshot.isNewCloudUser) {
          setIsProfileModalOpen(false);
        }
      } catch (err) {
        console.error('Failed to sync Cloud Firestore on login:', err);
        if (active) {
          setAuthError('เข้าสู่ระบบสำเร็จแล้ว แต่เชื่อมต่อฐานข้อมูลคลาวด์ไม่สำเร็จชั่วคราว กรุณาลองรีเฟรชอีกครั้งนะครับ');
        }
      } finally {
        if (active) {
          setIsCloudSyncing(false);
          window.setTimeout(() => {
            isHydratingCloudRef.current = false;
          }, 250);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    if (!isAccountMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isAccountMenuOpen]);

  // Clean up audio and timers on unmount
  useEffect(() => {
    return () => {
      if (petTimerRef.current) window.clearTimeout(petTimerRef.current);
      if (themeSyncTimerRef.current) window.clearTimeout(themeSyncTimerRef.current);
      ambientAudio.dispose();
    };
  }, []);

  // Auto-scroll chat to newest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isReplying]);

  const handleGoogleSignIn = useCallback(async () => {
    if (isAuthLoading) return;
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(mapAuthErrorToThai(error));
    } finally {
      setIsAuthLoading(false);
    }
  }, [isAuthLoading]);

  const handleSignOut = useCallback(async () => {
    setIsAccountMenuOpen(false);
    setAuthError(null);
    try {
      await signOutAccount();
      const guestMsgs = loadGuestMessages();
      const guestMems = loadGuestMemories();
      const guestSum = loadGuestSummary();
      setMemories(guestMems);
      setLastSummary(guestSum);
      setMessages(
        guestMsgs.length > 0
          ? guestMsgs
          : [buildWelcomeChatMessage(characterIdRef.current, userProfileRef.current, guestMems, guestSum)]
      );
      setEmotion('greeting');
    } catch {
      setAuthError('ออกจากระบบไม่สำเร็จชั่วคราว กรุณาลองอีกครั้งนะครับ');
    }
  }, []);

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
      setEmotion('listening');
    }
    if (authUser) {
      updateCloudUserFields(authUser.uid, { companionId: nextId }).catch(() => {});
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
      // ignore
    }

    if (authUser) {
      updateCloudUserFields(authUser.uid, {
        gender: normalized.gender,
        nickname: normalized.nickname,
      }).catch(() => {});
    }

    // Refresh initial welcome greeting if user hasn't sent a message yet
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [buildWelcomeChatMessage(characterId, normalized, memoriesRef.current, lastSummaryRef.current)];
      }
      return prev;
    });
  };

  const handleSkipUserProfile = () => {
    const skipped: UserProfile = { ...userProfile, completed: true };
    setUserProfile(skipped);
    setIsProfileModalOpen(false);
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(skipped));
    } catch {
      // ignore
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

  // Start a fresh conversation view while preserving long-term memories
  const handleStartFreshChat = () => {
    setActiveTopicId('custom');
    setChatInput('');
    setEmotion('greeting');
    const welcome = buildWelcomeChatMessage(characterId, userProfile, memories, lastSummary);
    setMessages([welcome]);
    if (!authUser) {
      saveGuestMessages([welcome]);
    }
    chatInputRef.current?.focus();
  };

  // Memory Book Actions (Cloud Firestore or Guest localStorage)
  const handleAddMemory = async (draft: NewMemoryDraft) => {
    const unique = filterNewUniqueMemories(memoriesRef.current, [draft]);
    if (unique.length === 0) return;

    const item = unique[0];
    if (authUser) {
      const created = await addCloudMemory(authUser.uid, item);
      if (created) {
        setMemories((prev) => [created, ...prev]);
      }
    } else {
      const now = Date.now();
      const created: UserMemory = {
        id: `guest-mem-${now}-${Math.random().toString(36).slice(2, 6)}`,
        fact: item.fact,
        category: item.category,
        importance: item.importance,
        createdAt: now,
        updatedAt: now,
      };
      setMemories((prev) => [created, ...prev]);
    }
  };

  const handleDeleteMemory = async (memoryId: string) => {
    if (authUser) {
      await deleteCloudMemory(authUser.uid, memoryId);
    }
    setMemories((prev) => prev.filter((m) => m.id !== memoryId));
  };

  const handleClearChat = async () => {
    if (authUser) {
      await clearAllCloudMessages(authUser.uid);
    } else {
      clearGuestMessages();
      saveGuestSummary('');
    }
    setLastSummary('');
    setActiveTopicId('custom');
    setEmotion('greeting');
    const freshWelcome = buildWelcomeChatMessage(characterId, userProfile, memoriesRef.current, '');
    setMessages([freshWelcome]);
  };

  const handleClearMemories = async () => {
    if (authUser) {
      await clearAllCloudMemories(authUser.uid);
    } else {
      clearGuestMemories();
    }
    setMemories([]);
  };

  // Core Chat Request with Long-Term AI Memory Injection & Auto-Save
  const handleSendChatMessage = async (overrideText?: string, starterTopicId?: TopicId) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || isReplying) return;

    const effectiveTopicId: TopicId = starterTopicId ?? activeTopicId;
    if (starterTopicId) {
      setActiveTopicId(starterTopicId);
    }
    const activeTopicOption =
      TOPIC_OPTIONS.find((t) => t.id === effectiveTopicId) ??
      TOPIC_OPTIONS.find((t) => t.id === 'custom') ??
      TOPIC_OPTIONS[0];

    const nowMs = Date.now();
    const userMsg: ChatMessage = {
      id: `user-${nowMs}`,
      role: 'user',
      content: text,
      topic: effectiveTopicId,
      timestamp: formatTimeNow(),
      createdAtMs: nowMs,
    };

    const historySnapshot = messagesRef.current.filter((m) => !m.id.startsWith('welcome-')).slice(-12);
    const assistantTurnCount = historySnapshot.filter((m) => m.role === 'assistant').length;

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setChatInput('');

    // Append user message to Cloud Firestore asynchronously when logged in
    if (authUser) {
      appendCloudMessage(authUser.uid, userMsg).catch(() => {});
    }

    setIsReplying(true);
    setEmotion('listening');

    const activeProfile = getCharacterProfile(characterId);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const memoriesPayload = memoriesRef.current.slice(0, 20).map((m) => ({
        fact: m.fact,
        category: m.category,
        importance: m.importance,
      }));

      const response = await fetch('/api/comfort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          characterId: activeProfile.id,
          characterName: activeProfile.name,
          topicId: effectiveTopicId,
          topicLabel: activeTopicOption.title,
          userMessage: text,
          history: historySnapshot.map((m) => ({ role: m.role, content: m.content })),
          isInitial: assistantTurnCount === 0,
          userGender: userProfile.gender,
          userNickname: userProfile.nickname,
          userMemories: memoriesPayload,
          lastSummary: lastSummaryRef.current,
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
        newMemories?: NewMemoryDraft[];
        sessionSummary?: string;
      };

      if (!data.reply) {
        throw new Error('Empty reply');
      }

      // Deduplicate & persist newly extracted long-term memories
      const incomingDrafts = Array.isArray(data.newMemories) ? data.newMemories : [];
      const uniqueDrafts = filterNewUniqueMemories(memoriesRef.current, incomingDrafts);
      const savedFactLabels: string[] = [];

      if (uniqueDrafts.length > 0) {
        const addedItems: UserMemory[] = [];
        for (const draft of uniqueDrafts) {
          if (authUser) {
            try {
              const saved = await addCloudMemory(authUser.uid, draft);
              if (saved) {
                addedItems.push(saved);
                savedFactLabels.push(saved.fact);
              }
            } catch {
              // ignore individual memory write failure
            }
          } else {
            const memNow = Date.now();
            const localMem: UserMemory = {
              id: `guest-mem-${memNow}-${Math.random().toString(36).slice(2, 6)}`,
              fact: draft.fact,
              category: draft.category,
              importance: draft.importance,
              createdAt: memNow,
              updatedAt: memNow,
            };
            addedItems.push(localMem);
            savedFactLabels.push(localMem.fact);
          }
        }
        if (addedItems.length > 0) {
          setMemories((prev) => [...addedItems, ...prev]);
        }
      }

      // Update rolling sessionSummary
      const nextSummary =
        typeof data.sessionSummary === 'string' ? data.sessionSummary.trim().slice(0, 180) : '';
      if (nextSummary) {
        setLastSummary(nextSummary);
        if (authUser) {
          updateCloudUserFields(authUser.uid, { lastSummary: nextSummary }).catch(() => {});
        }
      }

      const nextEmotion: NongMekEmotion = data.emotion ?? 'empathy';
      setEmotion(nextEmotion);

      const replyNow = Date.now();
      const assistantMsg: ChatMessage = {
        id: `assistant-${replyNow}`,
        role: 'assistant',
        content: data.reply,
        gentleStep: data.gentleStep?.trim() ? data.gentleStep.trim() : undefined,
        emotion: nextEmotion,
        characterId: activeProfile.id,
        topic: effectiveTopicId,
        rememberedFacts: savedFactLabels.length > 0 ? savedFactLabels : undefined,
        timestamp: formatTimeNow(),
        createdAtMs: replyNow,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (authUser) {
        appendCloudMessage(authUser.uid, assistantMsg).catch(() => {});
      }
    } catch {
      const fallback = pickFallbackComfort(
        effectiveTopicId,
        assistantTurnCount,
        activeProfile.id,
        userProfile,
        text
      );
      setEmotion(fallback.emotion);

      const replyNow = Date.now();
      const fallbackMsg: ChatMessage = {
        id: `assistant-${replyNow}`,
        role: 'assistant',
        content: fallback.reply,
        gentleStep: fallback.gentleStep?.trim() ? fallback.gentleStep.trim() : undefined,
        emotion: fallback.emotion,
        characterId: activeProfile.id,
        topic: effectiveTopicId,
        timestamp: formatTimeNow(),
        createdAtMs: replyNow,
      };
      setMessages((prev) => [...prev, fallbackMsg]);

      if (authUser) {
        appendCloudMessage(authUser.uid, fallbackMsg).catch(() => {});
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsReplying(false);
    }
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
    const activeTopicOption = TOPIC_OPTIONS.find((t) => t.id === activeTopicId);
    const topicLabel = activeTopicOption?.title ?? 'วันที่แค่อยากพักใจ';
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
            : userContext || lastSummary,
        }),
      });

      const contentType = res.headers.get('content-type') ?? '';
      if (res.status === 404 || !res.ok || !contentType.includes('application/json')) {
        throw new Error('Card API unavailable');
      }

      const data = (await res.json()) as EncouragementCard;
      if (!data.quote) throw new Error('Empty quote');
      setCardData({ ...data, topicId: activeTopicId, characterId: character.id });
    } catch {
      setCardData(pickFallbackCard(activeTopicId, character.id, cardData?.quote, userProfile));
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

  const handleEnterFromHero = useCallback(() => {
    setShowHero(false);
  }, []);

  const handleHeroOpenCompanions = useCallback(() => {
    setShowHero(false);
    setIsCharacterModalOpen(true);
  }, []);

  const handleHeroOpenThemes = useCallback(() => {
    setShowHero(false);
    setIsThemeStudioOpen(true);
  }, []);

  const handleHeroOpenMemoryBook = useCallback(() => {
    setShowHero(false);
    setIsMemoryModalOpen(true);
  }, []);

  const handleHeroPlayPhoneNumber = useCallback(() => {
    setFeaturedPlayTrigger((prev) => prev + 1);
  }, []);

  const handleHeroGoogleAction = useCallback(() => {
    if (authUser) {
      setShowHero(false);
      setIsMemoryModalOpen(true);
      return;
    }
    void handleGoogleSignIn();
  }, [authUser, handleGoogleSignIn]);

  const isAnyMusicActive = audioPreset !== 'off' || hasActiveYoutube;
  const accountShortName =
    userProfile.nickname.trim() ||
    authUser?.displayName?.split(/\s+/)[0] ||
    authUser?.email?.split('@')[0] ||
    'บัญชีของฉัน';
  const safeAvatarUrl =
    authUser?.photoURL && authUser.photoURL.startsWith('https://') && !avatarLoadError
      ? authUser.photoURL
      : null;

  return (
    <>
      {showHero ? (
        <>
          <SanctuaryHero
            isSignedIn={Boolean(authUser)}
            isAuthLoading={isAuthLoading}
            isMusicPlaying={isAnyMusicActive}
            onEnterChat={handleEnterFromHero}
            onOpenCompanions={handleHeroOpenCompanions}
            onOpenThemes={handleHeroOpenThemes}
            onOpenMemoryBook={handleHeroOpenMemoryBook}
            onPlayPhoneNumber={handleHeroPlayPhoneNumber}
            onGoogleSignIn={handleHeroGoogleAction}
          />
          {authError && (
            <div
              role="alert"
              className="fixed top-4 left-1/2 z-[80] flex w-[min(92vw,460px)] -translate-x-1/2 items-center justify-between gap-3 border border-white/25 bg-black/90 px-4 py-2.5 text-[13px] text-white backdrop-blur-md"
            >
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                aria-label="ปิดข้อความแจ้งเตือน"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
              >
                <CloseXIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[var(--ink-primary)] transition-colors duration-500">
          <LiquidGlassFilters />
          <LivingThemeBackdrop
            atmosphere={themeConfig.atmosphere}
            surface={themeConfig.surface}
            lightIntensity={themeConfig.lightIntensity}
          />

          {/* TOP BAR: Brand + Google Auth / Cloud Status + Memory Book + Music + Theme + Liquid Cover + Light/Dark */}
          <header className="sticky top-0 z-30 mx-auto w-full max-w-[1240px] px-2.5 pt-2.5 sm:px-6 sm:pt-3.5">
            <div className="sanctuary-chrome flex items-center justify-between gap-1.5 rounded-[22px] px-2.5 py-2 sm:gap-2 sm:px-4.5 sm:py-2.5">
              {/* Brand Mark (shrink-0 so "บ้านพักใจ" never truncates on 390px mobile) */}
              <div className="flex shrink-0 items-center gap-1.5 sm:min-w-0 sm:gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] border border-[var(--accent-border)] bg-[var(--accent-soft)] sm:h-10 sm:w-10 sm:rounded-[13px]">
                  <BrandCloudSealIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <div>
                  <h1 className="font-display text-[15px] leading-tight font-semibold tracking-tight whitespace-nowrap text-[var(--ink-primary)] sm:text-[19px]">
                    บ้านพักใจ
                  </h1>
                  <p className="hidden truncate text-[11.5px] text-[var(--ink-muted)] sm:block">
                    {authUser ? 'พื้นที่พักใจ · จำบนคลาวด์แล้ว' : 'พื้นที่พักใจส่วนตัว · โหมด Guest'}
                  </p>
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Google Login / Account Dropdown */}
            {authUser ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsAccountMenuOpen((o) => !o)}
                  aria-expanded={isAccountMenuOpen}
                  aria-haspopup="menu"
                  aria-label="เมนูบัญชี Google"
                  className="sanctuary-subtle glass-interactive inline-flex h-10 items-center gap-1 rounded-full px-1.5 py-1 text-[13px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:gap-2 sm:px-3.5 sm:py-1.5"
                >
                  {safeAvatarUrl ? (
                    <img
                      src={safeAvatarUrl}
                      alt={accountShortName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarLoadError(true)}
                      className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-[var(--border-strong)]"
                    />
                  ) : (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                      <UserProfileIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="hidden max-w-[96px] truncate sm:inline">{accountShortName}</span>
                  <span className="hidden items-center gap-1 text-[11.5px] font-medium text-[var(--accent)] lg:inline-flex">
                    <CloudSyncIcon className="h-3.5 w-3.5" />
                    <span>จำบนคลาวด์แล้ว</span>
                  </span>
                  <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 opacity-70" />
                </button>

                {isAccountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 rounded-[20px] border border-[#DFCEBA] bg-[#FAF5EA] p-2 text-[#2C241E] shadow-xl dark:border-white/15 dark:bg-[#192031] dark:text-[#F5EFE6]"
                  >
                    <div className="border-b border-[#E5D6C3] px-3 py-2.5 dark:border-white/12">
                      <p className="truncate font-display text-[14.5px] font-semibold">
                        {authUser.displayName || accountShortName}
                      </p>
                      {authUser.email && (
                        <p className="truncate text-[12px] text-[#6A5A4E] dark:text-[#A9B7CE]">
                          {authUser.email}
                        </p>
                      )}
                      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent)]">
                        <CloudSyncIcon className="h-3.5 w-3.5" />
                        <span>ซิงค์ประวัติและสมุดความทรงจำแล้ว</span>
                      </p>
                    </div>

                    <div className="mt-1.5 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAccountMenuOpen(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="flex min-h-[42px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-[13.5px] font-medium transition-colors hover:bg-[#EFE6D5] dark:hover:bg-[#242B3D]"
                      >
                        <UserProfileIcon className="h-4 w-4 text-[var(--accent)]" />
                        <span>ชื่อเล่นและสไตล์การคุย</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAccountMenuOpen(false);
                          setIsMemoryModalOpen(true);
                        }}
                        className="flex min-h-[42px] w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-[13.5px] font-medium transition-colors hover:bg-[#EFE6D5] dark:hover:bg-[#242B3D]"
                      >
                        <span className="flex items-center gap-2.5">
                          <MemoryBookIcon className="h-4 w-4 text-[var(--accent)]" />
                          <span>สมุดความทรงจำ</span>
                        </span>
                        <span className="text-[12px] font-semibold text-[var(--accent)] tabular-nums">
                          {memories.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="flex min-h-[42px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-[13.5px] font-medium text-[#A43C2E] transition-colors hover:bg-[#FDF1EE] dark:text-[#FFB4A7] dark:hover:bg-[#3A2224]"
                      >
                        <LogOutIcon className="h-4 w-4" />
                        <span>ออกจากระบบ</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={isAuthLoading}
                onClick={handleGoogleSignIn}
                aria-label="เข้าสู่ระบบด้วย Google"
                title="เข้าสู่ระบบด้วย Google"
                className="sanctuary-elevated glass-interactive inline-flex h-10 w-9 items-center justify-center gap-1.5 rounded-full px-0 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] min-[440px]:w-auto min-[440px]:px-2.5 sm:min-h-[42px] sm:px-3.5 sm:text-[13px]"
              >
                {isAuthLoading ? (
                  <SpinnerRingIcon className="h-4 w-4 text-[var(--accent)]" />
                ) : (
                  <GoogleGIcon className="h-4 w-4 shrink-0" />
                )}
                <span className="hidden md:inline">เข้าสู่ระบบด้วย Google</span>
                <span className="hidden sm:inline md:hidden">เข้าสู่ระบบ</span>
                <span className="hidden min-[440px]:inline sm:hidden">ล็อกอิน</span>
              </button>
            )}

            {/* Memory Book Quick Button */}
            <button
              type="button"
              onClick={() => setIsMemoryModalOpen(true)}
              aria-label={`สมุดความทรงจำ (${memories.length} รายการ)`}
              title="สมุดความทรงจำ"
              className="sanctuary-subtle glass-interactive inline-flex h-10 min-w-[36px] items-center justify-center gap-0.5 rounded-full px-1.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:min-w-[42px] sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
            >
              <MemoryBookIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden lg:inline">ความทรงจำ</span>
              <span className="text-[11.5px] font-semibold text-[var(--accent)] tabular-nums sm:text-[12px]">
                {memories.length}
              </span>
            </button>

            {/* Music Player Toggle */}
            <button
              type="button"
              onClick={() => setIsMusicOpen((o) => !o)}
              aria-label="เพลงผ่อนคลาย"
              aria-pressed={isAnyMusicActive}
              className={`glass-interactive inline-flex h-10 w-9 items-center justify-center gap-1.5 rounded-full border px-0 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:min-w-[42px] sm:px-3.5 ${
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
              <span className="hidden sm:inline">เพลง</span>
            </button>

            {/* Theme Studio */}
            <button
              type="button"
              onClick={() => setIsThemeStudioOpen(true)}
              aria-label="ปรับแต่งธีมและแสงเงา"
              className="sanctuary-subtle glass-interactive inline-flex h-10 w-9 items-center justify-center gap-1.5 rounded-full px-0 py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:min-w-[42px] sm:px-3.5"
            >
              <PaletteLightIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden sm:inline">ธีม</span>
            </button>

            {/* Liquid Cover Hero Toggle */}
            <button
              type="button"
              onClick={() => setShowHero(true)}
              aria-label="หน้าปก Liquid"
              title="หน้าปก Liquid"
              className="sanctuary-subtle glass-interactive inline-flex h-10 w-9 items-center justify-center gap-1.5 rounded-full px-0 py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:min-w-[42px] sm:px-3"
            >
              <GlassSurfaceIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden xl:inline">หน้าปก Liquid</span>
            </button>

            {/* Quick Light / Dark Switch */}
            <button
              type="button"
              onClick={handleQuickLightDarkToggle}
              aria-label={
                activePalette.isDark ? 'สลับเป็นบรรยากาศสว่าง' : 'สลับเป็นบรรยากาศกลางคืน'
              }
              title={activePalette.isDark ? 'สลับโหมดสว่าง' : 'สลับโหมดกลางคืน'}
              className="sanctuary-subtle glass-interactive hidden min-h-[42px] min-w-[42px] items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:inline-flex"
            >
              {activePalette.isDark ? (
                <DaySunIcon className="h-4 w-4" />
              ) : (
                <NightMoonIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Inline Auth Error Notice (dismissible, never uses window.alert) */}
        {authError && !isProfileModalOpen && !isMemoryModalOpen && (
          <div
            role="alert"
            className="mt-2 flex items-center justify-between gap-3 rounded-[16px] border border-[#D98B7C] bg-[#FDF1EE] px-4 py-2.5 text-[13px] text-[#7E2D22] shadow-sm dark:border-[#E28D7D]/40 dark:bg-[#3A2224] dark:text-[#FFD6CE]"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              aria-label="ปิดข้อความแจ้งเตือน"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <CloseXIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* MAIN CHAT-FIRST SANCTUARY (Desktop: 380px Living Companion | 1fr Full Chat) */}
      <main
        className={`mx-auto w-full max-w-[1240px] flex-1 px-3 pt-3 sm:px-6 sm:pt-4 ${
          isAnyMusicActive ? 'pb-24' : 'pb-5'
        }`}
      >
        <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[380px_1fr] lg:gap-6">
          {/* =================================================================
              MOBILE COLLAPSIBLE COMPANION BAR (< 1024px)
              ================================================================= */}
          <div className="lg:hidden">
            <div className="sanctuary-surface rounded-[22px] p-3">
              {/* Always-visible compact interactive companion bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="sanctuary-subtle flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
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
                    <p className="font-display truncate text-[14.5px] font-semibold text-[var(--ink-primary)]">
                      {character.name}
                      <span className="ml-1.5 text-[11.5px] font-normal text-[var(--ink-muted)]">
                        · แตะลูบหัว
                      </span>
                    </p>
                    <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                      {petReply ?? getEmotionLabel(emotion, character.name, userProfile)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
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
                    onClick={() => setIsMobileStageExpanded((e) => !e)}
                    aria-expanded={isMobileStageExpanded}
                    className="sanctuary-chrome glass-interactive inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)]"
                  >
                    <span>{isMobileStageExpanded ? 'ย่อเวที' : 'เวทีน้อง'}</span>
                    {isMobileStageExpanded ? (
                      <ChevronUpIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDownIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded full living companion stage + 4 stamps + 3 care buttons + phones */}
              {isMobileStageExpanded && (
                <div className="animate-fade-up mt-3 border-t border-[var(--border-hairline)] pt-3">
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

                  <div
                    role="group"
                    aria-label="เลือกเพื่อนรับฟัง 4 ตัวละคร"
                    className="mt-3 grid grid-cols-4 gap-2"
                  >
                    {CHARACTER_PROFILES.map((item) => {
                      const active = item.id === character.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectCharacter(item.id)}
                          aria-pressed={active}
                          className={`glass-interactive flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[15px] px-1 py-1.5 text-[12px] font-medium transition-all ${
                            active
                              ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                              : 'sanctuary-chrome text-[var(--ink-secondary)]'
                          }`}
                        >
                          <CharacterAvatarIcon characterId={item.id} className="h-7 w-7" />
                          <span className="truncate">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleOpenHug}
                      className="sanctuary-chrome glass-interactive flex min-h-[42px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)]"
                    >
                      <HugArmsIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span className="truncate">กอดปลอบ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsBreathingOpen(true)}
                      className="sanctuary-chrome glass-interactive flex min-h-[42px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)]"
                    >
                      <BreatheWaveIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span className="truncate">หายใจ</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCard}
                      className="sanctuary-chrome glass-interactive flex min-h-[42px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)]"
                    >
                      <LoveLetterIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span className="truncate">การ์ดใจ</span>
                    </button>
                  </div>

                  {/* Mobile Comfort Phones */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href="tel:0659126024"
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--accent-fg)]"
                    >
                      <PhoneCareIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="tabular-nums">โทรคุย 065-912-6024</span>
                    </a>
                    <a
                      href="tel:1323"
                      className="sanctuary-subtle inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[var(--ink-secondary)]"
                    >
                      <PhoneCareIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="tabular-nums">สายด่วน 1323</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* =================================================================
              DESKTOP LEFT COLUMN: LIVING COMPANION STAGE (380px)
              ================================================================= */}
          <aside className="hidden lg:sticky lg:top-[5.5rem] lg:block">
            <div className="sanctuary-surface rounded-[28px] p-5">
              {/* Quiet Companion Header */}
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                    {character.name}
                    <span className="ml-2 text-[12.5px] font-normal text-[var(--ink-muted)]">
                      · {character.speciesLabel}
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-secondary)]">
                    {getEmotionLabel(emotion, character.name, userProfile)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCharacterModalOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[var(--accent)] hover:underline"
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
                compact
              />

              {/* 4 Companion Stamps */}
              <div className="mt-4">
                <p className="mb-2 text-[11.5px] font-medium text-[var(--ink-muted)]">
                  เลือกเพื่อนรับฟังได้ทุกเวลา
                </p>
                <div
                  role="group"
                  aria-label="เลือกตัวละครอย่างรวดเร็ว"
                  className="grid grid-cols-4 gap-1.5"
                >
                  {CHARACTER_PROFILES.map((item) => {
                    const active = item.id === character.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectCharacter(item.id)}
                        aria-pressed={active}
                        className={`glass-interactive flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-[15px] px-1 py-1.5 text-[11.5px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                          active
                            ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)] shadow-xs'
                            : 'sanctuary-chrome text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <CharacterAvatarIcon characterId={item.id} className="h-8 w-8" />
                        <span className="truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="my-4 h-px w-full bg-[var(--border-hairline)]" />

              {/* 3 Care Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleOpenHug}
                  className="sanctuary-chrome glass-interactive flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-[15px] px-1.5 py-2 text-[12px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <HugArmsIcon className="h-4.5 w-4.5 text-[var(--accent)]" />
                  <span className="whitespace-nowrap">กอดปลอบ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsBreathingOpen(true)}
                  className="sanctuary-chrome glass-interactive flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-[15px] px-1.5 py-2 text-[12px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <BreatheWaveIcon className="h-4.5 w-4.5 text-[var(--accent)]" />
                  <span className="whitespace-nowrap">หายใจ 4-4-4</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenCard}
                  className="sanctuary-chrome glass-interactive flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-[15px] px-1.5 py-2 text-[12px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <LoveLetterIcon className="h-4.5 w-4.5 text-[var(--accent)]" />
                  <span className="whitespace-nowrap">การ์ดกำลังใจ</span>
                </button>
              </div>

              {/* Quiet Comfort Phone Strip */}
              <div className="sanctuary-subtle mt-4 rounded-[16px] px-3.5 py-3">
                <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                  หากไม่สบายใจหรืออยากมีคนรับฟัง โทรคุยกันได้เสมอนะ
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <a
                    href="tel:0659126024"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-[var(--accent-fg)] transition-all hover:brightness-95"
                  >
                    <PhoneCareIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="tabular-nums">065-912-6024</span>
                  </a>
                  <a
                    href="tel:1323"
                    className="sanctuary-elevated inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] hover:border-[var(--accent-border)]"
                  >
                    <PhoneCareIcon className="h-3 w-3 shrink-0 text-[var(--accent)]" />
                    <span className="tabular-nums">สายด่วน 1323 (24 ชม.)</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* =================================================================
              RIGHT COLUMN: FULL-HEIGHT CHAT-FIRST SANCTUARY
              ================================================================= */}
          <section className="min-w-0">
            <div className="sanctuary-surface flex min-h-[calc(100dvh-13.25rem)] flex-col overflow-hidden rounded-[26px] sm:rounded-[28px] lg:h-[calc(100vh-7.25rem)] lg:min-h-[600px]">
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 sm:px-6 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="sanctuary-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                    <CharacterAvatarIcon characterId={character.id} className="h-7 w-7" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display truncate text-[15.5px] font-semibold text-[var(--ink-primary)]">
                      คุยกับ{character.name}
                    </p>
                    <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                      {isCloudSyncing
                        ? 'กำลังซิงค์ประวัติแชทและความทรงจำ...'
                        : authUser
                          ? `จำเธอได้ข้ามเครื่อง · ${activePalette.shortLabel}`
                          : `${character.name}อยู่รับฟัง${userCallName}ตรงนี้เสมอนะ`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  {!authUser && (
                    <button
                      type="button"
                      onClick={() => setIsProfileModalOpen(true)}
                      aria-label="ตั้งค่าชื่อเล่นและสไตล์การคุย"
                      title="ตั้งค่าชื่อเล่นและสไตล์การคุย"
                      className="sanctuary-subtle inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    >
                      <UserProfileIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span className="hidden sm:inline">สไตล์การคุย</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsMemoryModalOpen(true)}
                    className="sanctuary-subtle inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                  >
                    <MemoryBookIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span className="hidden sm:inline">สมุดความทรงจำ</span>
                    <span className="font-semibold text-[var(--accent)] tabular-nums">
                      {memories.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartFreshChat}
                    title="เริ่มบทสนทนาใหม่ (ยังคงเก็บสมุดความทรงจำไว้)"
                    className="sanctuary-subtle inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <ResetLoopIcon className="h-3.5 w-3.5" />
                    <span>เริ่มคุยใหม่</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Message Thread */}
              <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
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
                        <div className="relative max-w-[88%] rounded-[20px] rounded-tr-[6px] border border-[var(--border-hairline)] bg-[var(--user-bubble-bg)] px-4 py-3 shadow-xs sm:max-w-[78%] sm:px-5 sm:py-3.5">
                          <div className="mb-1 flex items-center justify-between gap-4 text-[11.5px] font-medium text-[var(--ink-secondary)]">
                            <span>{userCallName}</span>
                            <span className="tabular-nums opacity-80">{msg.timestamp}</span>
                          </div>
                          <p className="prose-reading whitespace-pre-line text-[var(--ink-primary)]">
                            {msg.content}
                          </p>
                        </div>
                      ) : (
                        <div className="max-w-[94%] sm:max-w-[88%]">
                          <div className="journal-ruled-paper sanctuary-elevated rounded-[22px] rounded-tl-[6px] px-4.5 py-4 shadow-xs sm:px-6 sm:py-4.5">
                            <div className="mb-2 flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-1.5">
                              <div className="flex items-center gap-2">
                                <CharacterAvatarIcon characterId={msgChar.id} className="h-5.5 w-5.5" />
                                <span className="font-display text-[13.5px] font-semibold text-[var(--accent)]">
                                  {msgChar.name}
                                </span>
                              </div>
                              <span className="text-[11.5px] text-[var(--ink-muted)] tabular-nums">
                                {msg.timestamp}
                              </span>
                            </div>

                            <p className="prose-reading max-w-prose whitespace-pre-line text-[var(--ink-primary)]">
                              {msg.content}
                            </p>

                            {msg.gentleStep && msg.gentleStep.trim().length > 0 && (
                              <div className="mt-3.5 rounded-[15px] border border-[var(--border-hairline)] bg-[var(--step-tint-bg)] px-3.5 py-3">
                                <p className="font-display text-[12.5px] font-semibold text-[var(--accent)]">
                                  ก้าวเล็กๆ ที่ลองทำได้ตอนนี้
                                </p>
                                <p className="prose-reading mt-1 max-w-prose text-[14.5px] text-[var(--ink-primary)]">
                                  {msg.gentleStep}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Subtle inline notice when companion saves a new long-term memory */}
                          {msg.rememberedFacts && msg.rememberedFacts.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setIsMemoryModalOpen(true)}
                              className="mt-1.5 inline-flex items-center gap-1.5 px-1.5 py-1 text-left text-[12px] font-medium text-[var(--accent)] transition-opacity hover:underline"
                            >
                              <MemoryBookIcon className="h-3.5 w-3.5 shrink-0" />
                              <span>
                                {msgChar.name}จดจำเรื่องนี้ไว้ในสมุดความทรงจำแล้ว
                              </span>
                            </button>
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

              {/* Quick Starter Chips + Bottom Chat Composer */}
              <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-3 sm:px-6 sm:py-4">
                {/* 6 Quick Starter Chips (horizontal scroll on mobile, clean wrap on desktop) */}
                <div
                  aria-label="หัวข้อเริ่มคุยอย่างรวดเร็ว"
                  className="mb-2.5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0"
                >
                  {CHAT_STARTER_CHIPS.map((chip) => {
                    const isSelected = activeTopicId === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        disabled={isReplying}
                        onClick={() => handleSendChatMessage(chip.starterText, chip.id)}
                        className={`min-h-[36px] shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors disabled:opacity-50 ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'sanctuary-subtle text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {/* Chat Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                  className="flex items-end gap-2"
                >
                  <label htmlFor="chat-reply-input" className="sr-only">
                    พิมพ์ข้อความคุยกับ{character.name}
                  </label>
                  <textarea
                    ref={chatInputRef}
                    id="chat-reply-input"
                    rows={1}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendChatMessage();
                      }
                    }}
                    placeholder={`พิมพ์เล่าเรื่องวันนี้ หรือชวน${character.name}คุยได้เลยนะ...`}
                    className="prose-reading sanctuary-subtle max-h-32 min-h-[48px] flex-1 resize-none rounded-[18px] px-4 py-2.5 text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isReplying || !chatInput.trim()}
                    aria-label="ส่งข้อความ"
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <SendPaperPlaneIcon className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>
        </div>
      )}

      {/* Modals & Persistent 2-Tab Music Player (stay mounted across Hero <-> Chat transitions) */}
      <WelcomeProfileModal
        isOpen={!showHero && isProfileModalOpen}
        initialProfile={userProfile}
        characterId={character.id}
        characterName={character.name}
        isSignedIn={Boolean(authUser)}
        authUserLabel={authUser?.email || authUser?.displayName || null}
        isAuthLoading={isAuthLoading}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onSave={handleSaveUserProfile}
        onSkip={handleSkipUserProfile}
      />

      <MemoryModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
        characterId={character.id}
        characterName={character.name}
        memories={memories}
        lastSummary={lastSummary}
        isSignedIn={Boolean(authUser)}
        userEmail={authUser?.email}
        isAuthLoading={isAuthLoading}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onAddMemory={handleAddMemory}
        onDeleteMemory={handleDeleteMemory}
        onClearChat={handleClearChat}
        onClearMemories={handleClearMemories}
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
        featuredPlayTrigger={featuredPlayTrigger}
      />
    </>
  );
}
