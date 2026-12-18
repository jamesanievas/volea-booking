"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { scheduleAmbientLoad, shouldSkipAmbientVideo } from "@/lib/ambientVideo";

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

export function HeroPhotoReel() {
  preload(HERO_CLIPS[0].poster, { as: "image", fetchPriority: "high" });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [clipIndex, setClipIndex] = useState(0);

  const clip = HERO_CLIPS[clipIndex];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || shouldSkipAmbientVideo()) return;

    let cancelScheduled: (() => void) | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!cancelScheduled) {
            cancelScheduled = scheduleAmbientLoad(() => setShouldLoad(true));
          }
          if (video.readyState > 0) {
            void video.play().catch(() => {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: "0px", threshold: 0.15 },
    );

    observer.observe(video);
    return () => {
      cancelScheduled?.();
      observer.disconnect();
    };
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
