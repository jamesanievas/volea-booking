import type { Metadata } from "next";
import Link from "next/link";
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

const SIGNATURE_NAMES = new Set(CAFE_SIGNATURES.map((sig) => sig.name));

const SECTION_META: Record<
  string,
  { index: string; eyebrow: string; note: string }
> = {
  "espresso-matcha": {
    index: "01",
    eyebrow: "Coffee & Tea Bar",
    note: "Benguet arabica pulls and first-harvest Uji matcha. Oat milk +₱30.",
  },
  "hydration-recovery": {
    index: "02",
    eyebrow: "Post-Match Coolers",
    note: "Cold-pressed electrolytes, citrus tonics, and 25g–28g whey recovery shakes.",
  },
  "meals-bowls": {
    index: "03",
    eyebrow: "All-Day Kitchen",
    note: "Warm grain bowls, sourdough toasts, and high-protein plates made to order.",
  },
};

function MenuItemList({
  items,
  tagClass,
}: {
  items: (typeof CAFE_MENU_SECTIONS)[number]["items"];
  tagClass: string;
}) {
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
      {items.map((item) => {
        const isSignature = SIGNATURE_NAMES.has(item.name);
        return (
          <li key={item.name} className="flex flex-col gap-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                {item.name}
              </span>
              <span
                className="flex-1 border-b border-dotted border-brand-navy/[0.24]"
                aria-hidden="true"
              />
              <span className="font-label font-semibold text-[14px] text-brand-navy tabular-nums shrink-0">
                {formatPhp(item.pricePhp)}
              </span>
            </div>
            <span className="font-body text-[13px] leading-[1.45] text-light-on-surface-variant">
              {item.description}
            </span>
            {(isSignature || (item.tags && item.tags.length > 0)) && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {isSignature && (
                  <span className="px-2 py-0.5 rounded-sm bg-court-tint border border-court-border font-label font-semibold text-[10px] uppercase tracking-[0.04em] text-light-primary">
                    Signature
                  </span>
                )}
                {item.tags?.map((tag) => (
                  <span
                    key={tag}
                    className={`px-1.5 py-0.5 rounded-sm font-label text-[10px] text-light-on-surface-variant ${tagClass}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function CafePage() {
  const [espressoSection, hydrationSection, mealsSection] = CAFE_MENU_SECTIONS;

  return (
    <div className="bg-light-background">
      {/* Editorial Split Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-8 hero-enter">
          <div className="flex flex-col gap-5">
            <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full bg-court-tint border border-court-border font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary">
              <span
                className="w-1.5 h-1.5 rounded-full bg-light-primary"
                aria-hidden="true"
              />
              Club Cafe · Open Daily
            </span>

            <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
              Courtside Espresso, Matcha &amp; Bowls
            </h1>

            <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[44ch]">
              Freshly pulled espresso, ceremonial matcha, and balanced grain
              bowls served steps from the courts. Open daily to players, studio
              guests, and walk-in visitors.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#cafe-menu"
                className="cta-pill-motion inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[15px] shadow-btn-primary-cta hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                Explore the Menu
              </a>
              <Link
                href="/pickleball"
                className="cta-pill-motion inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[15px] hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                Book a Court
              </Link>
            </div>
          </div>

          {/* Grounded Cafe Details Strip */}
          <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-light-outline-variant">
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Hours
              </dt>
              <dd className="font-title font-semibold text-[14px] text-brand-navy tabular-nums mt-0.5">
                6:30 AM – 9:30 PM
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Seating
              </dt>
              <dd className="font-title font-semibold text-[14px] text-brand-navy mt-0.5">
                Walk-ins welcome
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Milk Swap
              </dt>
              <dd className="font-title font-semibold text-[14px] text-brand-navy tabular-nums mt-0.5">
                Oat milk +₱30
              </dd>
            </div>
          </dl>
        </div>

        <div
          className="lg:col-span-7 hero-enter"
          style={{ animationDelay: "60ms" }}
        >
          <div className="relative w-full h-full min-h-[280px] aspect-[16/10] lg:aspect-auto rounded-xl overflow-clip shadow-hero-media bg-court-tint">
            <SpaceAmbientVideo
              src="/videos/volea-cafe.mp4"
              poster="/images/volea_club_cafe.webp"
              ariaLabel="Volea's minimalist indoor specialty coffee and matcha bar with limestone counter and warm oak shelving"
              priority
              className="w-full h-full object-cover block"
            />
            <div className="pointer-events-none absolute left-4 bottom-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-light-surface/90 backdrop-blur-sm shadow-glass-chip">
              <span
                className="w-2 h-2 rounded-full bg-light-primary"
                aria-hidden="true"
              />
              <span className="font-label font-medium text-[12px] text-brand-navy">
                Limestone Bar · Courtside Lounge
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Dark Editorial Band: Courtside Signatures */}
      <section className="bg-brand-navy text-light-inverse-on-surface py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label font-semibold text-[13px] uppercase tracking-[0.08em] text-light-inverse-primary">
                Courtside Signatures
              </span>
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-light-inverse-on-surface">
                Three house favorites regulars order first
              </h2>
            </div>
            <p className="font-body text-[14px] text-light-surface-container-highest max-w-[36ch]">
              Prepared fresh at the bar—balanced for pre-match focus and
              post-match recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {CAFE_SIGNATURES.map((sig, idx) => (
              <ScrollReveal key={sig.id} delayMs={idx * 60} className="h-full">
                <article className="group h-full flex flex-col gap-4">
                  <div
                    className={`relative w-full aspect-[4/3] rounded-lg overflow-clip ${
                      sig.bgTone === "tint" ? "bg-court-tint" : "bg-pool-tint"
                    }`}
                  >
                    <img
                      src={sig.image}
                      alt={sig.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover block card-media-zoom"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-navy/85 backdrop-blur-sm font-label font-semibold text-[11px] tracking-[0.04em] text-light-inverse-primary tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-title font-semibold text-[19px] leading-[1.3] tracking-[-0.01em] text-light-inverse-on-surface">
                        {sig.name}
                      </h3>
                      <span className="font-label font-semibold text-[15px] text-light-inverse-primary tabular-nums shrink-0">
                        {formatPhp(sig.pricePhp)}
                      </span>
                    </div>

                    <p className="font-body text-[14px] leading-[1.5] text-light-surface-container-highest">
                      {sig.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1 mt-auto">
                      {sig.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-sm border border-light-outline/50 font-label text-[11px] text-light-surface-container"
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
        </div>
      </section>

      {/* Menu Category Bar & Dietary Legend */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <nav
          id="cafe-menu"
          aria-label="Cafe menu categories"
          className="flex flex-wrap items-center gap-2.5"
        >
          {CAFE_MENU_SECTIONS.map((section) => {
            const meta = SECTION_META[section.id];
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-light-surface border border-light-outline-variant shadow-compact-card font-title font-semibold text-[14px] text-brand-navy hover:bg-brand-navy hover:text-light-inverse-on-surface hover:border-brand-navy transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                {meta && (
                  <span
                    aria-hidden="true"
                    className="font-label text-[12px] text-light-primary group-hover:text-light-inverse-primary tabular-nums transition-colors duration-state-change"
                  >
                    {meta.index}
                  </span>
                )}
                <span>{section.title}</span>
              </a>
            );
          })}
        </nav>

        <p className="font-label text-[12px] text-light-outline">
          <span className="font-semibold text-brand-navy">DF</span> Dairy-Free ·{" "}
          <span className="font-semibold text-brand-navy">V</span> Vegetarian ·{" "}
          <span className="font-semibold text-brand-navy">GF</span> Gluten-Free
        </p>
      </div>

      {/* Full Menu — Distinct Surface & Composition per Category */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 flex flex-col gap-8">
        {/* 01 · Espresso & Matcha — Crisp White Elevated Card with Left Portrait */}
        {espressoSection && (
          <section
            id={espressoSection.id}
            className="scroll-mt-32 md:scroll-mt-24 bg-light-surface rounded-xl overflow-clip shadow-elevated-card grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto bg-pool-tint">
              <img
                src={espressoSection.image}
                alt={espressoSection.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>

            <div className="lg:col-span-8 p-7 sm:p-9 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 pb-5 border-b border-light-outline-variant">
                <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary tabular-nums">
                  {SECTION_META[espressoSection.id]?.index} ·{" "}
                  {SECTION_META[espressoSection.id]?.eyebrow}
                </span>
                <h2 className="font-display font-semibold text-[26px] sm:text-[30px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                  {espressoSection.title}
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  {SECTION_META[espressoSection.id]?.note}
                </p>
              </div>

              <MenuItemList
                items={espressoSection.items}
                tagClass="bg-light-background border border-light-outline-variant"
              />
            </div>
          </section>
        )}

        {/* 02 · Hydration & Recovery — Muted Sage Botanical Band with Top Split Header */}
        {hydrationSection && (
          <section
            id={hydrationSection.id}
            className="scroll-mt-32 md:scroll-mt-24 bg-map-park rounded-xl overflow-clip shadow-elevated-card flex flex-col"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-center gap-2.5">
                <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary tabular-nums">
                  {SECTION_META[hydrationSection.id]?.index} ·{" "}
                  {SECTION_META[hydrationSection.id]?.eyebrow}
                </span>
                <h2 className="font-display font-semibold text-[26px] sm:text-[30px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                  {hydrationSection.title}
                </h2>
                <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant max-w-[38ch]">
                  {SECTION_META[hydrationSection.id]?.note}
                </p>
              </div>

              <div className="lg:col-span-7 aspect-[16/9] lg:aspect-[21/9] bg-pool-tint">
                <img
                  src={hydrationSection.image}
                  alt={hydrationSection.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>

            <div className="p-7 sm:p-9 border-t border-brand-navy/[0.08]">
              <MenuItemList
                items={hydrationSection.items}
                tagClass="bg-light-surface/80 border border-brand-navy/[0.1]"
              />
            </div>
          </section>
        )}

        {/* 03 · Meals & Bowls — Warm Sand Surface with Right-Side Editorial Photo */}
        {mealsSection && (
          <section
            id={mealsSection.id}
            className="scroll-mt-32 md:scroll-mt-24 bg-pool-tint rounded-xl overflow-clip shadow-elevated-card grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:order-last bg-court-tint">
              <img
                src={mealsSection.image}
                alt={mealsSection.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>

            <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 pb-5 border-b border-brand-navy/[0.1]">
                <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary tabular-nums">
                  {SECTION_META[mealsSection.id]?.index} ·{" "}
                  {SECTION_META[mealsSection.id]?.eyebrow}
                </span>
                <h2 className="font-display font-semibold text-[26px] sm:text-[30px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                  {mealsSection.title}
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  {SECTION_META[mealsSection.id]?.note}
                </p>
              </div>

              <MenuItemList
                items={mealsSection.items}
                tagClass="bg-light-surface/85 border border-light-outline-variant"
              />
            </div>
          </section>
        )}
      </div>

      {/* Courtside Lounge Footer Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-16">
        <div className="rounded-xl bg-court-tint border border-court-border p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5 max-w-[52ch]">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary">
              Drop In Anytime
            </span>
            <h2 className="font-display font-semibold text-[24px] sm:text-[28px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
              Pair your court session with a fresh pour
            </h2>
            <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
              No court booking needed to visit the cafe. Stop by our lounge at
              Clubhouse Drive daily from 6:30 AM to 9:30 PM.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="cta-pill-motion inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-surface text-brand-navy font-label font-semibold text-[15px] shadow-btn-utility hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Club Hours &amp; Map
            </Link>
            <Link
              href="/pickleball"
              className="cta-pill-motion inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[15px] shadow-btn-primary-cta hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Book a Court
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
