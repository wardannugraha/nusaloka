import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to appreciate a story." },
        { status: 401 }
      );
    }

    const { id: postId } = await context.params;
    const existing = await prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId: user.id } },
    });

    let likedByMe = false;
    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      likedByMe = false;
    } else {
      await prisma.postLike.create({ data: { postId, userId: user.id } });
      likedByMe = true;
    }

    const likesCount = await prisma.postLike.count({ where: { postId } });
    return NextResponse.json({ likedByMe, likesCount });
  } catch (err) {
    console.error("Like toggle failed:", err);
    return NextResponse.json(
      { error: "Failed to update like." },
      { status: 500 }
    );
  }
}
