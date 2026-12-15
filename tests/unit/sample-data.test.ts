import { beforeEach, describe, expect, it } from "vitest";
import {
  calculateClassTotal,
  calculateCoachTotal,
  calculateCourtTotal,
  createBooking,
  formatHourRange,
  formatPhp,
  getBookingByCode,
  getRemainingClassSpots,
  getReservedCourtHours,
  resetBookingStorage,
  toggleCourtSlot,
  validateCheckoutForm,
  validateCourtSelection,
  validateProofFile,
  validateWellnessSpots,
} from "@/data/sample-data";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe("PHP pricing & 40%/60% deposit splits (manually pre-computed)", () => {
  it("computes 2 prime court hours (4–6 PM) as ₱1,700 -> ₱680 deposit + ₱1,020 venue", () => {
    expect(calculateCourtTotal([16, 17])).toEqual({
      total: 1700,
      deposit: 680,
      venueBalance: 1020,
    });
  });

  it("computes 2 off-peak court hours (8–10 AM) as ₱1,300 -> ₱520 deposit + ₱780 venue", () => {
    expect(calculateCourtTotal([8, 9])).toEqual({
      total: 1300,
      deposit: 520,
      venueBalance: 780,
    });
  });

  it("computes mixed 2 court hours (3–5 PM: 1 off-peak ₱650 + 1 prime ₱850) as ₱1,500 -> ₱600 + ₱900", () => {
    expect(calculateCourtTotal([15, 16])).toEqual({
      total: 1500,
      deposit: 600,
      venueBalance: 900,
    });
  });

  it("computes group wellness class (2 spots × ₱850) as ₱1,700 -> ₱680 + ₱1,020", () => {
    expect(calculateClassTotal(2)).toEqual({
      total: 1700,
      deposit: 680,
      venueBalance: 1020,
    });
  });

  it("computes 1-on-1 coach (1 hr × ₱1,400) as ₱1,400 -> ₱560 + ₱840", () => {
    expect(calculateCoachTotal(1)).toEqual({
      total: 1400,
      deposit: 560,
      venueBalance: 840,
    });
  });

  it("formats PHP currency with ₱ symbol and thousands separators", () => {
    expect(formatPhp(680)).toBe("₱680");
    expect(formatPhp(1700)).toBe("₱1,700");
    expect(formatPhp(1020)).toBe("₱1,020");
  });
});

describe("Court slot selection & edge cases", () => {
  it("toggles any open hour including non-adjacent morning and evening slots", () => {
    expect(toggleCourtSlot([], 8, [6, 7, 15, 18, 19])).toEqual([8]);
    expect(toggleCourtSlot([8], 20, [6, 7, 15, 18, 19])).toEqual([8, 20]);
    expect(toggleCourtSlot([8, 16, 20], 16, [6, 7, 15, 18, 19])).toEqual([8, 20]);
    expect(toggleCourtSlot([16], 16, [6, 7, 15, 18, 19])).toEqual([]);
  });

  it("ignores clicks on already-reserved hours", () => {
    expect(toggleCourtSlot([8], 15, [6, 7, 15, 18, 19])).toEqual([8]);
  });

  it("validates non-consecutive open hours and rejects empty or reserved selections", () => {
    expect(validateCourtSelection([], [15]).valid).toBe(false);
    expect(validateCourtSelection([15, 16], [15]).valid).toBe(false);
    expect(validateCourtSelection([8, 20], [15]).valid).toBe(true);
    expect(validateCourtSelection([16, 17], [15]).valid).toBe(true);
  });

  it("formats contiguous and non-contiguous hour ranges cleanly", () => {
    expect(formatHourRange([16, 17])).toBe("4:00 – 6:00 PM");
    expect(formatHourRange([8, 20])).toBe("8:00 – 9:00 AM, 8:00 – 9:00 PM");
    expect(formatHourRange([8, 9, 20, 21])).toBe("8:00 – 10:00 AM, 8:00 – 10:00 PM");
  });
});

describe("Wellness class spot capacity", () => {
  it("rejects requesting more spots than remaining (e.g. 3 when 2 left)", () => {
    expect(validateWellnessSpots(3, 2).valid).toBe(false);
    expect(validateWellnessSpots(0, 2).valid).toBe(false);
    expect(validateWellnessSpots(2, 2).valid).toBe(true);
  });
});

describe("Checkout form & payment proof validation", () => {
  it("validates proof file type (JPG/PNG/WebP) and size (<= 5MB)", () => {
    expect(validateProofFile(null).valid).toBe(false);
    expect(validateProofFile({ type: "application/pdf", size: 1024 }).valid).toBe(false);
    expect(validateProofFile({ type: "image/png", size: 5 * 1024 * 1024 + 1 }).valid).toBe(false);
    expect(validateProofFile({ type: "image/png", size: 412 * 1024 }).valid).toBe(true);
    expect(validateProofFile({ type: "image/jpeg", size: 1024 }).valid).toBe(true);
    expect(validateProofFile({ type: "image/webp", size: 1024 }).valid).toBe(true);
  });

  it("rejects blank name/email, invalid PH mobile, or missing proof", () => {
    const invalid = validateCheckoutForm({
      fullName: "   ",
      email: "not-an-email",
      mobile: "12345",
      proofFile: null,
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.mobile).toBeDefined();
    expect(invalid.errors.proofFile).toBeDefined();

    const valid = validateCheckoutForm({
      fullName: "Camille Santos",
      email: "camille.santos@example.com",
      mobile: "+63 900 000 0000",
      proofFile: { type: "image/png", size: 2048 },
    });
    expect(valid.valid).toBe(true);
    expect(valid.errors).toEqual({});
  });
});

describe("Seeded receipt & localStorage booking persistence", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
    resetBookingStorage();
  });

  it("loads pre-seeded receipt VL-8492 and returns null for unknown code VL-0000", () => {
    const seeded = getBookingByCode("VL-8492");
    expect(seeded).not.toBeNull();
    expect(seeded?.guestName).toBe("Camille Santos");
    expect(seeded?.totalPhp).toBe(1700);
    expect(seeded?.depositPhp).toBe(680);
    expect(seeded?.venueBalancePhp).toBe(1020);
    expect(getBookingByCode("VL-0000")).toBeNull();
  });

  it("persists a new court booking and marks those court hours reserved", () => {
    const before = getReservedCourtHours("court-1", "2026-12-06");
    expect(before).not.toContain(16);
    expect(before).not.toContain(17);

    const created = createBooking({
      kind: "court",
      guestName: "Paolo Cruz",
      guestEmail: "paolo@example.com",
      guestMobile: "+63 900 123 4567",
      proofFileName: "proof.png",
      reservationTitle: "Court 1 · Indoor (2 Hours)",
      scheduleLabel: "Sun, Dec 6 · 4:00 PM – 6:00 PM (Asia/Manila)",
      totalPhp: 1700,
      depositPhp: 680,
      venueBalancePhp: 1020,
      dateId: "2026-12-06",
      courtId: "court-1",
      hours: [16, 17],
    });

    expect(created.code).toMatch(/^VL-\d{4}$/);
    expect(getBookingByCode(created.code)?.guestName).toBe("Paolo Cruz");

    const after = getReservedCourtHours("court-1", "2026-12-06");
    expect(after).toContain(16);
    expect(after).toContain(17);
  });

  it("deducts wellness class spots after booking", () => {
    expect(getRemainingClassSpots("footwork-conditioning", "2026-12-06")).toBe(2);

    createBooking({
      kind: "class",
      guestName: "Bea Lim",
      guestEmail: "bea@example.com",
      guestMobile: "09001234567",
      proofFileName: "proof.png",
      reservationTitle: "Pickleball Footwork Conditioning (2 Spots)",
      scheduleLabel: "Sun, Dec 6 · 5:30 – 6:30 PM (Asia/Manila)",
      totalPhp: 1700,
      depositPhp: 680,
      venueBalancePhp: 1020,
      dateId: "2026-12-06",
      classId: "footwork-conditioning",
      spots: 2,
    });

    expect(getRemainingClassSpots("footwork-conditioning", "2026-12-06")).toBe(0);
  });
});
