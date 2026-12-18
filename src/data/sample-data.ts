export interface CourtInfo {
  id: string;
  name: string;
  subtitle: string;
  surface: string;
  image: string;
}

export interface BookingDate {
  id: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  label: string;
  isToday: boolean;
  isWeekend: boolean;
}

export interface WellnessClass {
  id: string;
  name: string;
  timeLabel: string;
  startHour: number;
  meta: string;
  description: string;
  pricePhp: number;
  capacity: number;
}

export interface CoachInfo {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  credentials: string;
  bio: string;
  pricePhp: number;
  slots: string[];
  avatarVariant: "tint" | "sand";
}

export interface CafeSignature {
  id: string;
  name: string;
  pricePhp: number;
  description: string;
  tags: string[];
  image: string;
  alt: string;
  bgTone: "tint" | "sand";
}

export interface CafeMenuSection {
  id: string;
  title: string;
  image: string;
  alt: string;
  items: {
    name: string;
    pricePhp: number;
    description: string;
    tags?: string[];
  }[];
}

export interface DepositSplit {
  total: number;
  deposit: number;
  venueBalance: number;
}

export type BookingStatus =
  | "Confirmed (40% Paid)"
  | "Completed (100% Paid)"
  | "Cancelled / Refunded";

export type PaymentMethod = "QRPh" | "GCash" | "Maya";

export interface RevenueSummary {
  verifiedDepositPhp: number;
  pendingVenueBalancePhp: number;
  venueCollectedPhp: number;
  totalCollectedPhp: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface BookingRecord {
  code: string;
  kind: "court" | "class" | "coach";
  status: BookingStatus;
  guestName: string;
  guestEmail: string;
  guestMobile: string;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  webhookVerifiedAt: string;
  confirmationEmailSent?: boolean;
  statusNote?: string;
  reservationTitle: string;
  scheduleLabel: string;
  totalPhp: number;
  depositPhp: number;
  venueBalancePhp: number;
  dateId: string;
  courtId?: string;
  hours?: number[];
  paddleCount?: number;
  classId?: string;
  spots?: number;
  coachId?: string;
  coachSlot?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourtAvailabilityItem {
  courtId: string;
  name: string;
  subtitle: string;
  reservedHours: number[];
  pastHours: number[];
  availableCount: number;
}

export interface ClassAvailabilityItem {
  classId: string;
  booked: number;
  remaining: number;
  capacity: number;
}

export interface DayAvailabilityResponse {
  dateId: string;
  timezone: "Asia/Manila";
  courts: CourtAvailabilityItem[];
  classes: ClassAvailabilityItem[];
}

export interface WaitlistEntry {
  classId: string;
  dateId: string;
  email: string;
  createdAt: string;
}

export const STORAGE_KEY = "volea_demo_bookings_v1";
export const OVERRIDE_STORAGE_KEY = "volea_demo_booking_overrides_v1";
export const ADMIN_SESSION_KEY = "volea_demo_admin_session_v1";
export const DEMO_ADMIN_PASSCODE = "VOLEA-2026";
export const WAITLIST_STORAGE_KEY = "volea_demo_waitlist_v1";
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;
export const MAX_COURT_HOURS = 4;
export const MAX_PADDLE_RENTALS = 4;
export const PADDLE_RENTAL_PHP = 150;
export const HOLD_DURATION_SECONDS = 10 * 60;
export const ALLOWED_PROOF_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const CLUB_CONTACT = {
  address: "18 Clubhouse Drive, Barangay Plaza Aldea, Tanay, Rizal 1980 (Concept Location)",
  courtsHours: "Daily, 6:00 AM – 10:00 PM",
  cafeHours: "Daily, 6:30 AM – 9:30 PM",
  phone: "Demo line · +63 (2) 0000-0000",
  email: "demo@volea-concept.example",
  instagramLabel: "@volea.concept (demo)",
  facebookLabel: "Volea Club Demo",
  qrAccountName: "Volea Demo Account (Concept Only)",
  qrAccountNumber: "0900 000 0000",
} as const;

export const CLUB_SPECS = {
  surface: "Cushioned 7-layer acrylic indoor hardcourts (USAPA-standard dimensions)",
  paddleRental: "₱150 / session (carbon-face paddle; Franklin X-26 indoor balls included)",
  beginnerClinic: "Intro to Pickleball Clinics every Sat & Sun, 9:00 – 10:30 AM (₱450/player, paddle included)",
  parking: "Complimentary covered basement parking via Clubhouse Drive",
} as const;

export const CLUB_FAQS = [
  {
    q: "I'm a complete beginner — can I still play?",
    a: "Yes. We run weekend Intro to Pickleball clinics (Sat & Sun, 9:00 AM, ₱450/player with paddle included) covering scoring, kitchen rules, and dinking basics.",
  },
  {
    q: "Do you rent paddles and balls?",
    a: "Carbon-face paddles rent for ₱150 per session at reception. Indoor balls are complimentary with every court booking.",
  },
  {
    q: "What should I wear?",
    a: "Non-marking court or athletic shoes and breathable sportswear. For Reformer Pilates, grip socks are required (available at reception for ₱250).",
  },
  {
    q: "Is parking available?",
    a: "Yes — complimentary covered basement parking is accessed via Clubhouse Drive with direct elevator access to the courts and studio.",
  },
  {
    q: "What is your cancellation and weather policy?",
    a: "Free rescheduling or deposit credit up to 24 hours before your session. Because all four courts are fully enclosed and air-conditioned, sessions run rain or shine; typhoon Signal #2+ closures receive automatic full credit.",
  },
] as const;

export const COURTS: CourtInfo[] = [
  {
    id: "court-1",
    name: "Court 1",
    subtitle: "Indoor · Cushioned Acrylic",
    surface: "Cushioned Acrylic",
    image: "/images/volea_indoor_pickleball_courts.webp",
  },
  {
    id: "court-2",
    name: "Court 2",
    subtitle: "Indoor · Cushioned Acrylic",
    surface: "Cushioned Acrylic",
    image: "/images/volea_indoor_pickleball_courts.webp",
  },
  {
    id: "court-3",
    name: "Court 3",
    subtitle: "Indoor · Cushioned Acrylic",
    surface: "Cushioned Acrylic",
    image: "/images/volea_indoor_pickleball_courts.webp",
  },
  {
    id: "court-4",
    name: "Court 4",
    subtitle: "Indoor · Cushioned Acrylic",
    surface: "Cushioned Acrylic",
    image: "/images/volea_indoor_pickleball_courts.webp",
  },
];

export const COURT_HOURS = [
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
] as const;

const DAY_SHORTS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const DAY_TITLES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTH_SHORTS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export interface ManilaNow {
  dateId: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  dayOfWeek: number;
}

export function getManilaNow(now: Date = new Date()): ManilaNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const year = get("year");
  const month = get("month");
  const day = get("day");
  const rawHour = get("hour");
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = get("minute");
  const dateId = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return { dateId, year, month, day, hour, minute, dayOfWeek };
}

export function getBookingDates(
  days = 14,
  now: Date = new Date(),
): BookingDate[] {
  const m = getManilaNow(now);
  const baseUtc = Date.UTC(m.year, m.month - 1, m.day);
  const result: BookingDate[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(baseUtc + i * 86_400_000);
    const y = d.getUTCFullYear();
    const mo = d.getUTCMonth();
    const da = d.getUTCDate();
    const dow = d.getUTCDay();
    const id = `${y}-${String(mo + 1).padStart(2, "0")}-${String(da).padStart(2, "0")}`;
    const monthShort = MONTH_SHORTS[mo];
    result.push({
      id,
      dayShort: DAY_SHORTS[dow],
      dayNum: String(da),
      monthShort,
      label: `${DAY_TITLES[dow]}, ${monthShort} ${da}`,
      isToday: i === 0,
      isWeekend: dow === 0 || dow === 6,
    });
  }
  return result;
}

export function getWellnessDates(
  days = 7,
  now: Date = new Date(),
): BookingDate[] {
  return getBookingDates(days, now);
}

// Live snapshots for callers that only need default ranges
export const BOOKING_DATES: BookingDate[] = getBookingDates(14);
export const WELLNESS_DATES: BookingDate[] = getWellnessDates(7);

export function isPastManilaSlot(
  dateId: string,
  hour: number,
  now: Date = new Date(),
): boolean {
  const m = getManilaNow(now);
  if (dateId < m.dateId) return true;
  if (dateId > m.dateId) return false;
  // Same-day cutoff: slots starting at or before the current Manila hour are closed
  return hour <= m.hour;
}

export function getPastCourtHours(
  dateId: string,
  now: Date = new Date(),
): number[] {
  return COURT_HOURS.filter((h) => isPastManilaSlot(dateId, h, now));
}

function seedHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isWeekendDateId(dateId: string): boolean {
  const [y, m, d] = dateId.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6;
}

export function getSeededReservedCourtHours(
  courtId: string,
  dateId: string,
): number[] {
  const weekend = isWeekendDateId(dateId);
  const reserved: number[] = [];

  for (const hour of COURT_HOURS) {
    const roll = seedHash(`${courtId}:${dateId}:${hour}`) % 100;
    const isPrime = hour >= 16;
    const isEarlyMorning = hour <= 8;
    const threshold = isPrime
      ? weekend
        ? 58
        : 44
      : isEarlyMorning
        ? weekend
          ? 36
          : 22
        : weekend
          ? 28
          : 16;
    if (roll < threshold) {
      reserved.push(hour);
    }
  }
  return reserved;
}

export const WELLNESS_CLASSES: WellnessClass[] = [
  {
    id: "reformer-pilates",
    name: "Reformer Pilates",
    timeLabel: "8:00 – 9:00 AM",
    startHour: 8,
    meta: "Studio A · Coach Mara",
    description:
      "Core strength, posture, and flexibility training on full-sized reformers.",
    pricePhp: 850,
    capacity: 8,
  },
  {
    id: "mobility-recovery",
    name: "Mobility & Recovery Flow",
    timeLabel: "10:30 – 11:30 AM",
    startHour: 10,
    meta: "Studio B · Coach Enzo",
    description:
      "Gentle hip, shoulder, and ankle stretching to help you recover after play.",
    pricePhp: 850,
    capacity: 10,
  },
  {
    id: "footwork-conditioning",
    name: "Pickleball Footwork Conditioning",
    timeLabel: "5:30 – 6:30 PM",
    startHour: 17,
    meta: "Studio A · Coach Bea",
    description:
      "Footwork, balance, and agility drills to improve your movement on the court.",
    pricePhp: 850,
    capacity: 8,
  },
];

export const COACHES: CoachInfo[] = [
  {
    id: "coach-mara",
    name: "Coach Mara Villanueva",
    initials: "MV",
    specialty: "Reformer Pilates & Athletic Recovery",
    credentials: "STOTT Pilates Certified · 7 yrs studio coaching",
    bio: "Focuses on rotational core stability and shoulder longevity for racket-sport players.",
    pricePhp: 1400,
    slots: ["1:00 PM", "3:00 PM", "4:00 PM"],
    avatarVariant: "tint",
  },
  {
    id: "coach-enzo",
    name: "Coach Enzo Reyes",
    initials: "ER",
    specialty: "Pickleball Footwork & Conditioning",
    credentials: "IPTPA Level II · Former collegiate tennis coach",
    bio: "Specializes in third-shot drops, kitchen-line transitions, and lateral speed drills.",
    pricePhp: 1400,
    slots: ["2:00 PM", "6:00 PM", "7:00 PM"],
    avatarVariant: "sand",
  },
];

export const CAFE_SIGNATURES: CafeSignature[] = [
  {
    id: "ceremonial-iced-matcha",
    name: "Ceremonial Iced Matcha",
    pricePhp: 220,
    description: "First-harvest Uji ceremonial matcha layered over chilled oat milk.",
    tags: ["DF", "V"],
    image: "/images/volea_ceremonial_iced_matcha.webp",
    alt: "Ceremonial Iced Matcha in a tall clear glass with creamy oat-milk swirl on pale travertine stone",
    bgTone: "tint",
  },
  {
    id: "calamansi-cold-brew-tonic",
    name: "Calamansi Cold Brew Tonic",
    pricePhp: 210,
    description: "18-hour single-origin cold brew finished with bright Philippine calamansi.",
    tags: ["DF", "V", "GF"],
    image: "/images/volea_calamansi_cold_brew_tonic.webp",
    alt: "Calamansi Cold Brew Tonic in a clear glass with fresh citrus wheel garnish on pale travertine stone",
    bgTone: "sand",
  },
  {
    id: "miso-salmon-rice-bowl",
    name: "Miso Salmon Rice Bowl",
    pricePhp: 380,
    description: "Miso-glazed seared salmon with edamame, avocado, and a soft-boiled egg.",
    tags: ["High Protein", "GF"],
    image: "/images/volea_miso_salmon_rice_bowl.webp",
    alt: "Miso Salmon Rice Bowl in a ceramic bowl with edamame, avocado, and soft-boiled egg",
    bgTone: "tint",
  },
];

export const CAFE_MENU_SECTIONS: CafeMenuSection[] = [
  {
    id: "espresso-matcha",
    title: "Espresso & Matcha",
    image: "/images/volea_flat_white.webp",
    alt: "Flat white with rosetta latte art in a speckled ceramic cup on pale travertine stone",
    items: [
      CAFE_SIGNATURES[0],
      {
        name: "Flat White",
        pricePhp: 180,
        description: "Double ristretto, silky steamed milk (oat milk +₱30)",
        tags: ["V"],
      },
      {
        name: "Single-Origin Pour Over",
        pricePhp: 190,
        description: "Washed Benguet arabica, hot or iced",
        tags: ["DF", "V"],
      },
      {
        name: "Dirty Matcha Latte",
        pricePhp: 240,
        description: "Espresso shot layered over cold ceremonial matcha",
        tags: ["V"],
      },
      {
        name: "Cortado",
        pricePhp: 160,
        description: "Equal parts double espresso and warm milk",
        tags: ["V"],
      },
      {
        name: "Spanish Latte",
        pricePhp: 200,
        description: "Espresso, milk, and a touch of condensed milk, hot or iced",
        tags: ["V"],
      },
      {
        name: "Iced Americano",
        pricePhp: 160,
        description: "Double espresso over cold water and clear ice",
        tags: ["DF", "V", "GF"],
      },
      {
        name: "Hojicha Latte",
        pricePhp: 220,
        description: "Roasted Japanese green tea with steamed oat milk",
        tags: ["DF", "V"],
      },
    ],
  },
  {
    id: "hydration-recovery",
    title: "Hydration & Recovery",
    image: "/images/volea_coconut_sea_salt_cooler.webp",
    alt: "Coconut sea-salt cooler over ice with a lime wheel and mint on pale travertine stone",
    items: [
      CAFE_SIGNATURES[1],
      {
        name: "Coconut Sea-Salt Cooler",
        pricePhp: 160,
        description: "Fresh buko water, lime, and electrolytes",
        tags: ["DF", "GF", "V"],
      },
      {
        name: "Yuzu Ginger Spritz",
        pricePhp: 190,
        description: "Sparkling yuzu press with fresh ginger",
        tags: ["DF", "GF", "V"],
      },
      {
        name: "Berry Whey Recovery Shake",
        pricePhp: 260,
        description: "28g whey isolate, blueberries, almond milk",
        tags: ["High Protein", "GF"],
      },
      {
        name: "Watermelon Mint Cooler",
        pricePhp: 170,
        description: "Fresh-pressed watermelon, mint, and a pinch of sea salt",
        tags: ["DF", "GF", "V"],
      },
      {
        name: "Green Detox Juice",
        pricePhp: 210,
        description: "Cucumber, kangkong, green apple, ginger, and lemon",
        tags: ["DF", "GF", "V"],
      },
      {
        name: "Iced Hibiscus Tea",
        pricePhp: 150,
        description: "Cold-steeped hibiscus with calamansi and wild honey",
        tags: ["DF", "GF"],
      },
      {
        name: "Banana Peanut Protein Shake",
        pricePhp: 250,
        description: "25g whey isolate, banana, peanut butter, oat milk",
        tags: ["High Protein"],
      },
    ],
  },
  {
    id: "meals-bowls",
    title: "Meals & Bowls",
    image: "/images/volea_chicken_quinoa_bowl.webp",
    alt: "Grilled chicken quinoa bowl with avocado and broccoli in a speckled ceramic bowl on pale travertine stone",
    items: [
      CAFE_SIGNATURES[2],
      {
        name: "Grilled Chicken Quinoa Bowl",
        pricePhp: 380,
        description: "Adlai & quinoa, avocado, roasted sesame",
        tags: ["High Protein", "DF"],
      },
      {
        name: "Avocado & Poached Egg Toast",
        pricePhp: 290,
        description: "Country sourdough, dukkah, microgreens",
        tags: ["V"],
      },
      {
        name: "Whipped Ricotta & Honey Toast",
        pricePhp: 270,
        description: "Sourdough, roasted figs, flaky sea salt",
        tags: ["V"],
      },
      {
        name: "Tofu Poke Bowl",
        pricePhp: 340,
        description: "Sesame-glazed tofu, brown rice, edamame, pickled radish",
        tags: ["DF", "V"],
      },
      {
        name: "Chicken Pesto Ciabatta",
        pricePhp: 320,
        description: "Grilled chicken, basil pesto, tomato, and arugula",
        tags: ["High Protein"],
      },
      {
        name: "Overnight Oats",
        pricePhp: 220,
        description: "Rolled oats, chia, mango, and toasted coconut",
        tags: ["DF", "V"],
      },
      {
        name: "Greek Yogurt Granola Bowl",
        pricePhp: 240,
        description: "House granola, mixed berries, and wild honey",
        tags: ["V", "GF"],
      },
    ],
  },
];

export const SEEDED_RECEIPTS: Record<string, BookingRecord> = {
  "VL-8492": {
    code: "VL-8492",
    kind: "court",
    status: "Confirmed (40% Paid)",
    guestName: "Camille Santos",
    guestEmail: "camille.santos@example.com",
    guestMobile: "+63 900 000 0000",
    paymentMethod: "QRPh",
    paymentRef: "QRPH-DEMO-8492",
    webhookVerifiedAt: "2026-12-16T08:00:00.000Z",
    confirmationEmailSent: true,
    reservationTitle: "Court 1 · Indoor (2 Hours)",
    scheduleLabel: "Sample Booking · 4:00 PM – 6:00 PM (Asia/Manila)",
    totalPhp: 1700,
    depositPhp: 680,
    venueBalancePhp: 1020,
    dateId: BOOKING_DATES[0].id,
    courtId: "court-1",
    hours: [16, 17],
  },
};

export function formatPhp(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-PH")}`;
}

export function getHourRate(hour: number): number {
  return hour >= 16 ? 850 : 650;
}

export function formatHour12(hour: number, includePeriod = true): string {
  const period = hour >= 12 ? "PM" : "AM";
  const normalized = hour % 12 === 0 ? 12 : hour % 12;
  return includePeriod ? `${normalized}:00 ${period}` : `${normalized}:00`;
}

function formatConsecutiveRange(start: number, endExclusive: number): string {
  const startPeriod = start >= 12 ? "PM" : "AM";
  const endPeriod = endExclusive >= 12 ? "PM" : "AM";
  if (startPeriod === endPeriod) {
    return `${formatHour12(start, false)} – ${formatHour12(endExclusive, true)}`;
  }
  return `${formatHour12(start, true)} – ${formatHour12(endExclusive, true)}`;
}

export function formatHourRange(hours: number[]): string {
  if (hours.length === 0) return "";
  const sorted = [...hours].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(formatConsecutiveRange(start, prev + 1));
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(formatConsecutiveRange(start, prev + 1));
  return ranges.join(", ");
}

export function formatSlotLabel(hour: number, showEveningPeriod = false): string {
  const start = formatHour12(hour, false);
  const end = formatHour12(hour + 1, showEveningPeriod);
  return `${start} – ${end}`;
}

export function splitDeposit(totalPhp: number): DepositSplit {
  const total = Math.round(totalPhp);
  const deposit = Math.round(total * 0.4);
  const venueBalance = total - deposit;
  return { total, deposit, venueBalance };
}

export function calculateCourtTotal(
  hours: number[],
  paddleCount = 0,
): DepositSplit {
  const courtTotal = hours.reduce((sum, hour) => sum + getHourRate(hour), 0);
  const rentalTotal = Math.max(0, Math.min(MAX_PADDLE_RENTALS, paddleCount)) * PADDLE_RENTAL_PHP;
  return splitDeposit(courtTotal + rentalTotal);
}

export function calculateClassTotal(spots: number, pricePerSpot = 850): DepositSplit {
  return splitDeposit(spots * pricePerSpot);
}

export function calculateCoachTotal(hours: number, pricePerHour = 1400): DepositSplit {
  return splitDeposit(hours * pricePerHour);
}

export function areHoursContiguous(hours: number[]): boolean {
  if (hours.length <= 1) return true;
  const sorted = [...hours].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] !== sorted[i - 1] + 1) return false;
  }
  return true;
}

export function toggleCourtSlot(
  currentHours: number[],
  clickedHour: number,
  reservedHours: number[],
): number[] {
  if (reservedHours.includes(clickedHour)) {
    return currentHours;
  }
  if (currentHours.includes(clickedHour)) {
    return currentHours.filter((h) => h !== clickedHour).sort((a, b) => a - b);
  }
  if (currentHours.length >= MAX_COURT_HOURS) {
    return currentHours;
  }
  return [...currentHours, clickedHour].sort((a, b) => a - b);
}

export function isValidDateId(dateId: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateId)) return false;
  const [y, m, d] = dateId.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateCourtSelection(
  hours: number[],
  reservedHours: number[],
  options?: { dateId?: string; now?: Date },
): { valid: boolean; error?: string } {
  if (hours.length < 1) {
    return { valid: false, error: "Select at least 1 hour to continue." };
  }
  if (hours.length > MAX_COURT_HOURS) {
    return {
      valid: false,
      error: `Maximum of ${MAX_COURT_HOURS} hours per booking.`,
    };
  }
  if (
    hours.some(
      (h) => !Number.isInteger(h) || !(COURT_HOURS as readonly number[]).includes(h),
    )
  ) {
    return {
      valid: false,
      error: "Selected range includes an invalid court hour.",
    };
  }
  if (new Set(hours).size !== hours.length) {
    return { valid: false, error: "Duplicate court hours are not allowed." };
  }
  if (hours.some((h) => reservedHours.includes(h))) {
    return { valid: false, error: "Selected range includes a reserved slot." };
  }
  if (
    options?.dateId &&
    hours.some((h) => isPastManilaSlot(options.dateId!, h, options.now))
  ) {
    return {
      valid: false,
      error: "Selected range includes a slot past the same-day cutoff.",
    };
  }
  return { valid: true };
}

export function validateWellnessSpots(
  requested: number,
  remaining: number,
): { valid: boolean; error?: string } {
  if (requested < 1) {
    return { valid: false, error: "Select at least 1 spot." };
  }
  if (requested > 3) {
    return { valid: false, error: "Maximum of 3 spots per guest booking." };
  }
  if (requested > remaining) {
    return {
      valid: false,
      error: `Only ${remaining} spot${remaining === 1 ? "" : "s"} left for this class.`,
    };
  }
  return { valid: true };
}

export function formatPhMobileLocal(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (
    digits.startsWith("63") &&
    (raw.trim().startsWith("+63") || digits.length > 10)
  ) {
    digits = digits.slice(2);
  }
  digits = digits.replace(/^0+/, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function validatePhMobile(raw: string): boolean {
  const cleaned = raw.replace(/[\s()-]/g, "");
  return /^(\+?63|0)?9\d{9}$/.test(cleaned);
}

export function validateCheckoutForm(input: {
  fullName: string;
  email: string;
  mobile: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  const emailTrimmed = input.email.trim();
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = "Enter a valid email address for your confirmation pass.";
  }

  if (!validatePhMobile(input.mobile)) {
    errors.mobile = "Enter a valid 10-digit PH mobile number (9XX XXX XXXX).";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function generatePaymentRef(method: PaymentMethod = "QRPh"): string {
  const prefix = method === "QRPh" ? "QRPH" : method.toUpperCase();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${suffix}`;
}

function readStorage(): BookingRecord[] {
  if (typeof globalThis.localStorage === "undefined") return [];
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

interface BookingOverride {
  status: BookingStatus;
  statusNote?: string;
  updatedAt: string;
}

function readOverrides(): Record<string, BookingOverride> {
  if (typeof globalThis.localStorage === "undefined") return {};
  try {
    const raw = globalThis.localStorage.getItem(OVERRIDE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BookingOverride>)
      : {};
  } catch {
    return {};
  }
}

function writeOverrides(overrides: Record<string, BookingOverride>): void {
  if (typeof globalThis.localStorage === "undefined") return;
  try {
    globalThis.localStorage.setItem(
      OVERRIDE_STORAGE_KEY,
      JSON.stringify(overrides),
    );
  } catch {
    // Ignore quota errors in private browsing demo mode
  }
}

function writeStorage(bookings: BookingRecord[]): void {
  if (typeof globalThis.localStorage === "undefined") return;
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore quota errors in private browsing demo mode
  }
}

export function resetBookingStorage(): void {
  if (typeof globalThis.localStorage === "undefined") return;
  globalThis.localStorage.removeItem(STORAGE_KEY);
  globalThis.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
  globalThis.localStorage.removeItem(WAITLIST_STORAGE_KEY);
}

export function canTransitionBookingStatus(
  from: BookingStatus,
  to: BookingStatus,
): boolean {
  if (from === "Confirmed (40% Paid)") {
    return to === "Completed (100% Paid)" || to === "Cancelled / Refunded";
  }
  return false;
}

export function calculateRevenueSummary(
  bookings: BookingRecord[],
): RevenueSummary {
  const summary: RevenueSummary = {
    verifiedDepositPhp: 0,
    pendingVenueBalancePhp: 0,
    venueCollectedPhp: 0,
    totalCollectedPhp: 0,
    confirmedCount: 0,
    completedCount: 0,
    cancelledCount: 0,
  };

  for (const b of bookings) {
    if (b.status === "Confirmed (40% Paid)") {
      summary.verifiedDepositPhp += b.depositPhp;
      summary.pendingVenueBalancePhp += b.venueBalancePhp;
      summary.totalCollectedPhp += b.depositPhp;
      summary.confirmedCount += 1;
    } else if (b.status === "Completed (100% Paid)") {
      summary.verifiedDepositPhp += b.depositPhp;
      summary.venueCollectedPhp += b.venueBalancePhp;
      summary.totalCollectedPhp += b.depositPhp + b.venueBalancePhp;
      summary.completedCount += 1;
    } else {
      summary.cancelledCount += 1;
    }
  }

  return summary;
}

export function getAllBookings(): BookingRecord[] {
  const stored = readStorage().slice().reverse();
  const storedCodes = new Set(stored.map((b) => b.code.toUpperCase()));
  const overrides = readOverrides();
  const seeded = Object.values(SEEDED_RECEIPTS)
    .filter((b) => !storedCodes.has(b.code.toUpperCase()))
    .map((b) => {
      const ov = overrides[b.code.toUpperCase()];
      return ov ? { ...b, ...ov } : b;
    });
  return [...stored, ...seeded];
}

export function updateBookingStatus(
  code: string,
  nextStatus: BookingStatus,
  note?: string,
): { ok: boolean; booking?: BookingRecord; error?: string } {
  const normalized = code.trim().toUpperCase();
  const current = getBookingByCode(normalized);
  if (!current) {
    return { ok: false, error: "Booking not found." };
  }
  if (!canTransitionBookingStatus(current.status, nextStatus)) {
    return {
      ok: false,
      error: `Cannot move booking from "${current.status}" to "${nextStatus}".`,
    };
  }
  const trimmedNote = note?.trim();
  if (nextStatus === "Cancelled / Refunded" && !trimmedNote) {
    return {
      ok: false,
      error: "Please provide a reason for cancelling or refunding this booking.",
    };
  }

  const nowIso = new Date().toISOString();
  const updated: BookingRecord = {
    ...current,
    status: nextStatus,
    statusNote: trimmedNote || current.statusNote,
    updatedAt: nowIso,
  };

  const stored = readStorage();
  const idx = stored.findIndex((b) => b.code.toUpperCase() === normalized);
  if (idx >= 0) {
    stored[idx] = updated;
    writeStorage(stored);
  } else {
    const overrides = readOverrides();
    overrides[normalized] = {
      status: nextStatus,
      statusNote: updated.statusNote,
      updatedAt: nowIso,
    };
    writeOverrides(overrides);
  }

  return { ok: true, booking: updated };
}

export function getStoredBookings(): BookingRecord[] {
  return readStorage();
}

export function generateBookingCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `VL-${num}`;
    if (!existingCodes.has(code)) return code;
  }
  return `VL-${Date.now().toString().slice(-4)}`;
}

export function createBooking(
  draft: Omit<
    BookingRecord,
    "code" | "status" | "paymentMethod" | "paymentRef" | "webhookVerifiedAt"
  > & {
    paymentMethod?: PaymentMethod;
    paymentRef?: string;
  },
  forcedCode?: string,
): BookingRecord {
  const stored = readStorage();
  const existingCodes = new Set<string>([
    ...Object.keys(SEEDED_RECEIPTS),
    ...stored.map((b) => b.code),
  ]);
  const nowIso = new Date().toISOString();
  const method = draft.paymentMethod ?? "QRPh";
  const paymentRef = draft.paymentRef ?? generatePaymentRef(method);
  const record: BookingRecord = {
    ...draft,
    code: forcedCode ?? generateBookingCode(existingCodes),
    status: "Confirmed (40% Paid)",
    paymentMethod: method,
    paymentRef,
    webhookVerifiedAt: nowIso,
    confirmationEmailSent: true,
    createdAt: draft.createdAt ?? nowIso,
  };
  writeStorage([...stored, record]);
  return record;
}

export function getBookingByCode(code: string): BookingRecord | null {
  const normalized = code.trim().toUpperCase();
  const stored = readStorage().find((b) => b.code.toUpperCase() === normalized);
  if (stored) return stored;
  const seeded = SEEDED_RECEIPTS[normalized];
  if (!seeded) return null;
  const ov = readOverrides()[normalized];
  return ov ? { ...seeded, ...ov } : seeded;
}

export function getReservedCourtHours(courtId: string, dateId: string): number[] {
  const seeded = getSeededReservedCourtHours(courtId, dateId);
  const dynamic = readStorage()
    .filter(
      (b) =>
        b.kind === "court" &&
        b.courtId === courtId &&
        b.dateId === dateId &&
        b.status !== "Cancelled / Refunded",
    )
    .flatMap((b) => b.hours ?? []);
  return Array.from(new Set([...seeded, ...dynamic])).sort((a, b) => a - b);
}

export function getAvailableCourtSlotCount(
  courtId: string,
  dateId: string,
  now: Date = new Date(),
): number {
  const reserved = new Set(getReservedCourtHours(courtId, dateId));
  return COURT_HOURS.filter(
    (h) => !reserved.has(h) && !isPastManilaSlot(dateId, h, now),
  ).length;
}

export function getSeededClassBooked(
  classId: string,
  dateId: string,
  capacity: number,
): number {
  const roll = seedHash(`class:${classId}:${dateId}`) % 10;
  // Make ~10% of class-date pairs full so the waitlist flow is reachable in demo mode
  if (roll === 0) return capacity;
  const minBooked = Math.max(2, Math.floor(capacity * 0.4));
  const span = Math.max(1, capacity - minBooked);
  return minBooked + (roll % span);
}

export function getRemainingClassSpots(
  classId: string,
  dateId: string,
  includeStorage = true,
): number {
  const cls = WELLNESS_CLASSES.find((c) => c.id === classId);
  if (!cls) return 0;
  const seeded = getSeededClassBooked(classId, dateId, cls.capacity);
  const dynamic = includeStorage
    ? readStorage()
        .filter(
          (b) =>
            b.kind === "class" &&
            b.classId === classId &&
            b.dateId === dateId &&
            b.status !== "Cancelled / Refunded",
        )
        .reduce((sum, b) => sum + (b.spots ?? 0), 0)
    : 0;
  return Math.max(0, cls.capacity - seeded - dynamic);
}

export function getTotalRemainingWellnessSpots(
  dateId: string,
  includeStorage = true,
): number {
  return WELLNESS_CLASSES.reduce(
    (sum, cls) => sum + getRemainingClassSpots(cls.id, dateId, includeStorage),
    0,
  );
}

export function getBookedCoachSlots(
  coachId: string,
  dateId: string,
  includeStorage = true,
): string[] {
  if (!includeStorage) return [];
  return readStorage()
    .filter(
      (b) =>
        b.kind === "coach" &&
        b.coachId === coachId &&
        b.dateId === dateId &&
        b.status !== "Cancelled / Refunded",
    )
    .map((b) => b.coachSlot)
    .filter((slot): slot is string => Boolean(slot));
}

export function getTotalRemainingCoachSlots(
  dateId: string,
  includeStorage = true,
): number {
  return COACHES.reduce((sum, coach) => {
    const booked = getBookedCoachSlots(coach.id, dateId, includeStorage);
    return sum + coach.slots.filter((slot) => !booked.includes(slot)).length;
  }, 0);
}

export function getAvailability(
  dateId: string,
  now: Date = new Date(),
): DayAvailabilityResponse {
  const pastHours = getPastCourtHours(dateId, now);
  const pastSet = new Set(pastHours);

  const courts: CourtAvailabilityItem[] = COURTS.map((court) => {
    const reservedHours = getReservedCourtHours(court.id, dateId);
    const reservedSet = new Set(reservedHours);
    const availableCount = COURT_HOURS.filter(
      (h) => !reservedSet.has(h) && !pastSet.has(h),
    ).length;
    return {
      courtId: court.id,
      name: court.name,
      subtitle: court.subtitle,
      reservedHours,
      pastHours,
      availableCount,
    };
  });

  const classes: ClassAvailabilityItem[] = WELLNESS_CLASSES.map((cls) => {
    const remaining = getRemainingClassSpots(cls.id, dateId);
    return {
      classId: cls.id,
      booked: cls.capacity - remaining,
      remaining,
      capacity: cls.capacity,
    };
  });

  return {
    dateId,
    timezone: "Asia/Manila",
    courts,
    classes,
  };
}

export function getWaitlistEntries(): WaitlistEntry[] {
  if (typeof globalThis.localStorage === "undefined") return [];
  try {
    const raw = globalThis.localStorage.getItem(WAITLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WaitlistEntry[]) : [];
  } catch {
    return [];
  }
}

export function joinClassWaitlist(
  classId: string,
  dateId: string,
  email: string,
): WaitlistEntry {
  const existing = getWaitlistEntries();
  const entry: WaitlistEntry = {
    classId,
    dateId,
    email: email.trim(),
    createdAt: new Date().toISOString(),
  };
  if (typeof globalThis.localStorage !== "undefined") {
    try {
      globalThis.localStorage.setItem(
        WAITLIST_STORAGE_KEY,
        JSON.stringify([...existing, entry]),
      );
    } catch {
      // Ignore quota errors in private browsing demo mode
    }
  }
  return entry;
}

export function isOnClassWaitlist(classId: string, dateId: string): boolean {
  return getWaitlistEntries().some(
    (e) => e.classId === classId && e.dateId === dateId,
  );
}

export function buildBookingIcs(booking: BookingRecord): string {
  const compactDate = booking.dateId.replace(/-/g, "");
  const startHour =
    booking.kind === "court" && booking.hours?.length
      ? Math.min(...booking.hours)
      : booking.kind === "class"
        ? (WELLNESS_CLASSES.find((c) => c.id === booking.classId)?.startHour ?? 8)
        : 13;
  const endHour =
    booking.kind === "court" && booking.hours?.length
      ? Math.max(...booking.hours) + 1
      : startHour + 1;

  const pad = (n: number) => String(n).padStart(2, "0");
  const dtStart = `${compactDate}T${pad(startHour)}0000`;
  const dtEnd = `${compactDate}T${pad(endHour)}0000`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Volea Concept//Booking Demo//EN",
    "BEGIN:VEVENT",
    `UID:${booking.code}@volea-concept.example`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Manila:${dtStart}`,
    `DTEND;TZID=Asia/Manila:${dtEnd}`,
    `SUMMARY:Volea — ${booking.reservationTitle} (${booking.code})`,
    `LOCATION:${CLUB_CONTACT.address}`,
    `DESCRIPTION:Concept demo booking ${booking.code}. Total ${formatPhp(booking.totalPhp)} (Deposit ${formatPhp(booking.depositPhp)}).`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
