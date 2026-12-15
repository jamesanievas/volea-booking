import {
  BOOKING_DATES,
  CAFE_MENU_SECTIONS,
  CAFE_SIGNATURES,
  CLUB_CONTACT,
  COACHES,
  COURT_HOURS,
  COURTS,
  formatPhp,
  formatSlotLabel,
  getReservedCourtHours,
  WELLNESS_CLASSES,
} from "@/data/sample-data";

export const MAX_MESSAGE_LENGTH = 500;
export const MAX_HISTORY_TURNS = 8;

export interface AssistantTurn {
  role: "user" | "model";
  text: string;
}

export type AssistantValidationResult =
  | { valid: true; message: string; history: AssistantTurn[] }
  | { valid: false; error: string };

export function validateAssistantRequest(
  body: unknown,
): AssistantValidationResult {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid request payload." };
  }

  const raw = body as { message?: unknown; history?: unknown };
  if (typeof raw.message !== "string") {
    return { valid: false, error: "Message is required." };
  }

  const message = raw.message.trim();
  if (!message) {
    return { valid: false, error: "Please enter a question." };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    };
  }

  const history: AssistantTurn[] = [];
  if (Array.isArray(raw.history)) {
    for (const item of raw.history) {
      if (
        item &&
        typeof item === "object" &&
        ((item as { role?: unknown }).role === "user" ||
          (item as { role?: unknown }).role === "model") &&
        typeof (item as { text?: unknown }).text === "string"
      ) {
        const text = (item as { text: string }).text.trim();
        if (text) {
          history.push({
            role: (item as { role: "user" | "model" }).role,
            text: text.slice(0, MAX_MESSAGE_LENGTH),
          });
        }
      }
    }
  }

  return {
    valid: true,
    message,
    history: history.slice(-MAX_HISTORY_TURNS),
  };
}

// shortcut: in-memory rate limit resets on serverless cold starts, upgrade to Upstash Redis if traffic grows
const defaultRateStore = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  options?: {
    now?: number;
    limit?: number;
    windowMs?: number;
    store?: Map<string, number[]>;
  },
): { allowed: boolean; remaining: number } {
  const now = options?.now ?? Date.now();
  const limit = options?.limit ?? 15;
  const windowMs = options?.windowMs ?? 10 * 60 * 1000;
  const store = options?.store ?? defaultRateStore;

  const recent = (store.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= limit) {
    store.set(key, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  store.set(key, recent);
  return { allowed: true, remaining: limit - recent.length };
}

export function buildClubSystemPrompt(): string {
  const courtSummary = BOOKING_DATES.slice(0, 3)
    .map((date) => {
      const perCourt = COURTS.map((court) => {
        const reserved = new Set(getReservedCourtHours(court.id, date.id));
        const openHours = COURT_HOURS.filter((h) => !reserved.has(h));
        const eveningOpen = openHours
          .filter((h) => h >= 16)
          .map((h) => formatSlotLabel(h, true))
          .join(", ");
        return `${court.name}: ${openHours.length} open slots (prime/evening open: ${eveningOpen || "none"})`;
      }).join("; ");
      return `- ${date.label}: ${perCourt}`;
    })
    .join("\n");

  const classSummary = WELLNESS_CLASSES.map(
    (c) =>
      `- ${c.name} (${c.timeLabel}, ${c.meta}): ${formatPhp(c.pricePhp)}/class, max ${c.capacity} spots`,
  ).join("\n");

  const coachSummary = COACHES.map(
    (c) =>
      `- ${c.name} (${c.specialty}): ${formatPhp(c.pricePhp)}/hr, slots: ${c.slots.join(", ")}`,
  ).join("\n");

  const cafeSignatures = CAFE_SIGNATURES.map(
    (s) => `- ${s.name}: ${formatPhp(s.pricePhp)} (${s.description})`,
  ).join("\n");

  const cafeMenu = CAFE_MENU_SECTIONS.map(
    (sec) =>
      `${sec.title}: ${sec.items.map((i) => `${i.name} (${formatPhp(i.pricePhp)})`).join(", ")}`,
  ).join("\n");

  return [
    "You are the courteous, formal virtual concierge for Volea Sports & Wellness Club (an indoor pickleball hall, Reformer Pilates and wellness studio, and courtside specialty cafe in Tanay, Rizal, Philippines).",
    "Answer ONLY using the facts below. Maintain a refined, welcoming hospitality tone and keep replies concise (2-4 short sentences or a compact bullet list). Always format currency in PHP (₱) and times in Asia/Manila.",
    "Lead with the club experience and atmosphere; share rates and deposit details politely when relevant or requested. Never invent prices, slots, or policies. If asked something outside these facts, invite the guest to contact our concierge or visit the relevant page (/pickleball, /wellness, /cafe, /contact).",
    "",
    "VENUE & CONTACT:",
    `- Address: ${CLUB_CONTACT.address}`,
    `- Courts & Wellness Hours: ${CLUB_CONTACT.courtsHours}`,
    `- Club Cafe Hours: ${CLUB_CONTACT.cafeHours} (walk-in counter only, no online ordering)`,
    `- Phone: ${CLUB_CONTACT.phone} | Email: ${CLUB_CONTACT.email}`,
    "",
    "RESERVATION & DEPOSIT POLICY:",
    "- Complimentary guest reservations with no membership or account required.",
    "- A 40% reservation deposit via GCash or Maya QR (with payment confirmation upload, JPG/PNG/WebP up to 5MB) secures the session; the remaining 60% balance is settled upon arrival at the reception desk.",
    "- Cancellations or rescheduling requests are accepted at least 24 hours prior to the scheduled session.",
    "",
    "PICKLEBALL COURTS (4 Indoor Hardcourts, 1-hour minimum, consecutive hours):",
    "- Off-peak (6 AM - 4 PM): ₱650 / hr",
    "- Prime (4 PM - 10 PM): ₱850 / hr",
    "Sample availability:",
    courtSummary,
    "",
    "WELLNESS STUDIO CLASSES:",
    classSummary,
    "",
    "1-ON-1 PRIVATE COACHES (1-hour minimum):",
    coachSummary,
    "",
    "CLUB CAFE (Walk-in only):",
    "Signatures:",
    cafeSignatures,
    "Full Menu:",
    cafeMenu,
  ].join("\n");
}
