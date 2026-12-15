"use client";

import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import {
  FullscreenIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  VolumeDownIcon,
  VolumeOffIcon,
  VolumeUpIcon,
} from "@/components/Icons";

const DEFAULT_VOLUME = 0.35;

export function HeroShowcaseVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastVolumeRef = useRef(DEFAULT_VOLUME);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = DEFAULT_VOLUME;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Defer loading/playback until the below-the-fold video band nears the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          video
            .play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
        } else if (!video.paused) {
          video.pause();
          setPlaying(false);
        }
      },
      { rootMargin: "200px 0px", threshold: 0.1 },
    );

    observer.observe(video);
    return () => observer.disconnect();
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
    const nextMuted = !(video.muted || video.volume === 0);
    if (!nextMuted && video.volume === 0) {
      const restored =
        lastVolumeRef.current > 0 ? lastVolumeRef.current : DEFAULT_VOLUME;
      video.volume = restored;
      setVolume(restored);
    }
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (video.paused && !nextMuted) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  function handleVolumeChange(event: ChangeEvent<HTMLInputElement>) {
    const video = videoRef.current;
    if (!video) return;
    const nextVolume = Number(event.target.value) / 100;
    video.volume = nextVolume;
    if (nextVolume === 0) {
      video.muted = true;
      setMuted(true);
      setVolume(0);
    } else {
      lastVolumeRef.current = nextVolume;
      video.muted = false;
      setMuted(false);
      setVolume(nextVolume);
    }
  }

  function syncVolumeFromVideo() {
    const video = videoRef.current;
    if (!video) return;
    setMuted(video.muted || video.volume === 0);
    setVolume(video.volume);
    if (video.volume > 0) {
      lastVolumeRef.current = video.volume;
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

  const volumePercent = muted ? 0 : Math.round(volume * 100);
  const VolumeIcon =
    muted || volume === 0
      ? VolumeOffIcon
      : volume < 0.5
        ? VolumeDownIcon
        : VolumeUpIcon;

  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-hero-media bg-light-surface-container">
      <video
        ref={videoRef}
        src="/videos/volea-launch.mp4"
        poster="/images/volea_indoor_pickleball_courts.webp"
        muted={muted}
        loop
        playsInline
        preload="none"
        onClick={togglePlayback}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={syncVolumeFromVideo}
        aria-label="Volea club showcase film featuring our indoor pickleball hall, wellness studio, courtside cafe, and guest reservation experience"
        className="w-full h-full object-cover cursor-pointer"
      >
        <track
          kind="captions"
          src="/videos/volea-launch.vtt"
          srcLang="en"
          label="English captions"
        />
      </video>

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
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-light-on-primary hover:bg-white/15 font-label font-medium text-[12px] active:scale-[0.97] transition-[transform,background-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          {playing ? (
            <PauseIcon className="w-4 h-4" />
          ) : (
            <PlayIcon className="w-4 h-4" />
          )}
          <span>{playing ? "Pause" : "Watch Film"}</span>
        </button>

        <div className="inline-flex items-center gap-1 pr-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute launch film" : "Mute launch film"}
            className="w-9 h-9 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <VolumeIcon className="w-4 h-4" />
          </button>

          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            onChange={handleVolumeChange}
            aria-label="Launch film volume"
            aria-valuetext={volumePercent === 0 ? "Muted" : `${volumePercent}%`}
            style={
              {
                "--attr-min": 0,
                "--attr-max": 100,
                "--control-value": volumePercent,
              } as CSSProperties
            }
            className="video-volume-slider w-16 sm:w-20 h-9"
          />
        </div>

        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay launch film from start"
          className="w-9 h-9 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <ReplayIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="View launch film fullscreen"
          className="w-9 h-9 rounded-full text-light-on-primary/90 hover:text-light-on-primary hover:bg-white/15 inline-flex items-center justify-center active:scale-[0.97] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <FullscreenIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
