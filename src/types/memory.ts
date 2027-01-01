export type EmotionId =
  | 'asik'
  | 'seninle_huzurlu'
  | 'cok_ozledim'
  | 'nese'
  | 'sevgi'
  | 'huzur'
  | 'ozlem'
  | 'memnuniyet'
  | 'umut'
  | 'heyecan'
  | 'kaygi'
  | 'huzun'
  | 'yorgunluk'
  | 'ofke'
  | 'minnet';

export interface EmotionDef {
  id: EmotionId;
  label: string;
  color: string;
  secondaryColor: string;
  glow: string;
  whisper: string;
  keywords: string[];
  romantic?: boolean;
}

export interface EmotionWeight {
  id: EmotionId;
  percent: number; // 0-100, normalized to sum 100
}

export interface ChatMessage {
  id: string;
  sender: 'luma' | 'user';
  text: string;
  timestamp: number;
}

export type OrbVisibility = 'private' | 'friends';

export interface MemoryOrb {
  date: string; // YYYY-MM-DD
  emotions: EmotionWeight[];
  note: string;
  location?: string;
  photos: string[]; // compressed data URLs or Supabase Storage public URLs (up to 5)
  chat: ChatMessage[];
  visibility?: OrbVisibility;
  isCoreMemory?: boolean;
  coreTitle?: string;
  createdAt: number;
  updatedAt: number;
  isDemo?: boolean;
}

export interface UserSettings {
  name: string;
  partnerName: string;
  anniversaryDate: string; // YYYY-MM-DD
  avatarUrl?: string;
  defaultLocation: string;
  geminiApiKey: string;
  geminiModel: string;
  freezes: number;
  demoSeeded: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  defaultVisibility?: OrbVisibility;
}

export interface CloudProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url?: string | null;
  friend_code: string;
}

export interface FriendshipRecord {
  id: string;
  status: 'pending' | 'accepted';
  direction: 'incoming' | 'outgoing' | 'accepted';
  friend: CloudProfile;
  created_at: string;
}

export interface OrbReactionItem {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface FriendOrbPost {
  id: string;
  userId: string;
  author: CloudProfile;
  date: string;
  emotions: EmotionWeight[];
  note: string;
  location?: string | null;
  photoUrls: string[];
  isCoreMemory?: boolean;
  coreTitle?: string | null;
  reactions: OrbReactionItem[];
  createdAt: string;
  isMine?: boolean;
  isDemo?: boolean;
}

export type AppTab = 'today' | 'year' | 'friends' | 'journal' | 'profile';
