import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, demoEmail } = body as {
      email?: string;
      password?: string;
      demoEmail?: string;
    };

    if (demoEmail) {
      const demoUser = await prisma.user.findUnique({
        where: { email: demoEmail.trim().toLowerCase() },
        include: { campus: true },
      });

      if (!demoUser || !demoUser.isDemo) {
        return NextResponse.json(
          { error: "Demo persona not found." },
          { status: 404 }
        );
      }

      await setSessionCookie({ userId: demoUser.id, email: demoUser.email });
      return NextResponse.json({
        user: {
          id: demoUser.id,
          name: demoUser.name,
          email: demoUser.email,
          nativeLanguage: demoUser.nativeLanguage,
          avatarSeed: demoUser.avatarSeed,
          isDemo: demoUser.isDemo,
          campusId: demoUser.campusId,
          campus: demoUser.campus,
        },
      });
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { campus: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie({ userId: user.id, email: user.email });
    return NextResponse.json({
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
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Failed to sign in." },
      { status: 500 }
    );
  }
}
