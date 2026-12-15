"use client";

import { type FormEvent, useState } from "react";
import type { BookingMessage } from "@/data/sample-data";

interface BookingChatPanelProps {
  bookingCode: string;
  role: "guest" | "staff";
  messages: BookingMessage[];
  onSend: (text: string) => void;
}

function formatMessageTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      minute: "2-digit",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function BookingChatPanel({
  bookingCode,
  role,
  messages,
  onSend,
}: BookingChatPanelProps) {
  const [draft, setDraft] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setDraft("");
  }

  return (
    <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <h3 className="font-title font-semibold text-[15px] text-brand-navy">
            {role === "guest" ? "Message Front Desk" : "Direct Guest Thread"}
          </h3>
          <p className="font-body text-[12px] text-light-on-surface-variant">
            {role === "guest"
              ? `No account needed — linked directly to ${bookingCode}.`
              : `Replies appear directly on guest receipt ${bookingCode}.`}
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-light-surface border border-light-outline-variant font-label text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
          {messages.length} {messages.length === 1 ? "msg" : "msgs"}
        </span>
      </div>

      <div
        className="max-h-60 overflow-y-auto flex flex-col gap-2.5 pr-1"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <p className="font-body text-[13px] text-light-outline py-4 text-center">
            {role === "guest"
              ? "Have a question about your deposit, GCash reference, or schedule? Send a note to reception."
              : "No messages on this booking yet."}
          </p>
        ) : (
          messages.map((m) => {
            if (m.sender === "system") {
              return (
                <div
                  key={m.id}
                  className="rounded-btn bg-light-surface-container px-3 py-2 font-body text-[12px] text-light-on-surface-variant"
                >
                  <span className="font-label font-semibold text-brand-navy">
                    {m.senderLabel}:{" "}
                  </span>
                  {m.text}
                </div>
              );
            }

            const isOwn = m.sender === role;
            return (
              <div
                key={m.id}
                className={`flex flex-col gap-0.5 max-w-[88%] ${
                  isOwn ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <span className="font-label text-[11px] text-light-outline px-1">
                  {m.senderLabel} · {formatMessageTime(m.createdAt)}
                </span>
                <div
                  className={`rounded-md px-3.5 py-2 font-body text-[13px] leading-[1.45] ${
                    isOwn
                      ? "bg-brand-navy text-light-on-primary"
                      : "bg-light-surface border border-light-outline-variant text-brand-navy"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            role === "guest"
              ? "Write a message to Volea front desk..."
              : "Reply to guest..."
          }
          aria-label={
            role === "guest"
              ? "Message front desk"
              : `Reply to guest for ${bookingCode}`
          }
          className="flex-1 min-h-[44px] px-3.5 rounded-btn border border-light-outline-variant bg-light-surface text-brand-navy font-body text-[14px] focus:outline-none focus:border-light-primary"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="min-h-[44px] px-4 rounded-btn bg-light-primary text-light-on-primary font-label font-semibold text-[13px] hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
