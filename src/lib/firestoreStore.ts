import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  CharacterId,
  ChatMessage,
  MemoryCategory,
  NewMemoryDraft,
  NongMekEmotion,
  ThemeConfig,
  UserGender,
  UserMemory,
  UserProfile,
} from '../types';
import { db } from './firebase';

/* ============================================================================
   GUEST LOCAL STORAGE KEYS
   ============================================================================ */
export const GUEST_MESSAGES_KEY = 'baan-phak-jai-guest-messages-v1';
export const GUEST_MEMORIES_KEY = 'baan-phak-jai-guest-memories-v1';
export const GUEST_SUMMARY_KEY = 'baan-phak-jai-guest-summary-v1';

/* ============================================================================
   STRICT SCHEMA SANITIZERS (100% aligned with Firestore Security Rules)
   ============================================================================ */

const VALID_GENDERS = new Set<UserGender>(['female', 'male', 'neutral']);
const VALID_COMPANIONS = new Set<CharacterId>(['cloud', 'bird', 'hamster', 'dog']);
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

/* ============================================================================
   CLOUD FIRESTORE OPERATIONS (/users/{uid}, messages, memories)
   ============================================================================ */

export interface CloudUserSnapshot {
  profile: UserProfile;
  companionId: CharacterId;
  lastSummary: string;
  themeConfig?: Partial<ThemeConfig>;
  messages: ChatMessage[];
  memories: UserMemory[];
  isNewCloudUser: boolean;
}

/**
 * Loads or creates /users/{uid} and merges/migrates Guest messages & memories
 * strictly adhering to Firestore Security Rules (immutable uid & createdAt on updates!).
 */
export async function syncAndMigrateUserOnLogin(params: {
  user: User;
  localProfile: UserProfile;
  localCompanionId: CharacterId;
  localThemeConfig: ThemeConfig;
  guestMessages: ChatMessage[];
  guestMemories: UserMemory[];
  guestSummary: string;
}): Promise<CloudUserSnapshot> {
  const {
    user,
    localProfile,
    localCompanionId,
    localThemeConfig,
    guestMessages,
    guestMemories,
    guestSummary,
  } = params;

  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  let resolvedProfile: UserProfile;
  let resolvedCompanionId: CharacterId = sanitizeCompanionId(localCompanionId);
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
    const cloudSummary = sanitizeLastSummary(data.lastSummary);

    resolvedCompanionId = cloudCompanion;
    resolvedSummary = cloudSummary || sanitizeLastSummary(guestSummary);
    resolvedProfile = {
      gender: cloudGender,
      nickname: cloudNickname || sanitizeNickname(localProfile.nickname),
      completed: true,
    };

    if (data.themeConfig && typeof data.themeConfig === 'object') {
      resolvedThemeConfig = data.themeConfig as Partial<ThemeConfig>;
    }

    // UPDATE /users/{uid}: NEVER send uid or createdAt!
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

    await updateDoc(userRef, updatePayload);
  }

  // Load existing Cloud messages (ordered asc, up to 80)
  const messagesCol = collection(db, 'users', user.uid, 'messages');
  const msgQuery = query(messagesCol, orderBy('createdAt', 'asc'), limit(80));
  const msgSnap = await getDocs(msgQuery);

  const cloudMessages: ChatMessage[] = msgSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    const createdMs = toMillis(data.createdAt);
    return {
      id: d.id,
      role: data.role === 'user' ? 'user' : 'assistant',
      content: typeof data.text === 'string' ? data.text : '',
      gentleStep: typeof data.gentleStep === 'string' && data.gentleStep ? data.gentleStep : undefined,
      characterId: sanitizeNullableCompanionId(data.companionId) ?? undefined,
      emotion: sanitizeNullableEmotion(data.emotion) ?? undefined,
      topic: typeof data.topic === 'string' ? data.topic : null,
      timestamp: formatThaiTime(createdMs),
      createdAtMs: createdMs,
    };
  });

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

  // Sort memories by importance desc, then updatedAt desc
  mergedMemories.sort((a, b) => {
    if (b.importance !== a.importance) return b.importance - a.importance;
    return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
  });

  return {
    profile: resolvedProfile,
    companionId: resolvedCompanionId,
    lastSummary: resolvedSummary,
    themeConfig: resolvedThemeConfig,
    messages: mergedMessages,
    memories: mergedMemories,
    isNewCloudUser,
  };
}

/**
 * Updates mutable fields on /users/{uid}. NEVER sends uid or createdAt!
 */
export async function updateCloudUserFields(
  uid: string,
  fields: {
    gender?: UserGender;
    companionId?: CharacterId;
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
 * Append-only write to /users/{uid}/messages/{messageId} using addDoc ONLY.
 */
export async function appendCloudMessage(
  uid: string,
  msg: Omit<ChatMessage, 'id'> & { id?: string }
): Promise<ChatMessage | null> {
  const cleanText = msg.content.trim().slice(0, 3000);
  if (!cleanText) return null;

  const role = msg.role === 'user' ? 'user' : 'assistant';
  const gentleStep = sanitizeNullableString(msg.gentleStep, 600);
  const companionId = sanitizeNullableCompanionId(msg.characterId);
  const emotion = sanitizeNullableEmotion(msg.emotion);
  const topic = sanitizeNullableString(msg.topic, 60);

  const messagesCol = collection(db, 'users', uid, 'messages');
  const docRef = await addDoc(messagesCol, {
    role,
    text: cleanText,
    createdAt: serverTimestamp(),
    gentleStep,
    companionId,
    emotion,
    topic,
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
    rememberedFacts: msg.rememberedFacts,
    timestamp: msg.timestamp || formatThaiTime(nowMs),
    createdAtMs: nowMs,
  };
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
