import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { GeminiUnavailableError, generateCampusBrief } from "@/lib/gemini";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: campusId } = await context.params;
    const campus = await prisma.campus.findUnique({
      where: { id: campusId },
      include: {
        posts: {
          orderBy: { createdAt: "desc" },
          take: 8,
          select: {
            title: true,
            content: true,
            category: true,
            originalLang: true,
          },
        },
        _count: { select: { posts: true } },
      },
    });

    if (!campus) {
      return NextResponse.json({ error: "Campus not found." }, { status: 404 });
    }

    if (campus._count.posts === 0) {
      return NextResponse.json(
        { error: "This campus has no student dispatches yet." },
        { status: 400 }
      );
    }

    // Serve cached brief if post count hasn't changed
    if (
      campus.aiBriefJson &&
      campus.aiBriefPostCount === campus._count.posts
    ) {
      return NextResponse.json({
        brief: campus.aiBriefJson,
        cached: true,
      });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          error:
            "Sign in (or use a Quick Demo account) to synthesize a fresh Campus Brief.",
          code: "AUTH_REQUIRED",
        },
        { status: 401 }
      );
    }

    const { brief, modelUsed } = await generateCampusBrief({
      campusName: campus.name,
      city: campus.city,
      country: campus.country,
      posts: campus.posts,
    });

    await prisma.campus.update({
      where: { id: campus.id },
      data: {
        aiBriefJson: brief as unknown as Prisma.InputJsonValue,
        aiBriefPostCount: campus._count.posts,
      },
    });

    return NextResponse.json({
      brief,
      modelUsed,
      cached: false,
    });
  } catch (err) {
    if (err instanceof GeminiUnavailableError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 }
      );
    }
    console.error("Campus brief failed:", err);
    return NextResponse.json(
      { error: "Failed to synthesize campus brief.", code: "UPSTREAM_ERROR" },
      { status: 503 }
    );
  }
}
