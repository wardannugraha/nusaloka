import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { postIncludeArgs, serializePost } from "@/lib/serializers";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const campusId = searchParams.get("campusId")?.trim();
    const category = searchParams.get("category")?.trim();
    const q = searchParams.get("q")?.trim();

    const currentUser = await getCurrentUser();

    const posts = await prisma.post.findMany({
      where: {
        ...(campusId ? { campusId } : {}),
        ...(category && category !== "All" ? { category } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { content: { contains: q, mode: "insensitive" } },
                { campus: { name: { contains: q, mode: "insensitive" } } },
                { campus: { city: { contains: q, mode: "insensitive" } } },
                { campus: { country: { contains: q, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 40,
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
      },
    });

    return NextResponse.json({
      posts: posts.map((p) => serializePost(p, currentUser?.id)),
    });
  } catch (err) {
    console.error("Failed to fetch posts:", err);
    return NextResponse.json(
      { error: "Failed to load posts." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to publish a campus story." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { title, content, category, originalLang, campusId, imageDataUrl } =
      body as {
        title?: string;
        content?: string;
        category?: string;
        originalLang?: string;
        campusId?: string;
        imageDataUrl?: string | null;
      };

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Title and story content are required." },
        { status: 400 }
      );
    }

    if (imageDataUrl && imageDataUrl.length > 900_000) {
      return NextResponse.json(
        { error: "Image payload is too large. Please choose a smaller image." },
        { status: 400 }
      );
    }

    const targetCampusId = campusId?.trim() || user.campusId;

    const created = await prisma.post.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        category: category?.trim() || "Campus Life",
        originalLang: originalLang?.trim() || user.nativeLanguage || "English",
        imageDataUrl: imageDataUrl || null,
        authorId: user.id,
        campusId: targetCampusId,
      },
      include: {
        ...postIncludeArgs,
        likes: {
          where: { userId: user.id },
          select: { id: true },
        },
      },
    });

    return NextResponse.json(
      { post: serializePost(created, user.id) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to create post:", err);
    return NextResponse.json(
      { error: "Failed to publish post." },
      { status: 500 }
    );
  }
}
