"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { CheckoutSelection } from "@/components/CheckoutDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";

const CheckoutDrawer = dynamic(
  () => import("@/components/CheckoutDrawer").then((m) => m.CheckoutDrawer),
  { ssr: false },
);
import {
  calculateClassTotal,
  calculateCoachTotal,
  COACHES,
  formatPhp,
  getBookedCoachSlots,
  getRemainingClassSpots,
  getTotalRemainingWellnessSpots,
  WELLNESS_CLASSES,
  WELLNESS_DATES,
} from "@/data/sample-data";

export function WellnessBooking() {
  const [mode, setMode] = useState<"classes" | "coaches">("classes");
  const [selectedDateId, setSelectedDateId] = useState<string>(
    WELLNESS_DATES[0].id,
  );
  const [spotCounts, setSpotCounts] = useState<Record<string, number>>({
    "reformer-pilates": 1,
    "mobility-recovery": 1,
    "footwork-conditioning": 1,
  });
  const [selectedCoachSlots, setSelectedCoachSlots] = useState<
    Record<string, string>
  >({
    "coach-mara": COACHES[0].slots[0],
    "coach-enzo": COACHES[1].slots[0],
  });
  const [storageVersion, setStorageVersion] = useState(0);
  const [checkoutSelection, setCheckoutSelection] =
    useState<CheckoutSelection | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setStorageVersion((v) => v + 1);
  }, []);

  const selectedDate =
    WELLNESS_DATES.find((d) => d.id === selectedDateId) ?? WELLNESS_DATES[0];

  function openClassCheckout(classId: string) {
    const cls = WELLNESS_CLASSES.find((c) => c.id === classId);
    if (!cls) return;
    const remaining = getRemainingClassSpots(cls.id, selectedDateId);
    const spots = Math.min(spotCounts[cls.id] ?? 1, remaining);
    if (spots < 1) return;

    const split = calculateClassTotal(spots, cls.pricePhp);
    const spotLabel = spots === 1 ? "1 Spot" : `${spots} Spots`;

    setCheckoutSelection({
      kind: "class",
      summaryTitle: `${cls.name} (${spotLabel})`,
      summarySchedule: `${selectedDate.label} · ${cls.timeLabel}`,
      totalLabel: `Total (${spots} × ${formatPhp(cls.pricePhp)})`,
      reservationTitle: `${cls.name} (${spotLabel})`,
      scheduleLabel: `${selectedDate.label} · ${cls.timeLabel} (Asia/Manila)`,
      totalPhp: split.total,
      depositPhp: split.deposit,
      venueBalancePhp: split.venueBalance,
      dateId: selectedDate.id,
      classId: cls.id,
      spots,
    });
    setDrawerOpen(true);
  }

  function openCoachCheckout(coachId: string) {
    const coach = COACHES.find((c) => c.id === coachId);
    if (!coach) return;
    const booked = getBookedCoachSlots(coach.id, selectedDateId);
    const chosenSlot =
      selectedCoachSlots[coach.id] &&
      !booked.includes(selectedCoachSlots[coach.id])
        ? selectedCoachSlots[coach.id]
        : coach.slots.find((s) => !booked.includes(s));

    if (!chosenSlot) return;

    const split = calculateCoachTotal(1, coach.pricePhp);
    setCheckoutSelection({
      kind: "coach",
      summaryTitle: `${coach.name} (1-on-1)`,
      summarySchedule: `${selectedDate.label} · ${chosenSlot}`,
      totalLabel: `Total (1 hr × ${formatPhp(coach.pricePhp)})`,
      reservationTitle: `${coach.name} · 1-on-1 Session (1 Hour)`,
      scheduleLabel: `${selectedDate.label} · ${chosenSlot} (Asia/Manila)`,
      totalPhp: split.total,
      depositPhp: split.deposit,
      venueBalancePhp: split.venueBalance,
      dateId: selectedDate.id,
      coachId: coach.id,
      coachSlot: chosenSlot,
    });
    setDrawerOpen(true);
  }

  return (
    <div className="bg-light-background">
      {/* Split Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-5 relative flex flex-col gap-5 hero-enter">
          <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
            Wellness Studio · Tanay, Rizal
          </span>

          <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
            Classes &amp; 1-on-1 Coaching
          </h1>

          <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[46ch]">
            A bright, calm studio designed for focus and recovery. Join our
            small-group classes or book a private 1-on-1 session with our
            certified coaches.
          </p>

          <div className="pt-1">
            <div
              role="tablist"
              aria-label="Wellness booking mode"
              className="relative inline-grid grid-cols-2 items-center p-1 rounded-full bg-light-surface shadow-compact-card shrink-0"
            >
              <span
                aria-hidden="true"
                data-active-tab={mode}
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-brand-navy shadow-selected-charcoal transition-transform duration-[260ms] ease-surface-enter"
                style={{
                  transform:
                    mode === "coaches" ? "translateX(100%)" : "translateX(0%)",
                }}
              />
              <button
                type="button"
                role="tab"
                aria-selected={mode === "classes"}
                onClick={() => setMode("classes")}
                className={`relative z-10 h-[38px] px-3 sm:px-4 rounded-full font-label font-medium text-[13px] whitespace-nowrap transition-[color,transform] duration-state-change ease-state-change active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
                  mode === "classes"
                    ? "text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-brand-navy"
                }`}
              >
                Group Studio Classes
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "coaches"}
                onClick={() => setMode("coaches")}
                className={`relative z-10 h-[38px] px-3 sm:px-4 rounded-full font-label font-medium text-[13px] whitespace-nowrap transition-[color,transform] duration-state-change ease-state-change active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
                  mode === "coaches"
                    ? "text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-brand-navy"
                }`}
              >
                1-on-1 Coaches
              </button>
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-7 hero-enter"
          style={{ animationDelay: "60ms" }}
        >
          <div className="w-full aspect-[16/10] rounded-xl overflow-hidden shadow-hero-media bg-pool-tint">
            <SpaceAmbientVideo
              src="/videos/volea-wellness.mp4"
              poster="/images/volea_wellness_studio.webp"
              ariaLabel="Volea's bright minimalist indoor Reformer Pilates studio with pale oak floors, linen curtains, and reformer machines"
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Day Stacked Date Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-8 flex flex-wrap items-center gap-3">
        {WELLNESS_DATES.map((date) => {
          const isSelected = selectedDateId === date.id;
          void storageVersion;
          const spotsLeft = getTotalRemainingWellnessSpots(date.id);
          return (
            <button
              key={date.id}
              type="button"
              onClick={() => setSelectedDateId(date.id)}
              aria-pressed={isSelected}
              className={
                isSelected
                  ? "min-w-[104px] px-4 py-3 rounded-md bg-brand-navy text-light-on-primary shadow-selected-charcoal flex flex-col items-center gap-0.5 tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change"
                  : "min-w-[104px] px-4 py-3 rounded-md bg-light-surface shadow-compact-card hover:bg-light-surface-container text-brand-navy flex flex-col items-center gap-0.5 tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change"
              }
            >
              <span
                className={`font-label text-[11px] ${
                  isSelected ? "text-white/75" : "text-light-on-surface-variant"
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
                  isSelected ? "text-white/75" : "text-light-on-surface-variant"
                }`}
              >
                {spotsLeft} spots left
              </span>
            </button>
          );
        })}
      </section>

      {/* Group Studio Classes */}
      {mode === "classes" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 flex flex-col gap-5">
          <h2 className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            {selectedDateId === WELLNESS_DATES[0].id
              ? "Today's Group Studio Classes"
              : `${selectedDate.label} Group Studio Classes`}
          </h2>

          {WELLNESS_CLASSES.map((cls, idx) => {
            void storageVersion;
            const remaining = getRemainingClassSpots(cls.id, selectedDateId);
            const maxSelectable = Math.min(3, remaining);
            const currentSpots =
              remaining === 0
                ? 0
                : Math.min(spotCounts[cls.id] ?? 1, maxSelectable);
            const totalForButton = cls.pricePhp * Math.max(1, currentSpots);

            return (
              <ScrollReveal key={cls.id} delayMs={idx * 60}>
                <article className="bg-light-surface rounded-xl p-6 shadow-elevated-card grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
                <div className="lg:col-span-3 flex flex-col gap-0.5">
                  <span className="font-label font-semibold text-[14px] text-brand-navy tabular-nums">
                    {cls.timeLabel}
                  </span>
                  <span className="font-body text-[13px] text-light-on-surface-variant">
                    {cls.meta}
                  </span>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-1">
                  <h3 className="font-title font-semibold text-[17px] text-brand-navy">
                    {cls.name}
                  </h3>
                  <p className="font-body text-[13px] text-light-on-surface-variant">
                    {cls.description}
                  </p>
                </div>

                <div className="lg:col-span-2 flex flex-col gap-0.5">
                  <span className="font-title font-semibold text-[15px] text-brand-navy tabular-nums">
                    {formatPhp(cls.pricePhp)} / class
                  </span>
                  <span className="font-body text-[13px] text-light-primary tabular-nums">
                    {remaining} of {cls.capacity} spots left
                  </span>
                </div>

                <div className="lg:col-span-3 flex items-center lg:justify-end gap-3">
                  <select
                    aria-label={`Spots for ${cls.name}`}
                    disabled={remaining === 0}
                    value={currentSpots}
                    onChange={(e) =>
                      setSpotCounts((prev) => ({
                        ...prev,
                        [cls.id]: Number(e.target.value),
                      }))
                    }
                    className="min-w-[96px] h-[42px] px-3 rounded-full border-0 bg-light-background text-brand-navy font-label text-[13px] disabled:opacity-50"
                  >
                    {remaining === 0 ? (
                      <option value={0}>Full</option>
                    ) : (
                      Array.from({ length: maxSelectable }, (_, i) => i + 1).map(
                        (count) => (
                          <option key={count} value={count}>
                            {count === 1 ? "1 Spot" : `${count} Spots`}
                          </option>
                        ),
                      )
                    )}
                  </select>

                  <button
                    type="button"
                    disabled={remaining === 0}
                    onClick={() => openClassCheckout(cls.id)}
                    className="inline-flex items-center justify-center gap-1.5 h-[42px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] hover:bg-light-primary-container cta-pill-motion disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap tabular-nums"
                  >
                    <span>
                      {remaining === 0
                        ? "Class Full"
                        : `Reserve ${formatPhp(totalForButton)} →`}
                    </span>
                  </button>
                </div>
              </article>
              </ScrollReveal>
            );
          })}
        </section>
      )}

      {/* 1-on-1 Private Coaches */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            1-on-1 Private Coaches
          </h2>
          <span className="font-body text-[13px] text-light-on-surface-variant">
            1-hour private session · Tailored instruction
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {COACHES.map((coach, idx) => {
            void storageVersion;
            const bookedSlots = getBookedCoachSlots(coach.id, selectedDateId);
            const activeSlot = selectedCoachSlots[coach.id];
            const hasOpenSlot = coach.slots.some(
              (slot) => !bookedSlots.includes(slot),
            );

            return (
              <ScrollReveal key={coach.id} delayMs={idx * 60} className="h-full">
                <article className="h-full bg-light-surface rounded-xl p-7 shadow-elevated-card flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-full font-title font-semibold text-[15px] flex items-center justify-center shrink-0 ${
                        coach.avatarVariant === "tint"
                          ? "bg-court-tint text-light-primary"
                          : "bg-pool-tint text-brand-navy"
                      }`}
                    >
                      {coach.initials}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="font-title font-semibold text-[17px] text-brand-navy">
                        {coach.name}
                      </h3>
                      <span className="font-body text-[13px] text-light-on-surface-variant">
                        {coach.specialty}
                      </span>
                    </div>
                  </div>
                  <span className="font-title font-semibold text-[15px] text-brand-navy tabular-nums shrink-0">
                    {formatPhp(coach.pricePhp)} / hr
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {coach.slots.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    const isSelected = !isBooked && activeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() =>
                          setSelectedCoachSlots((prev) => ({
                            ...prev,
                            [coach.id]: slot,
                          }))
                        }
                        aria-pressed={isSelected}
                        className={
                          isBooked
                            ? "px-3.5 py-1.5 rounded-full bg-light-background text-light-outline line-through font-label font-medium text-[13px] tabular-nums cursor-not-allowed"
                            : isSelected
                              ? "px-3.5 py-1.5 rounded-full bg-brand-navy text-light-on-primary font-label font-medium text-[13px] tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change"
                              : "px-3.5 py-1.5 rounded-full bg-light-background hover:bg-light-surface-container-high font-label font-medium text-[13px] text-brand-navy tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change"
                        }
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <button
                    type="button"
                    disabled={!hasOpenSlot}
                    onClick={() => openCoachCheckout(coach.id)}
                    className="inline-flex items-center justify-center gap-2 h-[42px] px-5 rounded-full bg-court-tint text-brand-navy font-label font-semibold text-[13px] hover:bg-court-tint-hover cta-pill-motion disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap tabular-nums"
                  >
                    <span>
                      {hasOpenSlot
                        ? `Book Coach ${formatPhp(coach.pricePhp)} →`
                        : "Fully Booked"}
                    </span>
                  </button>
                </div>
              </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {drawerOpen || checkoutSelection ? (
        <CheckoutDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          selection={checkoutSelection}
        />
      ) : null}
    </div>
  );
}
