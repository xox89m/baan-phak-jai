export type CharacterId = 'cloud' | 'bird' | 'hamster' | 'dog';

export type NongMekEmotion =
  | 'greeting'
  | 'listening'
  | 'empathy'
  | 'hugging'
  | 'cheering'
  | 'petting';

export type ThemeMode = 'daylight' | 'twilight';

export type AmbientPreset = 'off' | 'lofi' | 'musicbox' | 'rain' | 'nightwind' | 'lofi-rain';

export type TopicId =
  | 'burnout'
  | 'heartbreak'
  | 'lonely'
  | 'anxious'
  | 'unexplained'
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

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  gentleStep?: string;
  emotion?: NongMekEmotion;
  characterId?: CharacterId;
  timestamp: string;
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
