"use client";

import { useEffect, useRef, useState } from "react";

const HERO_CLIPS = [
  {
    src: "/videos/volea-courts.mp4",
    poster: "/images/volea_indoor_pickleball_courts.webp",
    ariaLabel:
      "Volea climate-controlled indoor pickleball courts with cushioned acrylic surfaces and balanced overhead lighting",
  },
  {
    src: "/videos/volea-wellness.mp4",
    poster: "/images/volea_wellness_studio.webp",
    ariaLabel:
      "Volea sunlit Reformer Pilates and wellness studio with warm wood finishes",
  },
  {
    src: "/videos/volea-cafe.mp4",
    poster: "/images/volea_club_cafe.webp",
    ariaLabel:
      "Volea courtside cafe serving freshly brewed espresso, matcha, and bowls",
  },
] as const;

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function shouldSkipAmbientVideo(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  const connection = (
    navigator as Navigator & { connection?: NetworkInformationLike }
  ).connection;
  if (!connection) return false;
  return (
    Boolean(connection.saveData) ||
    connection.effectiveType === "2g" ||
    connection.effectiveType === "slow-2g"
  );
}

export function HeroPhotoReel() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [clipIndex, setClipIndex] = useState(0);

  const clip = HERO_CLIPS[clipIndex];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || shouldSkipAmbientVideo()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setShouldLoad(true);
          if (video.readyState > 0) {
            void video.play().catch(() => {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.05 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoad) return;
    const video = videoRef.current;
    if (!video) return;
    video.load();
    if (inViewRef.current) {
      void video.play().catch(() => {});
    }
  }, [shouldLoad, clipIndex]);

  return (
    <div
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-light-surface-container"
      aria-label="Volea indoor pickleball courts, wellness studio, and courtside cafe"
    >
      <video
        ref={videoRef}
        poster={clip.poster}
        muted
        playsInline
        disablePictureInPicture
        preload="none"
        onEnded={() => setClipIndex((i) => (i + 1) % HERO_CLIPS.length)}
        aria-label={clip.ariaLabel}
        className="w-full h-full object-cover"
      >
        {shouldLoad ? <source src={clip.src} type="video/mp4" /> : null}
      </video>
    </div>
  );
}
