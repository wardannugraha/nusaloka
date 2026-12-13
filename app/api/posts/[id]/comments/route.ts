import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to join the discussion." },
        { status: 401 }
      );
    }

    const { id: postId } = await context.params;
    const body = (await req.json()) as {
      content?: string;
      originalLang?: string;
    };

    if (!body.content?.trim()) {
      return NextResponse.json(
        { error: "Comment content cannot be empty." },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        content: body.content.trim(),
        originalLang:
          body.originalLang?.trim() || user.nativeLanguage || "English",
        postId,
        authorId: user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            nativeLanguage: true,
            campus: {
              select: {
                shortName: true,
                countryCode: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        comment: {
          id: comment.id,
          content: comment.content,
          originalLang: comment.originalLang,
          createdAt: comment.createdAt.toISOString(),
          author: comment.author,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Comment creation failed:", err);
    return NextResponse.json(
      { error: "Failed to add comment." },
      { status: 500 }
    );
  }
}
