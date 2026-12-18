"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/Icons";
import {
  type BookingRecord,
  type BookingStatus,
  canTransitionBookingStatus,
  formatPhp,
} from "@/data/sample-data";

interface BookingDetailDrawerProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onStatusChange: (
    code: string,
    nextStatus: BookingStatus,
    note?: string,
  ) => { ok: boolean; error?: string };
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
  onClose,
  onStatusChange,
}: BookingDetailDrawerProps) {
  const [showCancelBox, setShowCancelBox] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(Boolean(booking));
  const [visible, setVisible] = useState(false);
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(
    booking,
  );
  const triggerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (booking) {
      if (!wasOpenRef.current) {
        triggerRef.current = document.activeElement as HTMLElement | null;
      }
      wasOpenRef.current = true;
      setActiveBooking(booking);
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    setVisible(false);
    const timer = setTimeout(() => {
      setMounted(false);
      setActiveBooking(null);
      triggerRef.current?.focus();
    }, 340);
    return () => clearTimeout(timer);
  }, [booking]);

  useEffect(() => {
    setShowCancelBox(false);
    setCancelReason("");
    setActionError(null);
  }, [booking?.code]);

  useEffect(() => {
    if (!booking || !mounted) return;
    const panel = panelRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]):not(.sr-only), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const initialFocusables = panel
      ? Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
      : [];
    initialFocusables[0]?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>(focusableSelector),
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (
          !panel.contains(document.activeElement) ||
          (!e.shiftKey && document.activeElement === last)
        ) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booking, mounted, onClose]);

  if (!mounted || !activeBooking) return null;

  const currentBooking = booking ?? activeBooking;

  const canComplete = canTransitionBookingStatus(
    currentBooking.status,
    "Completed (100% Paid)",
  );
  const canCancel = canTransitionBookingStatus(
    currentBooking.status,
    "Cancelled / Refunded",
  );

  function handleTransition(nextStatus: BookingStatus, note?: string) {
    const res = onStatusChange(currentBooking.code, nextStatus, note);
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
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Booking details for ${currentBooking.code}`}
    >
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-brand-navy/30 backdrop-blur-[2px] transition-opacity ${
          visible
            ? "opacity-100 duration-surface-enter ease-surface-enter"
            : "opacity-0 duration-surface-exit ease-surface-exit"
        }`}
      />
      <aside
        ref={panelRef}
        data-open={visible ? "true" : "false"}
        className="drawer-panel relative z-10 w-full max-w-[500px] h-full bg-light-surface border-l border-light-outline-variant shadow-hero-media flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-light-outline-variant flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display font-bold text-[24px] leading-tight text-brand-navy tabular-nums">
                {currentBooking.code}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label font-semibold text-[11px] whitespace-nowrap ${getStatusBadgeClass(currentBooking.status)}`}
              >
                {currentBooking.status}
              </span>
            </div>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              {currentBooking.reservationTitle} · {currentBooking.scheduleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking details"
            className="min-w-[44px] min-h-[44px] rounded-full bg-light-surface-container volea-btn-secondary text-brand-navy flex items-center justify-center hover:bg-light-surface-container-high"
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
                {currentBooking.guestName}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">Mobile</span>
              <span className="text-brand-navy tabular-nums text-right">
                {currentBooking.guestMobile}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">Email</span>
              <span className="text-brand-navy text-right break-all">
                {currentBooking.guestEmail}
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-1.5 border-t border-light-outline-variant">
              <span className="text-light-on-surface-variant">
                Gateway Verification
              </span>
              <span className="font-label font-semibold text-light-primary text-right">
                {currentBooking.paymentMethod} Webhook Verified
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">
                Transaction Ref
              </span>
              <span className="font-mono text-[12px] font-semibold text-brand-navy tabular-nums text-right">
                {currentBooking.paymentRef}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-light-on-surface-variant">
                Confirmation Email
              </span>
              <span className="text-brand-navy text-right">
                {currentBooking.confirmationEmailSent ? "Auto-sent (Demo)" : "Pending"}
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-1.5 border-t border-light-outline-variant">
              <span className="text-light-on-surface-variant">Guest Pass</span>
              <Link
                href={`/receipt/${currentBooking.code}`}
                className="inline-flex items-center min-h-[28px] py-1 gap-1 font-label font-semibold text-light-primary hover:underline"
              >
                <span>Open /receipt/{currentBooking.code}</span>
                <span aria-hidden="true" className="link-arrow">→</span>
              </Link>
            </div>
          </div>

          {/* Money Split */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 font-body text-[13px] tabular-nums">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Total Booking</span>
              <span className="font-semibold text-brand-navy">
                {formatPhp(currentBooking.totalPhp)}
              </span>
            </div>
            <div className="flex justify-between text-light-primary">
              <span>40% Paid via {currentBooking.paymentMethod}</span>
              <span className="font-semibold">
                {formatPhp(currentBooking.depositPhp)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-light-outline-variant text-brand-navy">
              <span>60% Balance at Venue</span>
              <span className="font-semibold">
                {formatPhp(currentBooking.venueBalancePhp)}
              </span>
            </div>
          </div>

          {/* Front-Desk Check-In Actions */}
          <div className="flex flex-col gap-2.5">
            <span className="font-title font-semibold text-[14px] text-brand-navy">
              Front-Desk Check-In Actions
            </span>

            {currentBooking.statusNote && (
              <p className="rounded-btn bg-light-surface-container px-3 py-2 font-body text-[12px] text-brand-navy">
                <strong>Note:</strong> {currentBooking.statusNote}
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
                  className="min-h-[44px] px-4 rounded-full bg-brand-navy text-light-on-primary font-label font-semibold text-[13px] volea-btn-charcoal hover:opacity-90 transition-opacity"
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
                  This booking is finalized ({currentBooking.status}).
                </p>
              )}
            </div>

            {showCancelBox && canCancel && (
              <div className="rounded-btn bg-light-background border border-light-outline-variant p-3 flex flex-col gap-2">
                <label
                  htmlFor="cancel-reason-input"
                  className="font-label font-semibold text-[12px] text-brand-navy"
                >
                  Reason (shown on guest receipt &amp; releases slot)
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
                    className="min-h-[38px] px-3 rounded-btn bg-light-surface-container text-brand-navy font-label text-[12px] volea-btn-secondary"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </aside>
    </div>
  );
}
