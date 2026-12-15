import { NextResponse } from "next/server";
import {
  buildClubSystemPrompt,
  checkRateLimit,
  validateAssistantRequest,
} from "@/lib/assistant";

const GEMINI_MODEL = "gemini-2.5-flash";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Volea AI Assistant isn't connected yet. Add GEMINI_API_KEY in .env.local (or Vercel Environment Variables) to enable live replies.",
      },
      { status: 503 },
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "You've reached the demo question limit for now. Please wait a few minutes and try again.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request." },
      { status: 400 },
    );
  }

  const parsed = validateAssistantRequest(body);
  if (!parsed.valid) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const contents = [
    ...parsed.history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: "user",
      parts: [{ text: parsed.message }],
    },
  ];

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildClubSystemPrompt() }],
          },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 320,
          },
        }),
      },
    );

    if (!geminiRes.ok) {
      return NextResponse.json(
        {
          error:
            "Volea Assistant couldn't reach Gemini right now. Please try again in a moment.",
        },
        { status: 502 },
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() || "";

    if (!reply) {
      return NextResponse.json(
        { error: "No reply was generated. Please try rephrasing your question." },
        { status: 502 },
      );
    }

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      {
        error:
          "Network error reaching Gemini. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
}
