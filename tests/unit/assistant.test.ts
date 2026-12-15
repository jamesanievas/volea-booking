import { describe, expect, it } from "vitest";
import {
  buildClubSystemPrompt,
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
});
