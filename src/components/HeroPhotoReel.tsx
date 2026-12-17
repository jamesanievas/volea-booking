"use client";

import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";

export function HeroPhotoReel() {
  return (
    <div
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-light-surface-container"
      aria-label="Volea indoor pickleball courts"
    >
      <SpaceAmbientVideo
        src="/videos/volea-courts.mp4"
        poster="/images/volea_indoor_pickleball_courts.webp"
        priority
        ariaLabel="Volea climate-controlled indoor pickleball courts with cushioned acrylic surfaces and balanced overhead lighting"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
