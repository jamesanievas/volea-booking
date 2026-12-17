"use client";

import { useEffect, useRef, useState } from "react";

interface SpaceAmbientVideoProps {
  src: string;
  poster: string;
  ariaLabel: string;
  className?: string;
  priority?: boolean;
}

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

export function SpaceAmbientVideo({
  src,
  poster,
  ariaLabel,
  className = "w-full h-full object-cover",
}: SpaceAmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || shouldSkipAmbientVideo()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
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
    void video.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      poster={poster}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      aria-label={ariaLabel}
      className={className}
    >
      {shouldLoad ? <source src={src} type="video/mp4" /> : null}
    </video>
  );
}
