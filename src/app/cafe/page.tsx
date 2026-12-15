import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";
import {
  CAFE_MENU_SECTIONS,
  CAFE_SIGNATURES,
  formatPhp,
} from "@/data/sample-data";

export const metadata: Metadata = {
  title: "Club Cafe",
  description:
    "Fresh espresso, ceremonial matcha, cold brew tonics, and healthy grain bowls served daily at Volea's courtside cafe in Tanay, Rizal.",
};

export default function CafePage() {
  return (
    <div className="bg-light-background">
      {/* Split Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-5 relative flex flex-col gap-5 hero-enter">
          <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
            Club Cafe · Open Daily 6:30 AM – 9:30 PM
          </span>

          <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
            Courtside Espresso, Matcha &amp; Bowls
          </h1>

          <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[44ch]">
            Enjoy freshly brewed coffee, ceremonial matcha, and healthy meals in
            our bright courtside lounge. Open daily to players, studio guests,
            and walk-in visitors.
          </p>
        </div>

        <div
          className="lg:col-span-7 hero-enter"
          style={{ animationDelay: "60ms" }}
        >
          <div className="w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-court-tint">
            <SpaceAmbientVideo
              src="/videos/volea-cafe.mp4"
              poster="/images/volea_club_cafe.webp"
              ariaLabel="Volea's minimalist indoor specialty coffee and matcha bar with limestone counter and warm oak shelving"
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Courtside Signatures */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-10 flex flex-col gap-4">
        <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-on-surface-variant">
          Courtside Signatures
        </span>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {CAFE_SIGNATURES.map((sig, idx) => (
            <ScrollReveal key={sig.id} delayMs={idx * 60} className="h-full">
              <article className="group h-full bg-light-surface rounded-xl overflow-hidden shadow-elevated-card flex flex-col">
                <div
                  className={`w-full aspect-[4/3] overflow-hidden ${
                    sig.bgTone === "tint" ? "bg-court-tint" : "bg-pool-tint"
                  }`}
                >
                  <img
                    src={sig.image}
                    alt={sig.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover card-media-zoom"
                  />
                </div>
                <div className="px-6 pt-5 pb-6 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title font-semibold text-[18px] tracking-[-0.01em] text-brand-navy">
                      {sig.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-court-tint text-light-primary font-label font-semibold text-[12px] tabular-nums shrink-0">
                      {formatPhp(sig.pricePhp)}
                    </span>
                  </div>
                  <p className="font-body text-[14px] text-light-on-surface-variant">
                    {sig.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sig.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-sm bg-light-background border border-light-outline-variant font-label text-[11px] text-light-on-surface-variant"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Category Jump Links */}
      <nav
        id="cafe-menu"
        aria-label="Cafe menu categories"
        className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-10 flex flex-wrap justify-center gap-x-10 gap-y-3"
      >
        {CAFE_MENU_SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="font-display font-semibold text-[24px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-light-outline hover:text-brand-navy transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
          >
            {section.title}
          </a>
        ))}
      </nav>

      {/* Full Text Menu, One Section per Category */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-6">
        {CAFE_MENU_SECTIONS.map((section, idx) => (
          // scroll-mt clears the sticky navbar, which wraps taller on mobile
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-32 md:scroll-mt-24 bg-light-surface rounded-xl overflow-hidden shadow-elevated-card grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Photo alternates sides on desktop: left, right, left */}
            <div
              className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-pool-tint ${
                idx % 2 === 1 ? "lg:order-last" : ""
              }`}
            >
              <img
                src={section.image}
                alt={section.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-7 flex flex-col gap-5">
              <h2 className="font-display font-semibold text-[24px] sm:text-[26px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                {section.title}
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
                {section.items.map((item) => (
                  <li key={item.name} className="flex flex-col gap-0.5">
                    <div className="flex items-baseline">
                      <span className="font-title font-medium text-[14px] text-brand-navy shrink-0">
                        {item.name}
                      </span>
                      <span
                        className="flex-1 border-b border-dotted border-brand-navy/[0.22] mx-2"
                        aria-hidden="true"
                      />
                      <span className="font-label font-semibold text-[14px] text-brand-navy tabular-nums shrink-0">
                        {formatPhp(item.pricePhp)}
                      </span>
                    </div>
                    <span className="font-body text-[12px] text-light-on-surface-variant">
                      {item.description}
                    </span>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded-sm bg-light-background border border-light-outline-variant font-label text-[10px] text-light-on-surface-variant"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
