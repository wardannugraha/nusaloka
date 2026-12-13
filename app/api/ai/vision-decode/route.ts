import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { decodeCampusImage, GeminiUnavailableError } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to decode campus photos with Gemini Vision." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      imageDataUrl?: string;
      campusName?: string;
      authorLanguage?: string;
    };

    const raw = body.imageDataUrl?.trim();
    if (!raw || !raw.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "A valid image data URL is required." },
        { status: 400 }
      );
    }

    const commaIndex = raw.indexOf(",");
    if (commaIndex === -1) {
      return NextResponse.json(
        { error: "Malformed image payload." },
        { status: 400 }
      );
    }

    const header = raw.slice(5, commaIndex); // e.g., image/jpeg;base64
    const mimeType = header.split(";")[0] || "image/jpeg";
    const base64Data = raw.slice(commaIndex + 1);

    const result = await decodeCampusImage({
      base64Data,
      mimeType,
      campusName: body.campusName?.trim() || user.campus.name,
      authorLanguage: body.authorLanguage?.trim() || user.nativeLanguage,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GeminiUnavailableError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 }
      );
    }
    console.error("Vision decode failed:", err);
    return NextResponse.json(
      { error: "Failed to analyze campus photo.", code: "UPSTREAM_ERROR" },
      { status: 503 }
    );
  }
}
