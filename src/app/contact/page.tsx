import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CLUB_CONTACT } from "@/data/sample-data";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Visit Volea Sports & Wellness Club in Tanay, Rizal, view our operating hours and location, or reach our concierge team.",
};

export default function ContactPage() {
  return (
    <div className="bg-light-background">
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex flex-col gap-2 hero-enter">
            <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
              Contact &amp; Location · Tanay, Rizal
            </span>
            <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy">
              Visit Volea
            </h1>
          </div>

          {/* Messenger Support Card */}
          <div
            className="bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col gap-4 hero-enter"
            style={{ animationDelay: "60ms" }}
          >
            <h2 className="font-title font-semibold text-[20px] tracking-[-0.01em] text-brand-navy">
              Concierge &amp; Guest Inquiries
            </h2>
            <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[55ch]">
              Reach our reception team directly for court availability,
              equipment rentals, private coaching arrangements, or corporate and
              group events.
            </p>
            <div>
              <a
                href={CLUB_CONTACT.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-[44px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  chat_bubble_outline
                </span>
                <span>Message Concierge</span>
              </a>
            </div>
          </div>

          {/* Structured Club Details */}
          <ScrollReveal>
            <div className="bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col gap-4">
            <div className="flex flex-col gap-1 pb-3 border-b border-brand-navy/[0.06]">
              <span className="font-label text-[12px] text-light-on-surface-variant">
                Address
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

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Phone
                </span>
                <span className="font-mono font-medium text-[14px] text-brand-navy tabular-nums">
                  {CLUB_CONTACT.phone}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-light-on-surface-variant">
                  Email
                </span>
                <span className="font-body text-[14px] text-brand-navy">
                  {CLUB_CONTACT.email}
                </span>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>

        {/* Right Column (7 cols): Conceptual Street Map + Parking/Drop-Off */}
        <ScrollReveal delayMs={60} className="lg:col-span-7">
          <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-5">
          <div className="w-full aspect-[16/11] rounded-lg overflow-hidden bg-light-background border border-brand-navy/[0.06] relative">
            <svg
              viewBox="0 0 700 480"
              className="w-full h-full"
              role="img"
              aria-label="Neighborhood location map for Volea Sports & Wellness Club in Tanay, Rizal"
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

              <text
                x="88"
                y="154"
                fill="#78716C"
                fontSize="12"
                fontWeight="600"
                letterSpacing="0.02em"
              >
                Clubhouse Drive
              </text>
              <text
                x="488"
                y="154"
                fill="#78716C"
                fontSize="12"
                fontWeight="600"
                letterSpacing="0.02em"
              >
                Clubhouse Drive
              </text>
              <text
                x="488"
                y="334"
                fill="#78716C"
                fontSize="12"
                fontWeight="600"
                letterSpacing="0.02em"
              >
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
              <text
                x="550"
                y="244"
                textAnchor="middle"
                fill="#57534E"
                fontSize="12"
                fontWeight="600"
              >
                Green Park
              </text>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6 pr-16 sm:pr-20">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-navy text-light-on-primary font-label font-semibold text-[12px] shadow-selected-charcoal">
                <span
                  className="w-2 h-2 rounded-full bg-light-primary"
                  aria-hidden="true"
                />
                <span>Volea · Tanay</span>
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
                Complimentary basement parking accessible via the Clubhouse
                Drive entrance, with direct elevator access to the courts and
                studio.
              </p>
            </div>
            <div className="bg-light-background rounded-md p-4 flex flex-col gap-1">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                Main Lobby Drop-Off
              </span>
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Sheltered arrival bay positioned directly outside the reception
                lobby for smooth, all-weather check-in.
              </p>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
