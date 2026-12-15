"use client";

import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/images/volea_indoor_pickleball_courts.jpeg",
    alt: "Volea's indoor 4-court pickleball hall with terracotta-and-slate hardcourts",
  },
  {
    src: "/images/volea_wellness_studio.jpeg",
    alt: "Volea's bright minimalist indoor Reformer Pilates studio with pale oak floors and linen curtains",
  },
  {
    src: "/images/volea_club_cafe.jpeg",
    alt: "Volea's minimalist indoor specialty coffee and matcha bar with limestone counter and oak shelving",
  },
] as const;

const SLIDE_DURATION_MS = 5000;

export function HeroPhotoReel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-brand-navy border border-brand-navy/[0.08]"
      aria-label="Volea spaces photo reel"
    >
      {SLIDES.map((slide, index) => {
        const isActive = index === active;
        const driftClass =
          index % 2 === 0 ? "hero-reel-drift" : "hero-reel-drift-alt";

        return (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
            aria-hidden={!isActive}
          >
            <img
              key={isActive ? `${slide.src}-active` : slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`w-full h-full object-cover ${
                isActive ? driftClass : "scale-[1.02]"
              }`}
            />
          </div>
        );
      })}

      {/* Faint bottom scrim so progress pills stay legible without darkening photography */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-20 bg-gradient-to-t from-brand-navy/40 via-brand-navy/10 to-transparent"
        aria-hidden="true"
      />

      {/* Minimal story-style progress pills */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-center justify-center gap-2"
        aria-hidden="true"
      >
        {SLIDES.map((slide, index) => {
          const isCompleted = index < active;
          const isCurrent = index === active;

          return (
            <span
              key={slide.src}
              className="relative h-[3px] w-14 rounded-full bg-white/30 overflow-hidden"
            >
              <span
                key={isCurrent ? `pill-${active}` : `pill-idle-${index}`}
                className={`absolute inset-0 rounded-full bg-white/95 origin-left ${
                  isCurrent
                    ? "hero-reel-pill-active"
                    : isCompleted
                      ? "scale-x-100"
                      : "scale-x-0"
                }`}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}
