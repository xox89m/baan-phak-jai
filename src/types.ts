export type CharacterId = 'cloud' | 'bird' | 'hamster' | 'dog';

export type NongMekEmotion =
  | 'greeting'
  | 'listening'
  | 'empathy'
  | 'hugging'
  | 'cheering'
  | 'petting';

export type CompanionAction =
  | 'idle'
  | 'walking'
  | 'flying'
  | 'barking'
  | 'chirping'
  | 'munching'
  | 'sipping';

export type ThemeMode = 'daylight' | 'twilight';

export type AtmosphereId = 'warm' | 'minimal' | 'starry' | 'sea' | 'ocean' | 'nature';

export type SurfaceStyle = 'glass' | 'paper' | 'minimal';

export type ProseFontSize = 'normal' | 'large';

export interface ThemeConfig {
  atmosphere: AtmosphereId;
  surface: SurfaceStyle;
  customAccent: string | null;
  glassBlur: number; // 8 to 28 px
  glassOpacity: number; // 0.48 to 0.92
  lightIntensity: number; // 0 to 100
  fontSize: ProseFontSize;
}

export type AmbientPreset = 'off' | 'lofi' | 'musicbox' | 'rain' | 'nightwind' | 'lofi-rain';

export type UserGender = 'female' | 'male' | 'neutral';

export interface UserProfile {
  gender: UserGender;
  nickname: string;
  completed: boolean;
}

export type TopicId =
  | 'burnout'
  | 'heartbreak'
  | 'lonely'
  | 'anxious'
  | 'unexplained'
  | 'casual'
  | 'custom';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  speciesLabel: string;
  shortTagline: string;
  description: string;
  greetingLine: string;
  petMessages: string[];
  hugMessages: string[];
  personaPromptHint: string;
}

export interface TopicOption {
  id: TopicId;
  title: string;
  subtitle: string;
  followUpQuestion: string;
  subFeelings: string[];
  placeholder: string;
}

export type MemoryCategory =
  | 'profile'
  | 'life'
  | 'work'
  | 'feeling'
  | 'preference'
  | 'relationship'
  | 'other';

export interface UserMemory {
  id: string;
  fact: string;
  category: MemoryCategory;
  importance: number; // integer 1..5
  createdAt?: number;
  updatedAt?: number;
}

export interface NewMemoryDraft {
  fact: string;
  category: MemoryCategory;
  importance: number;
}

export type ChatMode = 'ai' | 'admin';

export type MessageSenderType = 'user' | 'ai' | 'admin';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  gentleStep?: string;
  emotion?: NongMekEmotion;
  characterId?: CharacterId;
  topic?: string | null;
  senderType?: MessageSenderType;
  senderName?: string | null;
  rememberedFacts?: string[];
  timestamp: string;
  createdAtMs?: number;
}

export type CompanionNames = Record<CharacterId, string>;

export type MoodId = 'calm' | 'happy' | 'tired' | 'sad' | 'anxious';

export interface DailyMoodEntry {
  date: string; // YYYY-MM-DD
  mood: MoodId;
  note: string | null;
  createdAt?: number;
  updatedAt?: number;
}

export interface AdminUserRoom {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  nickname: string;
  gender: UserGender;
  companionId: CharacterId;
  companionNames?: CompanionNames;
  chatMode: ChatMode;
  hasUnreadForAdmin: boolean;
  lastMessagePreview: string;
  lastMessageAtMs: number;
  updatedAtMs: number;
  lastSummary: string;
}

export interface EncouragementCard {
  title: string;
  quote: string;
  gentleReminder: string;
  signature: string;
  topicId?: TopicId;
  characterId?: CharacterId;
}

export type BreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale';

export interface YoutubePreset {
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

export interface MusicSearchItem {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
  listId?: string;
}

