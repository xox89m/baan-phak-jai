import type { User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BreathingModal } from './components/BreathingModal';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { ChatLivingBackdrop } from './components/ChatLivingBackdrop';
import { CompanionMascot } from './components/CompanionMascot';
import { CompanionStage } from './components/CompanionStage';
import {
  AdminCareIcon,
  BrandCloudSealIcon,
  BreatheWaveIcon,
  CharacterAvatarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseXIcon,
  CloudSyncIcon,
  CompanionSwitchIcon,
  GoogleGIcon,
  HugArmsIcon,
  LogOutIcon,
  LoveLetterIcon,
  MemoryBookIcon,
  MicVoiceIcon,
  MusicNoteIcon,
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
import { ThemeStudioModal } from './components/ThemeStudioModal';
import { WelcomeProfileModal } from './components/WelcomeProfileModal';
import {
  buildWelcomeChatMessage,
  CHARACTER_PROFILES,
  CHAT_STARTER_CHIPS,
  getCharacterProfile,
  getCompanionDisplayName,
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
  isAdminUser,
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
  loadGuestCompanionNames,
  loadGuestMemories,
  loadGuestMessages,
  loadGuestMoods,
  loadGuestSummary,
  markOwnerUserMessageSent,
  saveCloudMoodEntry,
  saveGuestCompanionNames,
  saveGuestMemories,
  saveGuestMessages,
  saveGuestMoods,
  saveGuestSummary,
  subscribeToAdminUsers,
  subscribeToUserDoc,
  subscribeToUserMessages,
  subscribeToUserMoods,
  syncAndMigrateUserOnLogin,
  updateCloudUserFields,
} from './lib/firestoreStore';
import type {
  AdminUserRoom,
  AmbientPreset,
  AtmosphereId,
  CharacterId,
  ChatMessage,
  ChatMode,
  CompanionNames,
  DailyMoodEntry,
  EncouragementCard,
  MoodId,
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

interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface BrowserSpeechRecognitionEvent {
  readonly results: {
    readonly length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  readonly error?: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognition;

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
  // Full 6-Atmosphere + Liquid Glass/Paper/Minimal Theme Studio State
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(loadSavedThemeConfig);
  const activePalette = ATMOSPHERE_PALETTES[themeConfig.atmosphere];
  const cardThemeMode: ThemeMode = activePalette.isDark ? 'twilight' : 'daylight';

  // Companion character & custom naming state
  const [characterId, setCharacterId] = useState<CharacterId>(loadSavedCharacter);
  const [companionNames, setCompanionNames] = useState<CompanionNames>(loadGuestCompanionNames);
  const character = getCharacterProfile(characterId);
  const activeCompanionName = getCompanionDisplayName(character.id, companionNames);

  // User profile (gender style + optional nickname)
  const [userProfile, setUserProfile] = useState<UserProfile>(loadSavedUserProfile);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(
    () => !loadSavedUserProfile().completed
  );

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

  // Long-Term Memories, Daily Moods & Session Summary (Cloud when signed in, localStorage when Guest)
  const [memories, setMemories] = useState<UserMemory[]>(loadGuestMemories);
  const [moods, setMoods] = useState<DailyMoodEntry[]>(loadGuestMoods);
  const [lastSummary, setLastSummary] = useState<string>(loadGuestSummary);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);

  // Chat-First Conversation State & Live Admin Takeover State
  const [activeTopicId, setActiveTopicId] = useState<TopicId>('custom');
  const [chatMode, setChatMode] = useState<ChatMode>('ai');
  const [adminTypingAtMs, setAdminTypingAtMs] = useState<number>(0);
  const [typingNowMs, setTypingNowMs] = useState<number>(() => Date.now());
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [adminRooms, setAdminRooms] = useState<AdminUserRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = loadGuestMessages();
    if (saved.length > 0) return saved;
    return [
      buildWelcomeChatMessage(
        loadSavedCharacter(),
        loadSavedUserProfile(),
        loadGuestMemories(),
        loadGuestSummary(),
        loadGuestCompanionNames()
      ),
    ];
  });
  const [chatInput, setChatInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  // Thai Voice-to-Text (Web Speech API) state — kept in refs so React re-renders never stop the mic
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const speechRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const userWantsListeningRef = useRef<boolean>(false);
  const voiceFatalErrorRef = useRef<boolean>(false);
  const voiceRestartTimerRef = useRef<number | null>(null);
  const voiceBaseInputRef = useRef<string>('');
  const voiceFinalTranscriptRef = useRef<string>('');
  const voiceSessionFinalRef = useRef<string>('');
  const chatInputValueRef = useRef<string>('');
  chatInputValueRef.current = chatInput;
  const voiceNoticeTimerRef = useRef<number | null>(null);

  // Mobile collapsible companion stage state
  const [isMobileStageExpanded, setIsMobileStageExpanded] = useState(false);

  // Latest state refs for async Auth / Cloud sync callbacks
  const userProfileRef = useRef(userProfile);
  const characterIdRef = useRef(characterId);
  const companionNamesRef = useRef(companionNames);
  const themeConfigRef = useRef(themeConfig);
  const messagesRef = useRef(messages);
  const memoriesRef = useRef(memories);
  const moodsRef = useRef(moods);
  const lastSummaryRef = useRef(lastSummary);
  const chatModeRef = useRef(chatMode);
  const rememberedFactsMapRef = useRef<Map<string, string[]>>(new Map());
  const lastSeenAdminMsgIdRef = useRef<string | null>(null);
  const adminUnreadHydratedRef = useRef<boolean>(false);
  const prevAdminUnreadMapRef = useRef<Map<string, number>>(new Map());
  userProfileRef.current = userProfile;
  characterIdRef.current = characterId;
  companionNamesRef.current = companionNames;
  themeConfigRef.current = themeConfig;
  messagesRef.current = messages;
  memoriesRef.current = memories;
  moodsRef.current = moods;
  lastSummaryRef.current = lastSummary;
  chatModeRef.current = chatMode;

  const isAdmin = isAdminUser(authUser);
  const adminUnreadCount = isAdmin
    ? adminRooms.filter((room) => room.hasUnreadForAdmin).length
    : 0;
  const hasAdminUnread = adminUnreadCount > 0;
  const isAdminTyping = Boolean(
    authUser && adminTypingAtMs > 0 && typingNowMs - adminTypingAtMs <= 6000
  );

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

  // Persist Guest messages, memories, companionNames, moods, and summary locally when signed out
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
      saveGuestMoods(moods);
    }
  }, [moods, authUser]);

  useEffect(() => {
    if (!authUser) {
      saveGuestCompanionNames(companionNames);
    }
  }, [companionNames, authUser]);

  useEffect(() => {
    if (!authUser) {
      saveGuestSummary(lastSummary);
    }
  }, [lastSummary, authUser]);

  // Auto-expire live admin typing bubble after 6 seconds without running an idle timer
  useEffect(() => {
    if (!adminTypingAtMs) return;
    setTypingNowMs(Date.now());
    const id = window.setInterval(() => {
      const now = Date.now();
      setTypingNowMs(now);
      if (now - adminTypingAtMs > 6500) {
        setAdminTypingAtMs(0);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [adminTypingAtMs]);

  // Subscribe to Firebase Auth & hydrate/migrate Cloud Firestore data automatically
  useEffect(() => {
    let active = true;
    consumeGoogleRedirectResult().catch(() => {});

    const unsubscribe = subscribeToAuth(async (user) => {
      if (!active) return;

      if (!user) {
        setAuthUser(null);
        setIsAccountMenuOpen(false);
        setChatMode('ai');
        setAdminTypingAtMs(0);
        setAdminRooms([]);
        setIsAdminPanelOpen(false);
        adminUnreadHydratedRef.current = false;
        prevAdminUnreadMapRef.current.clear();
        rememberedFactsMapRef.current.clear();
        lastSeenAdminMsgIdRef.current = null;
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
          localCompanionNames: companionNamesRef.current,
          localThemeConfig: themeConfigRef.current,
          guestMessages: messagesRef.current,
          guestMemories: memoriesRef.current,
          guestMoods: moodsRef.current,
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
        setCompanionNames(snapshot.companionNames);
        saveGuestCompanionNames(snapshot.companionNames);
        setMemories(snapshot.memories);
        setMoods(snapshot.moods);
        setLastSummary(snapshot.lastSummary);
        setChatMode(snapshot.chatMode);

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
              snapshot.lastSummary,
              snapshot.companionNames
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

  // Real-time Firestore subscriptions for signed-in user (/users/{uid}, messages, moods)
  useEffect(() => {
    if (!authUser || isCloudSyncing) return;

    const uid = authUser.uid;
    let initialMessagesHydrated = false;

    const unsubUserDoc = subscribeToUserDoc(uid, (liveDoc) => {
      setChatMode(liveDoc.chatMode);
      setAdminTypingAtMs(liveDoc.adminTypingAtMs);
      if (liveDoc.adminTypingAtMs > 0) {
        setTypingNowMs(Date.now());
      }
      if (liveDoc.companionNames) {
        setCompanionNames(liveDoc.companionNames);
      }
      if (liveDoc.lastSummary !== lastSummaryRef.current) {
        setLastSummary(liveDoc.lastSummary);
      }
    });

    const unsubMessages = subscribeToUserMessages(uid, (cloudMsgs) => {
      if (cloudMsgs.length === 0) {
        initialMessagesHydrated = true;
        setMessages([
          buildWelcomeChatMessage(
            characterIdRef.current,
            userProfileRef.current,
            memoriesRef.current,
            lastSummaryRef.current,
            companionNamesRef.current
          ),
        ]);
        return;
      }

      const enriched = cloudMsgs.map((m) => {
        const cachedFacts = rememberedFactsMapRef.current.get(m.id);
        return cachedFacts && cachedFacts.length > 0 ? { ...m, rememberedFacts: cachedFacts } : m;
      });

      const lastMsg = enriched[enriched.length - 1];
      if (!initialMessagesHydrated) {
        initialMessagesHydrated = true;
        if (lastMsg?.senderType === 'admin') {
          lastSeenAdminMsgIdRef.current = lastMsg.id;
        }
      } else if (lastMsg?.senderType === 'admin' && lastMsg.id !== lastSeenAdminMsgIdRef.current) {
        lastSeenAdminMsgIdRef.current = lastMsg.id;
        setEmotion('hugging');
      }

      setMessages(enriched);
    });

    const unsubMoods = subscribeToUserMoods(uid, (cloudMoods) => {
      setMoods(cloudMoods);
    });

    return () => {
      unsubUserDoc();
      unsubMessages();
      unsubMoods();
    };
  }, [authUser, isCloudSyncing]);

  // Strict Admin-only real-time listener on collection(db, 'users') + soft 2-note chime on new unread
  useEffect(() => {
    if (!isAdmin) {
      setAdminRooms([]);
      setIsAdminPanelOpen(false);
      adminUnreadHydratedRef.current = false;
      prevAdminUnreadMapRef.current.clear();
      return;
    }

    const adminUid = authUser?.uid;
    const unsubAdmin = subscribeToAdminUsers((rooms) => {
      const nextUnreadMap = new Map<string, number>();
      let hasNewIncomingUnread = false;

      for (const room of rooms) {
        if (!room.hasUnreadForAdmin) continue;
        const stamp = Math.max(room.lastMessageAtMs, room.updatedAtMs);
        nextUnreadMap.set(room.uid, stamp);

        if (adminUnreadHydratedRef.current && room.uid !== adminUid) {
          const prevStamp = prevAdminUnreadMapRef.current.get(room.uid);
          if (prevStamp === undefined || stamp > prevStamp) {
            hasNewIncomingUnread = true;
          }
        }
      }

      if (!adminUnreadHydratedRef.current) {
        adminUnreadHydratedRef.current = true;
      } else if (hasNewIncomingUnread) {
        ambientAudio.playAdminNotificationChime();
      }

      prevAdminUnreadMapRef.current = nextUnreadMap;
      setAdminRooms(rooms);
    });

    return () => {
      unsubAdmin();
    };
  }, [isAdmin, authUser?.uid]);

  // Browser tab unread badge for Admin: "(N) บ้านพักใจ"
  useEffect(() => {
    if (isAdmin && adminUnreadCount > 0) {
      document.title = `(${adminUnreadCount}) บ้านพักใจ`;
    } else {
      document.title = 'บ้านพักใจ';
    }
    return () => {
      document.title = 'บ้านพักใจ';
    };
  }, [isAdmin, adminUnreadCount]);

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

  // Clean up audio, speech recognition, and timers on unmount
  useEffect(() => {
    return () => {
      userWantsListeningRef.current = false;
      if (petTimerRef.current) window.clearTimeout(petTimerRef.current);
      if (themeSyncTimerRef.current) window.clearTimeout(themeSyncTimerRef.current);
      if (voiceNoticeTimerRef.current) window.clearTimeout(voiceNoticeTimerRef.current);
      if (voiceRestartTimerRef.current) window.clearTimeout(voiceRestartTimerRef.current);
      try {
        speechRecognitionRef.current?.abort();
      } catch {
        // ignore
      }
      ambientAudio.dispose();
    };
  }, []);

  // Auto-scroll chat to newest message or live typing bubble
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isReplying, isAdminTyping]);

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
    setIsAdminPanelOpen(false);
    setAdminRooms([]);
    setChatMode('ai');
    setAdminTypingAtMs(0);
    adminUnreadHydratedRef.current = false;
    prevAdminUnreadMapRef.current.clear();
    rememberedFactsMapRef.current.clear();
    lastSeenAdminMsgIdRef.current = null;
    setAuthError(null);
    try {
      await signOutAccount();
      const guestMsgs = loadGuestMessages();
      const guestMems = loadGuestMemories();
      const guestMoodList = loadGuestMoods();
      const guestNames = loadGuestCompanionNames();
      const guestSum = loadGuestSummary();
      setMemories(guestMems);
      setMoods(guestMoodList);
      setCompanionNames(guestNames);
      setLastSummary(guestSum);
      setMessages(
        guestMsgs.length > 0
          ? guestMsgs
          : [
              buildWelcomeChatMessage(
                characterIdRef.current,
                userProfileRef.current,
                guestMems,
                guestSum,
                guestNames
              ),
            ]
      );
      setEmotion('greeting');
    } catch {
      setAuthError('ออกจากระบบไม่สำเร็จชั่วคราว กรุณาลองอีกครั้งนะครับ');
    }
  }, []);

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

  const handleSaveUserProfile = (nextProfile: UserProfile, nextCompanionNames: CompanionNames) => {
    const normalized: UserProfile = {
      gender: nextProfile.gender,
      nickname: nextProfile.nickname.trim().slice(0, 24),
      completed: true,
    };
    const cleanedNames: CompanionNames = {
      cloud: nextCompanionNames.cloud.trim().slice(0, 30),
      bird: nextCompanionNames.bird.trim().slice(0, 30),
      hamster: nextCompanionNames.hamster.trim().slice(0, 30),
      dog: nextCompanionNames.dog.trim().slice(0, 30),
    };
    setUserProfile(normalized);
    setCompanionNames(cleanedNames);
    setIsProfileModalOpen(false);
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore
    }
    saveGuestCompanionNames(cleanedNames);

    if (authUser) {
      updateCloudUserFields(authUser.uid, {
        gender: normalized.gender,
        nickname: normalized.nickname,
        companionNames: cleanedNames,
      }).catch(() => {});
    }

    // Refresh initial welcome greeting if user hasn't sent a message yet
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [
          buildWelcomeChatMessage(
            characterId,
            normalized,
            memoriesRef.current,
            lastSummaryRef.current,
            cleanedNames
          ),
        ];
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
    setPetReply(personalizeName(rawReply, activeCompanionName, userProfile, character.name));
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
    const welcome = buildWelcomeChatMessage(
      characterId,
      userProfile,
      memories,
      lastSummary,
      companionNames
    );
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
    const freshWelcome = buildWelcomeChatMessage(
      characterId,
      userProfile,
      memoriesRef.current,
      '',
      companionNamesRef.current
    );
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

  // Daily Mood Check-In Save (Cloud Firestore or Guest localStorage)
  const handleSaveMood = async (dateKey: string, mood: MoodId, note: string | null) => {
    const cleanNote = note && note.trim() ? note.trim().slice(0, 160) : null;
    if (authUser) {
      const saved = await saveCloudMoodEntry(authUser.uid, dateKey, mood, cleanNote);
      setMoods((prev) => {
        const filtered = prev.filter((item) => item.date !== saved.date);
        return [saved, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
      });
    } else {
      const now = Date.now();
      setMoods((prev) => {
        const existing = prev.find((item) => item.date === dateKey);
        const entry: DailyMoodEntry = {
          date: dateKey,
          mood,
          note: cleanNote,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        const filtered = prev.filter((item) => item.date !== dateKey);
        return [entry, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
      });
    }
  };

  const showTempVoiceNotice = useCallback((message: string) => {
    setVoiceNotice(message);
    if (voiceNoticeTimerRef.current !== null) {
      window.clearTimeout(voiceNoticeTimerRef.current);
    }
    voiceNoticeTimerRef.current = window.setTimeout(() => {
      setVoiceNotice(null);
      voiceNoticeTimerRef.current = null;
    }, 4500);
  }, []);

  const stopVoiceInput = useCallback(() => {
    userWantsListeningRef.current = false;
    if (voiceRestartTimerRef.current !== null) {
      window.clearTimeout(voiceRestartTimerRef.current);
      voiceRestartTimerRef.current = null;
    }
    voiceSessionFinalRef.current = '';
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsVoiceListening(false);
  }, []);

  const handleToggleVoiceInput = useCallback(() => {
    if (userWantsListeningRef.current || isVoiceListening) {
      stopVoiceInput();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: BrowserSpeechRecognitionCtor;
      webkitSpeechRecognition?: BrowserSpeechRecognitionCtor;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      showTempVoiceNotice('เบราว์เซอร์นี้ยังไม่รองรับการพิมพ์ด้วยเสียง ลองเปิดผ่าน Chrome หรือ Edge นะ');
      return;
    }

    const ensureRecognition = (): BrowserSpeechRecognition => {
      if (speechRecognitionRef.current) {
        return speechRecognitionRef.current;
      }

      const recognition = new SpeechCtor();
      recognition.lang = 'th-TH';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (!userWantsListeningRef.current) return;
        setIsVoiceListening(true);
        setVoiceNotice(null);
      };

      recognition.onresult = (event) => {
        if (!userWantsListeningRef.current) return;
        const finalizedPieces: string[] = [];
        const interimPieces: string[] = [];

        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = (result?.[0]?.transcript ?? '').trim();
          if (!text) continue;
          if (result.isFinal) {
            finalizedPieces.push(text);
          } else {
            interimPieces.push(text);
          }
        }

        const sessionFinal = finalizedPieces.join(' ').trim();
        const sessionInterim = interimPieces.join(' ').trim();
        voiceSessionFinalRef.current = sessionFinal;

        const combined = [
          voiceBaseInputRef.current,
          voiceFinalTranscriptRef.current,
          sessionFinal,
          sessionInterim,
        ]
          .filter(Boolean)
          .join(' ')
          .replace(/\s{2,}/g, ' ')
          .trim();

        setChatInput(combined);
      };

      recognition.onerror = (event) => {
        const errCode = event.error ?? '';
        if (errCode === 'aborted') return;

        // Fatal microphone / permission errors stop auto-restart immediately
        if (
          errCode === 'not-allowed' ||
          errCode === 'service-not-allowed' ||
          errCode === 'audio-capture'
        ) {
          voiceFatalErrorRef.current = true;
          userWantsListeningRef.current = false;
          if (voiceRestartTimerRef.current !== null) {
            window.clearTimeout(voiceRestartTimerRef.current);
            voiceRestartTimerRef.current = null;
          }
          setIsVoiceListening(false);
          if (errCode === 'audio-capture') {
            showTempVoiceNotice('ไม่พบไมโครโฟนที่ใช้งานได้ ลองตรวจสอบอุปกรณ์เสียงนะ');
          } else {
            showTempVoiceNotice('ยังไม่ได้อนุญาตใช้ไมโครโฟน ลองเปิดสิทธิ์ไมค์ที่แถบเบราว์เซอร์นะ');
          }
          return;
        }

        // Non-fatal errors (e.g. 'no-speech') let onend silently restart while user wants to keep listening
        if (errCode === 'network') {
          showTempVoiceNotice('สัญญาณเน็ตสะดุดชั่วคราว กำลังเชื่อมไมโครโฟนให้อีกครั้งนะ');
        }
      };

      recognition.onend = () => {
        // Commit any finalized sentences from the ending session so restart never loses or duplicates text
        if (voiceSessionFinalRef.current) {
          voiceFinalTranscriptRef.current = [
            voiceFinalTranscriptRef.current,
            voiceSessionFinalRef.current,
          ]
            .filter(Boolean)
            .join(' ')
            .trim();
          voiceSessionFinalRef.current = '';
        }

        if (userWantsListeningRef.current && !voiceFatalErrorRef.current) {
          if (voiceRestartTimerRef.current !== null) {
            window.clearTimeout(voiceRestartTimerRef.current);
          }
          voiceRestartTimerRef.current = window.setTimeout(() => {
            voiceRestartTimerRef.current = null;
            if (!userWantsListeningRef.current || voiceFatalErrorRef.current) return;
            try {
              speechRecognitionRef.current?.start();
            } catch {
              // If start threw InvalidStateError because it's already active, keep listening
            }
          }, 180);
          return;
        }

        setIsVoiceListening(false);
        chatInputRef.current?.focus();
      };

      speechRecognitionRef.current = recognition;
      return recognition;
    };

    try {
      const recognition = ensureRecognition();
      if (voiceRestartTimerRef.current !== null) {
        window.clearTimeout(voiceRestartTimerRef.current);
        voiceRestartTimerRef.current = null;
      }
      voiceFatalErrorRef.current = false;
      userWantsListeningRef.current = true;
      voiceBaseInputRef.current = chatInputValueRef.current.trim();
      voiceFinalTranscriptRef.current = '';
      voiceSessionFinalRef.current = '';
      setVoiceNotice(null);
      setIsVoiceListening(true);
      recognition.start();
    } catch {
      userWantsListeningRef.current = false;
      setIsVoiceListening(false);
      showTempVoiceNotice('ไม่สามารถเปิดไมโครโฟนได้ในขณะนี้ ลองตรวจสอบสิทธิ์เบราว์เซอร์นะ');
    }
  }, [isVoiceListening, showTempVoiceNotice, stopVoiceInput]);

  // Core Chat Request with Live Admin Takeover Bypass & Long-Term AI Memory Injection
  const handleSendChatMessage = async (overrideText?: string, starterTopicId?: TopicId) => {
    if (userWantsListeningRef.current || isVoiceListening) {
      stopVoiceInput();
    }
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
      characterId,
      topic: effectiveTopicId,
      senderType: 'user',
      senderName: null,
      timestamp: formatTimeNow(),
      createdAtMs: nowMs,
    };

    const historySnapshot = messagesRef.current.filter((m) => !m.id.startsWith('welcome-')).slice(-12);
    const assistantTurnCount = historySnapshot.filter((m) => m.role === 'assistant').length;

    if (!overrideText) setChatInput('');

    if (authUser) {
      // Signed-in user: write to Cloud Firestore (onSnapshot updates thread instantaneously)
      try {
        await appendCloudMessage(authUser.uid, userMsg);
        markOwnerUserMessageSent(authUser.uid, text).catch(() => {});
      } catch {
        setMessages((prev) => [...prev, userMsg]);
      }

      // Live Admin Takeover Mode: DO NOT call Gemini API — wait for real-time admin reply
      if (chatModeRef.current === 'admin') {
        setEmotion('listening');
        return;
      }
    } else {
      // Guest mode: optimistic local append
      setMessages((prev) => [...prev, userMsg]);
    }

    setIsReplying(true);
    setEmotion('listening');

    const activeProfile = getCharacterProfile(characterId);
    const companionDisplayName = getCompanionDisplayName(
      activeProfile.id,
      companionNamesRef.current
    );
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const memoriesPayload = memoriesRef.current.slice(0, 20).map((m) => ({
        fact: m.fact,
        category: m.category,
        importance: m.importance,
      }));
      const recentMoodsPayload = moodsRef.current.slice(0, 5).map((m) => ({
        date: m.date,
        mood: m.mood,
        note: m.note ?? null,
      }));

      const response = await fetch('/api/comfort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          characterId: activeProfile.id,
          characterName: companionDisplayName,
          companionName: companionDisplayName,
          topicId: effectiveTopicId,
          topicLabel: activeTopicOption.title,
          userMessage: text,
          history: historySnapshot.map((m) => ({ role: m.role, content: m.content })),
          isInitial: assistantTurnCount === 0,
          userGender: userProfile.gender,
          userNickname: userProfile.nickname,
          userMemories: memoriesPayload,
          recentMoods: recentMoodsPayload,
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
        senderType: 'ai',
        senderName: null,
        rememberedFacts: savedFactLabels.length > 0 ? savedFactLabels : undefined,
        timestamp: formatTimeNow(),
        createdAtMs: replyNow,
      };

      if (authUser) {
        try {
          const savedReply = await appendCloudMessage(authUser.uid, assistantMsg);
          if (savedReply && savedFactLabels.length > 0) {
            rememberedFactsMapRef.current.set(savedReply.id, savedFactLabels);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === savedReply.id ? { ...m, rememberedFacts: savedFactLabels } : m
              )
            );
          }
        } catch {
          setMessages((prev) => [...prev, assistantMsg]);
        }
      } else {
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch {
      const fallback = pickFallbackComfort(
        effectiveTopicId,
        assistantTurnCount,
        activeProfile.id,
        userProfile,
        text,
        companionNamesRef.current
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
        senderType: 'ai',
        senderName: null,
        timestamp: formatTimeNow(),
        createdAtMs: replyNow,
      };

      if (authUser) {
        appendCloudMessage(authUser.uid, fallbackMsg).catch(() => {
          setMessages((prev) => [...prev, fallbackMsg]);
        });
      } else {
        setMessages((prev) => [...prev, fallbackMsg]);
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
          characterName: activeCompanionName,
          companionName: activeCompanionName,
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
      setCardData(
        pickFallbackCard(
          activeTopicId,
          character.id,
          cardData?.quote,
          userProfile,
          companionNamesRef.current
        )
      );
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
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[var(--ink-primary)] transition-colors duration-500">
      <LiquidGlassFilters />
      <LivingThemeBackdrop
        atmosphere={themeConfig.atmosphere}
        surface={themeConfig.surface}
        lightIntensity={themeConfig.lightIntensity}
      />

      {/* CLEAN MINIMAL HEADER: Brand (left) + Google / Memory / Music / Theme (right) */}
      <header className="sticky top-0 z-30 mx-auto w-full max-w-[1220px] px-3 pt-3 sm:px-8 sm:pt-4">
        <div className="sanctuary-chrome flex items-center justify-between gap-2 rounded-[22px] px-3 py-2 sm:px-5 sm:py-2.5">
          {/* Brand Mark */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] border border-[var(--accent-border)] bg-[var(--accent-soft)] sm:h-9 sm:w-9 sm:rounded-[12px]">
              <BrandCloudSealIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
            </span>
            <h1 className="font-display text-[16px] leading-tight font-semibold tracking-tight whitespace-nowrap text-[var(--ink-primary)] sm:text-[18.5px]">
              บ้านพักใจ
            </h1>
          </div>

          {/* Right Controls: Google Auth, Memory Book, Music, Theme */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {authUser ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsAccountMenuOpen((o) => !o)}
                  aria-expanded={isAccountMenuOpen}
                  aria-haspopup="menu"
                  aria-label="เมนูบัญชี Google"
                  className="sanctuary-subtle glass-interactive inline-flex h-10 items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:px-3"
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
                        <span>ซิงค์คลาวด์แล้ว</span>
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

                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            setIsAdminPanelOpen(true);
                          }}
                          className="flex min-h-[42px] w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-[13.5px] font-medium transition-colors hover:bg-[#EFE6D5] dark:hover:bg-[#242B3D]"
                        >
                          <span className="flex items-center gap-2.5">
                            <AdminCareIcon className="h-4 w-4 text-[var(--accent)]" />
                            <span>ห้องดูแลแอดมิน</span>
                          </span>
                          {hasAdminUnread && (
                            <span
                              aria-label="มีข้อความยังไม่อ่าน"
                              className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
                            />
                          )}
                        </button>
                      )}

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
                className="sanctuary-elevated glass-interactive inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:px-3.5 sm:text-[13px]"
              >
                {isAuthLoading ? (
                  <SpinnerRingIcon className="h-4 w-4 text-[var(--accent)]" />
                ) : (
                  <GoogleGIcon className="h-4 w-4 shrink-0" />
                )}
                <span className="hidden md:inline">เข้าสู่ระบบ Google</span>
                <span className="hidden min-[380px]:inline md:hidden">ล็อกอิน</span>
              </button>
            )}

            {/* Strict Admin-Only Button (ONLY visible to verified xox89m97@gmail.com) */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsAdminPanelOpen(true)}
                aria-label={hasAdminUnread ? 'แอดมิน (มีข้อความใหม่)' : 'แอดมิน'}
                title="ห้องดูแลแอดมิน"
                className="sanctuary-subtle glass-interactive relative inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:px-3.5"
              >
                <AdminCareIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="hidden sm:inline">แอดมิน</span>
                {hasAdminUnread && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-canvas)] sm:static sm:ring-0"
                  />
                )}
              </button>
            )}

            {/* Memory Book */}
            <button
              type="button"
              onClick={() => setIsMemoryModalOpen(true)}
              aria-label={`ความทรงจำ (${memories.length} รายการ)`}
              title="ความทรงจำ"
              className="sanctuary-subtle glass-interactive inline-flex h-10 min-w-[40px] items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:gap-1.5 sm:px-3.5"
            >
              <MemoryBookIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden sm:inline">ความทรงจำ</span>
              <span className="text-[12px] font-semibold text-[var(--accent)] tabular-nums">
                {memories.length}
              </span>
            </button>

            {/* Music */}
            <button
              type="button"
              onClick={() => setIsMusicOpen((o) => !o)}
              aria-label="เพลง"
              aria-pressed={isAnyMusicActive}
              title="เพลง"
              className={`glass-interactive inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full border py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:px-3.5 ${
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

            {/* Theme */}
            <button
              type="button"
              onClick={() => setIsThemeStudioOpen(true)}
              aria-label="ธีม"
              title="ธีม"
              className="sanctuary-subtle glass-interactive inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-[42px] sm:w-auto sm:px-3.5"
            >
              <PaletteLightIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="hidden sm:inline">ธีม</span>
            </button>
          </div>
        </div>

        {/* Inline Auth Error Notice */}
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

      {/* MAIN CHAT-FIRST SANCTUARY (Spacious, Calm, Liquid Glass) */}
      <main
        className={`mx-auto w-full max-w-[1220px] flex-1 px-3 pt-4 sm:px-8 sm:pt-6 ${
          isAnyMusicActive ? 'pb-24' : 'pb-6 sm:pb-8'
        }`}
      >
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[368px_1fr] lg:gap-7">
          {/* =================================================================
              MOBILE COLLAPSIBLE COMPANION BAR (< 1024px)
              ================================================================= */}
          <div className="lg:hidden">
            <div className="sanctuary-surface rounded-[22px] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="sanctuary-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                    <CompanionMascot
                      characterId={character.id}
                      characterName={activeCompanionName}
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
                      {activeCompanionName}
                    </p>
                    {petReply && (
                      <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                        {petReply}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleOpenHug}
                    aria-label="กอด"
                    className="sanctuary-subtle inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--accent)]"
                  >
                    <HugArmsIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMobileStageExpanded((e) => !e)}
                    aria-expanded={isMobileStageExpanded}
                    className="sanctuary-chrome glass-interactive inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)]"
                  >
                    <span>{isMobileStageExpanded ? 'ย่อ' : 'เวทีน้อง'}</span>
                    {isMobileStageExpanded ? (
                      <ChevronUpIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDownIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {isMobileStageExpanded && (
                <div className="animate-fade-up mt-3 border-t border-[var(--border-hairline)] pt-3">
                  <CompanionStage
                    characterId={character.id}
                    characterName={activeCompanionName}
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
                    aria-label="เลือกตัวละคร"
                    className="mt-3 grid grid-cols-4 gap-2"
                  >
                    {CHARACTER_PROFILES.map((item) => {
                      const active = item.id === character.id;
                      const stampName = getCompanionDisplayName(item.id, companionNames);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectCharacter(item.id)}
                          aria-pressed={active}
                          className={`glass-interactive flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[15px] px-1 py-1.5 text-[12px] font-medium transition-all ${
                            active
                              ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                              : 'sanctuary-chrome text-[var(--ink-secondary)]'
                          }`}
                        >
                          <CharacterAvatarIcon characterId={item.id} className="h-7 w-7" />
                          <span className="max-w-full truncate">{stampName}</span>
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
                      <span>กอด</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsBreathingOpen(true)}
                      className="sanctuary-chrome glass-interactive flex min-h-[42px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)]"
                    >
                      <BreatheWaveIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span>หายใจ</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCard}
                      className="sanctuary-chrome glass-interactive flex min-h-[42px] items-center justify-center gap-1.5 rounded-[14px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)]"
                    >
                      <LoveLetterIcon className="h-4 w-4 text-[var(--accent)]" />
                      <span>การ์ด</span>
                    </button>
                  </div>

                  {/* Clean Single-Line Comfort Contact */}
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[12px] text-[var(--ink-secondary)]">
                    <PhoneCareIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    <span>ไม่สบายใจ โทร</span>
                    <a
                      href="tel:0659126024"
                      className="font-semibold text-[var(--accent)] tabular-nums hover:underline"
                    >
                      065-912-6024
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href="tel:1323"
                      className="font-medium text-[var(--ink-primary)] tabular-nums hover:underline"
                    >
                      สายด่วน 1323
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* =================================================================
              DESKTOP LEFT COLUMN: AIRY LIVING COMPANION STAGE (368px)
              ================================================================= */}
          <aside className="hidden lg:sticky lg:top-[5.75rem] lg:block">
            <div className="sanctuary-surface rounded-[28px] p-5">
              {/* Minimal Companion Name */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-display truncate text-[17.5px] font-semibold text-[var(--ink-primary)]">
                  {activeCompanionName}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCharacterModalOpen(true)}
                  aria-label="ดูเพื่อนทั้งหมด"
                  className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
                >
                  <CompanionSwitchIcon className="h-3.5 w-3.5" />
                  <span>ทั้งหมด</span>
                </button>
              </div>

              {/* Open Interactive Living Stage */}
              <CompanionStage
                characterId={character.id}
                characterName={activeCompanionName}
                emotion={emotion}
                isThinking={isReplying}
                petReply={petReply}
                onPet={handlePetHead}
                sfxEnabled={charSfxEnabled}
                onToggleSfx={handleToggleCharSfx}
                compact
              />

              {/* 4 Companion Stamps */}
              <div
                role="group"
                aria-label="เลือกตัวละคร"
                className="mt-4 grid grid-cols-4 gap-1.5"
              >
                {CHARACTER_PROFILES.map((item) => {
                  const active = item.id === character.id;
                  const stampName = getCompanionDisplayName(item.id, companionNames);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCharacter(item.id)}
                      aria-pressed={active}
                      className={`glass-interactive flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-[15px] px-1 py-1.5 text-[11.5px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                        active
                          ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)] shadow-xs'
                          : 'sanctuary-chrome text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <CharacterAvatarIcon characterId={item.id} className="h-7.5 w-7.5" />
                      <span className="max-w-full truncate">{stampName}</span>
                    </button>
                  );
                })}
              </div>

              {/* 3 Short Care Buttons */}
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleOpenHug}
                  className="sanctuary-chrome glass-interactive flex min-h-[48px] items-center justify-center gap-1.5 rounded-[15px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <HugArmsIcon className="h-4 w-4 text-[var(--accent)]" />
                  <span>กอด</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsBreathingOpen(true)}
                  className="sanctuary-chrome glass-interactive flex min-h-[48px] items-center justify-center gap-1.5 rounded-[15px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <BreatheWaveIcon className="h-4 w-4 text-[var(--accent)]" />
                  <span>หายใจ</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenCard}
                  className="sanctuary-chrome glass-interactive flex min-h-[48px] items-center justify-center gap-1.5 rounded-[15px] px-2 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                >
                  <LoveLetterIcon className="h-4 w-4 text-[var(--accent)]" />
                  <span>การ์ด</span>
                </button>
              </div>

              {/* Single Clean Comfort Phone Line */}
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-t border-[var(--border-hairline)] pt-3.5 text-center text-[12px] text-[var(--ink-secondary)]">
                <PhoneCareIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>ไม่สบายใจ โทร</span>
                <a
                  href="tel:0659126024"
                  className="font-semibold text-[var(--accent)] tabular-nums hover:underline"
                >
                  065-912-6024
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="tel:1323"
                  className="font-medium text-[var(--ink-primary)] tabular-nums hover:underline"
                >
                  สายด่วน 1323
                </a>
              </p>
            </div>
          </aside>

          {/* =================================================================
              RIGHT COLUMN: CALM, SPACIOUS CHAT-FIRST SANCTUARY
              ================================================================= */}
          <section className="min-w-0">
            <div className="sanctuary-surface chat-sanctuary-card relative flex min-h-[calc(100dvh-12.5rem)] flex-col overflow-hidden rounded-[26px] sm:rounded-[28px] lg:h-[calc(100vh-8rem)] lg:min-h-[580px]">
              {/* Animated Living Canvas Backdrop Inside Chat Room */}
              <ChatLivingBackdrop
                atmosphere={themeConfig.atmosphere}
                lightIntensity={themeConfig.lightIntensity}
              />

              {/* Quiet Chat Header */}
              <div className="chat-sanctuary-chrome relative z-10 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-3 sm:px-7 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="sanctuary-subtle flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                    <CharacterAvatarIcon characterId={character.id} className="h-6 w-6" />
                  </span>
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p className="font-display truncate text-[15.5px] font-semibold text-[var(--ink-primary)]">
                      {activeCompanionName}
                    </p>
                    {authUser && chatMode === 'admin' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[var(--accent)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>กำลังคุยสดกับแอดมิน</span>
                      </span>
                    )}
                    {isCloudSyncing && (
                      <span className="truncate text-[11.5px] text-[var(--ink-muted)]">
                        กำลังซิงค์...
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!authUser && (
                    <button
                      type="button"
                      onClick={() => setIsProfileModalOpen(true)}
                      aria-label="ตั้งค่าชื่อเล่นและสไตล์การคุย"
                      title="ชื่อเล่นและสไตล์การคุย"
                      className="sanctuary-subtle inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:w-auto sm:gap-1.5 sm:px-3"
                    >
                      <UserProfileIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span className="hidden text-[12px] font-medium sm:inline">โปรไฟล์</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleStartFreshChat}
                    title="เริ่มบทสนทนาใหม่"
                    className="sanctuary-subtle inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium whitespace-nowrap text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <ResetLoopIcon className="h-3.5 w-3.5" />
                    <span>เริ่มใหม่</span>
                  </button>
                </div>
              </div>

              {/* Spacious Scrollable Message Thread */}
              <div className="relative z-10 flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const msgChar = getCharacterProfile(msg.characterId ?? character.id);
                  const isNamedAdmin =
                    !isUser && msg.senderType === 'admin' && Boolean(msg.senderName?.trim());
                  return (
                    <div
                      key={msg.id}
                      className={`animate-fade-up flex flex-col ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      {isUser ? (
                        <div className="relative max-w-[85%] rounded-[20px] rounded-tr-[6px] border border-[var(--border-hairline)] bg-[var(--user-bubble-bg)] px-4.5 py-3 shadow-xs sm:max-w-[75%] sm:px-5 sm:py-3.5">
                          <p className="prose-reading whitespace-pre-line text-[var(--ink-primary)]">
                            {msg.content}
                          </p>
                          <p className="mt-1 text-right text-[11px] text-[var(--ink-muted)] tabular-nums">
                            {msg.timestamp}
                          </p>
                        </div>
                      ) : (
                        <div className="max-w-[92%] sm:max-w-[84%]">
                          <div className="journal-ruled-paper sanctuary-elevated rounded-[22px] rounded-tl-[6px] px-5 py-4 shadow-xs sm:px-6 sm:py-4.5">
                            <div className="mb-2 flex items-center justify-between gap-3">
                              {isNamedAdmin ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-display text-[12px] font-semibold text-[var(--accent)]">
                                  <AdminCareIcon className="h-3.5 w-3.5 shrink-0" />
                                  <span>{msg.senderName}</span>
                                </span>
                              ) : (
                                <span className="font-display text-[13px] font-semibold text-[var(--accent)]">
                                  {getCompanionDisplayName(msgChar.id, companionNames)}
                                </span>
                              )}
                              <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                                {msg.timestamp}
                              </span>
                            </div>

                            <p className="prose-reading max-w-prose whitespace-pre-line text-[var(--ink-primary)]">
                              {msg.content}
                            </p>

                            {msg.gentleStep && msg.gentleStep.trim().length > 0 && (
                              <div className="mt-3.5 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--step-tint-bg)] px-3.5 py-2.5">
                                <p className="prose-reading max-w-prose text-[14px] text-[var(--ink-primary)]">
                                  {msg.gentleStep}
                                </p>
                              </div>
                            )}
                          </div>

                          {msg.rememberedFacts && msg.rememberedFacts.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setIsMemoryModalOpen(true)}
                              className="mt-1.5 inline-flex items-center gap-1.5 px-1.5 py-1 text-left text-[11.5px] font-medium text-[var(--accent)] transition-opacity hover:underline"
                            >
                              <MemoryBookIcon className="h-3.5 w-3.5 shrink-0" />
                              <span>จดจำไว้แล้ว</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isReplying && (
                  <div className="animate-fade-up flex flex-col items-start">
                    <div className="sanctuary-subtle inline-flex items-center gap-2 rounded-[20px] rounded-tl-[6px] px-4 py-2.5 text-[13.5px] text-[var(--ink-secondary)]">
                      <CharacterAvatarIcon characterId={character.id} className="h-5.5 w-5.5" />
                      <span className="font-prose">{activeCompanionName}กำลังพิมพ์...</span>
                    </div>
                  </div>
                )}

                {!isReplying && isAdminTyping && (
                  <div className="animate-fade-up flex flex-col items-start">
                    <div className="sanctuary-subtle inline-flex items-center gap-2.5 rounded-[20px] rounded-tl-[6px] px-4 py-2.5 text-[13.5px] text-[var(--ink-secondary)]">
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span className="typing-dot typing-dot-1 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        <span className="typing-dot typing-dot-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        <span className="typing-dot typing-dot-3 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      </span>
                      <span className="font-prose">กำลังพิมพ์...</span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* 5 Short Quick Chips + Clean Chat Composer with Thai Voice-to-Text Mic */}
              <div className="chat-sanctuary-chrome relative z-10 border-t border-[var(--border-hairline)] px-4 py-3.5 sm:px-7 sm:py-4">
                <div
                  aria-label="ทางลัดเริ่มคุย"
                  className="mb-2.5 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0"
                >
                  {CHAT_STARTER_CHIPS.map((chip) => {
                    const isSelected = activeTopicId === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        disabled={isReplying}
                        onClick={() => handleSendChatMessage(chip.starterText, chip.id)}
                        className={`min-h-[34px] shrink-0 rounded-full border px-3.5 py-1 text-[12.5px] font-medium whitespace-nowrap transition-colors disabled:opacity-50 ${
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

                {voiceNotice && (
                  <p
                    role="status"
                    className="mb-2 text-[12px] font-medium text-[var(--accent)]"
                  >
                    {voiceNotice}
                  </p>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                  className="flex items-end gap-2"
                >
                  <label htmlFor="chat-reply-input" className="sr-only">
                    {authUser && chatMode === 'admin'
                      ? 'พิมพ์ข้อความคุยสดกับแอดมิน'
                      : `พิมพ์ข้อความคุยกับ${activeCompanionName}`}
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
                    placeholder={
                      isVoiceListening
                        ? 'กำลังฟังเสียงพูดภาษาไทย...'
                        : authUser && chatMode === 'admin'
                          ? 'พิมพ์คุยสดกับเจ้าของบ้านพักใจ...'
                          : `พิมพ์คุยกับ${activeCompanionName}...`
                    }
                    className="prose-reading sanctuary-subtle max-h-32 min-h-[46px] flex-1 resize-none rounded-[18px] px-4 py-2.5 text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />

                  {/* Compact Thai Voice-to-Text Mic Button */}
                  <button
                    type="button"
                    disabled={isReplying}
                    onClick={handleToggleVoiceInput}
                    aria-label={isVoiceListening ? 'หยุดรับเสียงพูด' : 'พูดเป็นข้อความภาษาไทย'}
                    aria-pressed={isVoiceListening}
                    title={isVoiceListening ? 'กำลังฟังอยู่ · แตะเพื่อหยุด' : 'พูดแทนการพิมพ์'}
                    className={`relative inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border transition-all active:scale-[0.96] disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isVoiceListening
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'sanctuary-subtle text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {isVoiceListening && (
                      <span
                        aria-hidden="true"
                        className="animate-mic-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--accent)]"
                      />
                    )}
                    <MicVoiceIcon className="h-4.5 w-4.5" />
                  </button>

                  <button
                    type="submit"
                    disabled={isReplying || !chatInput.trim()}
                    aria-label="ส่งข้อความ"
                    className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <SendPaperPlaneIcon className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Modals & Persistent 2-Tab Music Player */}
      <WelcomeProfileModal
        isOpen={isProfileModalOpen}
        initialProfile={userProfile}
        initialCompanionNames={companionNames}
        characterId={character.id}
        characterName={activeCompanionName}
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
        characterName={activeCompanionName}
        memories={memories}
        moods={moods}
        lastSummary={lastSummary}
        isSignedIn={Boolean(authUser)}
        userEmail={authUser?.email}
        isAuthLoading={isAuthLoading}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onAddMemory={handleAddMemory}
        onDeleteMemory={handleDeleteMemory}
        onSaveMood={handleSaveMood}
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
        companionNames={companionNames}
        onSelect={handleSelectCharacter}
        onClose={() => setIsCharacterModalOpen(false)}
      />

      <HugOverlay
        isOpen={isHugOpen}
        characterId={character.id}
        characterName={activeCompanionName}
        message={personalizeName(
          character.hugMessages[hugMessageIndex % character.hugMessages.length],
          activeCompanionName,
          userProfile,
          character.name
        )}
        hugCount={hugCount}
        onHugAgain={handleHugAgain}
        onClose={handleCloseHug}
      />

      <BreathingModal
        isOpen={isBreathingOpen}
        characterId={character.id}
        characterName={activeCompanionName}
        onClose={() => setIsBreathingOpen(false)}
      />

      <EncouragementCardModal
        isOpen={isCardOpen}
        card={cardData}
        isLoading={isCardLoading}
        theme={cardThemeMode}
        characterId={character.id}
        characterName={activeCompanionName}
        onRefresh={() => fetchEncouragementCard(true)}
        onClose={() => setIsCardOpen(false)}
      />

      <AdminPanelModal
        isOpen={isAdmin && isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        rooms={adminRooms}
        currentAdminUid={authUser?.uid}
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
