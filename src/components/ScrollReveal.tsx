"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  delayMs?: number;
  direction?: "up" | "left";
  className?: string;
}

export function ScrollReveal({
  children,
  delayMs = 0,
  direction = "up",
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      setSettled(true);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Defer one frame so the initial hidden state paints before gliding in
            rafId = requestAnimationFrame(() => setRevealed(true));
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -64px 0px" },
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? "true" : "false"}
      data-settled={settled ? "true" : "false"}
      data-direction={direction}
      onTransitionEnd={(e) => {
        if (
          revealed &&
          !settled &&
          e.target === e.currentTarget &&
          e.propertyName === "transform"
        ) {
          setSettled(true);
        }
      }}
      className={`scroll-reveal ${className}`.trim()}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
