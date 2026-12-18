import { NextResponse } from "next/server";
import {
  COACHES,
  COURTS,
  generateBookingCode,
  generatePaymentRef,
  getBookingByCode,
  getRemainingClassSpots,
  getSeededReservedCourtHours,
  isValidDateId,
  type PaymentMethod,
  SEEDED_RECEIPTS,
  validateCheckoutForm,
  validateCourtSelection,
  validateWellnessSpots,
  WELLNESS_CLASSES,
} from "@/data/sample-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim();
  if (!code) {
    return NextResponse.json(
      { bookings: Object.values(SEEDED_RECEIPTS) },
      { status: 200 },
    );
  }
  const found = getBookingByCode(code);
  if (!found) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  return NextResponse.json({ booking: found });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const formCheck = validateCheckoutForm({
    fullName: String(body.guestName ?? ""),
    email: String(body.guestEmail ?? ""),
    mobile: String(body.guestMobile ?? ""),
  });

  if (!formCheck.valid) {
    return NextResponse.json(
      { error: "Validation failed.", errors: formCheck.errors },
      { status: 400 },
    );
  }

  const kind = String(body.kind ?? "");
  const dateId = String(body.dateId ?? "");
  if (kind !== "court" && kind !== "class" && kind !== "coach") {
    return NextResponse.json({ error: "Invalid booking kind." }, { status: 400 });
  }
  if (!isValidDateId(dateId)) {
    return NextResponse.json({ error: "Invalid booking date." }, { status: 400 });
  }

  if (kind === "court") {
    const courtId = String(body.courtId ?? "");
    if (!COURTS.some((c) => c.id === courtId) || !Array.isArray(body.hours)) {
      return NextResponse.json(
        { error: "Invalid court or hours selection." },
        { status: 400 },
      );
    }
    const hours = body.hours.map(Number);
    const reserved = getSeededReservedCourtHours(courtId, dateId);
    const slotCheck = validateCourtSelection(hours, reserved, { dateId });
    if (!slotCheck.valid) {
      const isConflict =
        slotCheck.error?.includes("reserved") ||
        slotCheck.error?.includes("cutoff");
      return NextResponse.json(
        { error: slotCheck.error },
        { status: isConflict ? 409 : 400 },
      );
    }
  } else if (kind === "class") {
    const classId = String(body.classId ?? "");
    const cls = WELLNESS_CLASSES.find((c) => c.id === classId);
    const spots = Number(body.spots);
    if (!cls || !Number.isInteger(spots)) {
      return NextResponse.json(
        { error: "Invalid class or spot count." },
        { status: 400 },
      );
    }
    const remaining = getRemainingClassSpots(classId, dateId, false);
    const spotCheck = validateWellnessSpots(spots, remaining);
    if (!spotCheck.valid) {
      const isConflict = spotCheck.error?.startsWith("Only ");
      return NextResponse.json(
        { error: spotCheck.error },
        { status: isConflict ? 409 : 400 },
      );
    }
  } else if (kind === "coach") {
    const coachId = String(body.coachId ?? "");
    const coachSlot = String(body.coachSlot ?? "");
    const coach = COACHES.find((c) => c.id === coachId);
    if (!coach || !coach.slots.includes(coachSlot)) {
      return NextResponse.json(
        { error: "Invalid coach or time slot." },
        { status: 400 },
      );
    }
  }

  const rawMethod = String(body.paymentMethod ?? "QRPh");
  const paymentMethod: PaymentMethod =
    rawMethod === "GCash" || rawMethod === "Maya" ? rawMethod : "QRPh";

  // shortcut: Phase 1 demo POST is stateless (client persists to localStorage); upgrade to Supabase DB persistence + webhook HMAC verification in Phase 2
  const code = generateBookingCode(new Set(Object.keys(SEEDED_RECEIPTS)));
  const paymentRef = generatePaymentRef(paymentMethod);
  return NextResponse.json(
    {
      code,
      paymentMethod,
      paymentRef,
      status: "Confirmed (40% Paid)",
      webhookVerified: true,
      confirmationEmailSent: true,
      demo: true,
    },
    { status: 201 },
  );
}
