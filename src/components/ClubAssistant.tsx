"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, SparklesIcon } from "@/components/Icons";
import type { AssistantTurn } from "@/lib/assistant";

const STARTER_PROMPTS = [
  "Tell me about the facilities & operating hours",
  "What are the court rates and paddle rentals?",
  "What do you recommend at the Club Cafe?",
] as const;

interface ChatMessage extends AssistantTurn {
  id: string;
  isError?: boolean;
}

export function ClubAssistant() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Welcome to Volea. How may I help you today? Ask about our indoor pickleball courts, wellness studio, private coaching, or courtside cafe.",
    },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
          inputRef.current?.focus({ preventScroll: true });
        });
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
      triggerRef.current?.focus();
    }, 340);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !mounted) return;
    const panel = panelRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]):not(.sr-only), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>(focusableSelector),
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
  }, [open, mounted]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendQuestion(rawText: string) {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
    };

    const history: AssistantTurn[] = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: AbortSignal.timeout(15_000),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "model",
            text:
              data.error ??
              "Sorry, I couldn't answer that right now. Please try again.",
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `m-${Date.now()}`,
            role: "model",
            text: data.reply as string,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "model",
          text: "Network error reaching Volea Assistant. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <>
      {/* Navbar AI Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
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

      {/* Slide-Over Assistant Drawer */}
      {mounted &&
        createPortal(
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Volea AI Assistant"
        >
          {/* Scrim */}
          <div
            onClick={() => setOpen(false)}
            className={`fixed inset-0 bg-brand-navy/20 backdrop-blur-[2px] transition-opacity ${
              visible
                ? "opacity-100 duration-surface-enter ease-surface-enter"
                : "opacity-0 duration-surface-exit ease-surface-exit"
            }`}
          />

          {/* Drawer Panel */}
          <aside
            ref={panelRef}
            data-open={visible ? "true" : "false"}
            className="drawer-panel relative z-10 w-full sm:w-[400px] h-full bg-light-background border-l border-light-outline-variant flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-light-surface border-b border-light-outline-variant flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#DE591E] to-[#B53C0B] text-white shadow-[0_2px_10px_rgba(194,65,12,0.35)] flex items-center justify-center shrink-0">
                  <SparklesIcon className="w-[18px] h-[18px]" />
                </span>
                <div className="flex flex-col">
                  <h2 className="font-display font-semibold text-[17px] leading-tight text-brand-navy">
                    Ask Volea
                  </h2>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Virtual Concierge · Club Information
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="w-11 h-11 rounded-btn bg-light-background volea-btn-secondary hover:bg-light-surface-container flex items-center justify-center text-brand-navy cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
              >
                <CloseIcon className="w-[18px] h-[18px]" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 text-[14px] leading-[1.5] whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "rounded-md rounded-br-sm bg-brand-navy text-light-on-primary font-body"
                        : msg.isError
                          ? "rounded-md rounded-bl-sm bg-light-error-container text-light-on-error-container font-body"
                          : "rounded-md rounded-bl-sm bg-light-surface text-brand-navy border border-light-outline-variant font-body shadow-compact-card"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-md rounded-bl-sm bg-light-surface border border-light-outline-variant text-[13px] text-light-on-surface-variant font-body">
                    Checking club info...
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendQuestion(prompt)}
                      className="min-h-[44px] px-3.5 py-2 rounded-full bg-light-surface volea-btn-surface hover:bg-court-tint hover:border-court-border text-brand-navy font-label text-[12px] motion-safe:active:scale-[0.98] transition-[transform,background-color,border-color] duration-state-change ease-state-change text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="px-4 py-3 bg-light-surface border-t border-light-outline-variant flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about courts, classes, or cafe..."
                maxLength={500}
                disabled={loading}
                aria-label="Ask Volea a question"
                className="flex-1 min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-[14px] focus:outline-none focus:border-light-primary focus:ring-0 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="min-h-[44px] px-4 rounded-btn bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
              >
                Send
              </button>
            </form>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}
