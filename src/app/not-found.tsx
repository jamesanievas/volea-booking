import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-light-background py-20 px-4 sm:px-8 flex items-center justify-center">
      <section className="w-full max-w-lg bg-light-surface rounded-xl p-8 shadow-elevated-card flex flex-col items-start gap-4">
        <span className="px-3 py-1 rounded-full bg-court-tint text-light-primary font-label font-semibold text-[12px]">
          404 · Out of Bounds
        </span>
        <h1 className="font-display font-bold text-[34px] leading-[1.1] tracking-[-0.02em] text-brand-navy">
          This page could not be found
        </h1>
        <p className="font-body text-[15px] leading-[1.55] text-light-on-surface-variant">
          The link you followed may be outdated, or the booking code may have
          expired. Head back to the courts or home page.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion"
          >
            Back to Home
          </Link>
          <Link
            href="/pickleball"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-light-surface-container border border-light-outline-variant text-brand-navy font-label font-semibold text-[14px] hover:bg-light-surface-container-high cta-pill-motion"
          >
            Reserve a Court
          </Link>
        </div>
      </section>
    </div>
  );
}
