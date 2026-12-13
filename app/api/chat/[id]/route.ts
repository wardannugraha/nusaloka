import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
    const existing = await prisma.globalMessage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      );
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only edit your own messages." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { content?: string };
    const content = body.content?.trim() || "";
    if (!content) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }
    if (content.length > 500) {
      return NextResponse.json(
        { error: "Message must be 500 characters or less." },
        { status: 400 }
      );
    }

    const updated = await prisma.globalMessage.update({
      where: { id },
      data: { content },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarSeed: true,
            campus: {
              select: {
                id: true,
                name: true,
                shortName: true,
                countryCode: true,
                accentColor: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: {
        id: updated.id,
        content: updated.content,
        createdAt: updated.createdAt.toISOString(),
        author: updated.author,
      },
    });
  } catch (err) {
    console.error("Failed to edit chat message:", err);
    return NextResponse.json(
      { error: "Unable to update message right now." },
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
    const existing = await prisma.globalMessage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      );
    }
    if (existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "You can only delete your own messages." },
        { status: 403 }
      );
    }

    await prisma.globalMessage.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    console.error("Failed to delete chat message:", err);
    return NextResponse.json(
      { error: "Unable to delete message right now." },
      { status: 500 }
    );
  }
}
