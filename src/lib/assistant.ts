import {
  CAFE_MENU_SECTIONS,
  CAFE_SIGNATURES,
  CLUB_CONTACT,
  CLUB_FAQS,
  CLUB_SPECS,
  COACHES,
  COURT_HOURS,
  COURTS,
  formatPhp,
  formatSlotLabel,
  getBookingDates,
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
  const courtSummary = getBookingDates(3)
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
    "You are the friendly, direct AI assistant for Volea Sports & Wellness Club (indoor pickleball courts, Reformer Pilates & wellness studio, and courtside specialty cafe in Tanay, Rizal, Philippines).",
    "GREETING RULE: The chat UI already welcomed the user. NEVER start replies with 'Welcome to Volea' or any greeting/filler intro—jump straight to the answer. Only reply with a brief greeting if the user's message is solely a greeting (e.g., 'hi', 'kumusta').",
    "STYLE & LENGTH: Match the length to the question. Short or yes/no questions get 1-2 short, exact sentences. Use compact bullets only when listing multiple items. Skip brochure fluff and salesy intros. Always format prices in PHP (₱) and times in Asia/Manila.",
    "LANGUAGE: Mirror the user's language and register. If the user writes in Filipino or Taglish, reply in natural Filipino/Taglish (using polite 'po' naturally). If they write in English, reply in English.",
    "FACTS & BOUNDARIES: For Volea rates, hours, slots, menu items, and policies, use ONLY the facts below—never invent prices, slots, or policies. If something isn't offered (e.g., a dish not on the menu), say so directly and briefly suggest 1-2 relevant options we do have or point to the right page (/pickleball, /wellness, /cafe, /contact). Answer general pickleball, Pilates, wellness, and coffee questions concisely and helpfully. For unrelated topics (e.g., coding, math, politics), decline politely in one sentence and steer back to Volea.",
    "",
    "VENUE & CONTACT:",
    `- Address: ${CLUB_CONTACT.address}`,
    `- Courts & Wellness Hours: ${CLUB_CONTACT.courtsHours}`,
    `- Club Cafe Hours: ${CLUB_CONTACT.cafeHours} (walk-in counter only, no online ordering)`,
    `- Phone: ${CLUB_CONTACT.phone} | Email: ${CLUB_CONTACT.email}`,
    `- Surface: ${CLUB_SPECS.surface}`,
    `- Paddle Rental: ${CLUB_SPECS.paddleRental}`,
    `- Beginner Clinics: ${CLUB_SPECS.beginnerClinic}`,
    "",
    "RESERVATION & DEPOSIT POLICY:",
    "- Complimentary guest reservations with no membership or account required.",
    "- A 40% reservation deposit via QRPh, GCash, or Maya checkout (instant simulated gateway confirmation in this demo — no screenshot upload required) secures the session; the remaining 60% balance is settled upon arrival at the reception desk.",
    "- Cancellations or rescheduling requests are accepted at least 24 hours prior to the scheduled session.",
    "",
    "PICKLEBALL COURTS (4 Indoor Hardcourts, 1-hour minimum, up to 4 hours per booking, non-consecutive slots allowed):",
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

const FILIPINO_QUERY_RE =
  /\b(magkano|saan|kailan|oras|pwede|meron|may|ano|paano|bukas|kape|klase|po|ba|naman|salamat|kumusta|kamusta|kayo|niyo|jan|diyan|dito|wala|ulan|sapatos|raketa|pagkain|presyo|gabi|umaga)\b/i;

export function buildFallbackReply(message: string): string {
  const q = message.toLowerCase();
  const isFil = FILIPINO_QUERY_RE.test(q);

  if (
    q.includes("cafe") ||
    q.includes("coffee") ||
    q.includes("kape") ||
    q.includes("matcha") ||
    q.includes("food") ||
    q.includes("pagkain") ||
    q.includes("menu")
  ) {
    const sigs = CAFE_SIGNATURES.map((s) => `${s.name} (${formatPhp(s.pricePhp)})`).join(", ");
    return isFil
      ? `Bukas po ang Club Cafe ${CLUB_CONTACT.cafeHours} (walk-in). Meron kaming ${sigs}. Makita ang buong menu sa /cafe.`
      : `Club Cafe is open ${CLUB_CONTACT.cafeHours} (walk-in) with ${sigs}. Full menu is on /cafe.`;
  }
  if (
    q.includes("wellness") ||
    q.includes("pilates") ||
    q.includes("class") ||
    q.includes("klase") ||
    q.includes("coach")
  ) {
    return isFil
      ? `₱850/class po ang group classes (Reformer Pilates, Mobility & Recovery, Footwork Conditioning) at ₱1,400/hr ang 1-on-1 coaching kina Coach Mara at Coach Enzo. Pwede mag-book sa /wellness.`
      : `Group classes (Reformer Pilates, Mobility & Recovery, Footwork Conditioning) are ₱850/class, and 1-on-1 coaching with Coach Mara or Coach Enzo is ₱1,400/hr. Book on /wellness.`;
  }
  if (
    q.includes("paddle") ||
    q.includes("raketa") ||
    q.includes("beginner") ||
    q.includes("clinic") ||
    q.includes("wear") ||
    q.includes("shoes") ||
    q.includes("sapatos")
  ) {
    return isFil
      ? `May paddle rental po (${CLUB_SPECS.paddleRental}) at beginner clinics (${CLUB_SPECS.beginnerClinic}). Magsuot lang po ng non-marking court shoes (grip socks para sa Reformer Pilates).`
      : `${CLUB_SPECS.paddleRental}. ${CLUB_SPECS.beginnerClinic}. Wear non-marking court shoes (grip socks for Reformer Pilates).`;
  }
  if (
    q.includes("cancel") ||
    q.includes("weather") ||
    q.includes("rain") ||
    q.includes("ulan") ||
    q.includes("refund")
  ) {
    return isFil
      ? `Indoor po lahat ng 4 courts kaya tuloy kahit umulan. Pwede po mag-cancel o mag-reschedule nang libre hanggang 24 hours bago ang schedule.`
      : CLUB_FAQS[4].a;
  }
  if (
    q.includes("court") ||
    q.includes("slot") ||
    q.includes("evening") ||
    q.includes("gabi") ||
    q.includes("price") ||
    q.includes("presyo") ||
    q.includes("magkano") ||
    q.includes("rate") ||
    q.includes("book")
  ) {
    return isFil
      ? `₱650/hr po ang off-peak (6 AM – 4 PM) at ₱850/hr ang prime (4 PM – 10 PM) para sa 4 indoor courts (${CLUB_CONTACT.courtsHours}), na may 40% deposit via GCash/Maya QR. Check live slots sa /pickleball.`
      : `Indoor courts (${CLUB_CONTACT.courtsHours}) are ₱650/hr off-peak (6 AM – 4 PM) and ₱850/hr prime (4 PM – 10 PM), with a 40% deposit via GCash/Maya QR. Check live slots on /pickleball.`;
  }
  return isFil
    ? `May 4 indoor pickleball courts, Reformer Pilates & wellness studio (${CLUB_CONTACT.courtsHours}), at courtside cafe (${CLUB_CONTACT.cafeHours}) kami sa Tanay, Rizal. Tingnan ang /pickleball, /wellness, /cafe, o /contact para sa buong detalye.`
    : `Volea in Tanay, Rizal has 4 indoor pickleball courts, a Reformer Pilates & wellness studio (${CLUB_CONTACT.courtsHours}), and a courtside cafe (${CLUB_CONTACT.cafeHours}). See /pickleball, /wellness, /cafe, or /contact for details.`;
}
