import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { POST_CATEGORIES } from "@/lib/constants";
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

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only edit your own stories." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      title?: string;
      content?: string;
      category?: string;
    };

    const title = body.title?.trim() || "";
    const content = body.content?.trim() || "";
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and story content are required." },
        { status: 400 }
      );
    }

    const validCategories = POST_CATEGORIES.filter((c) => c !== "All") as string[];
    const category =
      body.category && validCategories.includes(body.category)
        ? body.category
        : existing.category;

    const textChanged =
      title !== existing.title || content !== existing.content;

    if (textChanged) {
      await prisma.postAiCache.deleteMany({ where: { postId: id } });
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { title, content, category },
      include: {
        ...postIncludeArgs,
        likes: {
          where: { userId: user.id },
          select: { id: true },
        },
      },
    });

    return NextResponse.json({ post: serializePost(updated, user.id) });
  } catch (err) {
    console.error("Failed to update post:", err);
    return NextResponse.json(
      { error: "Failed to update story." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only delete your own stories." },
        { status: 403 }
      );
    }

    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    console.error("Failed to delete post:", err);
    return NextResponse.json(
      { error: "Failed to delete story." },
      { status: 500 }
    );
  }
}
