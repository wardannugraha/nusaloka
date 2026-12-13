import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { GeminiUnavailableError, hackPostLanguage } from "@/lib/gemini";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      targetLang?: string;
    };
    const targetLang = body.targetLang?.trim() || "English";

    // 1. Always check Neon cache first (zero Gemini tokens consumed)
    const cached = await prisma.postAiCache.findUnique({
      where: { postId_targetLang: { postId, targetLang } },
    });

    if (cached) {
      return NextResponse.json({
        insight: {
          id: cached.id,
          targetLang: cached.targetLang,
          translatedTitle: cached.translatedTitle,
          translatedBody: cached.translatedBody,
          tldrSummary: cached.tldrSummary,
          culturalNotes: cached.culturalNotes,
          suggestedReplies: cached.suggestedReplies,
          modelUsed: cached.modelUsed,
          cached: true,
        },
      });
    }

    // 2. Live Gemini call requires signed-in user to prevent unauthenticated quota drain
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          error:
            "Sign in (or use a Quick Demo account) to run a live Gemini Language Hack on uncached posts.",
          code: "AUTH_REQUIRED",
        },
        { status: 401 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { campus: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    const result = await hackPostLanguage({
      title: post.title,
      content: post.content,
      originalLang: post.originalLang,
      targetLang,
      campusName: post.campus.name,
      country: post.campus.country,
    });

    const saved = await prisma.postAiCache.upsert({
      where: { postId_targetLang: { postId, targetLang } },
      update: {
        translatedTitle: result.translatedTitle,
        translatedBody: result.translatedBody,
        tldrSummary: result.tldrSummary,
        culturalNotes: result.culturalNotes as unknown as Prisma.InputJsonValue,
        suggestedReplies:
          result.suggestedReplies as unknown as Prisma.InputJsonValue,
        modelUsed: result.modelUsed,
      },
      create: {
        postId,
        targetLang,
        translatedTitle: result.translatedTitle,
        translatedBody: result.translatedBody,
        tldrSummary: result.tldrSummary,
        culturalNotes: result.culturalNotes as unknown as Prisma.InputJsonValue,
        suggestedReplies:
          result.suggestedReplies as unknown as Prisma.InputJsonValue,
        modelUsed: result.modelUsed,
      },
    });

    return NextResponse.json({
      insight: {
        id: saved.id,
        targetLang: saved.targetLang,
        translatedTitle: saved.translatedTitle,
        translatedBody: saved.translatedBody,
        tldrSummary: saved.tldrSummary,
        culturalNotes: saved.culturalNotes,
        suggestedReplies: saved.suggestedReplies,
        modelUsed: saved.modelUsed,
        cached: false,
      },
    });
  } catch (err) {
    if (err instanceof GeminiUnavailableError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 }
      );
    }
    console.error("Hack language failed:", err);
    return NextResponse.json(
      {
        error: "Unable to decode with Gemini right now.",
        code: "UPSTREAM_ERROR",
      },
      { status: 503 }
    );
  }
}
