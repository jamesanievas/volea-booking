import { beforeEach, describe, expect, it } from "vitest";
import { GET as availabilityGet } from "@/app/api/availability/route";
import { POST as bookingsPost } from "@/app/api/bookings/route";
import {
  areHoursContiguous,
  buildBookingIcs,
  calculateClassTotal,
  calculateCoachTotal,
  calculateCourtTotal,
  COACHES,
  createBooking,
  formatHourRange,
  formatPhMobileLocal,
  formatPhp,
  getBookingByCode,
  getBookingDates,
  getRemainingClassSpots,
  getReservedCourtHours,
  getSeededReservedCourtHours,
  getTotalRemainingCoachSlots,
  isOnClassWaitlist,
  isPastManilaSlot,
  joinClassWaitlist,
  resetBookingStorage,
  toggleCourtSlot,
  validateCheckoutForm,
  validateCourtSelection,
  validatePhMobile,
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

  it("computes court hours plus paddle rentals (2 prime hrs ₱1,700 + 2 paddles ₱300 = ₱2,000 -> ₱800 + ₱1,200)", () => {
    expect(calculateCourtTotal([16, 17], 2)).toEqual({
      total: 2000,
      deposit: 800,
      venueBalance: 1200,
    });
  });

  it("formats PHP currency with ₱ symbol and thousands separators", () => {
    expect(formatPhp(680)).toBe("₱680");
    expect(formatPhp(1700)).toBe("₱1,700");
    expect(formatPhp(1020)).toBe("₱1,020");
  });
});

describe("Live Manila dates, deterministic seeding & .ics", () => {
  it("generates 14 live Asia/Manila dates and marks past slots today", () => {
    // 2026-12-16 14:30 Asia/Manila == 2026-12-16T06:30:00Z
    const fixedNow = new Date("2026-12-16T06:30:00Z");
    const dates = getBookingDates(14, fixedNow);
    expect(dates).toHaveLength(14);
    expect(dates[0].id).toBe("2026-12-16");
    expect(dates[0].isToday).toBe(true);
    expect(dates[1].id).toBe("2026-12-17");
    expect(dates[1].isToday).toBe(false);

    expect(isPastManilaSlot("2026-12-16", 14, fixedNow)).toBe(true);
    expect(isPastManilaSlot("2026-12-16", 15, fixedNow)).toBe(false);
    expect(isPastManilaSlot("2026-12-15", 20, fixedNow)).toBe(true);
    expect(isPastManilaSlot("2026-12-17", 6, fixedNow)).toBe(false);
  });

  it("seeds availability deterministically per court and date", () => {
    const a = getSeededReservedCourtHours("court-1", "2026-12-20");
    const b = getSeededReservedCourtHours("court-1", "2026-12-20");
    const c = getSeededReservedCourtHours("court-2", "2026-12-20");
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it("builds a valid .ics calendar invite for a booking", () => {
    const ics = buildBookingIcs({
      code: "VL-8492",
      kind: "court",
      status: "Confirmed (40% Paid)",
      guestName: "Camille Santos",
      guestEmail: "camille@example.com",
      guestMobile: "+63 900 000 0000",
      paymentMethod: "QRPh",
      paymentRef: "QRPH-DEMO-8492",
      webhookVerifiedAt: "2026-12-16T08:00:00.000Z",
      reservationTitle: "Court 1 · Indoor (2 Hours)",
      scheduleLabel: "Sample · 4:00 – 6:00 PM",
      totalPhp: 1700,
      depositPhp: 680,
      venueBalancePhp: 1020,
      dateId: "2026-12-20",
      courtId: "court-1",
      hours: [16, 17],
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART;TZID=Asia/Manila:20261220T160000");
    expect(ics).toContain("DTEND;TZID=Asia/Manila:20261220T180000");
    expect(ics).toContain("VL-8492");
  });
});

describe("Court slot selection & edge cases", () => {
  it("allows selecting multiple non-consecutive open hours (e.g. 5 PM and 7 PM) up to 4 hours", () => {
    expect(toggleCourtSlot([], 17, [18])).toEqual([17]);
    expect(toggleCourtSlot([17], 19, [18])).toEqual([17, 19]);
    expect(toggleCourtSlot([17, 19], 17, [18])).toEqual([19]);
    expect(toggleCourtSlot([16], 16, [18])).toEqual([]);
    // Caps at 4 hours
    expect(toggleCourtSlot([6, 8, 10, 12], 14, [])).toEqual([6, 8, 10, 12]);
    expect(areHoursContiguous([16, 17, 18])).toBe(true);
    expect(areHoursContiguous([17, 19])).toBe(false);
  });

  it("ignores clicks on already-reserved hours", () => {
    expect(toggleCourtSlot([8], 15, [6, 7, 15, 18, 19])).toEqual([8]);
  });

  it("validates non-consecutive open hours up to 4 hours and rejects empty, reserved, or >4 selections", () => {
    expect(validateCourtSelection([], [15]).valid).toBe(false);
    expect(validateCourtSelection([15, 16], [15]).valid).toBe(false);
    expect(validateCourtSelection([17, 19], [18]).valid).toBe(true);
    expect(validateCourtSelection([8, 9, 10, 11, 12], []).valid).toBe(false);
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

describe("Checkout form validation (zero screenshot upload required)", () => {
  it("rejects blank name/email or invalid PH mobile and accepts valid guest details", () => {
    const invalid = validateCheckoutForm({
      fullName: "   ",
      email: "not-an-email",
      mobile: "12345",
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.mobile).toBeDefined();

    const valid = validateCheckoutForm({
      fullName: "Camille Santos",
      email: "camille.santos@example.com",
      mobile: "+63 900 000 0000",
    });
    expect(valid.valid).toBe(true);
    expect(valid.errors).toEqual({});
  });

  it("normalizes PH mobile local input whether starting with 9, 09, or +63", () => {
    expect(formatPhMobileLocal("9171234567")).toBe("917 123 4567");
    expect(formatPhMobileLocal("09171234567")).toBe("917 123 4567");
    expect(formatPhMobileLocal("0")).toBe("");
    expect(formatPhMobileLocal("+63 900 123 4567")).toBe("900 123 4567");
    expect(formatPhMobileLocal("639001234567")).toBe("900 123 4567");
    expect(formatPhMobileLocal("+63 0900 123 4567")).toBe("900 123 4567");
    expect(formatPhMobileLocal("9171234567999")).toBe("917 123 4567");

    expect(validatePhMobile("917 123 4567")).toBe(true);
    expect(validatePhMobile("0917 123 4567")).toBe(true);
    expect(validatePhMobile("+63 917 123 4567")).toBe(true);
    expect(validatePhMobile("817 123 4567")).toBe(false);
    expect(validatePhMobile("+63 123 45")).toBe(false);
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
    const targetDate = "2026-12-20";
    const before = getReservedCourtHours("court-1", targetDate);
    const openHour = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].find(
      (h) => !before.includes(h),
    )!;

    const created = createBooking({
      kind: "court",
      guestName: "Paolo Cruz",
      guestEmail: "paolo@example.com",
      guestMobile: "+63 900 123 4567",
      reservationTitle: "Court 1 · Indoor (1 Hour)",
      scheduleLabel: "Sun, Dec 20 · 1 hr (Asia/Manila)",
      totalPhp: 850,
      depositPhp: 340,
      venueBalancePhp: 510,
      dateId: targetDate,
      courtId: "court-1",
      hours: [openHour],
    });

    expect(created.code).toMatch(/^VL-\d{4}$/);
    expect(getBookingByCode(created.code)?.guestName).toBe("Paolo Cruz");

    const after = getReservedCourtHours("court-1", targetDate);
    expect(after).toContain(openHour);
  });

  it("deducts wellness class spots after booking and persists waitlist signups", () => {
    const targetDate = "2026-12-20";
    const before = getRemainingClassSpots("footwork-conditioning", targetDate);
    expect(before).toBeGreaterThanOrEqual(0);

    if (before > 0) {
      createBooking({
        kind: "class",
        guestName: "Bea Lim",
        guestEmail: "bea@example.com",
        guestMobile: "09001234567",
        reservationTitle: "Pickleball Footwork Conditioning (1 Spot)",
        scheduleLabel: "Sun, Dec 20 · 5:30 – 6:30 PM (Asia/Manila)",
        totalPhp: 850,
        depositPhp: 340,
        venueBalancePhp: 510,
        dateId: targetDate,
        classId: "footwork-conditioning",
        spots: 1,
      });

      expect(getRemainingClassSpots("footwork-conditioning", targetDate)).toBe(
        before - 1,
      );
    }

    expect(isOnClassWaitlist("reformer-pilates", targetDate)).toBe(false);
    joinClassWaitlist("reformer-pilates", targetDate, "guest@example.com");
    expect(isOnClassWaitlist("reformer-pilates", targetDate)).toBe(true);
  });

  it("counts remaining 1-on-1 coach slots and deducts after booking", () => {
    const targetDate = "2026-12-20";
    const totalSlots = COACHES.reduce((sum, c) => sum + c.slots.length, 0);
    expect(getTotalRemainingCoachSlots(targetDate)).toBe(totalSlots);

    const coach = COACHES[0];
    createBooking({
      kind: "coach",
      guestName: "Bea Lim",
      guestEmail: "bea@example.com",
      guestMobile: "09001234567",
      reservationTitle: `${coach.name} · 1-on-1 Session (1 Hour)`,
      scheduleLabel: `Sun, Dec 20 · ${coach.slots[0]} (Asia/Manila)`,
      totalPhp: coach.pricePhp,
      depositPhp: Math.round(coach.pricePhp * 0.4),
      venueBalancePhp: coach.pricePhp - Math.round(coach.pricePhp * 0.4),
      dateId: targetDate,
      coachId: coach.id,
      coachSlot: coach.slots[0],
    });

    expect(getTotalRemainingCoachSlots(targetDate)).toBe(totalSlots - 1);
  });
});

describe("API trust-boundary validation (M-03)", () => {
  const validGuest = {
    guestName: "Camille Santos",
    guestEmail: "camille@example.com",
    guestMobile: "+63 917 123 4567",
  };

  it("rejects out-of-range court hours, over-capacity classes, and invalid coach slots", async () => {
    expect(validateCourtSelection([99], []).valid).toBe(false);
    expect(validateCourtSelection([8, 8], []).valid).toBe(false);

    const badHourRes = await bookingsPost(
      new Request("http://localhost:3005/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validGuest,
          kind: "court",
          courtId: "court-1",
          dateId: "2026-12-20",
          hours: [99],
        }),
      }),
    );
    expect(badHourRes.status).toBe(400);

    const badClassRes = await bookingsPost(
      new Request("http://localhost:3005/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validGuest,
          kind: "class",
          classId: "reformer-pilates",
          dateId: "2026-12-20",
          spots: 99,
        }),
      }),
    );
    expect(badClassRes.status).toBe(400);

    const badCoachRes = await bookingsPost(
      new Request("http://localhost:3005/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validGuest,
          kind: "coach",
          coachId: COACHES[0].id,
          dateId: "2026-12-20",
          coachSlot: "99:00 PM",
        }),
      }),
    );
    expect(badCoachRes.status).toBe(400);
  });

  it("rejects impossible calendar dates on GET /api/availability", async () => {
    const res = await availabilityGet(
      new Request("http://localhost:3005/api/availability?date=2026-99-99"),
    );
    expect(res.status).toBe(400);
  });
});
