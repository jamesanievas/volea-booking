"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { CloseIcon, LockIcon } from "@/components/Icons";
import {
  createBooking,
  formatPhMobileLocal,
  formatPhp,
  HOLD_DURATION_SECONDS,
  type PaymentMethod,
  validateCheckoutForm,
} from "@/data/sample-data";

export interface CheckoutSelection {
  kind: "court" | "class" | "coach";
  summaryTitle: string;
  summarySchedule: string;
  totalLabel: string;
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
}

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  selection: CheckoutSelection | null;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: "QRPh", label: "QRPh", hint: "Any PH bank or e-wallet" },
  { id: "GCash", label: "GCash", hint: "Direct GCash app" },
  { id: "Maya", label: "Maya", hint: "Direct Maya app" },
];

export function CheckoutDrawer({
  open,
  onClose,
  selection,
}: CheckoutDrawerProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRPh");
  const [step, setStep] = useState<"details" | "gateway" | "failed">("details");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [holdSeconds, setHoldSeconds] = useState(HOLD_DURATION_SECONDS);

  useEffect(() => {
    if (!open) return;
    setStep("details");
    setHoldSeconds(HOLD_DURATION_SECONDS);
    const id = setInterval(() => {
      setHoldSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null;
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
    setVisible(false);
    const timer = setTimeout(() => {
      setMounted(false);
      triggerRef.current?.focus();
    }, 340);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !mounted) return;

    const panel = panelRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]):not(.sr-only), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = panel
      ? Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
      : [];
    focusables[0]?.focus({ preventScroll: true });

    function handleKeyDown(e: KeyboardEvent) {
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
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, mounted, onClose]);

  function handleProceedToGateway(e: FormEvent) {
    e.preventDefault();
    if (!selection || submitting || holdSeconds === 0) return;

    const fullMobile = mobile ? `+63 ${mobile}` : "";
    const result = validateCheckoutForm({
      fullName,
      email,
      mobile: fullMobile,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setStep("gateway");
  }

  async function handleSimulateWebhookPaid() {
    if (!selection || submitting || holdSeconds === 0) return;

    setSubmitting(true);
    const fullMobile = mobile ? `+63 ${mobile}` : "";
    let apiCode: string | undefined;
    let apiPaymentRef: string | undefined;
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: selection.kind,
          guestName: fullName.trim(),
          guestEmail: email.trim(),
          guestMobile: fullMobile,
          paymentMethod,
          dateId: selection.dateId,
          courtId: selection.courtId,
          hours: selection.hours,
          classId: selection.classId,
          spots: selection.spots,
          coachId: selection.coachId,
          coachSlot: selection.coachSlot,
        }),
      });
      if (!res.ok) {
        setStep("failed");
        return;
      }
      const data = (await res.json()) as {
        code?: string;
        paymentRef?: string;
      };
      apiCode = data.code;
      apiPaymentRef = data.paymentRef;
    } catch {
      // Fallback to local demo code if offline
    } finally {
      setSubmitting(false);
    }

    const booking = createBooking(
      {
        kind: selection.kind,
        guestName: fullName.trim(),
        guestEmail: email.trim(),
        guestMobile: fullMobile,
        paymentMethod,
        paymentRef: apiPaymentRef,
        reservationTitle: selection.reservationTitle,
        scheduleLabel: selection.scheduleLabel,
        totalPhp: selection.totalPhp,
        depositPhp: selection.depositPhp,
        venueBalancePhp: selection.venueBalancePhp,
        dateId: selection.dateId,
        courtId: selection.courtId,
        hours: selection.hours,
        paddleCount: selection.paddleCount,
        classId: selection.classId,
        spots: selection.spots,
        coachId: selection.coachId,
        coachSlot: selection.coachSlot,
      },
      apiCode,
    );

    onClose();
    router.push(`/receipt/${booking.code}`);
  }

  function handleSimulateWebhookFailed() {
    setStep("failed");
  }

  if (!mounted || !selection) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Guest Booking Checkout"
    >
      {/* Backdrop Scrim */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-brand-navy/20 backdrop-blur-[2px] transition-opacity ${
          visible
            ? "opacity-100 duration-surface-enter ease-surface-enter"
            : "opacity-0 duration-surface-exit ease-surface-exit"
        }`}
      />

      {/* 460px Right-Side Slide-Over Drawer */}
      <aside
        ref={panelRef}
        data-open={visible ? "true" : "false"}
        className="drawer-panel relative z-10 w-full sm:w-[460px] h-full bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col shadow-2xl"
      >
        {/* Fixed Header */}
        <div className="px-6 sm:px-7 pt-6 pb-4 flex items-center justify-between gap-4 border-b border-light-outline-variant shrink-0">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] text-light-on-surface-variant">
              Guest Reservation · No account required
            </span>
            <h2 className="font-display text-headline-sm text-brand-navy">
              Confirm Reservation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-11 h-11 rounded-btn bg-light-background volea-btn-secondary hover:bg-light-surface-container flex items-center justify-center text-brand-navy cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        {step === "failed" ? (
          <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-6 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={() => setStep("details")}
                className="w-fit font-label font-semibold text-[13px] text-light-on-surface-variant hover:text-brand-navy"
              >
                ← Edit Guest Details
              </button>

              <div
                role="alert"
                className="rounded-xl bg-light-error-container/60 border border-light-error/25 p-5 flex flex-col gap-2.5"
              >
                <span className="w-fit px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label font-semibold text-[11px]">
                  Payment Not Completed
                </span>
                <h3 className="font-display font-bold text-[22px] leading-tight text-brand-navy">
                  Payment Failed or Cancelled
                </h3>
                <p className="font-body text-[13px] leading-[1.5] text-brand-navy/85">
                  The {paymentMethod} gateway did not confirm payment.{" "}
                  <strong>No booking was created</strong> and you were not
                  charged. Your slot hold is still active if you want to retry.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={holdSeconds === 0}
                onClick={() => setStep("gateway")}
                className="w-full min-h-[46px] px-5 rounded-btn bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container disabled:opacity-50 transition-colors"
              >
                Try {paymentMethod} Payment Again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] px-5 rounded-btn bg-light-surface-container text-brand-navy font-label font-semibold text-[13px] volea-btn-secondary hover:bg-light-surface-container-high transition-colors"
              >
                Close Checkout
              </button>
            </div>
          </div>
        ) : step === "gateway" ? (
          <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-5 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep("details")}
                className="font-label font-semibold text-[13px] text-light-on-surface-variant hover:text-brand-navy"
              >
                ← Edit Guest Details
              </button>
              <span className="px-2.5 py-0.5 rounded-full bg-court-tint border border-court-border font-label font-semibold text-[11px] text-light-primary">
                Awaiting {paymentMethod} Scan
              </span>
            </div>

            <div className="rounded-xl bg-light-background border border-light-outline-variant p-5 flex flex-col items-center text-center gap-3.5">
              <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-on-surface-variant">
                PayMongo / Xendit {paymentMethod} Checkout (Demo)
              </span>
              <span className="font-display font-bold text-[32px] leading-none text-brand-navy tabular-nums">
                {formatPhp(selection.depositPhp)}
              </span>
              <p className="font-body text-[12px] text-light-on-surface-variant max-w-[34ch]">
                Scan this dynamic {paymentMethod} code in your banking or
                e-wallet app. Your booking stays unconfirmed until the gateway
                webhook reports payment received.
              </p>

              <div className="w-40 h-40 rounded-lg bg-light-surface border border-light-outline-variant p-3 flex items-center justify-center shadow-compact-card">
                <svg
                  viewBox="0 0 64 64"
                  className="w-full h-full text-brand-navy"
                  fill="currentColor"
                  role="img"
                  aria-label={`Dynamic ${paymentMethod} Payment Code`}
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

              <span className="font-body text-[12px] text-light-on-surface-variant">
                Pass will be emailed to <strong>{email.trim()}</strong> once
                verified
              </span>
            </div>

            {/* Explicit Sandbox Webhook Controls */}
            <div className="rounded-lg bg-light-surface-container-low border border-dashed border-light-outline p-4 flex flex-col gap-2.5">
              <span className="font-label font-semibold text-[11px] uppercase tracking-[0.06em] text-light-on-surface-variant">
                Demo Sandbox — Simulate Gateway Webhook
              </span>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                No real money is charged. Trigger a simulated gateway callback
                to test how Volea handles paid vs. unpaid attempts:
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  disabled={submitting || holdSeconds === 0}
                  onClick={handleSimulateWebhookPaid}
                  className="w-full min-h-[44px] px-4 rounded-btn bg-light-primary text-light-on-primary font-label font-semibold text-[13px] volea-btn-primary hover:bg-light-primary-container disabled:opacity-50 transition-colors"
                >
                  {submitting
                    ? "Confirming Webhook..."
                    : `Simulate Successful Scan (${formatPhp(selection.depositPhp)} Paid)`}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSimulateWebhookFailed}
                  className="w-full min-h-[40px] px-4 rounded-btn bg-light-surface text-brand-navy font-label font-semibold text-[12px] volea-btn-surface hover:bg-light-surface-container transition-colors"
                >
                  Simulate Failed / Cancelled Payment
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <form
              id="checkout-form"
              onSubmit={handleProceedToGateway}
              noValidate
              className="flex-1 overflow-y-auto px-6 sm:px-7 py-5 flex flex-col gap-6"
            >
          {/* Demo Notice + 10-Minute Slot Hold */}
          <div className="rounded-btn border border-brand-navy/15 bg-light-background overflow-hidden flex items-stretch text-[12px] shadow-compact-card">
            <span className="flex-1 px-3.5 py-2.5 font-body text-light-on-surface-variant leading-snug">
              <strong className="font-semibold text-brand-navy">
                Concept demo
              </strong>{" "}
              — no real bookings or payments.
            </span>
            <span className="checkout-hold-clock px-3.5 py-2.5 bg-brand-navy font-label font-semibold text-light-inverse-primary tabular-nums flex items-center justify-center shrink-0">
              {holdSeconds > 0
                ? `Hold ${String(Math.floor(holdSeconds / 60)).padStart(2, "0")}:${String(holdSeconds % 60).padStart(2, "0")}`
                : "Hold expired"}
            </span>
          </div>

          {/* Compact Booking & Split Summary */}
          <div className="rounded-md bg-light-background p-4 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                {selection.summaryTitle}
              </span>
              <span className="font-body text-[13px] text-light-on-surface-variant tabular-nums text-right">
                {selection.summarySchedule}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-brand-navy/[0.08] tabular-nums">
              <div className="flex flex-col">
                <span className="font-body text-[11px] text-light-on-surface-variant">
                  Total
                </span>
                <span className="font-title font-semibold text-[14px] text-brand-navy">
                  {formatPhp(selection.totalPhp)}
                </span>
              </div>
              <div className="flex flex-col rounded-sm bg-court-tint px-2.5 py-1 -my-1">
                <span className="font-label text-[11px] text-light-primary">
                  Deposit (40%)
                </span>
                <span className="font-title font-semibold text-[15px] text-light-primary">
                  {formatPhp(selection.depositPhp)}
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="font-body text-[11px] text-light-on-surface-variant">
                  At reception (60%)
                </span>
                <span className="font-title font-medium text-[14px] text-brand-navy">
                  {formatPhp(selection.venueBalancePhp)}
                </span>
              </div>
            </div>
          </div>

          {/* Step 1: Guest Details */}
          <fieldset className="flex flex-col gap-3.5">
            <legend className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-on-surface-variant mb-2">
              1. Your Details
            </legend>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="guest-name"
                className="font-label text-label-md text-brand-navy"
              >
                Full Name
              </label>
              <input
                id="guest-name"
                name="fullName"
                type="text"
                placeholder="Camille Santos"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.fullName;
                      return next;
                    });
                  }
                }}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "guest-name-error" : undefined
                }
                className={`w-full min-h-[44px] px-3.5 rounded-btn border bg-light-surface text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0 ${
                  errors.fullName
                    ? "border-light-error"
                    : "border-light-outline-variant"
                }`}
              />
              {errors.fullName && (
                <span
                  id="guest-name-error"
                  role="alert"
                  className="font-body text-[12px] text-light-error"
                >
                  {errors.fullName}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="guest-email"
                  className="font-label text-label-md text-brand-navy"
                >
                  Email
                </label>
                <input
                  id="guest-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.email;
                        return next;
                      });
                    }
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "guest-email-error" : undefined
                  }
                  className={`w-full min-h-[44px] px-3.5 rounded-btn border bg-light-surface text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0 ${
                    errors.email
                      ? "border-light-error"
                      : "border-light-outline-variant"
                  }`}
                />
                {errors.email && (
                  <span
                    id="guest-email-error"
                    role="alert"
                    className="font-body text-[12px] text-light-error"
                  >
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="guest-mobile"
                  className="font-label text-label-md text-brand-navy"
                >
                  Mobile
                </label>
                <div
                  className={`flex items-center min-h-[44px] rounded-btn border bg-light-surface focus-within:border-light-primary ${
                    errors.mobile
                      ? "border-light-error"
                      : "border-light-outline-variant"
                  }`}
                >
                  <span
                    id="guest-mobile-prefix"
                    className="px-2.5 self-stretch flex items-center border-r border-light-outline-variant text-light-on-surface-variant font-body text-body-sm tabular-nums select-none shrink-0"
                  >
                    +63
                  </span>
                  <input
                    id="guest-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="900 000 0000"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(formatPhMobileLocal(e.target.value));
                      if (errors.mobile) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.mobile;
                          return next;
                        });
                      }
                    }}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={
                      errors.mobile
                        ? "guest-mobile-prefix guest-mobile-error"
                        : "guest-mobile-prefix"
                    }
                    className="w-full min-w-0 min-h-[42px] px-2.5 bg-transparent text-brand-navy font-body text-body-sm tabular-nums focus:outline-none"
                  />
                </div>
                {errors.mobile && (
                  <span
                    id="guest-mobile-error"
                    role="alert"
                    className="font-body text-[12px] text-light-error"
                  >
                    {errors.mobile}
                  </span>
                )}
              </div>
            </div>
          </fieldset>

          {/* Step 2: Select Payment Channel */}
          <fieldset className="flex flex-col gap-3.5 pt-1 border-t border-light-outline-variant">
            <legend className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-on-surface-variant pt-4 mb-2">
              2. Choose 40% Deposit Method
            </legend>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((m) => {
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-btn border text-left transition-colors ${
                      active
                        ? "bg-brand-navy border-brand-navy text-light-on-primary"
                        : "bg-light-background border-light-outline-variant text-brand-navy hover:bg-light-surface-container"
                    }`}
                  >
                    <span className="block font-label font-semibold text-[13px]">
                      {m.label}
                    </span>
                    <span
                      className={`block font-body text-[10px] leading-tight mt-0.5 ${
                        active ? "text-white/75" : "text-light-on-surface-variant"
                      }`}
                    >
                      {m.hint}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-body text-[12px] leading-[1.45] text-light-on-surface-variant">
              Next step opens a dynamic {paymentMethod} QR payment screen. Your
              reservation only confirms once payment is verified—no screenshot
              upload or guest account required.
            </p>
          </fieldset>
        </form>

        {/* Sticky Bottom CTA Bar */}
        <div className="px-6 sm:px-7 py-4 border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-2 shrink-0">
          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || holdSeconds === 0}
            className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-btn-x py-btn-y rounded-btn bg-light-primary text-light-on-primary font-label text-label-lg volea-btn-primary hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:border-transparent disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <LockIcon className="w-4 h-4" />
            <span>
              {holdSeconds === 0
                ? "Hold Expired — Reselect"
                : `Proceed to ${paymentMethod} Payment`}
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-black/15 text-light-on-primary text-label-sm tabular-nums">
              {formatPhp(selection.depositPhp)}
            </span>
          </button>

          <p className="font-body text-[11px] leading-[1.4] text-light-on-surface-variant text-center">
            Remaining 60% balance is settled at reception upon arrival.
          </p>
        </div>
          </>
        )}
      </aside>
    </div>
  );
}
