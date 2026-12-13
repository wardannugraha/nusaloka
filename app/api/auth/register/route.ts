import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

interface NewCampusInput {
  name: string;
  shortName?: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      nativeLanguage,
      campusId,
      newCampus,
    } = body as {
      name?: string;
      email?: string;
      password?: string;
      nativeLanguage?: string;
      campusId?: string;
      newCampus?: NewCampusInput;
    };

    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    let resolvedCampusId = campusId?.trim();

    if (!resolvedCampusId && newCampus?.name && Number.isFinite(newCampus.lat) && Number.isFinite(newCampus.lng)) {
      const cleanName = newCampus.name.trim();
      const shortName =
        newCampus.shortName?.trim() ||
        cleanName
          .split(" ")
          .filter((w) => w.length > 2)
          .slice(0, 3)
          .map((w) => w[0]?.toUpperCase())
          .join("") ||
        cleanName.slice(0, 8);

      const campus = await prisma.campus.upsert({
        where: { name: cleanName },
        update: {},
        create: {
          name: cleanName,
          shortName,
          city: newCampus.city?.trim() || "Campus City",
          country: newCampus.country?.trim() || "Global",
          countryCode: (newCampus.countryCode?.trim() || "GL").toUpperCase().slice(0, 2),
          lat: newCampus.lat,
          lng: newCampus.lng,
          accentColor: "#22d3ee",
          isHost: false,
        },
      });
      resolvedCampusId = campus.id;
    }

    if (!resolvedCampusId) {
      return NextResponse.json(
        { error: "Please select or add your university campus." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        nativeLanguage: nativeLanguage?.trim() || "English",
        avatarSeed: name.trim().slice(0, 2).toUpperCase(),
        isDemo: false,
        campusId: resolvedCampusId,
      },
      include: { campus: true },
    });

    await setSessionCookie({ userId: user.id, email: user.email });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          nativeLanguage: user.nativeLanguage,
          avatarSeed: user.avatarSeed,
          isDemo: user.isDemo,
          campusId: user.campusId,
          campus: user.campus,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to register account." },
      { status: 500 }
    );
  }
}
