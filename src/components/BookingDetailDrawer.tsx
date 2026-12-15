"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookingChatPanel } from "@/components/BookingChatPanel";
import { CloseIcon } from "@/components/Icons";
import {
  type BookingMessage,
  type BookingRecord,
  type BookingStatus,
  canTransitionBookingStatus,
  formatPhp,
} from "@/data/sample-data";

interface BookingDetailDrawerProps {
  booking: BookingRecord | null;
  messages: BookingMessage[];
  onClose: () => void;
  onStatusChange: (
    code: string,
    nextStatus: BookingStatus,
    note?: string,
  ) => { ok: boolean; error?: string };
  onSendMessage: (code: string, text: string) => void;
}

export function getStatusBadgeClass(status: BookingStatus): string {
  switch (status) {
    case "Confirmed (40% Paid)":
      return "bg-court-tint border border-court-border text-light-primary";
    case "Completed (100% Paid)":
      return "bg-brand-navy text-light-on-primary";
    case "Cancelled / Refunded":
      return "bg-light-error-container text-light-on-error-container";
  }
}

export function BookingDetailDrawer({
  booking,
  messages,
  onClose,
  onStatusChange,
  onSendMessage,
}: BookingDetailDrawerProps) {
  const [showCancelBox, setShowCancelBox] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setShowCancelBox(false);
    setCancelReason("");
    setActionError(null);
  }, [booking?.code]);

  useEffect(() => {
    if (!booking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const canComplete = canTransitionBookingStatus(
    booking.status,
    "Completed (100% Paid)",
  );
  const canCancel = canTransitionBookingStatus(
    booking.status,
    "Cancelled / Refunded",
  );

  function handleTransition(nextStatus: BookingStatus, note?: string) {
    if (!booking) return;
    const res = onStatusChange(booking.code, nextStatus, note);
    if (!res.ok) {
      setActionError(res.error ?? "Unable to update booking status.");
      return;
    }
    setActionError(null);
    setShowCancelBox(false);
    setCancelReason("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brand-navy/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Booking details for ${booking.code}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-[500px] h-full bg-light-surface border-l border-light-outline-variant shadow-hero-media flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-light-outline-variant flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display font-bold text-[24px] leading-tight text-brand-navy tabular-nums">
                {booking.code}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label font-semibold text-[11px] whitespace-nowrap ${getStatusBadgeClass(booking.status)}`}
              >
                {booking.status}
              </span>
            </div>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              {booking.reservationTitle} · {booking.scheduleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking details"
            className="min-w-[40px] min-h-[40px] rounded-full bg-light-surface-container text-brand-navy flex items-center justify-center hover:bg-light-surface-container-high"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Guest & Automated Gateway Verification */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 text-[13px] font-body">
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">Guest</span>
              <span className="font-semibold text-brand-navy text-right">
                {booking.guestName}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">Mobile</span>
              <span className="text-brand-navy tabular-nums text-right">
                {booking.guestMobile}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">Email</span>
              <span className="text-brand-navy text-right break-all">
                {booking.guestEmail}
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-1.5 border-t border-light-outline-variant">
              <span className="text-light-on-surface-variant">
                Gateway Verification
              </span>
              <span className="font-label font-semibold text-light-primary text-right">
                {booking.paymentMethod} Webhook Verified
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">
                Transaction Ref
              </span>
              <span className="font-mono text-[12px] font-semibold text-brand-navy tabular-nums text-right">
                {booking.paymentRef}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">
                Confirmation Email
              </span>
              <span className="text-brand-navy text-right">
                {booking.confirmationEmailSent ? "Auto-sent (Demo)" : "Pending"}
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-1.5 border-t border-light-outline-variant">
              <span className="text-light-on-surface-variant">Guest Pass</span>
              <Link
                href={`/receipt/${booking.code}`}
                className="font-label font-semibold text-light-primary hover:underline"
              >
                Open /receipt/{booking.code} →
              </Link>
            </div>
          </div>

          {/* Money Split */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 font-body text-[13px] tabular-nums">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Total Booking</span>
              <span className="font-semibold text-brand-navy">
                {formatPhp(booking.totalPhp)}
              </span>
            </div>
            <div className="flex justify-between text-light-primary">
              <span>40% Paid via {booking.paymentMethod}</span>
              <span className="font-semibold">
                {formatPhp(booking.depositPhp)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-light-outline-variant text-brand-navy">
              <span>60% Balance at Venue</span>
              <span className="font-semibold">
                {formatPhp(booking.venueBalancePhp)}
              </span>
            </div>
          </div>

          {/* Front-Desk Check-In Actions */}
          <div className="flex flex-col gap-2.5">
            <span className="font-title font-semibold text-[14px] text-brand-navy">
              Front-Desk Check-In Actions
            </span>

            {booking.statusNote && (
              <p className="rounded-btn bg-light-surface-container px-3 py-2 font-body text-[12px] text-brand-navy">
                <strong>Note:</strong> {booking.statusNote}
              </p>
            )}

            {actionError && (
              <p
                role="alert"
                className="rounded-btn bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-[12px]"
              >
                {actionError}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {canComplete && (
                <button
                  type="button"
                  onClick={() => handleTransition("Completed (100% Paid)")}
                  className="min-h-[44px] px-4 rounded-full bg-brand-navy text-light-on-primary font-label font-semibold text-[13px] hover:opacity-90 transition-opacity"
                >
                  Mark 60% Balance Paid
                </button>
              )}

              {canCancel && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCancelBox((v) => !v);
                    setActionError(null);
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-light-error-container text-light-on-error-container font-label font-semibold text-[13px] hover:opacity-90 transition-opacity"
                >
                  Cancel &amp; Release Slot
                </button>
              )}

              {!canComplete && !canCancel && (
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  This booking is finalized ({booking.status}).
                </p>
              )}
            </div>

            {showCancelBox && canCancel && (
              <div className="rounded-btn bg-light-background border border-light-outline-variant p-3 flex flex-col gap-2">
                <label
                  htmlFor="cancel-reason-input"
                  className="font-label font-semibold text-[12px] text-brand-navy"
                >
                  Reason (shown in guest receipt chat &amp; releases slot)
                </label>
                <input
                  id="cancel-reason-input"
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g., Guest requested cancellation 24h prior"
                  className="min-h-[40px] px-3 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-[13px] focus:outline-none focus:border-light-primary"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleTransition("Cancelled / Refunded", cancelReason)
                    }
                    className="min-h-[38px] px-4 rounded-btn bg-light-error text-light-on-primary font-label font-semibold text-[12px]"
                  >
                    Confirm Cancel &amp; Release Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelBox(false);
                      setActionError(null);
                    }}
                    className="min-h-[38px] px-3 rounded-btn bg-light-surface-container text-brand-navy font-label text-[12px]"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Direct Guest Chat */}
          <BookingChatPanel
            bookingCode={booking.code}
            role="staff"
            messages={messages}
            onSend={(text) => onSendMessage(booking.code, text)}
          />
        </div>
      </aside>
    </div>
  );
}
