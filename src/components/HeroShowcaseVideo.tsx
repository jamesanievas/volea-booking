"use client";

import { useEffect, useRef, useState } from "react";

export function HeroShowcaseVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused && !video.muted) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  function handleReplay() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }

  function handleFullscreen() {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (video.requestFullscreen) {
      void video.requestFullscreen();
    }
  }

  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-hero-media bg-brand-navy border border-brand-navy/[0.08]">
      <video
        ref={videoRef}
        src="/videos/volea-launch.mp4"
        poster="/images/volea_indoor_pickleball_courts.jpeg"
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={togglePlayback}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Volea club showcase film featuring our indoor pickleball hall, wellness studio, courtside cafe, and guest reservation experience"
        className="w-full h-full object-cover cursor-pointer"
      />

      {!playing && (
        <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-navy/85 backdrop-blur-md text-light-on-primary font-label font-medium text-[12px] shadow-glass-chip">
          <span
            className="w-1.5 h-1.5 rounded-full bg-light-inverse-primary"
            aria-hidden="true"
          />
          <span>Club Film · 29s</span>
        </div>
      )}

      <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1 p-1 rounded-full bg-brand-navy/85 backdrop-blur-md border border-white/10 shadow-glass-chip">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause launch film" : "Play launch film"}
          className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full text-light-on-primary hover:bg-white/15 font-label font-medium text-[12px] active:scale-[0.97] transition-[transform,background-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            {playing ? "pause" : "play_arrow"}
          </span>
          <span>{playing ? "Pause" : "Watch Film"}</span>
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute launch film" : "Mute launch film"}
          className="w-8 h-8 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            {muted ? "volume_off" : "volume_up"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay launch film from start"
          className="w-8 h-8 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            replay
          </span>
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="View launch film fullscreen"
          className="w-8 h-8 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            open_in_full
          </span>
        </button>
      </div>
    </div>
  );
}
