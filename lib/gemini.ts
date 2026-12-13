import { GoogleGenAI, Type } from "@google/genai";
import type {
  CampusBriefData,
  CulturalNote,
  SuggestedReply,
} from "@/lib/types";

const FLASH_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
] as const;

export class GeminiUnavailableError extends Error {
  public readonly code: "MISSING_KEY" | "RATE_LIMITED" | "UPSTREAM_ERROR";

  constructor(
    code: "MISSING_KEY" | "RATE_LIMITED" | "UPSTREAM_ERROR",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

function isModelUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("404") ||
    msg.includes("NOT_FOUND") ||
    msg.toLowerCase().includes("no longer available") ||
    msg.toLowerCase().includes("not found")
  );
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiUnavailableError(
      "MISSING_KEY",
      "GEMINI_API_KEY is not configured in environment variables."
    );
  }
  return new GoogleGenAI({ apiKey });
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.toLowerCase().includes("quota") ||
    msg.toLowerCase().includes("rate limit")
  );
}

async function generateJsonWithFallback<T>(
  contents: Parameters<GoogleGenAI["models"]["generateContent"]>[0]["contents"],
  responseJsonSchema: Record<string, unknown>
): Promise<{ data: T; modelUsed: string }> {
  const ai = getClient();
  let lastError: unknown;

  for (const model of FLASH_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema,
          temperature: 0.4,
        },
      });

      const raw = response.text?.trim();
      if (!raw) {
        throw new Error(`Empty response from ${model}`);
      }

      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      return {
        data: JSON.parse(cleaned) as T,
        modelUsed: model,
      };
    } catch (err) {
      lastError = err;
      if (isRateLimitError(err) || isModelUnavailableError(err)) {
        continue;
      }
      throw err;
    }
  }

  if (isRateLimitError(lastError)) {
    throw new GeminiUnavailableError(
      "RATE_LIMITED",
      "Gemini API rate limit reached. Cached entries remain accessible."
    );
  }
  throw new GeminiUnavailableError(
    "UPSTREAM_ERROR",
    lastError instanceof Error ? lastError.message : "Gemini API call failed."
  );
}

export interface HackLanguageResult {
  translatedTitle: string;
  translatedBody: string;
  tldrSummary: string;
  culturalNotes: CulturalNote[];
  suggestedReplies: SuggestedReply[];
  modelUsed: string;
}

export async function hackPostLanguage(params: {
  title: string;
  content: string;
  originalLang: string;
  targetLang: string;
  campusName: string;
  country: string;
}): Promise<HackLanguageResult> {
  const prompt = `You are a cross-cultural university language decoder for NusaLoka.
Analyze the following student post from ${params.campusName} (${params.country}), originally written in ${params.originalLang}.
Translate and decode it into ${params.targetLang} with natural student tone.

Title: ${params.title}
Content: ${params.content}

Requirements:
1. translatedTitle: Natural translation of the title in ${params.targetLang}.
2. translatedBody: Natural, accurate translation of the full content in ${params.targetLang} preserving nuance.
3. tldrSummary: A concise 2-sentence summary in ${params.targetLang} explaining the core takeaway.
4. culturalNotes: 2 to 4 local campus terms, slang, or cultural references found (or relevant to the campus context in the post) with clear explanations in ${params.targetLang}.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      translatedTitle: { type: Type.STRING },
      translatedBody: { type: Type.STRING },
      tldrSummary: { type: Type.STRING },
      culturalNotes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            meaning: { type: Type.STRING },
          },
          required: ["term", "meaning"],
        },
      },
    },
    required: [
      "translatedTitle",
      "translatedBody",
      "tldrSummary",
      "culturalNotes",
    ],
  };

  const { data, modelUsed } = await generateJsonWithFallback<
    Omit<HackLanguageResult, "modelUsed" | "suggestedReplies">
  >(prompt, schema);

  return { ...data, suggestedReplies: [], modelUsed };
}

export async function generateCampusBrief(params: {
  campusName: string;
  city: string;
  country: string;
  posts: Array<{ title: string; content: string; category: string; originalLang: string }>;
}): Promise<{ brief: CampusBriefData; modelUsed: string }> {
  const joinedPosts = params.posts
    .slice(0, 8)
    .map(
      (p, i) =>
        `[${i + 1}] (${p.category} | ${p.originalLang}) ${p.title}: ${p.content.slice(0, 320)}`
    )
    .join("\n\n");

  const prompt = `You are a global student orientation assistant for NusaLoka.
Synthesize the recent student posts from ${params.campusName} in ${params.city}, ${params.country} into a crisp English cultural brief for incoming international students.

Posts:
${joinedPosts}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      vibeHeadline: { type: Type.STRING },
      summary: { type: Type.STRING },
      topThemes: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      exchangeTips: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    required: ["vibeHeadline", "summary", "topThemes", "exchangeTips"],
  };

  const { data, modelUsed } = await generateJsonWithFallback<CampusBriefData>(
    prompt,
    schema
  );
  return { brief: data, modelUsed };
}

export async function decodeCampusImage(params: {
  base64Data: string;
  mimeType: string;
  campusName: string;
  authorLanguage: string;
}): Promise<{
  suggestedTitle: string;
  suggestedStory: string;
  detectedTextSummary: string;
  modelUsed: string;
}> {
  const prompt = `You are helping a student at ${params.campusName} share a photo from campus life on NusaLoka.
Inspect this image (campus sign, menu, poster, notebook, or campus scene):
1. Extract or describe any visible text/signage and explain what it means.
2. Draft a concise, engaging student social post in ${params.authorLanguage} (suggestedTitle + suggestedStory) so international peers can understand the campus context.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      suggestedTitle: { type: Type.STRING },
      suggestedStory: { type: Type.STRING },
      detectedTextSummary: { type: Type.STRING },
    },
    required: ["suggestedTitle", "suggestedStory", "detectedTextSummary"],
  };

  const contents = [
    {
      inlineData: {
        data: params.base64Data,
        mimeType: params.mimeType,
      },
    },
    prompt,
  ];

  const { data, modelUsed } = await generateJsonWithFallback<{
    suggestedTitle: string;
    suggestedStory: string;
    detectedTextSummary: string;
  }>(contents, schema);

  return { ...data, modelUsed };
}
