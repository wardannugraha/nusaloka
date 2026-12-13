import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const { id: postId, commentId } = await context.params;
    const existing = await prisma.comment.findUnique({
      where: { id: commentId },
    });
    if (!existing || existing.postId !== postId) {
      return NextResponse.json(
        { error: "Comment not found." },
        { status: 404 }
      );
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only edit your own comments." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { content?: string };
    const content = body.content?.trim() || "";
    if (!content) {
      return NextResponse.json(
        { error: "Comment cannot be empty." },
        { status: 400 }
      );
    }

    const updated = await prisma.comment.update({
      where: { id: commentId },
      data: { content },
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

    return NextResponse.json({
      comment: {
        id: updated.id,
        content: updated.content,
        originalLang: updated.originalLang,
        createdAt: updated.createdAt.toISOString(),
        author: updated.author,
      },
    });
  } catch (err) {
    console.error("Failed to edit comment:", err);
    return NextResponse.json(
      { error: "Failed to update comment." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const { id: postId, commentId } = await context.params;
    const existing = await prisma.comment.findUnique({
      where: { id: commentId },
    });
    if (!existing || existing.postId !== postId) {
      return NextResponse.json(
        { error: "Comment not found." },
        { status: 404 }
      );
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only delete your own comments." },
        { status: 403 }
      );
    }

    await prisma.comment.delete({ where: { id: commentId } });
    return NextResponse.json({ deletedCommentId: commentId });
  } catch (err) {
    console.error("Failed to delete comment:", err);
    return NextResponse.json(
      { error: "Failed to delete comment." },
      { status: 500 }
    );
  }
}
