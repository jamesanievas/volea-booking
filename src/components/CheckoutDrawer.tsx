"use client";

import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  CLUB_CONTACT,
  createBooking,
  formatPhp,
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

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = setTimeout(() => setMounted(false), 150);
    return () => clearTimeout(timer);
  }, [open]);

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
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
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
  }, [open, onClose]);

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
    setTimeout(() => setCopied(false), 1800);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selection) return;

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

    const booking = createBooking({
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
      classId: selection.classId,
      spots: selection.spots,
      coachId: selection.coachId,
      coachSlot: selection.coachSlot,
    });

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
        className={`fixed inset-0 bg-brand-navy/15 backdrop-blur-[2px] transition-opacity ${
          visible
            ? "opacity-100 duration-surface-enter ease-surface-enter"
            : "opacity-0 duration-surface-exit ease-surface-exit"
        }`}
      />

      {/* 460px Right-Side Slide-Over Drawer */}
      <aside
        className={`relative z-10 w-full sm:w-[460px] h-full overflow-y-auto bg-light-surface-container-lowest border-l border-light-outline-variant p-6 sm:p-7 flex flex-col gap-6 shadow-2xl transition-transform ${
          visible
            ? "translate-x-0 duration-surface-enter ease-surface-enter"
            : "translate-x-full duration-surface-exit ease-surface-exit"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Guest Checkout · No Account Needed
            </span>
            <h2 className="font-display text-headline-sm text-brand-navy">
              Complete 40% QR Deposit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-11 h-11 rounded-btn bg-court-tint border border-court-border flex items-center justify-center text-brand-navy hover:-translate-y-px active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change ease-state-change shrink-0"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        {/* Selection Summary & Money Box */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-brand-navy">
              {selection.summaryTitle}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums text-right">
              {selection.summarySchedule}
            </span>
          </div>
          <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2">
            <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant tabular-nums">
              <span>{selection.totalLabel}</span>
              <span className="text-brand-navy font-medium">
                {formatPhp(selection.totalPhp)}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-btn bg-court-tint text-light-primary font-label text-label-md tabular-nums">
              <span>40% GCash / Maya Deposit Now</span>
              <span className="font-semibold">
                {formatPhp(selection.depositPhp)}
              </span>
            </div>
            <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant tabular-nums">
              <span>60% Balance at Venue</span>
              <span className="text-brand-navy font-medium">
                {formatPhp(selection.venueBalancePhp)}
              </span>
            </div>
          </div>
        </div>

        {/* Static GCash / Maya QR Code Box */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center gap-4">
          <div className="w-24 h-24 rounded-btn bg-light-surface-container-lowest border border-light-outline-variant p-2 shrink-0 flex items-center justify-center">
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
          <div className="flex flex-col gap-1.5 flex-1">
            <span className="font-label text-label-sm text-light-primary">
              Demo QR only. Do not send real funds.
            </span>
            <span className="font-title text-title-md text-brand-navy">
              {CLUB_CONTACT.qrAccountName}
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-brand-navy tabular-nums">
                {CLUB_CONTACT.qrAccountNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="min-h-[44px] px-4 rounded-btn bg-court-tint border border-court-border text-brand-navy font-label text-label-sm shadow-btn-utility hover:-translate-y-px active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change ease-state-change whitespace-nowrap"
              >
                {copied ? "Copied!" : "Copy Number"}
              </button>
            </div>
          </div>
        </div>

        {/* Guest Contact Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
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
              className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0"
            />
            {errors.fullName && (
              <span className="font-body text-[12px] text-light-error">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="guest-email"
              className="font-label text-label-md text-brand-navy"
            >
              Email (for Live Receipt Link)
            </label>
            <input
              id="guest-email"
              name="email"
              type="email"
              placeholder="camille.santos@example.com"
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
              className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-0"
            />
            {errors.email && (
              <span className="font-body text-[12px] text-light-error">
                {errors.email}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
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
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy font-body text-body-sm tabular-nums focus:outline-none focus:border-light-primary focus:ring-0"
              />
              {errors.mobile && (
                <span className="font-body text-[12px] text-light-error">
                  {errors.mobile}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="gcash-ref"
                className="font-label text-label-md text-brand-navy"
              >
                GCash/Maya Ref # (Optional)
              </label>
              <input
                id="gcash-ref"
                name="gcashRef"
                type="text"
                placeholder="904182736"
                value={gcashRef}
                onChange={(e) => setGcashRef(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface-container-lowest text-brand-navy font-body text-body-sm tabular-nums focus:outline-none focus:border-light-primary focus:ring-0"
              />
            </div>
          </div>

          {/* Payment Proof Upload Box */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="payment-proof"
              className="font-label text-label-md text-brand-navy"
            >
              Payment Proof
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
              className="w-full text-left rounded-xl bg-light-surface-container-low border border-dashed border-light-outline p-4 flex items-center gap-3 hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
            >
              <div className="w-12 h-14 rounded-sm bg-court-tint border border-light-outline-variant flex items-center justify-center shrink-0 overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Uploaded payment proof preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    receipt_long
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <span className="font-label text-label-sm text-brand-navy truncate">
                  {proofFile
                    ? `${proofFile.name} (${formatFileSize(proofFile.size)})`
                    : "Click to upload payment screenshot"}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Paste screenshot with Ctrl+V or upload JPG/PNG/WebP &lt;= 5MB
                </span>
              </div>
            </button>
            {errors.proofFile && (
              <span className="font-body text-[12px] text-light-error">
                {errors.proofFile}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2.5 min-h-[44px] px-btn-x py-btn-y rounded-btn bg-light-primary border border-light-primary-container text-light-on-primary font-label text-label-lg shadow-btn-drawer-submit hover:bg-light-primary-container hover:-translate-y-px active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change ease-state-change mt-1 whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              lock
            </span>
            <span>Submit Proof &amp; Lock Slot</span>
            <span className="px-2 py-0.5 rounded-sm bg-black/15 text-light-on-primary text-label-sm tabular-nums">
              {formatPhp(selection.depositPhp)}
            </span>
          </button>

          <p className="font-body text-[12px] leading-[1.45] text-light-outline text-center">
            Portfolio concept demo for a fictional venue in Tanay, Rizal.
            Placeholder QR only. No real bookings, charges, or personal data are
            transmitted.
          </p>
        </form>
      </aside>
    </div>
  );
}
