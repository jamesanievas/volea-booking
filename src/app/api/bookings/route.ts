import { NextResponse } from "next/server";
import {
  generateBookingCode,
  generatePaymentRef,
  getBookingByCode,
  getSeededReservedCourtHours,
  type PaymentMethod,
  SEEDED_RECEIPTS,
  validateCheckoutForm,
  validateCourtSelection,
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

  if (body.kind === "court" && Array.isArray(body.hours)) {
    const courtId = String(body.courtId ?? "court-1");
    const dateId = String(body.dateId ?? "");
    const hours = body.hours.map(Number);
    const reserved = getSeededReservedCourtHours(courtId, dateId);
    const slotCheck = validateCourtSelection(hours, reserved, { dateId });
    if (!slotCheck.valid) {
      return NextResponse.json({ error: slotCheck.error }, { status: 409 });
    }
  }

  const rawMethod = String(body.paymentMethod ?? "QRPh");
  const paymentMethod: PaymentMethod =
    rawMethod === "GCash" || rawMethod === "Maya" ? rawMethod : "QRPh";

  // shortcut: simulates instant PayMongo/Xendit QRPh webhook confirmation in Phase 1 demo; Phase 2 verifies real webhook HMAC signature & sends Resend email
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
