# Volea AI Assistant — System Instructions & Bilingual Behavior Roadmap

## 1. Status, Goal, and Success Criteria

- **Status:** Implemented (automated tests passing; live Gemini spot-check pending)
- **Goal:** Rewrite the Volea AI assistant's system instructions and offline fallback so replies are simple, exact, natural, never spam welcome phrases, mirror Filipino/Taglish when spoken to in Filipino, and still behave like a capable, helpful AI.
- **Observable success criteria:**
  1. First and follow-up replies answer the user's question directly without repeating `"Welcome to Volea"` or hospitality/atmosphere filler (even though the drawer's static welcome bubble is excluded from `history`).
  2. Simple factual questions (rates, hours, slots, menu, policies) receive short, exact answers grounded in `src/data/sample-data.ts` with PHP (`₱`) currency and `Asia/Manila` times.
  3. Messages written in Filipino or Taglish receive natural Filipino/Taglish replies (using polite *po* naturally); English messages receive English replies.
  4. General pickleball, Pilates, wellness, and cafe questions plus casual greetings/thanks are answered concisely and helpfully; totally unrelated topics (e.g., coding, math, politics) get a brief, polite redirect back to Volea.
  5. When Gemini is unavailable or `GEMINI_API_KEY` is unset, `buildFallbackReply()` detects Filipino queries and replies in Filipino using grounded club data.
  6. Unit tests in `tests/unit/assistant.test.ts` pass and verify the updated prompt rules and bilingual fallback behavior.

---

## 2. Scope

### Included
- Rewrite `buildClubSystemPrompt()` in `src/lib/assistant.ts` with clear voice, anti-greeting-spam, language-mirroring, and knowledge-boundary rules while preserving all grounded club facts.
- Add lightweight Filipino/Taglish detection and concise Filipino fallback replies in `buildFallbackReply()` (`src/lib/assistant.ts`).
- Update and expand unit tests in `tests/unit/assistant.test.ts` to cover prompt directives and English/Filipino fallback cases.

### Excluded
- UI/layout changes to `src/components/ClubAssistant.tsx` (drawer styling, starter prompts, input bar, and animations stay as-is).
- Gemini model list, rate-limiting logic, or API route structure in `src/app/api/assistant/route.ts` (unless a token-limit issue surfaces during manual checks).
- Live booking mutations, database integration, or new dependencies.

---

## 3. Decisions and Rationale

| Decision | Choice | Basis | Rationale |
| :--- | :--- | :--- | :--- |
| **Q1: Tone & Filipino register** | **Option A — Friendly, direct, and natural** | User-confirmed | Answers immediately with zero repeated greetings or flowery intros; mirrors English, Filipino, or Taglish naturally (with polite *po* where appropriate) instead of stiff concierge phrasing. |
| **Q2: "Decent AI" boundaries** | **Option A — Strict on Volea facts, helpful on general sport/wellness/cafe & casual chat** | User-confirmed | Prevents hallucinated prices/slots/policies while letting the AI answer everyday pickleball/Pilates/coffee questions and small talk naturally, with a short polite redirect for unrelated topics. |
| **Q3: Scope beyond system prompt** | **Option A — System prompt + Filipino-aware fallback + anti-repeat greeting** | User-confirmed | Fixes both causes of greeting spam (prompt persona + unshared UI greeting) and keeps Filipino support consistent even if Gemini falls back. |

---

## 4. Implementation Plan

### User Flow
1. Guest opens the **Ask Volea** drawer (`src/components/ClubAssistant.tsx`), which displays the static opening welcome bubble once.
2. Guest asks a question in English, Filipino, or Taglish (e.g., *"magkano court?"*, *"What time does the cafe close?"*, *"Beginner-friendly ba ang pickleball?"*).
3. `POST /api/assistant` sends the updated `buildClubSystemPrompt()` + conversation history + user message to Gemini (`temperature: 0.3`, `maxOutputTokens: 320`).
4. Gemini replies directly in the same language/register without re-greeting the user or adding atmosphere fluff.
5. If Gemini fails or `GEMINI_API_KEY` is missing, `buildFallbackReply(message)` returns a concise, grounded reply in English or Filipino matching the user's message.

### Edge Cases
- **First turn after static UI welcome:** System prompt explicitly tells the model the UI has already greeted the guest, so it must not open with `"Welcome to Volea"` or `"Hello!"` unless the user's message is *only* a greeting (e.g., `"Hi"` / `"Kumusta"`).
- **Mixed Taglish input:** System prompt instructs mirroring the user's language and register (English → English, Filipino/Taglish → natural Filipino/Taglish). Fallback uses a small set of high-signal Filipino words/phrases (`magkano`, `saan`, `kailan`, `oras`, `pwede`, `meron`, `may`, `ano`, `paano`, `bukas`, `kape`, `klase`, `po`, `ba`, `naman`, `salamat`, `kumusta`, etc.) to select Filipino fallback replies.
- **Unrelated questions:** Prompt instructs a one-sentence polite redirect back to Volea's courts, wellness studio, coaching, or cafe without lecturing.
- **Missing club facts (e.g., unannounced promos, custom group rates):** Prompt forbids inventing prices, slots, or policies and points the guest to the relevant page (`/pickleball`, `/wellness`, `/cafe`, `/contact`).

### Technical Approach & Verified File Changes
- **`src/lib/assistant.ts`**
  - `buildClubSystemPrompt()`: Replace the 3-line formal concierge header (lines 143–146) with concise, explicit directives:
    - Role: helpful, direct assistant for Volea Sports & Wellness Club (Tanay, Rizal).
    - No welcome spam: state that the UI already welcomed the user; never open with "Welcome to Volea" or filler intros; answer immediately (only reply to standalone greetings briefly).
    - Style: simple, exact, concise (1–3 short sentences or tight bullets); format prices in PHP (`₱`) and times in `Asia/Manila`.
    - Language: mirror the user's language — reply in natural Filipino/Taglish (polite *po* when natural) if the user writes in Filipino/Taglish, and English if in English.
    - Knowledge boundaries: use **only** the grounded facts below for Volea prices, hours, slots, menu, and policies (never invent; point to `/pickleball`, `/wellness`, `/cafe`, or `/contact` if unavailable); answer general pickleball, Pilates, wellness, and coffee questions concisely; politely decline unrelated topics in one sentence.
  - `buildFallbackReply()`: Add a tiny `isFilipinoQuery(q: string)` helper (regex/word-boundary check) and match both English and Filipino topic keywords (`kape`/`menu`, `klase`/`pilates`, `raketa`/`paddle`/`sapatos`, `cancel`/`ulan`/`refund`, `court`/`presyo`/`magkano`/`rate`/`oras`), returning concise Filipino or English grounded replies.
- **`tests/unit/assistant.test.ts`**
  - Keep existing grounding, validation, and rate-limit tests passing.
  - Add assertions verifying `buildClubSystemPrompt()` includes anti-welcome-spam, language-mirroring (Filipino/Taglish), and knowledge-boundary rules.
  - Add unit tests for `buildFallbackReply()` covering English and Filipino queries (e.g., `"magkano court rates?"`, `"ano menu sa cafe?"`, `"pwede ba mag-cancel?"`).

### Validation Approach
- Automated: Run `npx vitest run tests/unit/assistant.test.ts` (and full unit test suite to ensure zero regressions).
- Manual spot-check (when live API key is configured): Test 4 quick prompts in the Ask Volea drawer — (1) English rate question (verify no welcome phrase), (2) Filipino/Taglish question (`"magkano court sa gabi?"`), (3) general pickleball question (`"beginner-friendly ba ang pickleball?"`), (4) unrelated question (`"write me a python script"`).

---

## 5. Phase-by-Phase Roadmap

### Phase 1: Rewrite System Prompt & Bilingual Fallback
- **Outcome:** `src/lib/assistant.ts` enforces direct, non-repetitive, bilingual replies for both live Gemini calls and offline fallback.
- **Prerequisites:** None.
- **Work:**
  - [x] Update the instruction header in `buildClubSystemPrompt()` (`src/lib/assistant.ts`) to remove formal concierge/atmosphere-fluff phrasing and add explicit rules for direct answers, no repeated welcome phrases, English/Filipino/Taglish mirroring, grounded club facts, helpful general sport/wellness/cafe replies, and polite off-topic redirects.
  - [x] Add lightweight Filipino query detection and Filipino keyword/reply branches to `buildFallbackReply()` (`src/lib/assistant.ts`), keeping all figures sourced from `src/data/sample-data.ts`.
- **Acceptance checks:**
  - `buildClubSystemPrompt()` still contains all grounded venue, rate, deposit, court, wellness, coach, and cafe facts.
  - Prompt explicitly forbids repeating welcome greetings and specifies Filipino/Taglish mirroring.
  - `buildFallbackReply("magkano court rates?")` returns a concise Filipino reply with `₱650` and `₱850`.
  - `buildFallbackReply("What are the court rates?")` returns a concise English reply with `₱650` and `₱850`.

### Phase 2: Automated Tests & Live Verification
- **Outcome:** Behavior is locked in with unit tests and verified against real chat prompts.
- **Prerequisites:** Phase 1 complete.
- **Work:**
  - [x] Update `tests/unit/assistant.test.ts` with assertions for the new system prompt rules and English/Filipino `buildFallbackReply()` cases.
  - [x] Run `npx vitest run tests/unit/assistant.test.ts` and verify all tests pass.
  - [ ] Spot-check live responses in the Ask Volea drawer (English, Filipino/Taglish, general pickleball, and off-topic prompts).
- **Acceptance checks:**
  - All tests in `tests/unit/assistant.test.ts` pass with 0 failures.
  - Live responses contain zero repeated `"Welcome to Volea"` intros, match Filipino when asked in Filipino, and stay concise and accurate.

---

## 6. Dependencies, Remaining Uncertainties, and Next Step

- **Dependencies:** None; all changes are confined to `src/lib/assistant.ts` and `tests/unit/assistant.test.ts`.
- **Remaining uncertainties:**
  - Exact live phrasing from `gemini-3.5-flash-lite` / `gemini-3.8-flash` depends on model behavior at `temperature: 0.3` and should be spot-checked in Phase 2 (easy one-line prompt tweak if the model is still slightly too wordy).
- **Next step:** Authorize implementation of **Phase 1** (`src/lib/assistant.ts`) and **Phase 2** (`tests/unit/assistant.test.ts`).
