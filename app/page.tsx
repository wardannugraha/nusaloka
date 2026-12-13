import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { postIncludeArgs, serializePost } from "@/lib/serializers";
import NusaLokaApp from "@/components/NusaLokaApp";
import type {
  CampusBriefData,
  CampusSummary,
  CurrentUser,
  PostItem,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialCampuses: CampusSummary[] = [];
  let initialPosts: PostItem[] = [];
  let initialUser: CurrentUser | null = null;

  try {
    initialUser = await getCurrentUser();

    const [campuses, posts] = await Promise.all([
      prisma.campus.findMany({
        orderBy: [{ isHost: "desc" }, { name: "asc" }],
        include: {
          _count: { select: { posts: true } },
        },
      }),
      prisma.post.findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
        include: {
          ...postIncludeArgs,
          ...(initialUser
            ? {
                likes: {
                  where: { userId: initialUser.id },
                  select: { id: true },
                },
              }
            : {}),
        },
      }),
    ]);

    initialCampuses = campuses.map((c) => ({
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
      aiBriefJson: (c.aiBriefJson as unknown as CampusBriefData) || null,
      aiBriefPostCount: c.aiBriefPostCount,
    }));

    initialPosts = posts.map((p) => serializePost(p, initialUser?.id));
  } catch (err) {
    console.warn("Initial Neon fetch skipped or failed:", err);
  }

  return (
    <NusaLokaApp
      initialCampuses={initialCampuses}
      initialPosts={initialPosts}
      initialUser={initialUser}
    />
  );
}
