import { beforeEach, describe, expect, it } from "vitest";
import {
  appendBookingMessage,
  type BookingRecord,
  calculateRevenueSummary,
  canTransitionBookingStatus,
  createBooking,
  getAllBookings,
  getBookedCoachSlots,
  getBookingByCode,
  getBookingMessages,
  getRemainingClassSpots,
  getReservedCourtHours,
  getUnreadMessageCount,
  markBookingMessagesRead,
  resetBookingStorage,
  updateBookingStatus,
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

function makeRecord(overrides: Partial<BookingRecord>): BookingRecord {
  return {
    code: "VL-1001",
    kind: "court",
    status: "Confirmed (40% Paid)",
    guestName: "Test Guest",
    guestEmail: "guest@example.com",
    guestMobile: "+63 917 000 0001",
    paymentMethod: "QRPh",
    paymentRef: "QRPH-100001",
    webhookVerifiedAt: "2026-12-16T08:00:00.000Z",
    confirmationEmailSent: true,
    reservationTitle: "Court 1 · Indoor",
    scheduleLabel: "Today · 4:00 PM – 6:00 PM",
    totalPhp: 1700,
    depositPhp: 680,
    venueBalancePhp: 1020,
    dateId: "2026-12-20",
    courtId: "court-1",
    hours: [16, 17],
    ...overrides,
  };
}

describe("Automated QRPh lifecycle & PHP revenue math (manually pre-computed)", () => {
  it("enforces valid booking status transitions", () => {
    expect(
      canTransitionBookingStatus(
        "Confirmed (40% Paid)",
        "Completed (100% Paid)",
      ),
    ).toBe(true);
    expect(
      canTransitionBookingStatus(
        "Confirmed (40% Paid)",
        "Cancelled / Refunded",
      ),
    ).toBe(true);
    expect(
      canTransitionBookingStatus(
        "Completed (100% Paid)",
        "Cancelled / Refunded",
      ),
    ).toBe(false);
    expect(
      canTransitionBookingStatus(
        "Cancelled / Refunded",
        "Confirmed (40% Paid)",
      ),
    ).toBe(false);
  });

  it("computes exact PHP totals across Confirmed, Completed, and Cancelled bookings", () => {
    const sample: BookingRecord[] = [
      // Confirmed: ₱520 verified deposit + ₱780 expected at venue
      makeRecord({
        code: "VL-1002",
        status: "Confirmed (40% Paid)",
        totalPhp: 1300,
        depositPhp: 520,
        venueBalancePhp: 780,
      }),
      // Completed: ₱560 verified deposit + ₱840 venue balance = ₱1,400 collected
      makeRecord({
        code: "VL-1003",
        status: "Completed (100% Paid)",
        totalPhp: 1400,
        depositPhp: 560,
        venueBalancePhp: 840,
      }),
      // Cancelled: ₱0 across all revenue buckets
      makeRecord({
        code: "VL-1004",
        status: "Cancelled / Refunded",
        totalPhp: 1700,
        depositPhp: 680,
        venueBalancePhp: 1020,
      }),
    ];

    expect(calculateRevenueSummary(sample)).toEqual({
      verifiedDepositPhp: 1080, // 520 + 560
      pendingVenueBalancePhp: 780,
      venueCollectedPhp: 840,
      totalCollectedPhp: 1920, // 520 + 560 + 840
      confirmedCount: 1,
      completedCount: 1,
      cancelledCount: 1,
    });
  });
});

describe("QRPh auto-confirm, slot release on cancellation & booking-code chat", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
    });
    resetBookingStorage();
  });

  it("auto-confirms new bookings via QRPh webhook and releases court, class, and coach slots on cancel", () => {
    const dateId = "2026-12-22";
    const seededHours = new Set(getReservedCourtHours("court-2", dateId));
    const freeHours = [6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18].filter(
      (h) => !seededHours.has(h),
    );
    const chosenHours = freeHours.slice(0, 2);

    const courtBooking = createBooking(
      {
        kind: "court",
        guestName: "Paolo Cruz",
        guestEmail: "paolo@example.com",
        guestMobile: "+63 917 555 0101",
        paymentMethod: "QRPh",
        reservationTitle: "Court 2 · Indoor",
        scheduleLabel: "Dec 22 · Test Window",
        totalPhp: 1300,
        depositPhp: 520,
        venueBalancePhp: 780,
        dateId,
        courtId: "court-2",
        hours: chosenHours,
      },
      "VL-9101",
    );

    expect(courtBooking.status).toBe("Confirmed (40% Paid)");
    expect(courtBooking.paymentRef).toMatch(/^QRPH-\d{6}$/);
    expect(courtBooking.confirmationEmailSent).toBe(true);
    expect(getReservedCourtHours("court-2", dateId)).toContain(chosenHours[0]);
    expect(getReservedCourtHours("court-2", dateId)).toContain(chosenHours[1]);

    // Cancel without reason fails
    const badCancel = updateBookingStatus(
      courtBooking.code,
      "Cancelled / Refunded",
      "   ",
    );
    expect(badCancel.ok).toBe(false);

    // Cancel with reason succeeds, releases slots, and posts system note
    const goodCancel = updateBookingStatus(
      courtBooking.code,
      "Cancelled / Refunded",
      "Guest rescheduled 24h prior",
    );
    expect(goodCancel.ok).toBe(true);
    expect(getBookingByCode("VL-9101")?.status).toBe("Cancelled / Refunded");
    expect(getBookingByCode("VL-9101")?.statusNote).toBe(
      "Guest rescheduled 24h prior",
    );
    expect(getReservedCourtHours("court-2", dateId)).not.toContain(
      chosenHours[0],
    );
    expect(getReservedCourtHours("court-2", dateId)).not.toContain(
      chosenHours[1],
    );

    const msgs = getBookingMessages("VL-9101");
    expect(msgs.length).toBe(2); // 1 webhook confirmation + 1 cancellation note
    expect(msgs[1].text).toContain("Guest rescheduled 24h prior");

    // Verify class spots and coach slots also release on cancel
    const beforeClassSpots = getRemainingClassSpots("reformer-pilates", dateId);
    const classBooking = createBooking(
      {
        kind: "class",
        guestName: "Bea Santos",
        guestEmail: "bea@example.com",
        guestMobile: "+63 917 555 0102",
        reservationTitle: "Reformer Pilates (2 spots)",
        scheduleLabel: "Dec 22 · 8:00 AM",
        totalPhp: 1700,
        depositPhp: 680,
        venueBalancePhp: 1020,
        dateId,
        classId: "reformer-pilates",
        spots: 2,
      },
      "VL-9102",
    );
    expect(getRemainingClassSpots("reformer-pilates", dateId)).toBe(
      Math.max(0, beforeClassSpots - 2),
    );
    updateBookingStatus(classBooking.code, "Cancelled / Refunded", "Refunded");
    expect(getRemainingClassSpots("reformer-pilates", dateId)).toBe(
      beforeClassSpots,
    );

    const coachBooking = createBooking(
      {
        kind: "coach",
        guestName: "Marco Lim",
        guestEmail: "marco@example.com",
        guestMobile: "+63 917 555 0103",
        reservationTitle: "Coach Mara Villanueva",
        scheduleLabel: "Dec 22 · 2:00 PM",
        totalPhp: 1400,
        depositPhp: 560,
        venueBalancePhp: 840,
        dateId,
        coachId: "coach-mara",
        coachSlot: "2:00 PM",
      },
      "VL-9103",
    );
    expect(getBookedCoachSlots("coach-mara", dateId)).toContain("2:00 PM");
    updateBookingStatus(coachBooking.code, "Cancelled / Refunded", "Cancelled");
    expect(getBookedCoachSlots("coach-mara", dateId)).not.toContain("2:00 PM");
  });

  it("supports checking in seeded receipt VL-8492 and tracks unread guest messages", () => {
    const res = updateBookingStatus("VL-8492", "Completed (100% Paid)");
    expect(res.ok).toBe(true);
    expect(getBookingByCode("VL-8492")?.status).toBe("Completed (100% Paid)");
    expect(
      getAllBookings().find((b) => b.code === "VL-8492")?.status,
    ).toBe("Completed (100% Paid)");

    appendBookingMessage("VL-8492", "guest", "Can we rent 2 paddles on arrival?");
    expect(getUnreadMessageCount("VL-8492")).toBe(1);
    expect(getUnreadMessageCount()).toBe(1);

    markBookingMessagesRead("VL-8492");
    expect(getUnreadMessageCount("VL-8492")).toBe(0);

    appendBookingMessage("VL-8492", "staff", "Yes, paddles are ₱150 each at reception.");
    expect(getUnreadMessageCount("VL-8492")).toBe(0);
    expect(getBookingMessages("VL-8492").length).toBe(3);

    resetBookingStorage();
    expect(getBookingByCode("VL-8492")?.status).toBe("Confirmed (40% Paid)");
    expect(getBookingMessages("VL-8492")).toEqual([]);
  });
});
