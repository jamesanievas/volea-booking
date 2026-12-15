"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import type { CheckoutSelection } from "@/components/CheckoutDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";

const CheckoutDrawer = dynamic(
  () => import("@/components/CheckoutDrawer").then((m) => m.CheckoutDrawer),
  { ssr: false },
);
import {
  BOOKING_DATES,
  calculateCourtTotal,
  COURTS,
  formatHourRange,
  formatPhp,
  formatSlotLabel,
  getAvailableCourtSlotCount,
  getHourRate,
  getReservedCourtHours,
  toggleCourtSlot,
  validateCourtSelection,
} from "@/data/sample-data";

const COURT_MAP_LAYOUT = [
  { id: "court-1", label: "Court 1", x: 28, cx: 112 },
  { id: "court-2", label: "Court 2", x: 218, cx: 302 },
  { id: "court-3", label: "Court 3", x: 414, cx: 498 },
  { id: "court-4", label: "Court 4", x: 604, cx: 688 },
] as const;

const SLOT_GROUPS = [
  {
    title: "Morning (6 AM – 12 PM)",
    hours: [6, 7, 8, 9, 10, 11],
    colsClass: "grid-cols-2 sm:grid-cols-3 md:grid-cols-6",
    showEveningPeriod: false,
  },
  {
    title: "Afternoon (12 PM – 6 PM)",
    hours: [12, 13, 14, 15, 16, 17],
    colsClass: "grid-cols-2 sm:grid-cols-3 md:grid-cols-6",
    showEveningPeriod: false,
  },
  {
    title: "Evening (6 PM – 10 PM)",
    hours: [18, 19, 20, 21],
    colsClass: "grid-cols-2 sm:grid-cols-4",
    showEveningPeriod: true,
  },
] as const;

export function PickleballBooking() {
  const [selectedCourtId, setSelectedCourtId] = useState<string>("court-1");
  const [selectedDateId, setSelectedDateId] = useState<string>(
    BOOKING_DATES[0].id,
  );
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [storageVersion, setStorageVersion] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoaded, setDrawerLoaded] = useState(false);

  // Hydrate localStorage overlay after mount so newly submitted bookings show Reserved
  useEffect(() => {
    setStorageVersion((v) => v + 1);
  }, []);

  const reservedHours = useMemo(() => {
    void storageVersion;
    return getReservedCourtHours(selectedCourtId, selectedDateId);
  }, [selectedCourtId, selectedDateId, storageVersion]);

  // Drop any pre-selected hours that became reserved in localStorage
  useEffect(() => {
    setSelectedHours((prev) =>
      prev.filter((hour) => !reservedHours.includes(hour)),
    );
  }, [reservedHours]);

  const selectedCourt =
    COURTS.find((c) => c.id === selectedCourtId) ?? COURTS[0];
  const selectedDate =
    BOOKING_DATES.find((d) => d.id === selectedDateId) ?? BOOKING_DATES[0];

  const pricing = useMemo(
    () => calculateCourtTotal(selectedHours),
    [selectedHours],
  );
  const selectionCheck = useMemo(
    () => validateCourtSelection(selectedHours, reservedHours),
    [selectedHours, reservedHours],
  );

  const rateSummaryLabel = useMemo(() => {
    if (selectedHours.length === 0) return "No slots selected";
    const rates = new Set(selectedHours.map(getHourRate));
    const hrLabel = selectedHours.length === 1 ? "hr" : "hrs";
    if (rates.size === 1) {
      const rate = Array.from(rates)[0];
      return `${selectedHours.length} ${hrLabel} × ${formatPhp(rate)}`;
    }
    return `${selectedHours.length} ${hrLabel} (off-peak + prime)`;
  }, [selectedHours]);

  function handleSelectCourt(courtId: string) {
    setSelectedCourtId(courtId);
    const nextReserved = getReservedCourtHours(courtId, selectedDateId);
    setSelectedHours((prev) => {
      const kept = prev.filter((h) => !nextReserved.includes(h));
      return kept;
    });
  }

  function handleSelectDate(dateId: string) {
    setSelectedDateId(dateId);
    const nextReserved = getReservedCourtHours(selectedCourtId, dateId);
    setSelectedHours((prev) => prev.filter((h) => !nextReserved.includes(h)));
  }

  function handleToggleHour(hour: number) {
    setSelectedHours((prev) => toggleCourtSlot(prev, hour, reservedHours));
  }

  const checkoutSelection: CheckoutSelection | null = selectionCheck.valid
    ? {
        kind: "court",
        summaryTitle: `${selectedCourt.name} · ${selectedCourt.subtitle}`,
        summarySchedule: `${selectedDate.label} · ${formatHourRange(selectedHours)}`,
        totalLabel: `Total (${rateSummaryLabel})`,
        reservationTitle: `${selectedCourt.name} · ${selectedCourt.subtitle} (${selectedHours.length} ${selectedHours.length === 1 ? "Hour" : "Hours"})`,
        scheduleLabel: `${selectedDate.label} · ${formatHourRange(selectedHours)} (Asia/Manila)`,
        totalPhp: pricing.total,
        depositPhp: pricing.deposit,
        venueBalancePhp: pricing.venueBalance,
        dateId: selectedDate.id,
        courtId: selectedCourt.id,
        hours: [...selectedHours].sort((a, b) => a - b),
      }
    : null;

  return (
    <div className="bg-light-background relative">
      {/* Compact Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
        <div className="flex flex-col gap-2.5 hero-enter">
          <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
            Indoor Pickleball Hall · Tanay, Rizal
          </span>
          <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy">
            Reserve a Court
          </h1>
          <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[64ch] tabular-nums">
            Four air-conditioned indoor hardcourts built for comfortable play in
            any weather. Off-peak (6:00 AM to 4:00 PM): ₱650/hr · Prime (4:00 PM
            to 10:00 PM): ₱850/hr.
          </p>
        </div>
      </section>

      {/* Two-Column Workspace */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Indoor Hall SVG Court Map */}
          <ScrollReveal>
            <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-title font-semibold text-[18px] text-brand-navy">
                  Indoor Hall Court Map
                </h2>
                <span className="font-body text-[13px] text-light-on-surface-variant">
                  Select a court
                </span>
              </div>
              <div
                className="flex items-center gap-3.5 text-light-on-surface-variant"
                aria-label="Court map legend"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-light-primary"
                    aria-hidden="true"
                  />
                  <span className="font-label text-[12px] text-brand-navy">
                    Selected
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-court-tint border border-brand-navy/35"
                    aria-hidden="true"
                  />
                  <span className="font-label text-[12px]">
                    Available
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-light-background rounded-md p-4">
              <svg
                viewBox="0 0 800 204"
                className="w-full h-auto"
                role="group"
                aria-label="Top-down indoor hall map of Volea Courts 1 through 4"
              >
                <rect
                  x="12"
                  y="10"
                  width="776"
                  height="184"
                  rx="16"
                  fill="#FFFFFF"
                  stroke="#1C1917"
                  strokeOpacity="0.12"
                  strokeWidth="1.5"
                />

                {COURT_MAP_LAYOUT.map((court) => {
                  const isSelected = selectedCourtId === court.id;
                  return (
                    <g
                      key={court.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${court.label}`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectCourt(court.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectCourt(court.id);
                        }
                      }}
                      className="court-map-tile cursor-pointer focus:outline-none"
                    >
                      <rect
                        x={court.x}
                        y="26"
                        width="168"
                        height="152"
                        rx="10"
                        fill={isSelected ? "#C2410C" : "#FFF1EB"}
                        stroke={isSelected ? "#9A3412" : "#1C1917"}
                        strokeOpacity={isSelected ? 1 : 0.28}
                        strokeWidth={isSelected ? 2 : 1.5}
                        className="transition-colors duration-state-change ease-state-change"
                      />
                      <rect
                        x={court.x + 14}
                        y="36"
                        width="140"
                        height="132"
                        fill="none"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 1.4 : 1.3}
                        opacity={isSelected ? 0.9 : 0.6}
                        className="transition-[stroke,opacity] duration-state-change ease-state-change"
                      />
                      <line
                        x1={court.x + 10}
                        y1="102"
                        x2={court.x + 158}
                        y2="102"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 2.4 : 2}
                        className="transition-colors duration-state-change ease-state-change"
                      />
                      <line
                        x1={court.x + 14}
                        y1="82"
                        x2={court.x + 154}
                        y2="82"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 1.2 : 1.1}
                        opacity={isSelected ? 0.85 : 0.5}
                        className="transition-[stroke,opacity] duration-state-change ease-state-change"
                      />
                      <line
                        x1={court.x + 14}
                        y1="122"
                        x2={court.x + 154}
                        y2="122"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 1.2 : 1.1}
                        opacity={isSelected ? 0.85 : 0.5}
                        className="transition-[stroke,opacity] duration-state-change ease-state-change"
                      />
                      <line
                        x1={court.cx}
                        y1="36"
                        x2={court.cx}
                        y2="82"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 1.2 : 1.1}
                        opacity={isSelected ? 0.85 : 0.5}
                        className="transition-[stroke,opacity] duration-state-change ease-state-change"
                      />
                      <line
                        x1={court.cx}
                        y1="122"
                        x2={court.cx}
                        y2="168"
                        stroke={isSelected ? "#FFFFFF" : "#1C1917"}
                        strokeWidth={isSelected ? 1.2 : 1.1}
                        opacity={isSelected ? 0.85 : 0.5}
                        className="transition-[stroke,opacity] duration-state-change ease-state-change"
                      />
                      <rect
                        x={court.cx - 54}
                        y="90"
                        width="108"
                        height="24"
                        rx="999"
                        fill={isSelected ? "#1C1917" : "#FFFFFF"}
                        stroke={isSelected ? "none" : "#1C1917"}
                        strokeOpacity={isSelected ? 0 : 0.2}
                        strokeWidth="1"
                        className="transition-colors duration-state-change ease-state-change"
                      />
                      <text
                        x={court.cx}
                        y="106"
                        textAnchor="middle"
                        fill={isSelected ? "#FFFFFF" : "#1C1917"}
                        fontSize="11"
                        fontWeight="600"
                        className="transition-colors duration-state-change ease-state-change"
                      >
                        {isSelected ? `✓ ${court.label}` : court.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          </ScrollReveal>

          {/* 6-Day Date Tiles */}
          <ScrollReveal delayMs={60}>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {BOOKING_DATES.map((date) => {
              const isSelected = selectedDateId === date.id;
              void storageVersion;
              const openCount = getAvailableCourtSlotCount(
                selectedCourtId,
                date.id,
              );
              return (
                <button
                  key={date.id}
                  type="button"
                  onClick={() => handleSelectDate(date.id)}
                  aria-pressed={isSelected}
                  className={
                    isSelected
                      ? "px-3 py-3 rounded-md bg-brand-navy text-light-on-primary shadow-selected-charcoal flex flex-col items-center gap-0.5 tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                      : "px-3 py-3 rounded-md bg-light-surface shadow-compact-card hover:bg-light-surface-container text-brand-navy flex flex-col items-center gap-0.5 tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                  }
                >
                  <span
                    className={`font-label text-[11px] ${
                      isSelected
                        ? "text-white/75"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    {date.dayShort}
                  </span>
                  <span
                    className={`font-title font-semibold text-[18px] ${
                      isSelected ? "text-white" : "text-brand-navy"
                    }`}
                  >
                    {date.dayNum}
                  </span>
                  <span
                    className={`font-body text-[11px] ${
                      isSelected
                        ? "text-white/75"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    {openCount} slots left
                  </span>
                </button>
              );
            })}
          </div>
          </ScrollReveal>

          {/* Hourly Time Slot Grid */}
          <ScrollReveal delayMs={120}>
            <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-7">
            {SLOT_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-3">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  {group.title}
                </span>
                <div className={`grid ${group.colsClass} gap-2.5`}>
                  {group.hours.map((hour) => {
                    const isReserved = reservedHours.includes(hour);
                    const isSelected = selectedHours.includes(hour);
                    const rate = getHourRate(hour);
                    const label = formatSlotLabel(hour, group.showEveningPeriod);

                    if (isReserved) {
                      return (
                        <button
                          key={hour}
                          type="button"
                          disabled
                          data-slot-hour={hour}
                          data-slot-state="reserved"
                          className="min-h-[54px] px-2.5 py-2 rounded text-light-outline tabular-nums cursor-not-allowed flex flex-col items-center justify-center gap-0.5"
                        >
                          <span className="font-body text-[12px] line-through">
                            {label}
                          </span>
                          <span className="font-label text-[11px]">
                            Reserved
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={hour}
                        type="button"
                        onClick={() => handleToggleHour(hour)}
                        aria-pressed={isSelected}
                        data-slot-hour={hour}
                        data-slot-state={isSelected ? "selected" : "open"}
                        className={
                          isSelected
                            ? "min-h-[54px] px-2.5 py-2 rounded bg-light-primary text-light-on-primary tabular-nums flex flex-col items-center justify-center gap-0.5 active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                            : "min-h-[54px] px-2.5 py-2 rounded bg-light-background hover:bg-light-surface-container-high text-brand-navy tabular-nums flex flex-col items-center justify-center gap-0.5 active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                        }
                      >
                        <span className="font-label font-medium text-[12px] flex items-center gap-1">
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="slot-check-enter"
                            >
                              ✓
                            </span>
                          )}
                          <span>{label}</span>
                        </span>
                        <span
                          className={`font-body text-[11px] ${
                            isSelected
                              ? "text-white"
                              : "text-light-on-surface-variant"
                          }`}
                        >
                          {formatPhp(rate)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          </ScrollReveal>
        </div>

        {/* RIGHT (4 cols, sticky): Your Booking Guest Ticket */}
        <aside
          aria-label="Your Booking Summary"
          className="lg:col-span-4 lg:sticky lg:top-24"
        >
          <ScrollReveal delayMs={60}>
            <div className="rounded-xl bg-light-surface shadow-elevated-card p-5 flex flex-col gap-4">
          <div className="w-full aspect-video rounded-media overflow-hidden bg-court-tint">
            <SpaceAmbientVideo
              src="/videos/volea-courts.mp4"
              poster={selectedCourt.image}
              ariaLabel={`Volea's Indoor ${selectedCourt.name} inside the modern pickleball hall`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center justify-between pt-1 pb-2.5 border-b border-brand-navy/[0.06]">
            <h2 className="font-title font-semibold text-[18px] text-brand-navy">
              Your Booking
            </h2>
            <span className="font-label text-[12px] text-light-on-surface-variant">
              Guest Ticket
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="font-title font-semibold text-[15px] text-brand-navy">
              {selectedCourt.name} · {selectedCourt.subtitle}
            </span>
            <span className="font-body text-[13px] text-light-on-surface-variant tabular-nums">
              {selectedHours.length > 0
                ? `${selectedDate.label} · ${formatHourRange(selectedHours)}`
                : `${selectedDate.label} · Pick at least 1 hour`}
            </span>
          </div>

          <div className="flex items-center justify-between font-body text-[14px] text-light-on-surface-variant tabular-nums pt-2 border-t border-brand-navy/[0.06]">
            <span>{rateSummaryLabel}</span>
            <span className="font-title font-semibold text-[15px] text-brand-navy">
              {formatPhp(pricing.total)}
            </span>
          </div>

          <div className="border-t-2 border-dashed border-brand-navy/10" />

          <div className="flex flex-col gap-2 tabular-nums">
            <div className="flex items-center justify-between">
              <span className="font-label font-medium text-[14px] text-light-primary">
                Reservation deposit (40%)
              </span>
              <span className="font-title font-semibold text-[17px] text-light-primary">
                {formatPhp(pricing.deposit)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-[13px] text-light-on-surface-variant">
                Balance upon arrival (60%)
              </span>
              <span className="font-title font-medium text-[14px] text-brand-navy">
                {formatPhp(pricing.venueBalance)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              disabled={!selectionCheck.valid}
              onClick={() => {
                setDrawerLoaded(true);
                setDrawerOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span>
                {selectionCheck.valid
                  ? `Proceed to Reservation (${formatPhp(pricing.deposit)}) →`
                  : "Select at least 1 hour"}
              </span>
            </button>
            <span className="text-center font-body text-[12px] text-light-on-surface-variant">
              GCash &amp; Maya QR accepted · Instant guest booking
            </span>
          </div>
            </div>
          </ScrollReveal>
        </aside>
      </section>

      {drawerLoaded ? (
        <CheckoutDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          selection={checkoutSelection}
        />
      ) : null}
    </div>
  );
}
