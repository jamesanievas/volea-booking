"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not(.sr-only), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface UseDrawerDialogOptions {
  open: boolean;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusRef?: RefObject<HTMLElement | null>;
}

export function useDrawerDialog({
  open,
  onClose,
  initialFocusRef,
  restoreFocusRef,
}: UseDrawerDialogOptions) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      if (!wasOpenRef.current) {
        lastTriggerRef.current = document.activeElement as HTMLElement | null;
      }
      wasOpenRef.current = true;
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    setVisible(false);
    const timer = setTimeout(() => {
      setMounted(false);
      (restoreFocusRef?.current ?? lastTriggerRef.current)?.focus();
    }, 340);
    return () => clearTimeout(timer);
  }, [open, restoreFocusRef]);

  useEffect(() => {
    if (!open || !mounted) return;
    const panel = panelRef.current;
    const focusTarget =
      initialFocusRef?.current ??
      panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    focusTarget?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (
          !panel.contains(document.activeElement) ||
          (!e.shiftKey && document.activeElement === last)
        ) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, mounted, onClose, initialFocusRef]);

  return { mounted, visible, panelRef };
}
