import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as assistantPost } from "@/app/api/assistant/route";
import {
  buildClubSystemPrompt,
  buildFallbackReply,
  checkRateLimit,
  MAX_MESSAGE_LENGTH,
  validateAssistantRequest,
} from "@/lib/assistant";

describe("Volea Club Assistant helpers (TDD)", () => {
  it("grounds system prompt in sample-data.ts rates, policy, cafe, and venue info", () => {
    const prompt = buildClubSystemPrompt();

    expect(prompt).toContain("Tanay, Rizal");
    expect(prompt).toContain("₱650");
    expect(prompt).toContain("₱850");
    expect(prompt).toContain("₱1,400");
    expect(prompt).toContain("40%");
    expect(prompt).toContain("60%");
    expect(prompt).toContain("Ceremonial Iced Matcha");
    expect(prompt).toContain("₱220");
    expect(prompt).toContain("Reformer Pilates");
    expect(prompt).toContain("Coach Mara Villanueva");
  });

  it("enforces anti-welcome-spam, concise answers, Filipino mirroring, and helpful boundaries", () => {
    const prompt = buildClubSystemPrompt();

    expect(prompt).toContain("NEVER start replies with 'Welcome to Volea'");
    expect(prompt).toContain("Filipino or Taglish");
    expect(prompt).toContain("1-2 short, exact sentences");
    expect(prompt).toContain("general pickleball, Pilates, wellness, and coffee");
  });

  it("returns concise English or Filipino fallback replies matching the query language", () => {
    const enRates = buildFallbackReply("What are the court rates?");
    expect(enRates).toContain("₱650/hr");
    expect(enRates).toContain("₱850/hr");
    expect(enRates).not.toContain("Welcome to Volea");

    const filRates = buildFallbackReply("magkano court rates sa gabi?");
    expect(filRates).toContain("po");
    expect(filRates).toContain("₱650/hr");
    expect(filRates).toContain("₱850/hr");

    const filCafe = buildFallbackReply("ano meron sa cafe?");
    expect(filCafe).toContain("po");
    expect(filCafe).toContain("/cafe");

    const filCancel = buildFallbackReply("pwede ba mag-cancel pag umulan?");
    expect(filCancel).toContain("24 hours");
    expect(filCancel).toContain("po");
  });

  it("rejects empty or oversized messages and caps history to 8 turns", () => {
    expect(validateAssistantRequest({ message: "   " }).valid).toBe(false);
    expect(
      validateAssistantRequest({
        message: "a".repeat(MAX_MESSAGE_LENGTH + 1),
      }).valid,
    ).toBe(false);

    const longHistory = Array.from({ length: 12 }, (_, i) => ({
      role: i % 2 === 0 ? ("user" as const) : ("model" as const),
      text: `msg-${i}`,
    }));

    const ok = validateAssistantRequest({
      message: "  What are your court rates?  ",
      history: longHistory,
    });

    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.message).toBe("What are your court rates?");
      expect(ok.history).toHaveLength(8);
      expect(ok.history[0].text).toBe("msg-4");
      expect(ok.history[7].text).toBe("msg-11");
    }
  });

  it("enforces per-IP rate limit and resets after window expires", () => {
    const store = new Map<string, number[]>();
    const start = 1_000_000;

    expect(checkRateLimit("1.2.3.4", { now: start, limit: 2, windowMs: 60_000, store }).allowed).toBe(true);
    expect(checkRateLimit("1.2.3.4", { now: start + 1_000, limit: 2, windowMs: 60_000, store }).allowed).toBe(true);
    expect(checkRateLimit("1.2.3.4", { now: start + 2_000, limit: 2, windowMs: 60_000, store }).allowed).toBe(false);

    // Different IP is unaffected
    expect(checkRateLimit("5.6.7.8", { now: start + 2_000, limit: 2, windowMs: 60_000, store }).allowed).toBe(true);

    // Original IP resets after window passes
    expect(checkRateLimit("1.2.3.4", { now: start + 61_000, limit: 2, windowMs: 60_000, store }).allowed).toBe(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("passes an AbortSignal timeout to Gemini and falls back cleanly on timeout (M-02)", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
      async (_url, init) => {
        expect(init?.signal).toBeInstanceOf(AbortSignal);
        throw new DOMException("The operation was aborted", "TimeoutError");
      },
    );

    const req = new Request("http://localhost:3005/api/assistant", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.99",
      },
      body: JSON.stringify({ message: "What are your court rates?" }),
    });

    const res = await assistantPost(req);
    const data = (await res.json()) as { reply?: string; mode?: string };

    expect(res.status).toBe(200);
    expect(data.mode).toBe("faq-fallback");
    expect(data.reply).toContain("₱650/hr");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
