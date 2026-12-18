import type { Metadata } from "next";
import Link from "next/link";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CLUB_CONTACT, CLUB_FAQS, CLUB_SPECS } from "@/data/sample-data";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Concept location, operating hours, FAQ, and cancellation policy for Volea Sports & Wellness Club.",
};

export default function ContactPage() {
  return (
    <div className="bg-light-background">
      {/* Band 1: High-Contrast Charcoal Concierge Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-8">
        <div className="visit-volea-hero relative overflow-hidden text-light-on-primary rounded-xl p-7 sm:p-11 lg:p-12 shadow-elevated-card hero-enter border border-white/[0.06]">
          {/* Sculptural looping terracotta gradient shade + film grain */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div className="visit-volea-shade-loop" />
            <div className="visit-volea-shade-counter" />
            <div className="visit-volea-shade-vignette" />
            <div className="visit-volea-shade-grain" />
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Intro (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <span className="font-label font-semibold text-[13px] uppercase tracking-[0.08em] text-light-inverse-primary">
                  Contact &amp; Location · Concept Demo
                </span>
                <h1 className="font-display font-bold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-light-on-primary">
                  Visit Volea
                </h1>
                <p className="font-body text-[16px] leading-[1.55] text-white/80 max-w-[48ch]">
                  This is a portfolio concept project — no real bookings or
                  payments are taken. Use the interactive court grid, Ask Volea
                  AI in the navbar, or explore our direct front-desk channels.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-4 border-t border-white/10 font-label text-[13px] text-white/80 tabular-nums">
                <span>Courts {CLUB_CONTACT.courtsHours}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span>Tanay, Rizal (Concept)</span>
              </div>
            </div>

            {/* Right Concierge Action Dock (5 cols) */}
            <div className="lg:col-span-5 self-end bg-brand-navy/55 backdrop-blur-md border border-white/[0.12] rounded-lg p-5 sm:p-6 flex flex-col gap-3 shadow-selected-charcoal">
              <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-inverse-primary">
                Front Desk &amp; Direct Channels
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/pickleball"
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy whitespace-nowrap"
                >
                  <span>Try Booking Demo →</span>
                </Link>
                <Link
                  href="/receipt/VL-8492"
                  className="inline-flex items-center justify-center w-full min-h-[44px] px-4 rounded-full bg-white/[0.08] text-light-on-primary font-label font-semibold text-[14px] volea-btn-dark-ghost hover:bg-white/[0.14] transition-colors motion-safe:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy whitespace-nowrap"
                >
                  <span>Sample Pass (VL-8492)</span>
                </Link>
              </div>

              {/* shortcut: placeholder social URLs for portfolio demo; swap for real club handles before launch */}
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
                <a
                  href="https://m.me/voleaclubdemo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 rounded-full bg-court-tint text-brand-navy font-label font-semibold text-[14px] volea-btn-tint hover:bg-court-tint-hover cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0 text-light-primary"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.912 1.454 5.51 3.727 7.207V22l3.405-1.868c.909.252 1.872.387 2.868.387 5.523 0 10-4.145 10-9.276C22 6.145 17.523 2 12 2zm1.003 12.487-2.546-2.716-4.968 2.716 5.465-5.802 2.608 2.716 4.906-2.716-5.465 5.802z" />
                  </svg>
                  <span>Message on Messenger</span>
                  <span className="sr-only"> (demo link, opens in a new tab)</span>
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href="https://facebook.com/voleaclubdemo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-3 rounded-full bg-white/[0.08] text-light-on-primary font-label font-semibold text-[13px] volea-btn-dark-ghost hover:bg-white/[0.14] transition-colors motion-safe:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.196 2.238.196v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.888h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94z" />
                    </svg>
                    <span>Facebook Page</span>
                    <span className="sr-only"> (demo link, opens in a new tab)</span>
                  </a>
                  <a
                    href="https://instagram.com/volea.concept"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-3 rounded-full bg-white/[0.08] text-light-on-primary font-label font-semibold text-[13px] volea-btn-dark-ghost hover:bg-white/[0.14] transition-colors motion-safe:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                    </svg>
                    <span>Instagram</span>
                    <span className="sr-only"> (demo link, opens in a new tab)</span>
                  </a>
                </div>

                <p className="font-body text-[11px] leading-[1.45] text-white/60">
                  Placeholder demo links — in production, these open Volea&apos;s
                  official Messenger, Facebook Page, and Instagram.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Clubhouse Details & Arrival Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Clubhouse Placard + Warm-Tinted Arrival Perks */}
        <ScrollReveal className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary">
                Clubhouse Details
              </span>
              <p className="font-display font-semibold text-[20px] leading-[1.25] tracking-[-0.01em] text-brand-navy">
                {CLUB_CONTACT.address}
              </p>
            </div>

            <div className="bg-light-background rounded-md p-4 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Courts &amp; Studio
                </span>
                <span className="font-body font-medium text-[14px] text-brand-navy tabular-nums">
                  {CLUB_CONTACT.courtsHours}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Club Cafe
                </span>
                <span className="font-body font-medium text-[14px] text-brand-navy tabular-nums">
                  {CLUB_CONTACT.cafeHours}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-brand-navy/[0.06]">
              <div className="flex flex-col gap-1 pt-2">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Phone
                </span>
                <span className="font-mono font-medium text-[13px] text-brand-navy tabular-nums">
                  {CLUB_CONTACT.phone}
                </span>
              </div>
              <div className="flex flex-col gap-1 pt-2">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Demo Email
                </span>
                <span className="font-body text-[13px] text-brand-navy break-all">
                  {CLUB_CONTACT.email}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-light-surface-container rounded-lg p-5 flex flex-col gap-1.5">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                Covered Guest Parking
              </span>
              <p className="font-body text-[13px] leading-[1.5] text-light-on-surface-variant">
                {CLUB_SPECS.parking}, with direct access to the courts and
                studio.
              </p>
            </div>
            <div className="bg-light-surface-container rounded-lg p-5 flex flex-col gap-1.5">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                Rentals &amp; Clinics
              </span>
              <p className="font-body text-[13px] leading-[1.5] text-light-on-surface-variant">
                {CLUB_SPECS.paddleRental}. {CLUB_SPECS.beginnerClinic}.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Column (7 cols): Illustrative Street Map */}
        <ScrollReveal delayMs={120} className="lg:col-span-7">
          <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title font-semibold text-[18px] tracking-[-0.01em] text-brand-navy">
                Neighborhood Overview
              </h2>
              <span className="px-3 py-1 rounded-full bg-light-background border border-light-outline-variant font-label text-[11px] font-medium text-light-on-surface-variant">
                Illustrative map · Concept location
              </span>
            </div>

            <div className="w-full aspect-[16/11] rounded-lg overflow-hidden bg-light-background border border-brand-navy/[0.06] relative">
              <svg
                viewBox="0 0 700 480"
                className="w-full h-full"
                role="img"
                aria-label="Illustrative neighborhood map for Volea Sports & Wellness Club concept in Tanay, Rizal"
              >
                <rect width="700" height="480" fill="#F7F5F0" />
                <rect x="24" y="24" width="164" height="110" rx="12" fill="#EFECE6" />
                <rect x="218" y="24" width="176" height="110" rx="12" fill="#EFECE6" />
                <rect x="424" y="24" width="252" height="110" rx="12" fill="#EFECE6" />

                <rect x="24" y="166" width="164" height="148" rx="12" fill="#EFECE6" />
                <rect
                  x="218"
                  y="166"
                  width="176"
                  height="148"
                  rx="12"
                  fill="#FFF1EB"
                  stroke="#1C1917"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                />
                <rect x="424" y="166" width="252" height="148" rx="12" fill="#E7ECE5" />

                <rect x="24" y="346" width="164" height="110" rx="12" fill="#EFECE6" />
                <rect x="218" y="346" width="176" height="110" rx="12" fill="#EFECE6" />
                <rect x="424" y="346" width="252" height="110" rx="12" fill="#EFECE6" />

                <rect x="0" y="134" width="700" height="32" fill="#FFFFFF" />
                <rect x="0" y="314" width="700" height="32" fill="#FFFFFF" />
                <rect x="188" y="0" width="30" height="480" fill="#FFFFFF" />
                <rect x="394" y="0" width="30" height="480" fill="#FFFFFF" />

                <line x1="0" y1="150" x2="700" y2="150" stroke="#E5E0D8" strokeWidth="1" />
                <line x1="0" y1="330" x2="700" y2="330" stroke="#E5E0D8" strokeWidth="1" />
                <line x1="203" y1="0" x2="203" y2="480" stroke="#E5E0D8" strokeWidth="1" />
                <line x1="409" y1="0" x2="409" y2="480" stroke="#E5E0D8" strokeWidth="1" />

                <text x="88" y="154" fill="#78716C" fontSize="12" fontWeight="600" letterSpacing="0.02em">
                  Clubhouse Drive
                </text>
                <text x="488" y="154" fill="#78716C" fontSize="12" fontWeight="600" letterSpacing="0.02em">
                  Clubhouse Drive
                </text>
                <text x="488" y="334" fill="#78716C" fontSize="12" fontWeight="600" letterSpacing="0.02em">
                  South Street
                </text>
                <text
                  x="409"
                  y="84"
                  textAnchor="middle"
                  fill="#78716C"
                  fontSize="12"
                  fontWeight="600"
                  transform="rotate(-90 409 84)"
                >
                  Central Avenue
                </text>
                <text x="550" y="244" textAnchor="middle" fill="#57534E" fontSize="12" fontWeight="600">
                  Green Park
                </text>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6 pr-16 sm:pr-20">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-navy text-light-on-primary font-label font-semibold text-[12px] shadow-selected-charcoal">
                  <span
                    className="w-2 h-2 rounded-full bg-light-primary"
                    aria-hidden="true"
                  />
                  <span>Volea · Tanay (Demo)</span>
                </div>
                <div className="w-0.5 h-3 bg-brand-navy" />
                <div className="w-3 h-3 rounded-full bg-brand-navy ring-4 ring-white shadow-selected-charcoal" />
              </div>
            </div>

            <div className="bg-map-park/70 rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-label text-[13px] text-brand-navy">
              <span className="font-medium">
                Direct drop-off at Clubhouse Drive main entrance
              </span>
              <span className="text-light-on-surface-variant tabular-nums">
                Open daily · 6:00 AM – 10:00 PM
              </span>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Band 3: Editorial Split FAQ */}
      <section
        id="faq"
        className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-8 flex flex-col gap-2">
          <span className="font-label font-semibold text-[13px] uppercase tracking-[0.06em] text-light-primary">
            Guest Guide
          </span>
          <h2 className="font-display font-bold text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            Frequently Asked Questions
          </h2>
          <p className="font-body text-[15px] leading-[1.55] text-light-on-surface-variant">
            Quick answers on court reservations, paddle rentals, arrival, and
            how this demo behaves.
          </p>
        </ScrollReveal>

        <ScrollReveal delayMs={120} className="lg:col-span-8 bg-light-surface rounded-xl px-6 sm:px-8 py-2 shadow-elevated-card divide-y divide-brand-navy/[0.08]">
          {CLUB_FAQS.map((item, idx) => (
            <article
              key={item.q}
              className="py-5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
            >
              <span className="font-mono text-[12px] font-semibold text-light-primary tabular-nums pt-0.5 shrink-0">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-title font-semibold text-[16px] text-brand-navy">
                  {item.q}
                </h3>
                <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
                  {item.a}
                </p>
              </div>
            </article>
          ))}
        </ScrollReveal>
      </section>

      {/* Band 4: Quiet Warm-Sand Demo Policies Strip */}
      <section
        id="policies"
        className="max-w-7xl mx-auto px-4 sm:px-8 pb-16"
      >
        <ScrollReveal>
        <div className="bg-light-surface-container border border-light-outline-variant rounded-xl p-6 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title font-semibold text-[15px] text-brand-navy">
              Terms of Demo Use
            </h2>
            <p className="font-body text-[13px] leading-[1.55] text-light-on-surface-variant">
              Volea is a fictional portfolio showcase. Reservations, deposit
              codes, and simulated QRPh/GCash/Maya gateway payments submitted
              here never create real financial obligations or court bookings.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title font-semibold text-[15px] text-brand-navy">
              Privacy Notice (Demo)
            </h2>
            <p className="font-body text-[13px] leading-[1.55] text-light-on-surface-variant">
              Demo bookings and waitlist entries are stored only in your
              browser&apos;s <code className="font-mono text-[12px]">localStorage</code>;
              checkout fields sent to <code className="font-mono text-[12px]">/api/bookings</code>{" "}
              are validated statelessly and never persisted server-side. Messages
              typed into Ask Volea are forwarded to Google&apos;s Gemini API to
              generate replies—please do not enter real personal or financial
              information.
            </p>
          </div>
        </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
