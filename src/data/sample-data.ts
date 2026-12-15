export interface CourtInfo {
  id: string;
  name: string;
  subtitle: string;
  image: string;
}

export interface BookingDate {
  id: string;
  dayShort: string;
  dayNum: string;
  label: string;
}

export interface WellnessClass {
  id: string;
  name: string;
  timeLabel: string;
  meta: string;
  description: string;
  pricePhp: number;
  capacity: number;
  seededBooked: Record<string, number>;
}

export interface CoachInfo {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  pricePhp: number;
  slots: string[];
  avatarVariant: "tint" | "sand";
}

export interface CafeSignature {
  id: string;
  name: string;
  pricePhp: number;
  description: string;
  image: string;
  alt: string;
  bgTone: "tint" | "sand";
}

export interface CafeMenuSection {
  title: string;
  items: { name: string; pricePhp: number; description: string }[];
}

export interface DepositSplit {
  total: number;
  deposit: number;
  venueBalance: number;
}

export interface BookingRecord {
  code: string;
  kind: "court" | "class" | "coach";
  status: "Pending Staff Verification";
  guestName: string;
  guestEmail: string;
  guestMobile: string;
  gcashRef?: string;
  proofFileName: string;
  reservationTitle: string;
  scheduleLabel: string;
  totalPhp: number;
  depositPhp: number;
  venueBalancePhp: number;
  dateId: string;
  courtId?: string;
  hours?: number[];
  classId?: string;
  spots?: number;
  coachId?: string;
  coachSlot?: string;
}

export interface ProofFileMeta {
  type: string;
  size: number;
  name?: string;
}

export const STORAGE_KEY = "volea_demo_bookings_v1";
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PROOF_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const CLUB_CONTACT = {
  address: "18 Clubhouse Drive, Barangay Plaza Aldea, Tanay, Rizal 1980, Philippines",
  courtsHours: "Daily, 6:00 AM – 10:00 PM",
  cafeHours: "Daily, 6:30 AM – 9:30 PM",
  phone: "+63 (2) 8654-3210",
  email: "concierge@voleaclub.ph",
  messengerUrl: "https://m.me/voleaclubph",
  qrAccountName: "Volea Sports & Wellness Club Inc.",
  qrAccountNumber: "0917 842 1900",
} as const;

export const COURTS: CourtInfo[] = [
  {
    id: "court-1",
    name: "Court 1",
    subtitle: "Indoor",
    image: "/images/volea_indoor_pickleball_courts.jpeg",
  },
  {
    id: "court-2",
    name: "Court 2",
    subtitle: "Indoor",
    image: "/images/volea_indoor_pickleball_courts.jpeg",
  },
  {
    id: "court-3",
    name: "Court 3",
    subtitle: "Indoor",
    image: "/images/volea_indoor_pickleball_courts.jpeg",
  },
  {
    id: "court-4",
    name: "Court 4",
    subtitle: "Indoor",
    image: "/images/volea_indoor_pickleball_courts.jpeg",
  },
];

export const BOOKING_DATES: BookingDate[] = [
  { id: "2026-12-06", dayShort: "SUN", dayNum: "6", label: "Sun, Dec 6" },
  { id: "2026-12-07", dayShort: "MON", dayNum: "7", label: "Mon, Dec 7" },
  { id: "2026-12-08", dayShort: "TUE", dayNum: "8", label: "Tue, Dec 8" },
  { id: "2026-12-09", dayShort: "WED", dayNum: "9", label: "Wed, Dec 9" },
  { id: "2026-12-10", dayShort: "THU", dayNum: "10", label: "Thu, Dec 10" },
  { id: "2026-12-11", dayShort: "FRI", dayNum: "11", label: "Fri, Dec 11" },
];

export const WELLNESS_DATES = BOOKING_DATES.slice(0, 4);

export const COURT_HOURS = [
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
] as const;

const SEEDED_RESERVED_COURT_HOURS: Record<string, number[]> = {
  "court-1:2026-12-06": [6, 7, 15, 18, 19],
  "court-1:2026-12-07": [7, 8, 18, 19],
  "court-1:2026-12-08": [6, 17, 18, 19, 20],
  "court-1:2026-12-09": [18, 19],
  "court-1:2026-12-10": [6, 7, 16, 17, 18, 19],
  "court-1:2026-12-11": [6, 7, 8, 16, 17, 18, 19, 20],
  "court-2:2026-12-06": [8, 9, 17, 18],
  "court-3:2026-12-06": [10, 11, 19, 20],
  "court-4:2026-12-06": [6, 16, 18],
};

export const WELLNESS_CLASSES: WellnessClass[] = [
  {
    id: "reformer-pilates",
    name: "Reformer Pilates",
    timeLabel: "8:00 – 9:00 AM",
    meta: "Studio A · Coach Mara",
    description:
      "Core strength, posture, and flexibility training on full-sized reformers.",
    pricePhp: 850,
    capacity: 8,
    seededBooked: {
      "2026-12-06": 5,
      "2026-12-07": 3,
      "2026-12-08": 4,
      "2026-12-09": 5,
    },
  },
  {
    id: "mobility-recovery",
    name: "Mobility & Recovery Flow",
    timeLabel: "10:30 – 11:30 AM",
    meta: "Studio B · Coach Enzo",
    description:
      "Gentle hip, shoulder, and ankle stretching to help you recover after play.",
    pricePhp: 850,
    capacity: 10,
    seededBooked: {
      "2026-12-06": 5,
      "2026-12-07": 5,
      "2026-12-08": 6,
      "2026-12-09": 6,
    },
  },
  {
    id: "footwork-conditioning",
    name: "Pickleball Footwork Conditioning",
    timeLabel: "5:30 – 6:30 PM",
    meta: "Studio A · Coach Bea",
    description:
      "Footwork, balance, and agility drills to improve your movement on the court.",
    pricePhp: 850,
    capacity: 8,
    seededBooked: {
      "2026-12-06": 6,
      "2026-12-07": 4,
      "2026-12-08": 4,
      "2026-12-09": 5,
    },
  },
];

export const COACHES: CoachInfo[] = [
  {
    id: "coach-mara",
    name: "Coach Mara Villanueva",
    initials: "MV",
    specialty: "Reformer Pilates & Athletic Recovery",
    pricePhp: 1400,
    slots: ["1:00 PM", "3:00 PM", "4:00 PM"],
    avatarVariant: "tint",
  },
  {
    id: "coach-enzo",
    name: "Coach Enzo Reyes",
    initials: "ER",
    specialty: "Pickleball Footwork & Conditioning",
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
    image: "/images/volea_ceremonial_iced_matcha.jpeg",
    alt: "Ceremonial Iced Matcha in a tall clear glass with creamy oat-milk swirl on pale travertine stone",
    bgTone: "tint",
  },
  {
    id: "calamansi-cold-brew-tonic",
    name: "Calamansi Cold Brew Tonic",
    pricePhp: 210,
    description: "18-hour single-origin cold brew finished with bright Philippine calamansi.",
    image: "/images/volea_calamansi_cold_brew_tonic.jpeg",
    alt: "Calamansi Cold Brew Tonic in a clear glass with fresh citrus wheel garnish on pale travertine stone",
    bgTone: "sand",
  },
  {
    id: "miso-salmon-rice-bowl",
    name: "Miso Salmon Rice Bowl",
    pricePhp: 380,
    description: "Miso-glazed seared salmon with edamame, avocado, and a soft-boiled egg.",
    image: "/images/volea_miso_salmon_rice_bowl.jpeg",
    alt: "Miso Salmon Rice Bowl in a ceramic bowl with edamame, avocado, and soft-boiled egg",
    bgTone: "tint",
  },
];

export const CAFE_MENU_SECTIONS: CafeMenuSection[] = [
  {
    title: "Espresso & Ceremonial Matcha",
    items: [
      {
        name: "Ceremonial Iced Matcha",
        pricePhp: 220,
        description: "First-harvest Uji matcha over oat milk",
      },
      {
        name: "Flat White",
        pricePhp: 180,
        description: "Double ristretto, silky steamed milk",
      },
      {
        name: "Single-Origin Pour Over",
        pricePhp: 190,
        description: "Washed Benguet arabica, hot or iced",
      },
      {
        name: "Dirty Matcha Latte",
        pricePhp: 240,
        description: "Espresso shot layered over cold matcha",
      },
    ],
  },
  {
    title: "Cold Brew & Electrolyte Tonics",
    items: [
      {
        name: "Calamansi Cold Brew Tonic",
        pricePhp: 210,
        description: "18-hour cold brew with bright citrus",
      },
      {
        name: "Coconut Sea-Salt Cooler",
        pricePhp: 160,
        description: "Fresh buko water, lime, and electrolytes",
      },
      {
        name: "Yuzu Ginger Spritz",
        pricePhp: 190,
        description: "Sparkling yuzu press with fresh ginger",
      },
      {
        name: "Berry Whey Recovery Shake",
        pricePhp: 260,
        description: "28g whey isolate, blueberries, almond milk",
      },
    ],
  },
  {
    title: "Recovery Grain Bowls & Toast",
    items: [
      {
        name: "Grilled Chicken Quinoa Bowl",
        pricePhp: 380,
        description: "Adlai & quinoa, avocado, roasted sesame",
      },
      {
        name: "Miso Salmon Rice Bowl",
        pricePhp: 380,
        description: "Seared salmon, edamame, soft-boiled egg",
      },
      {
        name: "Avocado & Poached Egg Toast",
        pricePhp: 290,
        description: "Country sourdough, dukkah, microgreens",
      },
      {
        name: "Whipped Ricotta & Honey Toast",
        pricePhp: 270,
        description: "Sourdough, roasted figs, flaky sea salt",
      },
    ],
  },
];

export const SEEDED_RECEIPTS: Record<string, BookingRecord> = {
  "VL-8492": {
    code: "VL-8492",
    kind: "court",
    status: "Pending Staff Verification",
    guestName: "Camille Santos",
    guestEmail: "camille.santos@example.com",
    guestMobile: "+63 900 000 0000",
    gcashRef: "904182736",
    proofFileName: "gcash-receipt-680.png",
    reservationTitle: "Court 1 · Indoor (2 Hours)",
    scheduleLabel: "Sun, Dec 6 · 4:00 PM – 6:00 PM (Asia/Manila)",
    totalPhp: 1700,
    depositPhp: 680,
    venueBalancePhp: 1020,
    dateId: "2026-12-06",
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

export function formatHourRange(hours: number[]): string {
  if (hours.length === 0) return "";
  const sorted = [...hours].sort((a, b) => a - b);
  const start = sorted[0];
  const end = sorted[sorted.length - 1] + 1;
  const startPeriod = start >= 12 ? "PM" : "AM";
  const endPeriod = end >= 12 ? "PM" : "AM";
  if (startPeriod === endPeriod) {
    return `${formatHour12(start, false)} – ${formatHour12(end, true)}`;
  }
  return `${formatHour12(start, true)} – ${formatHour12(end, true)}`;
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

export function calculateCourtTotal(hours: number[]): DepositSplit {
  const total = hours.reduce((sum, hour) => sum + getHourRate(hour), 0);
  return splitDeposit(total);
}

export function calculateClassTotal(spots: number, pricePerSpot = 850): DepositSplit {
  return splitDeposit(spots * pricePerSpot);
}

export function calculateCoachTotal(hours: number, pricePerHour = 1400): DepositSplit {
  return splitDeposit(hours * pricePerHour);
}

export function toggleCourtSlot(
  currentHours: number[],
  clickedHour: number,
  reservedHours: number[],
): number[] {
  if (reservedHours.includes(clickedHour)) {
    return currentHours;
  }

  const sorted = [...currentHours].sort((a, b) => a - b);

  if (sorted.length === 0) {
    return [clickedHour];
  }

  if (sorted.includes(clickedHour)) {
    if (sorted.length === 1) return [];
    if (clickedHour === sorted[0]) return sorted.slice(1);
    if (clickedHour === sorted[sorted.length - 1]) return sorted.slice(0, -1);
    return [clickedHour];
  }

  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  if (clickedHour === min - 1 || clickedHour === max + 1) {
    return [...sorted, clickedHour].sort((a, b) => a - b);
  }

  return [clickedHour];
}

export function validateCourtSelection(
  hours: number[],
  reservedHours: number[],
): { valid: boolean; error?: string } {
  if (hours.length < 1) {
    return { valid: false, error: "Select at least 1 hour to continue." };
  }
  const sorted = [...hours].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    if (reservedHours.includes(sorted[i])) {
      return { valid: false, error: "Selected range includes a reserved slot." };
    }
    if (i > 0 && sorted[i] !== sorted[i - 1] + 1) {
      return { valid: false, error: "Selected hours must be consecutive." };
    }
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

export function validatePhMobile(raw: string): boolean {
  const cleaned = raw.replace(/[\s()-]/g, "");
  return /^(\+?63|0)9\d{9}$/.test(cleaned);
}

export function validateProofFile(
  file: ProofFileMeta | null,
): { valid: boolean; error?: string } {
  if (!file) {
    return {
      valid: false,
      error: "Upload or paste a GCash/Maya payment screenshot.",
    };
  }
  if (!ALLOWED_PROOF_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Only JPG, PNG, or WebP screenshots are accepted.",
    };
  }
  if (file.size <= 0 || file.size > MAX_PROOF_BYTES) {
    return {
      valid: false,
      error: "Screenshot must be 5MB or smaller.",
    };
  }
  return { valid: true };
}

export function validateCheckoutForm(input: {
  fullName: string;
  email: string;
  mobile: string;
  proofFile: ProofFileMeta | null;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  const emailTrimmed = input.email.trim();
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = "Enter a valid email address for your receipt link.";
  }

  if (!validatePhMobile(input.mobile)) {
    errors.mobile = "Enter a valid PH mobile number (+63 9XX or 09XX).";
  }

  const proofCheck = validateProofFile(input.proofFile);
  if (!proofCheck.valid && proofCheck.error) {
    errors.proofFile = proofCheck.error;
  }

  return { valid: Object.keys(errors).length === 0, errors };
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
  draft: Omit<BookingRecord, "code" | "status">,
): BookingRecord {
  const stored = readStorage();
  const existingCodes = new Set<string>([
    ...Object.keys(SEEDED_RECEIPTS),
    ...stored.map((b) => b.code),
  ]);
  const record: BookingRecord = {
    ...draft,
    code: generateBookingCode(existingCodes),
    status: "Pending Staff Verification",
  };
  writeStorage([...stored, record]);
  return record;
}

export function getBookingByCode(code: string): BookingRecord | null {
  const normalized = code.trim().toUpperCase();
  const stored = readStorage().find((b) => b.code.toUpperCase() === normalized);
  if (stored) return stored;
  return SEEDED_RECEIPTS[normalized] ?? null;
}

export function getReservedCourtHours(courtId: string, dateId: string): number[] {
  const seeded = SEEDED_RESERVED_COURT_HOURS[`${courtId}:${dateId}`] ?? [];
  const dynamic = readStorage()
    .filter(
      (b) => b.kind === "court" && b.courtId === courtId && b.dateId === dateId,
    )
    .flatMap((b) => b.hours ?? []);
  return Array.from(new Set([...seeded, ...dynamic])).sort((a, b) => a - b);
}

export function getAvailableCourtSlotCount(
  courtId: string,
  dateId: string,
): number {
  return COURT_HOURS.length - getReservedCourtHours(courtId, dateId).length;
}

export function getRemainingClassSpots(classId: string, dateId: string): number {
  const cls = WELLNESS_CLASSES.find((c) => c.id === classId);
  if (!cls) return 0;
  const seeded = cls.seededBooked[dateId] ?? 0;
  const dynamic = readStorage()
    .filter(
      (b) => b.kind === "class" && b.classId === classId && b.dateId === dateId,
    )
    .reduce((sum, b) => sum + (b.spots ?? 0), 0);
  return Math.max(0, cls.capacity - seeded - dynamic);
}

export function getTotalRemainingWellnessSpots(dateId: string): number {
  return WELLNESS_CLASSES.reduce(
    (sum, cls) => sum + getRemainingClassSpots(cls.id, dateId),
    0,
  );
}

export function getBookedCoachSlots(coachId: string, dateId: string): string[] {
  return readStorage()
    .filter(
      (b) => b.kind === "coach" && b.coachId === coachId && b.dateId === dateId,
    )
    .map((b) => b.coachSlot)
    .filter((slot): slot is string => Boolean(slot));
}
