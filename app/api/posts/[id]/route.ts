import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { postIncludeArgs, serializePost } from "@/lib/serializers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        ...postIncludeArgs,
        ...(currentUser
          ? {
              likes: {
                where: { userId: currentUser.id },
                select: { id: true },
              },
            }
          : {}),
        comments: {
          orderBy: { createdAt: "asc" },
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
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    return NextResponse.json({ post: serializePost(post, currentUser?.id) });
  } catch (err) {
    console.error("Failed to load post detail:", err);
    return NextResponse.json(
      { error: "Failed to load post detail." },
      { status: 500 }
    );
  }
}
