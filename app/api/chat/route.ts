import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_GLOBAL_MESSAGES = 500;

function serializeMessage(m: {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    name: string;
    avatarSeed: string | null;
    campus: {
      id: string;
      name: string;
      shortName: string;
      countryCode: string;
      accentColor: string;
    };
  };
}) {
  return {
    id: m.id,
    content: m.content,
    createdAt: m.createdAt.toISOString(),
    author: m.author,
  };
}

export async function GET() {
  try {
    const rows = await prisma.globalMessage.findMany({
      take: MAX_GLOBAL_MESSAGES,
      orderBy: { createdAt: "desc" },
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
      messages: rows.reverse().map(serializeMessage),
    });
  } catch (err) {
    console.error("Failed to load global chat:", err);
    return NextResponse.json(
      { error: "Unable to load global chat." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to send messages in Global Chat." },
        { status: 401 }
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

    const created = await prisma.globalMessage.create({
      data: {
        content,
        authorId: user.id,
      },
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

    // Keep a rolling window of the newest MAX_GLOBAL_MESSAGES rows in Neon
    const overflow = await prisma.globalMessage.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: MAX_GLOBAL_MESSAGES,
      select: { id: true },
    });
    if (overflow.length > 0) {
      await prisma.globalMessage.deleteMany({
        where: { id: { in: overflow.map((row) => row.id) } },
      });
    }

    return NextResponse.json(
      { message: serializeMessage(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to send global chat message:", err);
    return NextResponse.json(
      { error: "Unable to send message right now." },
      { status: 500 }
    );
  }
}
