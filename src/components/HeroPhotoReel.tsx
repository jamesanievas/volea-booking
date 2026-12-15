"use client";

import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";

export function HeroPhotoReel() {
  return (
    <div
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-brand-navy"
      aria-label="Volea club spaces studio reel"
    >
      <SpaceAmbientVideo
        src="/videos/volea-hero-reel.mp4"
        poster="/images/volea_indoor_pickleball_courts.webp"
        priority
        ariaLabel="Volea studio ad featuring our indoor pickleball courts, sunlit Reformer Pilates studio, and courtside specialty coffee and matcha cafe"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
