import type { Prisma } from "@prisma/client";
import type { PostItem, CommentItem } from "@/lib/types";

export const postIncludeArgs = {
  author: {
    select: {
      id: true,
      name: true,
      nativeLanguage: true,
      avatarSeed: true,
    },
  },
  campus: {
    select: {
      id: true,
      name: true,
      shortName: true,
      city: true,
      country: true,
      countryCode: true,
      lat: true,
      lng: true,
      accentColor: true,
      isHost: true,
    },
  },
  aiCaches: {
    orderBy: { createdAt: "asc" as const },
  },
  _count: {
    select: {
      likes: true,
      comments: true,
    },
  },
} satisfies Prisma.PostInclude;

type BasePostPayload = Prisma.PostGetPayload<{
  include: typeof postIncludeArgs;
}>;

interface CommentPayload {
  id: string;
  content: string;
  originalLang: string;
  createdAt: Date;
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

export type PostWithRelations = BasePostPayload & {
  likes?: Array<{ id: string }>;
  comments?: CommentPayload[];
};

export function serializePost(
  post: PostWithRelations,
  currentUserId?: string | null
): PostItem {
  const likedByMe =
    Boolean(currentUserId) && Array.isArray(post.likes) && post.likes.length > 0;

  const comments: CommentItem[] | undefined = post.comments?.map((c) => ({
    id: c.id,
    content: c.content,
    originalLang: c.originalLang,
    createdAt: c.createdAt.toISOString(),
    author: c.author,
  }));

  return {
    id: post.id,
    title: post.title,
    content: post.content,
    category: post.category,
    originalLang: post.originalLang,
    imageDataUrl: post.imageDataUrl,
    createdAt: post.createdAt.toISOString(),
    likesCount: post._count.likes,
    likedByMe,
    commentsCount: post._count.comments,
    author: post.author,
    campus: post.campus,
    aiCaches: post.aiCaches.map((cache) => ({
      id: cache.id,
      targetLang: cache.targetLang,
      translatedTitle: cache.translatedTitle,
      translatedBody: cache.translatedBody,
      tldrSummary: cache.tldrSummary,
      culturalNotes: Array.isArray(cache.culturalNotes)
        ? (cache.culturalNotes as Array<{ term: string; meaning: string }>)
        : [],
      suggestedReplies: Array.isArray(cache.suggestedReplies)
        ? (cache.suggestedReplies as Array<{
            tone: string;
            replyInAuthorLang: string;
            meaningInTargetLang: string;
          }>)
        : [],
      modelUsed: cache.modelUsed,
      cached: true,
    })),
    ...(comments ? { comments } : {}),
  };
}
