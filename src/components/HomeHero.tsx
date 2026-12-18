"use client";

import Link from "next/link";
import { useState } from "react";
import { ClockIcon } from "@/components/Icons";

type PillarKey = "courts" | "wellness" | "cafe";

interface PillarConfig {
  key: PillarKey;
  pillLabel: string;
  badgeTitle: string;
  badgeMeta: string;
  image: string;
  alt: string;
}

const PILLARS: Record<PillarKey, PillarConfig> = {
  courts: {
    key: "courts",
    pillLabel: "indoor courts",
    badgeTitle: "4 Indoor Courts",
    badgeMeta: "Climate-Controlled Hall",
    image: "/images/volea_indoor_pickleball_courts.webp",
    alt: "Volea climate-controlled indoor pickleball courts in Tanay, Rizal",
  },
  wellness: {
    key: "wellness",
    pillLabel: "Pilates studio",
    badgeTitle: "Wellness Studio",
    badgeMeta: "Pilates & Private Coaching",
    image: "/images/volea_wellness_studio.webp",
    alt: "Sunlit Reformer Pilates and wellness studio at Volea",
  },
  cafe: {
    key: "cafe",
    pillLabel: "courtside cafe",
    badgeTitle: "Club Cafe",
    badgeMeta: "Specialty Coffee & Matcha",
    image: "/images/volea_club_cafe.webp",
    alt: "Volea courtside cafe serving specialty coffee, matcha, and bowls",
  },
};

const PILLAR_ORDER: PillarKey[] = ["courts", "wellness", "cafe"];

function PillarIcon({ pillar }: { pillar: PillarKey }) {
  const shared = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "w-3.5 h-3.5 shrink-0",
  };

  if (pillar === "courts") {
    return (
      <svg {...shared}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M12 5v14M3 12h18" />
      </svg>
    );
  }
  if (pillar === "wellness") {
    return (
      <svg {...shared}>
        <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" />
    </svg>
  );
}

/** Interactive split hero with inline pillar pills that switch the featured club space. */
export function HomeHero() {
  const [active, setActive] = useState<PillarKey>("courts");
  const current = PILLARS[active];

  const renderInlinePill = (key: PillarKey) => {
    const item = PILLARS[key];
    const isActive = active === key;
    return (
      <button
        type="button"
        onClick={() => setActive(key)}
        onMouseEnter={() => setActive(key)}
        onFocus={() => setActive(key)}
        aria-pressed={isActive}
        className={`inline-flex items-center gap-1.5 align-baseline px-2.5 py-0.5 mx-0.5 rounded-full border font-label font-semibold text-[14px] leading-[1.35] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1 ${
          isActive
            ? "bg-court-tint border-court-border text-light-primary"
            : "bg-light-surface-container border-light-outline-variant text-brand-navy hover:bg-light-surface-container-high"
        }`}
      >
        <PillarIcon pillar={key} />
        <span>{item.pillLabel}</span>
      </button>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      <div className="lg:col-span-5 relative flex flex-col gap-6 hero-enter">
        <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
          Indoor pickleball, studio wellness &amp; a courtside cafe.
        </h1>

        <p className="font-body text-[17px] font-normal leading-[1.7] text-light-on-surface-variant max-w-[46ch] text-pretty">
          A calm, modern club in Tanay, Rizal. Play on{" "}
          {renderInlinePill("courts")}, unwind in our{" "}
          {renderInlinePill("wellness")}, and refuel at our{" "}
          {renderInlinePill("cafe")}.
        </p>

        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          <Link
            href="/pickleball"
            className="inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[15px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <span>Book a Court</span>
            <span aria-hidden="true">→</span>
          </Link>

          <Link
            href="/wellness"
            className="inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[15px] volea-btn-secondary hover:bg-light-surface-container-high cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <span>Explore Wellness</span>
          </Link>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 font-body text-[13px] text-light-on-surface-variant tabular-nums">
          <ClockIcon className="w-4 h-4 text-light-primary shrink-0" />
          <span>Courts &amp; Studio 6:00 AM – 10:00 PM</span>
          <span aria-hidden="true">·</span>
          <span>Cafe 6:30 AM – 9:30 PM</span>
          <span aria-hidden="true">·</span>
          <span>Tanay, Rizal</span>
        </p>
      </div>

      <div
        className="lg:col-span-7 hero-enter"
        style={{ animationDelay: "160ms" }}
      >
        <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-brand-navy">
          {PILLAR_ORDER.map((key) => {
            const item = PILLARS[key];
            const isActive = active === key;
            return (
              <img
                key={key}
                src={item.image}
                alt={item.alt}
                aria-hidden={!isActive}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[360ms] ease-state-change ${
                  isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
            );
          })}

          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 pointer-events-none">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md shadow-glass-chip">
              <span
                className="w-2 h-2 rounded-full bg-light-primary shrink-0"
                aria-hidden="true"
              />
              <span className="font-title font-semibold text-[13px] text-brand-navy">
                {current.badgeTitle}
              </span>
              <span
                className="text-light-on-surface-variant text-[12px] hidden sm:inline"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="font-body text-[12px] text-light-on-surface-variant hidden sm:inline">
                {current.badgeMeta}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-white/90 backdrop-blur-md shadow-glass-chip pointer-events-auto">
              {PILLAR_ORDER.map((key) => {
                const isActive = active === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActive(key)}
                    aria-label={`Show ${PILLARS[key].badgeTitle}`}
                    aria-pressed={isActive}
                    className={`w-2.5 h-2.5 rounded-full transition-[transform,background-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isActive
                        ? "bg-light-primary scale-110"
                        : "bg-brand-navy/25 scale-90 hover:bg-brand-navy/45 hover:scale-100"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
