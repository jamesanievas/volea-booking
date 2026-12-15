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
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex flex-col gap-2 hero-enter">
            <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
              Contact &amp; Location · Concept Demo
            </span>
            <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy">
              Visit Volea
            </h1>
          </div>

          {/* Demo Concierge Card */}
          <div
            className="bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col gap-4 hero-enter"
            style={{ animationDelay: "60ms" }}
          >
            <h2 className="font-title font-semibold text-[20px] tracking-[-0.01em] text-brand-navy">
              Front Desk &amp; Inquiries
            </h2>
            <p className="font-body text-[15px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[55ch]">
              This is a portfolio concept project — no real bookings or
              payments are taken. Use the interactive court grid or Ask Volea AI
              in the navbar to test the guest flow.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/pickleball"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span>Try Booking Demo →</span>
              </Link>
              <Link
                href="/receipt/VL-8492"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-light-surface-container border border-light-outline-variant text-brand-navy font-label font-semibold text-[14px] hover:bg-light-surface-container-high cta-pill-motion"
              >
                <span>Sample Pass (VL-8492)</span>
              </Link>
            </div>
          </div>

          {/* Structured Club Details */}
          <ScrollReveal>
            <div className="bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col gap-4">
              <div className="flex flex-col gap-1 pb-3 border-b border-brand-navy/[0.06]">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Address (Illustrative)
                </span>
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  {CLUB_CONTACT.address}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-3 border-b border-brand-navy/[0.06]">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    Courts &amp; Studio
                  </span>
                  <span className="font-body text-[14px] text-brand-navy tabular-nums">
                    {CLUB_CONTACT.courtsHours}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    Club Cafe
                  </span>
                  <span className="font-body text-[14px] text-brand-navy tabular-nums">
                    {CLUB_CONTACT.cafeHours}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-brand-navy/[0.06]">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    Phone
                  </span>
                  <span className="font-mono font-medium text-[13px] text-brand-navy tabular-nums">
                    {CLUB_CONTACT.phone}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    Demo Email
                  </span>
                  <span className="font-body text-[13px] text-brand-navy break-all">
                    {CLUB_CONTACT.email}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[12px] font-label text-light-on-surface-variant">
                <span>Socials (demo):</span>
                <span className="px-2.5 py-1 rounded-full bg-light-background border border-light-outline-variant text-brand-navy">
                  IG {CLUB_CONTACT.instagramLabel}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-light-background border border-light-outline-variant text-brand-navy">
                  FB {CLUB_CONTACT.facebookLabel}
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column (7 cols): Illustrative Street Map + Parking/Drop-Off */}
        <ScrollReveal delayMs={60} className="lg:col-span-7">
          <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title font-semibold text-[16px] text-brand-navy">
                Neighborhood Overview
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-light-background border border-light-outline-variant font-label text-[11px] text-light-on-surface-variant">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-light-background rounded-md p-4 flex flex-col gap-1">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  Covered Guest Parking
                </span>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  {CLUB_SPECS.parking}, with direct access to the courts and
                  studio.
                </p>
              </div>
              <div className="bg-light-background rounded-md p-4 flex flex-col gap-1">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  Rentals &amp; Clinics
                </span>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  {CLUB_SPECS.paddleRental}. {CLUB_SPECS.beginnerClinic}.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 flex flex-col gap-6"
      >
        <div className="flex flex-col gap-1.5">
          <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
            Guest Guide
          </span>
          <h2 className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CLUB_FAQS.map((item) => (
            <article
              key={item.q}
              className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-2"
            >
              <h3 className="font-title font-semibold text-[16px] text-brand-navy">
                {item.q}
              </h3>
              <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
                {item.a}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Policies: Terms & Privacy Stubs */}
      <section
        id="policies"
        className="max-w-7xl mx-auto px-4 sm:px-8 pb-16"
      >
        <div className="bg-light-surface rounded-xl p-6 sm:p-7 shadow-elevated-card grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title font-semibold text-[16px] text-brand-navy">
              Terms of Demo Use
            </h2>
            <p className="font-body text-[13px] leading-[1.55] text-light-on-surface-variant">
              Volea is a fictional portfolio showcase. Reservations, deposit
              codes, and payment proofs submitted here are simulated and never
              create real financial obligations or court bookings.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title font-semibold text-[16px] text-brand-navy">
              Privacy Notice (Demo)
            </h2>
            <p className="font-body text-[13px] leading-[1.55] text-light-on-surface-variant">
              Demo bookings and waitlist entries are stored only in your
              browser&apos;s <code className="font-mono text-[12px]">localStorage</code>{" "}
              and are never persisted to a production database. Payment proof
              images stay on your device as local object URLs.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
