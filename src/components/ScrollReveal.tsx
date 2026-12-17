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
  const [exitEdge, setExitEdge] = useState<"bottom" | "top">("bottom");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const isTall =
              entry.boundingClientRect.height > window.innerHeight * 0.85;
            if (entry.intersectionRatio >= 0.12 || isTall) {
              cancelAnimationFrame(rafId);
              // Defer one frame so the hidden state paints before gliding in
              rafId = requestAnimationFrame(() => setRevealed(true));
            }
          } else {
            cancelAnimationFrame(rafId);
            // Offset away from the edge it exited so the reset transform never re-intersects
            setExitEdge(entry.boundingClientRect.bottom <= 0 ? "top" : "bottom");
            setRevealed(false);
          }
        }
      },
      { threshold: [0, 0.12], rootMargin: "0px" },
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
      data-direction={direction}
      data-exit={exitEdge}
      className={`scroll-reveal ${className}`.trim()}
      style={revealed && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
