export interface CulturalNote {
  term: string;
  meaning: string;
}

export interface SuggestedReply {
  tone: string;
  replyInAuthorLang: string;
  meaningInTargetLang: string;
}

export interface CampusBriefData {
  vibeHeadline: string;
  summary: string;
  topThemes: string[];
  exchangeTips: string[];
}

export interface PostAiInsight {
  id?: string;
  targetLang: string;
  translatedTitle: string;
  translatedBody: string;
  tldrSummary: string;
  culturalNotes: CulturalNote[];
  suggestedReplies: SuggestedReply[];
  modelUsed: string;
  cached?: boolean;
}

export interface CampusSummary {
  id: string;
  name: string;
  shortName: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  accentColor: string;
  isHost: boolean;
  postCount: number;
  aiBriefJson?: CampusBriefData | null;
  aiBriefPostCount?: number;
}

export interface CommentItem {
  id: string;
  content: string;
  originalLang: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    nativeLanguage: string;
    campus: {
      shortName: string;
      countryCode: string;
    };
  };
}

export interface PostItem {
  id: string;
  title: string;
  content: string;
  category: string;
  originalLang: string;
  imageDataUrl?: string | null;
  createdAt: string;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  author: {
    id: string;
    name: string;
    nativeLanguage: string;
    avatarSeed: string | null;
  };
  campus: {
    id: string;
    name: string;
    shortName: string;
    city: string;
    country: string;
    countryCode: string;
    lat: number;
    lng: number;
    accentColor: string;
    isHost: boolean;
  };
  aiCaches: PostAiInsight[];
  comments?: CommentItem[];
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  nativeLanguage: string;
  avatarSeed: string | null;
  isDemo: boolean;
  campusId: string;
  campus: {
    id: string;
    name: string;
    shortName: string;
    city: string;
    country: string;
    countryCode: string;
    lat: number;
    lng: number;
    accentColor: string;
    isHost: boolean;
  };
}

export interface GlobalChatMessage {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatarSeed: string | null;
    campus: {
      id: string;
      name: string;
      shortName: string;
      countryCode: string;
      accentColor: string;
    };
  };
}

export type { PostCategory } from "@/lib/constants";
export type GlobeThemeMode = "satellite" | "dark" | "light";
