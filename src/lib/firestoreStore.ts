import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  AdminUserRoom,
  CharacterId,
  ChatMessage,
  ChatMode,
  CompanionNames,
  DailyMoodEntry,
  MemoryCategory,
  MessageSenderType,
  MoodId,
  NewMemoryDraft,
  NongMekEmotion,
  ThemeConfig,
  UserGender,
  UserMemory,
  UserProfile,
} from '../types';
import { auth, db } from './firebase';

export enum FirestoreOperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: FirestoreOperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: FirestoreOperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

/* ============================================================================
   GUEST LOCAL STORAGE KEYS
   ============================================================================ */
export const GUEST_MESSAGES_KEY = 'baan-phak-jai-guest-messages-v1';
export const GUEST_MEMORIES_KEY = 'baan-phak-jai-guest-memories-v1';
export const GUEST_SUMMARY_KEY = 'baan-phak-jai-guest-summary-v1';
export const GUEST_COMPANION_NAMES_KEY = 'baan-phak-jai-companion-names-v1';
export const GUEST_MOODS_KEY = 'baan-phak-jai-guest-moods-v1';

/* ============================================================================
   STRICT SCHEMA SANITIZERS (100% aligned with Firestore Security Rules)
   ============================================================================ */

const VALID_GENDERS = new Set<UserGender>(['female', 'male', 'neutral']);
const VALID_COMPANIONS = new Set<CharacterId>(['cloud', 'bird', 'hamster', 'dog']);
const VALID_MOODS = new Set<MoodId>(['calm', 'happy', 'tired', 'sad', 'anxious']);
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_EMOTIONS = new Set<NongMekEmotion>([
  'greeting',
  'listening',
  'empathy',
  'hugging',
  'cheering',
  'petting',
]);
const VALID_MEMORY_CATEGORIES = new Set<MemoryCategory>([
  'profile',
  'life',
  'work',
  'feeling',
  'preference',
  'relationship',
  'other',
]);

export function sanitizeGender(val: unknown): UserGender {
  return typeof val === 'string' && VALID_GENDERS.has(val as UserGender)
    ? (val as UserGender)
    : 'neutral';
}

export function sanitizeCompanionId(val: unknown): CharacterId {
  return typeof val === 'string' && VALID_COMPANIONS.has(val as CharacterId)
    ? (val as CharacterId)
    : 'cloud';
}

export function sanitizeCompanionNames(raw: unknown): CompanionNames {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const cleanOne = (v: unknown): string => {
    if (typeof v !== 'string') return '';
    return v.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 30);
  };
  return {
    cloud: cleanOne(obj.cloud),
    bird: cleanOne(obj.bird),
    hamster: cleanOne(obj.hamster),
    dog: cleanOne(obj.dog),
  };
}

export function hasAnyCustomCompanionName(names: CompanionNames): boolean {
  return Boolean(names.cloud || names.bird || names.hamster || names.dog);
}

export function sanitizeMoodId(val: unknown): MoodId {
  return typeof val === 'string' && VALID_MOODS.has(val as MoodId)
    ? (val as MoodId)
    : 'calm';
}

export function isValidMoodDateKey(val: unknown): val is string {
  return typeof val === 'string' && DATE_KEY_REGEX.test(val);
}

export function sanitizeMoodNote(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 160);
  return trimmed.length > 0 ? trimmed : null;
}

export function sanitizeNullableCompanionId(val: unknown): CharacterId | null {
  return typeof val === 'string' && VALID_COMPANIONS.has(val as CharacterId)
    ? (val as CharacterId)
    : null;
}

export function sanitizeNullableEmotion(val: unknown): NongMekEmotion | null {
  return typeof val === 'string' && VALID_EMOTIONS.has(val as NongMekEmotion)
    ? (val as NongMekEmotion)
    : null;
}

export function sanitizeMemoryCategory(val: unknown): MemoryCategory {
  return typeof val === 'string' && VALID_MEMORY_CATEGORIES.has(val as MemoryCategory)
    ? (val as MemoryCategory)
    : 'other';
}

export function sanitizeImportance(val: unknown): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : 3;
  return Math.max(1, Math.min(5, num));
}

function sanitizeNullableString(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizeHttpsPhotoURL(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed.startsWith('https://') || trimmed.length > 500) return null;
  return trimmed;
}

function sanitizeNickname(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, 40);
}

function sanitizeLastSummary(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, 600);
}

export function sanitizeChatMode(val: unknown): ChatMode {
  return val === 'admin' ? 'admin' : 'ai';
}

export function sanitizeSenderType(val: unknown, role: 'user' | 'assistant'): MessageSenderType {
  if (val === 'admin' || val === 'ai' || val === 'user') return val;
  return role === 'user' ? 'user' : 'ai';
}

function mapDocToChatMessage(id: string, data: Record<string, unknown>): ChatMessage {
  const role: 'user' | 'assistant' = data.role === 'user' ? 'user' : 'assistant';
  const createdMs = toMillis(data.createdAt);
  const senderType = sanitizeSenderType(data.senderType, role);
  const senderName =
    typeof data.senderName === 'string' && data.senderName.trim().length > 0
      ? data.senderName.trim().slice(0, 60)
      : null;

  return {
    id,
    role,
    content: typeof data.text === 'string' ? data.text : '',
    gentleStep:
      typeof data.gentleStep === 'string' && data.gentleStep.trim() ? data.gentleStep : undefined,
    characterId: sanitizeNullableCompanionId(data.companionId) ?? undefined,
    emotion: sanitizeNullableEmotion(data.emotion) ?? undefined,
    topic: typeof data.topic === 'string' ? data.topic : null,
    senderType,
    senderName,
    timestamp: formatThaiTime(createdMs),
    createdAtMs: createdMs,
  };
}

export function sanitizeThemeConfigForFirestore(
  config: ThemeConfig
): Record<string, string | number | boolean | null> {
  return {
    atmosphere: String(config.atmosphere),
    surface: String(config.surface),
    customAccent: typeof config.customAccent === 'string' ? config.customAccent.slice(0, 16) : null,
    glassBlur: Number(config.glassBlur) || 18,
    glassOpacity: Number(config.glassOpacity) || 0.72,
    lightIntensity: Number(config.lightIntensity) || 72,
    fontSize: config.fontSize === 'large' ? 'large' : 'normal',
  };
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function formatThaiTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/* ============================================================================
   MEMORY DEDUPLICATION HELPER
   ============================================================================ */

export function normalizeFactKey(fact: string): string {
  return fact.toLowerCase().replace(/\s+/g, '').replace(/[.,!?'"“”ๆ]/g, '');
}

export function filterNewUniqueMemories(
  existing: UserMemory[],
  incoming: NewMemoryDraft[]
): NewMemoryDraft[] {
  const existingKeys = new Set(existing.map((m) => normalizeFactKey(m.fact)));
  const unique: NewMemoryDraft[] = [];

  for (const item of incoming) {
    const cleanFact = item.fact.trim().slice(0, 300);
    if (!cleanFact) continue;
    const key = normalizeFactKey(cleanFact);
    if (!key || existingKeys.has(key)) continue;
    // Also check strong substring overlap to avoid near-duplicate memories
    let isNearDup = false;
    for (const prev of existingKeys) {
      if (prev.length >= 6 && key.length >= 6 && (prev.includes(key) || key.includes(prev))) {
        isNearDup = true;
        break;
      }
    }
    if (isNearDup) continue;

    existingKeys.add(key);
    unique.push({
      fact: cleanFact,
      category: sanitizeMemoryCategory(item.category),
      importance: sanitizeImportance(item.importance),
    });
  }

  return unique;
}

/* ============================================================================
   GUEST LOCAL STORAGE PERSISTENCE
   ============================================================================ */

export function loadGuestMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ChatMessage =>
          typeof m === 'object' &&
          m !== null &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-60);
  } catch {
    return [];
  }
}

export function saveGuestMessages(messages: ChatMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_MESSAGES_KEY, JSON.stringify(messages.slice(-60)));
  } catch {
    // ignore quota error
  }
}

export function clearGuestMessages(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_MESSAGES_KEY);
  } catch {
    // ignore
  }
}

export function loadGuestMemories(): UserMemory[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_MEMORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is UserMemory =>
          typeof m === 'object' &&
          m !== null &&
          typeof m.id === 'string' &&
          typeof m.fact === 'string' &&
          m.fact.trim().length > 0
      )
      .map((m) => ({
        id: m.id,
        fact: m.fact.trim().slice(0, 300),
        category: sanitizeMemoryCategory(m.category),
        importance: sanitizeImportance(m.importance),
        createdAt: typeof m.createdAt === 'number' ? m.createdAt : Date.now(),
        updatedAt: typeof m.updatedAt === 'number' ? m.updatedAt : Date.now(),
      }))
      .slice(0, 80);
  } catch {
    return [];
  }
}

export function saveGuestMemories(memories: UserMemory[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_MEMORIES_KEY, JSON.stringify(memories.slice(0, 80)));
  } catch {
    // ignore
  }
}

export function clearGuestMemories(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_MEMORIES_KEY);
  } catch {
    // ignore
  }
}

export function loadGuestSummary(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(GUEST_SUMMARY_KEY) ?? '').trim().slice(0, 600);
  } catch {
    return '';
  }
}

export function saveGuestSummary(summary: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_SUMMARY_KEY, summary.trim().slice(0, 600));
  } catch {
    // ignore
  }
}

export function loadGuestCompanionNames(): CompanionNames {
  if (typeof window === 'undefined') return { cloud: '', bird: '', hamster: '', dog: '' };
  try {
    const raw = window.localStorage.getItem(GUEST_COMPANION_NAMES_KEY);
    if (!raw) return { cloud: '', bird: '', hamster: '', dog: '' };
    return sanitizeCompanionNames(JSON.parse(raw));
  } catch {
    return { cloud: '', bird: '', hamster: '', dog: '' };
  }
}

export function saveGuestCompanionNames(names: CompanionNames): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      GUEST_COMPANION_NAMES_KEY,
      JSON.stringify(sanitizeCompanionNames(names))
    );
  } catch {
    // ignore
  }
}

export function loadGuestMoods(): DailyMoodEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_MOODS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .filter((item) => isValidMoodDateKey(item.date))
      .map((item) => ({
        date: item.date as string,
        mood: sanitizeMoodId(item.mood),
        note: sanitizeMoodNote(item.note),
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 120);
  } catch {
    return [];
  }
}

export function saveGuestMoods(moods: DailyMoodEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_MOODS_KEY, JSON.stringify(moods.slice(0, 120)));
  } catch {
    // ignore
  }
}

export function clearGuestMoods(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_MOODS_KEY);
  } catch {
    // ignore
  }
}

/* ============================================================================
   CLOUD FIRESTORE OPERATIONS (/users/{uid}, messages, memories, moods)
   ============================================================================ */

export interface CloudUserSnapshot {
  profile: UserProfile;
  companionId: CharacterId;
  companionNames: CompanionNames;
  chatMode: ChatMode;
  lastSummary: string;
  themeConfig?: Partial<ThemeConfig>;
  messages: ChatMessage[];
  memories: UserMemory[];
  moods: DailyMoodEntry[];
  isNewCloudUser: boolean;
}

/**
 * Loads or creates /users/{uid} and merges/migrates Guest messages, memories, companionNames, & moods
 * strictly adhering to Firestore Security Rules (NEVER sends uid, createdAt, chatMode, or adminTypingAt on owner updates!).
 */
export async function syncAndMigrateUserOnLogin(params: {
  user: User;
  localProfile: UserProfile;
  localCompanionId: CharacterId;
  localCompanionNames: CompanionNames;
  localThemeConfig: ThemeConfig;
  guestMessages: ChatMessage[];
  guestMemories: UserMemory[];
  guestMoods: DailyMoodEntry[];
  guestSummary: string;
}): Promise<CloudUserSnapshot> {
  const {
    user,
    localProfile,
    localCompanionId,
    localCompanionNames,
    localThemeConfig,
    guestMessages,
    guestMemories,
    guestMoods,
    guestSummary,
  } = params;

  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  let resolvedProfile: UserProfile;
  let resolvedCompanionId: CharacterId = sanitizeCompanionId(localCompanionId);
  let resolvedCompanionNames: CompanionNames = sanitizeCompanionNames(localCompanionNames);
  let resolvedChatMode: ChatMode = 'ai';
  let resolvedSummary = sanitizeLastSummary(guestSummary);
  let resolvedThemeConfig: Partial<ThemeConfig> | undefined;
  let isNewCloudUser = false;

  if (!snap.exists()) {
    isNewCloudUser = true;
    const defaultNick =
      sanitizeNickname(localProfile.nickname) ||
      sanitizeNickname(user.displayName?.split(/\s+/)[0] ?? '');

    resolvedProfile = {
      gender: sanitizeGender(localProfile.gender),
      nickname: defaultNick,
      completed: true,
    };

    // CREATE /users/{uid}: ONLY allowed keys, including required uid & createdAt
    await setDoc(userRef, {
      uid: user.uid,
      gender: resolvedProfile.gender,
      companionId: resolvedCompanionId,
      companionNames: resolvedCompanionNames,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      displayName: sanitizeNullableString(user.displayName, 100),
      email: sanitizeNullableString(user.email, 200),
      photoURL: sanitizeHttpsPhotoURL(user.photoURL),
      nickname: sanitizeNickname(resolvedProfile.nickname),
      lastSummary: sanitizeLastSummary(resolvedSummary),
      themeConfig: sanitizeThemeConfigForFirestore(localThemeConfig),
    });
  } else {
    const data = snap.data() as Record<string, unknown>;
    const cloudGender = sanitizeGender(data.gender);
    const cloudNickname = sanitizeNickname(data.nickname);
    const cloudCompanion = sanitizeCompanionId(data.companionId);
    const cloudCompanionNames = sanitizeCompanionNames(data.companionNames);
    const cloudSummary = sanitizeLastSummary(data.lastSummary);
    resolvedChatMode = sanitizeChatMode(data.chatMode);

    resolvedCompanionId = cloudCompanion;
    resolvedCompanionNames = hasAnyCustomCompanionName(cloudCompanionNames)
      ? cloudCompanionNames
      : sanitizeCompanionNames(localCompanionNames);
    resolvedSummary = cloudSummary || sanitizeLastSummary(guestSummary);
    resolvedProfile = {
      gender: cloudGender,
      nickname: cloudNickname || sanitizeNickname(localProfile.nickname),
      completed: true,
    };

    if (data.themeConfig && typeof data.themeConfig === 'object') {
      resolvedThemeConfig = data.themeConfig as Partial<ThemeConfig>;
    }

    // UPDATE /users/{uid}: NEVER send uid, createdAt, chatMode, or adminTypingAt!
    const updatePayload: Record<string, unknown> = {
      displayName: sanitizeNullableString(user.displayName, 100),
      email: sanitizeNullableString(user.email, 200),
      photoURL: sanitizeHttpsPhotoURL(user.photoURL),
      updatedAt: serverTimestamp(),
    };

    if (!cloudNickname && resolvedProfile.nickname) {
      updatePayload.nickname = sanitizeNickname(resolvedProfile.nickname);
    }
    if (!cloudSummary && resolvedSummary) {
      updatePayload.lastSummary = sanitizeLastSummary(resolvedSummary);
    }
    if (!hasAnyCustomCompanionName(cloudCompanionNames) && hasAnyCustomCompanionName(resolvedCompanionNames)) {
      updatePayload.companionNames = resolvedCompanionNames;
    }

    await updateDoc(userRef, updatePayload);
  }

  // Load existing Cloud messages (ordered asc, latest 80)
  const messagesCol = collection(db, 'users', user.uid, 'messages');
  const msgQuery = query(messagesCol, orderBy('createdAt', 'asc'), limitToLast(80));
  const msgSnap = await getDocs(msgQuery);

  const cloudMessages: ChatMessage[] = msgSnap.docs.map((d) =>
    mapDocToChatMessage(d.id, d.data() as Record<string, unknown>)
  );

  // Load existing Cloud memories
  const memoriesCol = collection(db, 'users', user.uid, 'memories');
  const memQuery = query(memoriesCol, orderBy('updatedAt', 'desc'), limit(80));
  const memSnap = await getDocs(memQuery);

  const cloudMemories: UserMemory[] = memSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      fact: typeof data.fact === 'string' ? data.fact : '',
      category: sanitizeMemoryCategory(data.category),
      importance: sanitizeImportance(data.importance),
      createdAt: toMillis(data.createdAt),
      updatedAt: toMillis(data.updatedAt),
    };
  });

  // Migrate Guest messages into Cloud if Guest had messages (only non-welcome messages, up to 25)
  const migratableGuestMsgs = guestMessages
    .filter((m) => !m.id.startsWith('welcome-') && m.content.trim().length > 0)
    .slice(-25);

  const mergedMessages = [...cloudMessages];
  if (migratableGuestMsgs.length > 0) {
    // Avoid duplicating identical recent content already stored in Cloud
    const existingRecentTexts = new Set(
      cloudMessages.slice(-20).map((m) => `${m.role}:${m.content.trim()}`)
    );

    for (const gm of migratableGuestMsgs) {
      const sig = `${gm.role}:${gm.content.trim()}`;
      if (existingRecentTexts.has(sig)) continue;
      const saved = await appendCloudMessage(user.uid, gm);
      if (saved) {
        mergedMessages.push(saved);
        existingRecentTexts.add(sig);
      }
    }
    clearGuestMessages();
  }

  // Migrate Guest memories into Cloud (deduplicated)
  const mergedMemories = [...cloudMemories];
  if (guestMemories.length > 0) {
    const draftsToAdd = filterNewUniqueMemories(
      cloudMemories,
      guestMemories.map((m) => ({
        fact: m.fact,
        category: m.category,
        importance: m.importance,
      }))
    );

    for (const draft of draftsToAdd) {
      const added = await addCloudMemory(user.uid, draft);
      if (added) {
        mergedMemories.unshift(added);
      }
    }
    clearGuestMemories();
  }

  // Load existing Cloud moods (latest 90 days)
  const moodsCol = collection(db, 'users', user.uid, 'moods');
  let cloudMoods: DailyMoodEntry[] = [];
  try {
    const moodQuery = query(moodsCol, orderBy('date', 'desc'), limit(90));
    const moodSnap = await getDocs(moodQuery);
    cloudMoods = moodSnap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const dateKey = isValidMoodDateKey(data.date) ? data.date : d.id;
        return {
          date: dateKey,
          mood: sanitizeMoodId(data.mood),
          note: sanitizeMoodNote(data.note),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        };
      })
      .filter((entry) => isValidMoodDateKey(entry.date));
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.LIST, `users/${user.uid}/moods`);
  }

  // Migrate Guest moods into Cloud without overwriting existing cloud dates
  const mergedMoodsMap = new Map<string, DailyMoodEntry>();
  cloudMoods.forEach((m) => mergedMoodsMap.set(m.date, m));
  if (guestMoods.length > 0) {
    for (const gm of guestMoods.slice(0, 30)) {
      if (!isValidMoodDateKey(gm.date) || mergedMoodsMap.has(gm.date)) continue;
      try {
        const savedMood = await saveCloudMoodEntry(user.uid, gm.date, gm.mood, gm.note);
        mergedMoodsMap.set(savedMood.date, savedMood);
      } catch {
        // non-blocking
      }
    }
    clearGuestMoods();
  }
  const mergedMoods = Array.from(mergedMoodsMap.values()).sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  // Sort memories by importance desc, then updatedAt desc
  mergedMemories.sort((a, b) => {
    if (b.importance !== a.importance) return b.importance - a.importance;
    return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
  });

  return {
    profile: resolvedProfile,
    companionId: resolvedCompanionId,
    companionNames: resolvedCompanionNames,
    chatMode: resolvedChatMode,
    lastSummary: resolvedSummary,
    themeConfig: resolvedThemeConfig,
    messages: mergedMessages,
    memories: mergedMemories,
    moods: mergedMoods,
    isNewCloudUser,
  };
}

/**
 * Updates mutable fields on /users/{uid}.
 * NEVER sends uid, createdAt, chatMode, or adminTypingAt!
 */
export async function updateCloudUserFields(
  uid: string,
  fields: {
    gender?: UserGender;
    companionId?: CharacterId;
    companionNames?: CompanionNames;
    nickname?: string;
    lastSummary?: string;
    themeConfig?: ThemeConfig;
  }
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (fields.gender !== undefined) {
    payload.gender = sanitizeGender(fields.gender);
  }
  if (fields.companionId !== undefined) {
    payload.companionId = sanitizeCompanionId(fields.companionId);
  }
  if (fields.companionNames !== undefined) {
    payload.companionNames = sanitizeCompanionNames(fields.companionNames);
  }
  if (fields.nickname !== undefined) {
    payload.nickname = sanitizeNickname(fields.nickname);
  }
  if (fields.lastSummary !== undefined) {
    payload.lastSummary = sanitizeLastSummary(fields.lastSummary);
  }
  if (fields.themeConfig !== undefined) {
    payload.themeConfig = sanitizeThemeConfigForFirestore(fields.themeConfig);
  }

  await updateDoc(userRef, payload);
}

/**
 * Save or update a daily mood entry at /users/{uid}/moods/{YYYY-MM-DD}.
 * Strictly matches Firestore Rules:
 * - CREATE (setDoc): { date, mood, note, createdAt, updatedAt }
 * - UPDATE (updateDoc): { mood, note, updatedAt } (NEVER modifies date or createdAt!)
 */
export async function saveCloudMoodEntry(
  uid: string,
  dateKey: string,
  mood: MoodId,
  note?: string | null
): Promise<DailyMoodEntry> {
  if (!isValidMoodDateKey(dateKey)) {
    throw new Error(`Invalid mood date key: ${dateKey}`);
  }
  const cleanMood = sanitizeMoodId(mood);
  const cleanNote = sanitizeMoodNote(note);
  const moodRef = doc(db, 'users', uid, 'moods', dateKey);

  try {
    const existing = await getDoc(moodRef);
    const nowMs = Date.now();
    if (!existing.exists()) {
      await setDoc(moodRef, {
        date: dateKey,
        mood: cleanMood,
        note: cleanNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        date: dateKey,
        mood: cleanMood,
        note: cleanNote,
        createdAt: nowMs,
        updatedAt: nowMs,
      };
    }

    await updateDoc(moodRef, {
      mood: cleanMood,
      note: cleanNote,
      updatedAt: serverTimestamp(),
    });
    const prevData = existing.data() as Record<string, unknown>;
    return {
      date: dateKey,
      mood: cleanMood,
      note: cleanNote,
      createdAt: toMillis(prevData.createdAt) || nowMs,
      updatedAt: nowMs,
    };
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.WRITE, `users/${uid}/moods/${dateKey}`);
    throw error;
  }
}

/**
 * Real-time listener on /users/{uid}/moods (latest 90 entries).
 */
export function subscribeToUserMoods(
  uid: string,
  onMoods: (moods: DailyMoodEntry[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const moodsCol = collection(db, 'users', uid, 'moods');
  const q = query(moodsCol, orderBy('date', 'desc'), limit(90));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const dateKey = isValidMoodDateKey(data.date) ? data.date : d.id;
          return {
            date: dateKey,
            mood: sanitizeMoodId(data.mood),
            note: sanitizeMoodNote(data.note),
            createdAt: toMillis(data.createdAt),
            updatedAt: toMillis(data.updatedAt),
          };
        })
        .filter((entry) => isValidMoodDateKey(entry.date));
      onMoods(list);
    },
    (error) => {
      logFirestoreError(error, FirestoreOperationType.LIST, `users/${uid}/moods`);
      onError?.(error);
    }
  );
}

/**
 * Owner updates /users/{uid} preview metadata when sending a message.
 * NEVER sends uid, createdAt, or chatMode!
 */
export async function markOwnerUserMessageSent(uid: string, text: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const preview = text.trim().slice(0, 180);
  try {
    await updateDoc(userRef, {
      lastMessagePreview: preview,
      lastMessageAt: serverTimestamp(),
      hasUnreadForAdmin: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.UPDATE, `users/${uid}`);
  }
}

/**
 * Append-only write to /users/{uid}/messages/{messageId} using addDoc ONLY.
 * Strictly matches Firestore Rules (including senderType & senderName).
 */
export async function appendCloudMessage(
  uid: string,
  msg: Omit<ChatMessage, 'id'> & { id?: string }
): Promise<ChatMessage | null> {
  const cleanText = msg.content.trim().slice(0, 3000);
  if (!cleanText) return null;

  const role: 'user' | 'assistant' = msg.role === 'user' ? 'user' : 'assistant';
  const gentleStep = role === 'user' ? null : sanitizeNullableString(msg.gentleStep, 600);
  const companionId = sanitizeNullableCompanionId(msg.characterId);
  const emotion = role === 'user' ? null : sanitizeNullableEmotion(msg.emotion);
  const topic = sanitizeNullableString(msg.topic, 60);
  const senderType: MessageSenderType = role === 'user' ? 'user' : 'ai';

  const messagesCol = collection(db, 'users', uid, 'messages');
  try {
    const docRef = await addDoc(messagesCol, {
      role,
      text: cleanText,
      createdAt: serverTimestamp(),
      gentleStep,
      companionId,
      emotion,
      topic,
      senderType,
      senderName: null,
    });

    const nowMs = Date.now();
    return {
      id: docRef.id,
      role,
      content: cleanText,
      gentleStep: gentleStep ?? undefined,
      characterId: companionId ?? undefined,
      emotion: emotion ?? undefined,
      topic,
      senderType,
      senderName: null,
      rememberedFacts: msg.rememberedFacts,
      timestamp: msg.timestamp || formatThaiTime(nowMs),
      createdAtMs: nowMs,
    };
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.CREATE, `users/${uid}/messages`);
    throw error;
  }
}

/**
 * Add a memory document to /users/{uid}/memories/{memoryId}.
 */
export async function addCloudMemory(
  uid: string,
  draft: NewMemoryDraft
): Promise<UserMemory | null> {
  const cleanFact = draft.fact.trim().slice(0, 300);
  if (!cleanFact) return null;

  const category = sanitizeMemoryCategory(draft.category);
  const importance = sanitizeImportance(draft.importance);

  const memoriesCol = collection(db, 'users', uid, 'memories');
  const docRef = await addDoc(memoriesCol, {
    fact: cleanFact,
    category,
    importance,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const nowMs = Date.now();
  return {
    id: docRef.id,
    fact: cleanFact,
    category,
    importance,
    createdAt: nowMs,
    updatedAt: nowMs,
  };
}

/**
 * Delete a single memory document from /users/{uid}/memories/{memoryId}.
 */
export async function deleteCloudMemory(uid: string, memoryId: string): Promise<void> {
  const ref = doc(db, 'users', uid, 'memories', memoryId);
  await deleteDoc(ref);
}

/**
 * Delete all messages in /users/{uid}/messages and clear lastSummary.
 */
export async function clearAllCloudMessages(uid: string): Promise<void> {
  const messagesCol = collection(db, 'users', uid, 'messages');
  const snap = await getDocs(messagesCol);
  const docs = snap.docs;

  // Firestore batch max is 500 writes
  for (let i = 0; i < docs.length; i += 400) {
    const batch = writeBatch(db);
    docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  await updateCloudUserFields(uid, { lastSummary: '' });
}

/**
 * Delete all memories in /users/{uid}/memories.
 */
export async function clearAllCloudMemories(uid: string): Promise<void> {
  const memoriesCol = collection(db, 'users', uid, 'memories');
  const snap = await getDocs(memoriesCol);
  const docs = snap.docs;

  for (let i = 0; i < docs.length; i += 400) {
    const batch = writeBatch(db);
    docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

/* ============================================================================
   REAL-TIME LISTENERS (USER LIVE SYNC & ADMIN LIVE TAKEOVER)
   ============================================================================ */

export interface LiveUserDocState {
  chatMode: ChatMode;
  lastSummary: string;
  adminTypingAtMs: number;
  companionNames?: CompanionNames;
}

/**
 * Live listener on /users/{uid} so the user immediately sees chatMode & adminTypingAt updates.
 */
export function subscribeToUserDoc(
  uid: string,
  onUpdate: (state: LiveUserDocState) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Record<string, unknown>;
      onUpdate({
        chatMode: sanitizeChatMode(data.chatMode),
        lastSummary: sanitizeLastSummary(data.lastSummary),
        adminTypingAtMs: data.adminTypingAt ? toMillis(data.adminTypingAt) : 0,
        companionNames: data.companionNames
          ? sanitizeCompanionNames(data.companionNames)
          : undefined,
      });
    },
    (error) => {
      logFirestoreError(error, FirestoreOperationType.GET, `users/${uid}`);
      onError?.(error);
    }
  );
}

/**
 * Live listener on /users/{uid}/messages (latest 80 messages in chronological order).
 */
export function subscribeToUserMessages(
  uid: string,
  onMessages: (messages: ChatMessage[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const messagesCol = collection(db, 'users', uid, 'messages');
  const q = query(messagesCol, orderBy('createdAt', 'asc'), limitToLast(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToChatMessage(d.id, d.data() as Record<string, unknown>))
        .filter((m) => m.content.trim().length > 0);
      onMessages(list);
    },
    (error) => {
      logFirestoreError(error, FirestoreOperationType.LIST, `users/${uid}/messages`);
      onError?.(error);
    }
  );
}

/**
 * Admin-only real-time listener on collection(db, 'users') ordered by updatedAt desc.
 */
export function subscribeToAdminUsers(
  onUsers: (rooms: AdminUserRoom[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const usersCol = collection(db, 'users');
  const q = query(usersCol, orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const rooms: AdminUserRoom[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          uid: d.id,
          displayName: sanitizeNullableString(data.displayName, 100),
          email: sanitizeNullableString(data.email, 200),
          photoURL: sanitizeHttpsPhotoURL(data.photoURL),
          nickname: sanitizeNickname(data.nickname),
          gender: sanitizeGender(data.gender),
          companionId: sanitizeCompanionId(data.companionId),
          companionNames: data.companionNames
            ? sanitizeCompanionNames(data.companionNames)
            : undefined,
          chatMode: sanitizeChatMode(data.chatMode),
          hasUnreadForAdmin: Boolean(data.hasUnreadForAdmin),
          lastMessagePreview:
            typeof data.lastMessagePreview === 'string'
              ? data.lastMessagePreview.trim().slice(0, 180)
              : '',
          lastMessageAtMs: data.lastMessageAt ? toMillis(data.lastMessageAt) : 0,
          updatedAtMs: data.updatedAt ? toMillis(data.updatedAt) : 0,
          lastSummary: sanitizeLastSummary(data.lastSummary),
        };
      });
      onUsers(rooms);
    },
    (error) => {
      logFirestoreError(error, FirestoreOperationType.LIST, 'users');
      onError?.(error);
    }
  );
}

/**
 * Admin-only real-time listener on a selected user's memories subcollection.
 */
export function subscribeToAdminUserMemories(
  targetUid: string,
  onMemories: (memories: UserMemory[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const memCol = collection(db, 'users', targetUid, 'memories');
  const q = query(memCol, orderBy('updatedAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: UserMemory[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          fact: typeof data.fact === 'string' ? data.fact : '',
          category: sanitizeMemoryCategory(data.category),
          importance: sanitizeImportance(data.importance),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        };
      });
      list.sort((a, b) => {
        if (b.importance !== a.importance) return b.importance - a.importance;
        return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
      });
      onMemories(list);
    },
    (error) => {
      logFirestoreError(error, FirestoreOperationType.LIST, `users/${targetUid}/memories`);
      onError?.(error);
    }
  );
}

/**
 * Admin-only: toggle chatMode ('ai' | 'admin') sending ONLY allowed admin update keys.
 */
export async function adminSetChatMode(targetUid: string, nextMode: ChatMode): Promise<void> {
  const userRef = doc(db, 'users', targetUid);
  try {
    await updateDoc(userRef, {
      chatMode: nextMode,
      hasUnreadForAdmin: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.UPDATE, `users/${targetUid}`);
    throw error;
  }
}

/**
 * Admin-only: mark user room as read sending ONLY allowed admin update keys.
 */
export async function adminMarkUserRead(targetUid: string): Promise<void> {
  const userRef = doc(db, 'users', targetUid);
  try {
    await updateDoc(userRef, {
      hasUnreadForAdmin: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.UPDATE, `users/${targetUid}`);
  }
}

/**
 * Admin-only: update live adminTypingAt status sending ONLY allowed admin update keys.
 */
export async function adminSetTypingStatus(targetUid: string, isTyping: boolean): Promise<void> {
  const userRef = doc(db, 'users', targetUid);
  try {
    await updateDoc(userRef, {
      adminTypingAt: isTyping ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.UPDATE, `users/${targetUid}`);
  }
}

/**
 * Admin-only: send a live message to /users/{targetUid}/messages and update allowed preview fields + clear typing.
 */
export async function adminSendMessage(params: {
  targetUid: string;
  text: string;
  companionId: CharacterId;
  senderName: string | null;
}): Promise<void> {
  const trimmed = params.text.trim().slice(0, 3000);
  if (!trimmed) return;

  const normalizedSenderName =
    typeof params.senderName === 'string' && params.senderName.trim().length > 0
      ? params.senderName.trim().slice(0, 60)
      : null;

  const messagesCol = collection(db, 'users', params.targetUid, 'messages');
  try {
    await addDoc(messagesCol, {
      role: 'assistant',
      text: trimmed,
      createdAt: serverTimestamp(),
      gentleStep: null,
      companionId: sanitizeCompanionId(params.companionId),
      emotion: 'hugging',
      topic: null,
      senderType: 'admin',
      senderName: normalizedSenderName,
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.CREATE, `users/${params.targetUid}/messages`);
    throw error;
  }

  const userRef = doc(db, 'users', params.targetUid);
  try {
    await updateDoc(userRef, {
      lastMessagePreview: trimmed.slice(0, 180),
      lastMessageAt: serverTimestamp(),
      hasUnreadForAdmin: false,
      adminTypingAt: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    logFirestoreError(error, FirestoreOperationType.UPDATE, `users/${params.targetUid}`);
    throw error;
  }
}
