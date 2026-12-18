"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { scheduleAmbientLoad, shouldSkipAmbientVideo } from "@/lib/ambientVideo";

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
  if (priority) {
    preload(poster, { as: "image", fetchPriority: "high" });
  }

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(false);
  const [shouldLoad, setShouldLoad] = useState(false);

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
