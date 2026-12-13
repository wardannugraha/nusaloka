import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const campuses = await prisma.campus.findMany({
      orderBy: [{ isHost: "desc" }, { name: "asc" }],
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    return NextResponse.json({
      campuses: campuses.map((c) => ({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        city: c.city,
        country: c.country,
        countryCode: c.countryCode,
        lat: c.lat,
        lng: c.lng,
        accentColor: c.accentColor,
        isHost: c.isHost,
        postCount: c._count.posts,
        aiBriefJson: c.aiBriefJson,
        aiBriefPostCount: c.aiBriefPostCount,
      })),
    });
  } catch (err) {
    console.error("Failed to fetch campuses:", err);
    return NextResponse.json(
      { error: "Failed to load campuses." },
      { status: 500 }
    );
  }
}
