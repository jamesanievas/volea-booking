"use client";

import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { CloseIcon, LockIcon, UploadIcon } from "@/components/Icons";
import {
  CLUB_CONTACT,
  createBooking,
  formatPhp,
  HOLD_DURATION_SECONDS,
  validateCheckoutForm,
  validateProofFile,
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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CheckoutDrawer({
  open,
  onClose,
  selection,
}: CheckoutDrawerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [gcashRef, setGcashRef] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [holdSeconds, setHoldSeconds] = useState(HOLD_DURATION_SECONDS);

  useEffect(() => {
    if (!open) return;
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
    }, 220);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!proofFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(proofFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [proofFile]);

  useEffect(() => {
    if (!open || !mounted) return;

    const panel = panelRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]):not(.sr-only), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = panel
      ? Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
      : [];
    focusables[0]?.focus();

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

    function handlePaste(e: ClipboardEvent) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const pasted = item.getAsFile();
          if (pasted) {
            applyProofFile(pasted);
            break;
          }
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("paste", handlePaste);
    };
  }, [open, mounted, onClose]);

  function applyProofFile(file: File | null) {
    const check = validateProofFile(file);
    if (!check.valid) {
      setProofFile(null);
      setErrors((prev) => ({
        ...prev,
        proofFile: check.error ?? "Invalid payment proof file.",
      }));
      return;
    }
    setProofFile(file);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.proofFile;
      return next;
    });
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file) applyProofFile(file);
  }

  async function handleCopyNumber() {
    const rawNumber = CLUB_CONTACT.qrAccountNumber.replace(/\s+/g, "");
    try {
      await navigator.clipboard.writeText(rawNumber);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selection || submitting || holdSeconds === 0) return;

    const result = validateCheckoutForm({
      fullName,
      email,
      mobile,
      proofFile,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    let apiCode: string | undefined;
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: selection.kind,
          guestName: fullName.trim(),
          guestEmail: email.trim(),
          guestMobile: mobile.trim(),
          gcashRef: gcashRef.trim() || undefined,
          proofFileName: proofFile?.name || "payment-proof.png",
          proofFileType: proofFile?.type || "image/png",
          proofFileSize: proofFile?.size || 1024,
          dateId: selection.dateId,
          courtId: selection.courtId,
          hours: selection.hours,
          classId: selection.classId,
          spots: selection.spots,
          coachId: selection.coachId,
          coachSlot: selection.coachSlot,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { code?: string };
        apiCode = data.code;
      }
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
        guestMobile: mobile.trim(),
        gcashRef: gcashRef.trim() || undefined,
        proofFileName: proofFile?.name || "payment-proof.png",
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
            ? "opacity-100 duration-[260ms] ease-surface-enter"
            : "opacity-0 duration-surface-exit ease-surface-exit"
        }`}
      />

      {/* 460px Right-Side Slide-Over Drawer */}
      <aside
        ref={panelRef}
        className={`relative z-10 w-full sm:w-[460px] h-full bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col shadow-2xl transition-transform ${
          visible
            ? "translate-x-0 duration-surface-enter ease-surface-enter"
            : "translate-x-full duration-surface-exit ease-surface-exit"
        }`}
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
            className="w-11 h-11 rounded-btn bg-light-background hover:bg-light-surface-container flex items-center justify-center text-brand-navy cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          id="checkout-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto px-6 sm:px-7 py-5 flex flex-col gap-6"
        >
          {/* Demo Banner + 10-Minute Slot Hold */}
          <div className="rounded-md bg-court-tint border border-court-border px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]">
            <span className="font-body text-brand-navy">
              <strong>Concept demo</strong> — no real bookings or payments.
            </span>
            <span className="font-label font-semibold text-light-primary tabular-nums shrink-0">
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
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0"
              />
              {errors.fullName && (
                <span className="font-body text-[12px] text-light-error">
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
                  className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0"
                />
                {errors.email && (
                  <span className="font-body text-[12px] text-light-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="guest-mobile"
                  className="font-label text-label-md text-brand-navy"
                >
                  Mobile (+63)
                </label>
                <input
                  id="guest-mobile"
                  name="mobile"
                  type="tel"
                  placeholder="+63 900 000 0000"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (errors.mobile) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.mobile;
                        return next;
                      });
                    }
                  }}
                  aria-invalid={Boolean(errors.mobile)}
                  className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-body-sm tabular-nums focus:outline-none focus:border-light-primary focus:ring-0"
                />
                {errors.mobile && (
                  <span className="font-body text-[12px] text-light-error">
                    {errors.mobile}
                  </span>
                )}
              </div>
            </div>
          </fieldset>

          {/* Step 2: 40% QR Deposit & Proof */}
          <fieldset className="flex flex-col gap-3.5 pt-1 border-t border-light-outline-variant">
            <legend className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-on-surface-variant pt-4 mb-2">
              2. Reservation Deposit &amp; Confirmation
            </legend>

            {/* Compact Static QR Row */}
            <div className="rounded-md bg-light-background p-3.5 flex items-center gap-3.5">
              <div className="w-[76px] h-[76px] rounded-btn bg-light-surface border border-light-outline-variant p-1.5 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 64 64"
                  className="w-full h-full text-brand-navy"
                  fill="currentColor"
                  role="img"
                  aria-label="GCash Maya QR Code"
                >
                  <rect
                    x="4"
                    y="4"
                    width="18"
                    height="18"
                    rx="2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <rect x="9" y="9" width="8" height="8" />
                  <rect
                    x="42"
                    y="4"
                    width="18"
                    height="18"
                    rx="2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <rect x="47" y="9" width="8" height="8" />
                  <rect
                    x="4"
                    y="42"
                    width="18"
                    height="18"
                    rx="2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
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
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <span className="font-title font-semibold text-[14px] text-brand-navy">
                  {CLUB_CONTACT.qrAccountName}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] text-brand-navy tabular-nums">
                    {CLUB_CONTACT.qrAccountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    aria-live="polite"
                    className={`min-h-[44px] px-3.5 rounded-btn border font-label text-[12px] cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap ${
                      copied
                        ? "bg-brand-navy border-brand-navy text-light-on-primary"
                        : "bg-court-tint border-court-border text-brand-navy"
                    }`}
                  >
                    {copied ? "Copied ✓" : "Copy Number"}
                  </button>
                </div>
                <span className="font-body text-[11px] text-light-on-surface-variant">
                  Scan via GCash or Maya to submit your 40% deposit.
                </span>
              </div>
            </div>

            {/* Payment Proof Dropzone */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="payment-proof"
                className="font-label text-label-md text-brand-navy"
              >
                Payment Screenshot
              </label>
              <input
                ref={fileInputRef}
                id="payment-proof"
                name="paymentProof"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full text-left rounded-btn bg-light-background border border-dashed border-light-outline p-3.5 flex items-center gap-3 hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <div className="w-10 h-10 rounded-sm bg-court-tint border border-light-outline-variant flex items-center justify-center shrink-0 overflow-hidden">
                  {previewUrl ? (
                    <img
                      key={previewUrl}
                      src={previewUrl}
                      alt="Uploaded payment proof preview"
                      className="w-full h-full object-cover proof-reveal"
                    />
                  ) : (
                    <UploadIcon className="w-5 h-5 text-light-primary" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                  <span className="font-label text-[13px] text-brand-navy truncate">
                    {proofFile
                      ? `${proofFile.name} (${formatFileSize(proofFile.size)})`
                      : "Upload or paste screenshot (Ctrl+V)"}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    JPG, PNG, or WebP up to 5MB
                  </span>
                </div>
              </button>
              {errors.proofFile && (
                <span className="font-body text-[12px] text-light-error">
                  {errors.proofFile}
                </span>
              )}
            </div>

            {/* Optional Ref # */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="gcash-ref"
                className="font-label text-label-md text-brand-navy"
              >
                GCash / Maya Ref #{" "}
                <span className="font-body font-normal text-light-on-surface-variant">
                  (Optional)
                </span>
              </label>
              <input
                id="gcash-ref"
                name="gcashRef"
                type="text"
                placeholder="e.g. 904182736"
                value={gcashRef}
                onChange={(e) => setGcashRef(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-body-sm tabular-nums focus:outline-none focus:border-light-primary focus:ring-0"
              />
            </div>
          </fieldset>
        </form>

        {/* Sticky Bottom CTA Bar */}
        <div className="px-6 sm:px-7 py-4 border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-2 shrink-0">
          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || holdSeconds === 0}
            className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-btn-x py-btn-y rounded-btn bg-light-primary border border-light-primary-container text-light-on-primary font-label text-label-lg shadow-btn-drawer-submit hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:border-transparent disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <LockIcon className="w-4 h-4" />
            <span>
              {holdSeconds === 0
                ? "Hold Expired — Reselect"
                : submitting
                  ? "Submitting..."
                  : "Complete Reservation"}
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-black/15 text-light-on-primary text-label-sm tabular-nums">
              {formatPhp(selection.depositPhp)}
            </span>
          </button>

          <p className="font-body text-[11px] leading-[1.4] text-light-outline text-center">
            Reservations are held upon deposit verification. Cancellations or
            rescheduling requests are accepted at least 24 hours prior to your
            scheduled session.
          </p>
        </div>
      </aside>
    </div>
  );
}
