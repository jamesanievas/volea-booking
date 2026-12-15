"use client";

import { useEffect, useRef } from "react";

interface SpaceAmbientVideoProps {
  src: string;
  poster: string;
  ariaLabel: string;
  className?: string;
  priority?: boolean;
}

export function SpaceAmbientVideo({
  src,
  poster,
  ariaLabel,
  className = "w-full h-full object-cover",
  priority = false,
}: SpaceAmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          void video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.05 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload={priority ? "auto" : "metadata"}
      aria-label={ariaLabel}
      className={className}
    />
  );
}
