"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { CalendarIcon, SearchIcon } from "@/components/Icons";
import {
  type BookingRecord,
  buildBookingIcs,
  formatPhp,
  getBookingByCode,
  SEEDED_RECEIPTS,
} from "@/data/sample-data";

export function ReceiptView({ code }: { code: string }) {
  const router = useRouter();
  const normalized = code.trim().toUpperCase();
  const [booking, setBooking] = useState<BookingRecord | null>(
    () => SEEDED_RECEIPTS[normalized] ?? null,
  );
  const [checkedStorage, setCheckedStorage] = useState(
    Boolean(SEEDED_RECEIPTS[normalized]),
  );
  const [lookupInput, setLookupInput] = useState("");

  useEffect(() => {
    const sync = () => {
      setBooking(getBookingByCode(normalized));
      setCheckedStorage(true);
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [normalized]);

  function handleDownloadIcs() {
    if (!booking) return;
    const ics = buildBookingIcs(booking);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `volea-${booking.code.toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleLookup(e: FormEvent) {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/receipt/${encodeURIComponent(cleaned)}`);
  }

  if (!checkedStorage) {
    return (
      <div className="bg-light-background py-12 px-4 sm:px-8 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-light-surface rounded-xl p-8 shadow-elevated-card">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Loading receipt {normalized}...
          </p>
        </section>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="bg-light-background py-12 px-4 sm:px-8 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-light-surface rounded-xl p-8 shadow-elevated-card flex flex-col gap-5">
          <span className="w-fit px-3.5 py-1.5 rounded-btn bg-light-error-container text-light-on-error-container font-label font-semibold text-[14px]">
            Receipt Not Found
          </span>
          <h1 className="font-display font-bold text-headline-lg text-brand-navy tabular-nums">
            Booking {normalized} was not found
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Please verify your booking reference code or initiate a new court or
            wellness reservation.
          </p>
          <form onSubmit={handleLookup} className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter code (e.g. VL-8492)"
              aria-label="Look up booking code"
              className="flex-1 min-w-[200px] min-h-[44px] px-4 rounded-full border border-light-outline-variant bg-light-background text-brand-navy font-body text-[14px] tabular-nums focus:outline-none focus:border-light-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[14px] volea-btn-secondary hover:bg-light-surface-container-high"
            >
              <SearchIcon className="w-4 h-4" />
              <span>Look Up</span>
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/pickleball"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Book a Court
            </Link>
            <Link
              href="/receipt/VL-8492"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[14px] volea-btn-secondary hover:bg-light-surface-container-high cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              View Sample Receipt (VL-8492)
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-light-background py-12 px-4 sm:px-8 flex items-center justify-center">
      <section className="w-full max-w-2xl bg-light-surface rounded-xl p-6 sm:p-8 shadow-elevated-card flex flex-col gap-6 hero-enter">
        {/* Demo Note */}
        <div className="demo-pass-stub rounded-btn border border-dashed border-brand-navy/25 px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3 font-body text-[12px] text-brand-navy">
          <span className="px-2.5 py-1 rounded-sm bg-brand-navy text-white font-label font-semibold text-[10px] uppercase tracking-[0.08em] shrink-0">
            Demo Pass
          </span>
          <span className="leading-snug text-brand-navy/85">
            <strong className="font-semibold text-brand-navy">
              Concept demo pass
            </strong>{" "}
            — saved locally in your browser. No real booking or payment was
            processed.
          </span>
        </div>

        {/* Status Banner */}
        <div className="flex flex-col gap-2 pb-5 border-b border-light-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span
              className={`inline-flex items-center gap-2 font-title font-semibold text-[15px] ${
                booking.status === "Cancelled / Refunded"
                  ? "text-light-error"
                  : "text-brand-navy"
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${
                  booking.status === "Confirmed (40% Paid)"
                    ? "bg-light-primary"
                    : booking.status === "Completed (100% Paid)"
                      ? "bg-brand-navy"
                      : "bg-light-error"
                }`}
              />
              {booking.status}
            </span>
            <span className="font-label font-medium text-[13px] text-light-on-surface-variant">
              Digital Guest Pass
            </span>
          </div>
          <p className="font-body text-[15px] font-normal leading-[1.55] text-light-on-surface-variant">
            {booking.status === "Confirmed (40% Paid)"
              ? `40% deposit auto-verified via ${booking.paymentMethod} (${booking.paymentRef}). A confirmation pass has been sent to ${booking.guestEmail} (demo). Settle the remaining ${formatPhp(booking.venueBalancePhp)} upon arrival.`
              : booking.status === "Completed (100% Paid)"
                ? "Checked in and paid in full. Thank you for playing at Volea."
                : `This booking was cancelled or refunded.${booking.statusNote ? ` Reason: ${booking.statusNote}` : ""} The reserved slot has been released.`}
          </p>
        </div>

        {/* Booking Code + Check-In QR */}
        <div className="flex items-center justify-between gap-6 pb-5 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <span className="font-label font-semibold text-[14px] text-light-on-surface-variant">
              Booking Code
            </span>
            <h1 className="font-title font-bold text-[32px] sm:text-[36px] leading-[1.08] tracking-[-0.025em] text-brand-navy tabular-nums">
              {booking.code}
            </h1>
            <span className="font-body text-[15px] text-light-on-surface-variant">
              Present at the Volea reception desk upon arrival
            </span>
          </div>

          <div className="w-28 h-28 rounded-btn bg-light-surface-container-low border border-light-outline-variant p-2.5 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 64 64"
              className="w-full h-full text-brand-navy"
              fill="currentColor"
              role="img"
              aria-label={`Check-in QR Code for ${booking.code}`}
            >
              <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="9" y="9" width="8" height="8" />
              <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="47" y="9" width="8" height="8" />
              <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="9" y="47" width="8" height="8" />
              <rect x="28" y="6" width="6" height="6" />
              <rect x="28" y="16" width="6" height="6" />
              <rect x="6" y="28" width="6" height="6" />
              <rect x="16" y="28" width="10" height="6" />
              <rect x="30" y="28" width="8" height="8" />
              <rect x="44" y="28" width="6" height="6" />
              <rect x="54" y="28" width="6" height="6" />
              <rect x="28" y="42" width="6" height="6" />
              <rect x="38" y="42" width="8" height="6" />
              <rect x="50" y="42" width="10" height="6" />
              <rect x="28" y="52" width="10" height="8" />
              <rect x="44" y="52" width="6" height="8" />
              <rect x="54" y="52" width="6" height="8" />
            </svg>
          </div>
        </div>

        {/* Summary Rows */}
        <div className="flex flex-col gap-3 pb-5 border-b border-light-outline-variant">
          <div className="flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Guest Name
            </span>
            <span className="font-title text-title-md text-brand-navy text-right">
              {booking.guestName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Reservation
            </span>
            <span className="font-title text-title-md text-brand-navy text-right">
              {booking.reservationTitle}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Schedule
            </span>
            <span className="font-title text-title-md text-brand-navy tabular-nums text-right">
              {booking.scheduleLabel}
            </span>
          </div>
        </div>

        {/* Immutable Money Breakdown */}
        <div className="rounded-btn bg-light-surface-container-low p-4 border border-light-outline-variant flex flex-col gap-2.5">
          <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant tabular-nums">
            <span>Total</span>
            <span className="font-title text-title-md text-brand-navy">
              {formatPhp(booking.totalPhp)}
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-md text-light-primary tabular-nums">
            <span>Reservation Deposit (40%)</span>
            <span className="font-title text-title-md">
              {formatPhp(booking.depositPhp)}
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-md text-brand-navy tabular-nums pt-2 border-t border-light-outline-variant">
            <span>Balance Upon Arrival (60%)</span>
            <span className="font-title text-title-lg">
              {formatPhp(booking.venueBalancePhp)}
            </span>
          </div>
        </div>

        {/* Actions: Calendar (.ics) + Contact & Policies */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Add to Calendar (.ics)</span>
          </button>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px] px-5 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[14px] volea-btn-secondary hover:bg-light-surface-container-high cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <span>Contact &amp; Policies</span>
          </Link>
        </div>

        <p className="font-body text-[12px] leading-[1.45] text-light-on-surface-variant pt-4 border-t border-light-outline-variant">
          Free rescheduling or deposit credit up to 24 hours before your
          session. Present this pass at reception upon arrival.
        </p>
      </section>
    </div>
  );
}
