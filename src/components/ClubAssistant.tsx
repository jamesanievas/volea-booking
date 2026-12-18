"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { SparklesIcon } from "@/components/Icons";

const ClubAssistantDialog = dynamic(
  () =>
    import("@/components/ClubAssistantDialog").then(
      (m) => m.ClubAssistantDialog,
    ),
  { ssr: false },
);

export function ClubAssistant() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        aria-label="Open Volea AI Assistant"
        aria-expanded={open}
        className="volea-ai-trigger justify-self-end inline-flex items-center gap-2 h-[34px] sm:h-[36px] pl-1.5 pr-3 rounded-full border border-light-inverse-primary/70 text-white font-label font-semibold text-[13.5px] cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
      >
        <span className="relative z-10 w-[24px] h-[24px] rounded-full bg-white/20 ring-1 ring-white/40 text-white flex items-center justify-center shrink-0">
          <SparklesIcon className="w-[14px] h-[14px]" />
        </span>
        <span className="relative z-10 whitespace-nowrap [text-shadow:0_1px_1px_rgba(124,45,18,0.28)]">
          Ask Volea
        </span>
        <span className="relative z-10 px-1.5 py-0.5 rounded-full bg-white text-light-primary font-label font-bold text-[10px] leading-none uppercase tracking-[0.05em] shadow-sm">
          AI
        </span>
      </button>

      {loaded ? (
        <ClubAssistantDialog
          open={open}
          onClose={handleClose}
          triggerRef={triggerRef}
        />
      ) : null}
    </>
  );
}
