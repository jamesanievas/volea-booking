"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CheckoutSelection } from "@/components/CheckoutDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";
import {
  calculateClassTotal,
  calculateCoachTotal,
  COACHES,
  formatPhp,
  getBookedCoachSlots,
  getRemainingClassSpots,
  getTotalRemainingCoachSlots,
  getTotalRemainingWellnessSpots,
  getWellnessDates,
  isOnClassWaitlist,
  joinClassWaitlist,
  WELLNESS_CLASSES,
} from "@/data/sample-data";

const CheckoutDrawer = dynamic(
  () => import("@/components/CheckoutDrawer").then((m) => m.CheckoutDrawer),
  { ssr: false },
);

const STUDIO_RITUAL_STEPS = [
  {
    step: "01",
    title: "Arrive & ground",
    detail:
      "Check in 10 minutes early at the oak reception desk. Lockers, chilled eucalyptus towels, and filtered water are ready—bring grip socks or pick up a pair at the desk for ₱250.",
  },
  {
    step: "02",
    title: "Move with precision",
    detail:
      "Sessions are capped at 8–10 guests in Studio A and B so your coach can cue alignment, spring tension, and breath without rushing the room.",
  },
  {
    step: "03",
    title: "Restore courtside",
    detail:
      "Step straight from the studio into our limestone cafe for ceremonial matcha or electrolytes, or carry your warm-up onto Courts 1–4 next door.",
  },
] as const;

function getStartTimeLabel(timeLabel: string): string {
  const [start] = timeLabel.split("–");
  return (start ?? timeLabel).trim();
}

export function WellnessBooking() {
  const wellnessDates = useMemo(() => getWellnessDates(7), []);
  const [mode, setMode] = useState<"classes" | "coaches">("classes");
  const [selectedDateId, setSelectedDateId] = useState<string>(
    wellnessDates[0].id,
  );
  const [spotCounts, setSpotCounts] = useState<Record<string, number>>({});
  const [selectedCoachSlots, setSelectedCoachSlots] = useState<
    Record<string, string>
  >({});
  const [waitlistEmails, setWaitlistEmails] = useState<Record<string, string>>(
    {},
  );
  const [waitlistOpenId, setWaitlistOpenId] = useState<string | null>(null);
  const [storageVersion, setStorageVersion] = useState(0);
  const [checkoutSelection, setCheckoutSelection] =
    useState<CheckoutSelection | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const classesTabRef = useRef<HTMLButtonElement>(null);
  const coachesTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setStorageVersion((v) => v + 1);
  }, []);

  const selectedDate =
    wellnessDates.find((d) => d.id === selectedDateId) ?? wellnessDates[0];

  void storageVersion;
  const selectedDayClassSpots = getTotalRemainingWellnessSpots(selectedDateId);
  const selectedDayCoachSlots = getTotalRemainingCoachSlots(selectedDateId);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowRight" &&
      e.key !== "Home" &&
      e.key !== "End"
    ) {
      return;
    }
    e.preventDefault();
    const nextMode: "classes" | "coaches" =
      e.key === "Home"
        ? "classes"
        : e.key === "End"
          ? "coaches"
          : mode === "classes"
            ? "coaches"
            : "classes";
    setMode(nextMode);
    if (nextMode === "classes") {
      classesTabRef.current?.focus();
    } else {
      coachesTabRef.current?.focus();
    }
  }

  function openClassCheckout(classId: string) {
    const cls = WELLNESS_CLASSES.find((c) => c.id === classId);
    if (!cls) return;
    const remaining = getRemainingClassSpots(cls.id, selectedDateId);
    const chosen = spotCounts[cls.id] ?? 0;
    const spots = Math.min(chosen, remaining);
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
    const chosenSlot = selectedCoachSlots[coach.id];
    if (!chosenSlot || booked.includes(chosenSlot)) return;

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

  function handleJoinWaitlist(e: FormEvent, classId: string) {
    e.preventDefault();
    const email = (waitlistEmails[classId] ?? "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    joinClassWaitlist(classId, selectedDateId, email);
    setWaitlistOpenId(null);
    setStorageVersion((v) => v + 1);
  }

  return (
    <div className="bg-light-background">
      {/* Band 1: Split Editorial Hero (matches Pickleball & Cafe proportions) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 sm:pt-10 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col gap-4 hero-enter">
          <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
            Classes &amp; 1-on-1 Coaching
          </h1>
          <p className="font-body text-[16px] sm:text-[17px] leading-[1.55] text-light-on-surface-variant max-w-[48ch]">
            A sun-lit studio for Reformer Pilates, joint recovery, and
            court-ready conditioning. Small rooms and unhurried pacing.
          </p>
          <p className="pt-4 border-t border-light-outline-variant font-label text-[13px] text-light-on-surface-variant tabular-nums">
            Studio A &amp; B · 8–10 guests per class · Grip socks ₱250 at desk
          </p>
        </div>

        <div
          className="lg:col-span-6 hero-enter"
          style={{ animationDelay: "140ms" }}
        >
          <div className="relative w-full aspect-[16/10] rounded-xl overflow-clip shadow-hero-media bg-pool-tint">
            <SpaceAmbientVideo
              src="/videos/volea-wellness.mp4"
              poster="/images/volea_wellness_studio.webp"
              ariaLabel="Volea's bright minimalist indoor Reformer Pilates studio with pale oak floors, linen curtains, and reformer machines"
              priority
              className="w-full h-full object-cover object-center block"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-navy/50 via-brand-navy/15 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute left-4 bottom-4 inline-flex items-center px-3.5 py-1.5 rounded-full bg-brand-navy/85 backdrop-blur-sm shadow-glass-chip">
              <span className="font-label font-medium text-[12px] text-light-on-primary tabular-nums">
                {selectedDate.label} ·{" "}
                {mode === "classes"
                  ? `${selectedDayClassSpots} class spots open`
                  : `${selectedDayCoachSlots} private slots open`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Lightweight Mode Toggle & 7-Day Date Strip directly on canvas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Wellness booking mode"
            className="relative inline-grid grid-cols-2 items-center w-full sm:w-auto sm:min-w-[380px] p-1 rounded-full bg-light-surface-container border border-light-outline-variant"
          >
            <span
              aria-hidden="true"
              data-active-tab={mode}
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-brand-navy shadow-selected-charcoal transition-transform duration-[440ms] ease-surface-enter"
              style={{
                transform:
                  mode === "coaches" ? "translateX(100%)" : "translateX(0%)",
              }}
            />
            <button
              ref={classesTabRef}
              type="button"
              id="wellness-tab-classes"
              role="tab"
              tabIndex={mode === "classes" ? 0 : -1}
              aria-selected={mode === "classes"}
              onClick={() => setMode("classes")}
              onKeyDown={handleTabKeyDown}
              className={`relative z-10 inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-full font-label font-semibold text-[13px] sm:text-[14px] whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
                mode === "classes"
                  ? "text-light-on-primary"
                  : "text-light-on-surface-variant hover:text-brand-navy"
              }`}
            >
              Group Studio Classes
            </button>
            <button
              ref={coachesTabRef}
              type="button"
              id="wellness-tab-coaches"
              role="tab"
              tabIndex={mode === "coaches" ? 0 : -1}
              aria-selected={mode === "coaches"}
              onClick={() => setMode("coaches")}
              onKeyDown={handleTabKeyDown}
              className={`relative z-10 inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-full font-label font-semibold text-[13px] sm:text-[14px] whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
                mode === "coaches"
                  ? "text-light-on-primary"
                  : "text-light-on-surface-variant hover:text-brand-navy"
              }`}
            >
              1-on-1 Coaches
            </button>
          </div>

          <span className="font-label text-[13px] text-light-outline tabular-nums">
            {mode === "classes"
              ? "40% QRPh deposit · Balance at studio desk"
              : "1-hour private session · Studio or court bay included"}
          </span>
        </div>

        {/* 7-Day Live Manila Date Strip */}
        <div className="date-strip-scrollbar flex items-stretch gap-2.5 overflow-x-auto pb-1">
          {wellnessDates.map((date) => {
            const isSelected = selectedDateId === date.id;
            const availabilityCount =
              mode === "classes"
                ? getTotalRemainingWellnessSpots(date.id)
                : getTotalRemainingCoachSlots(date.id);

            return (
              <button
                key={date.id}
                type="button"
                onClick={() => {
                  setSelectedDateId(date.id);
                  setSpotCounts({});
                  setSelectedCoachSlots({});
                }}
                aria-pressed={isSelected}
                className={
                  isSelected
                    ? "flex-1 min-w-[112px] min-h-[82px] px-4 py-3 rounded-md bg-brand-navy text-light-on-primary shadow-selected-charcoal flex flex-col items-start justify-between gap-1 tabular-nums shrink-0 active:scale-[0.98] transition-[transform,background-color,color,box-shadow] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                    : "flex-1 min-w-[112px] min-h-[82px] px-4 py-3 rounded-md bg-light-surface border border-light-outline-variant/80 shadow-compact-card hover:border-light-primary/60 text-brand-navy flex flex-col items-start justify-between gap-1 tabular-nums shrink-0 active:scale-[0.98] transition-[transform,background-color,border-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                }
              >
                <div className="w-full flex items-center justify-between gap-2">
                  <span
                    className={`font-label font-semibold text-[11px] tracking-[0.04em] ${
                      isSelected
                        ? "text-light-inverse-primary"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    {date.isToday ? "TODAY" : date.dayShort}
                  </span>
                  <span
                    className={`font-label text-[11px] ${
                      isSelected ? "text-white/70" : "text-light-outline"
                    }`}
                  >
                    {date.monthShort}
                  </span>
                </div>
                <span
                  className={`font-display font-bold text-[24px] leading-none ${
                    isSelected ? "text-white" : "text-brand-navy"
                  }`}
                >
                  {date.dayNum}
                </span>
                <span
                  className={`font-label text-[11px] ${
                    isSelected ? "text-white/80" : "text-light-outline"
                  }`}
                >
                  {availabilityCount}{" "}
                  {mode === "classes" ? "spots left" : "slots left"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Band 3: Streamlined Group Studio Classes */}
      {mode === "classes" && (
        <section
          id="wellness-panel-classes"
          role="tabpanel"
          aria-labelledby="wellness-tab-classes"
          className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-5"
        >
          <h2 className="font-display font-bold text-[24px] sm:text-[30px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            {selectedDate.isToday
              ? "Today's Group Studio Classes"
              : `${selectedDate.label} Group Studio Classes`}
          </h2>

          <div className="flex flex-col gap-4">
            {WELLNESS_CLASSES.map((cls, idx) => {
              const remaining = getRemainingClassSpots(cls.id, selectedDateId);
              const taken = Math.max(0, cls.capacity - remaining);
              const onWaitlist = isOnClassWaitlist(cls.id, selectedDateId);
              const maxSelectable = Math.min(3, remaining);
              const currentSpots =
                remaining === 0
                  ? 0
                  : Math.min(spotCounts[cls.id] ?? 0, maxSelectable);
              const totalForButton = cls.pricePhp * currentSpots;

              return (
                <ScrollReveal key={cls.id} delayMs={idx * 80}>
                  <article className="bg-light-surface rounded-xl shadow-elevated-card overflow-hidden">
                    <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
                      {/* Left: Time + Class Details + Occupancy Dots */}
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-7 flex-1 min-w-0">
                        <div className="sm:w-[144px] shrink-0 tabular-nums">
                          <div className="font-display font-bold text-[22px] leading-tight tracking-[-0.02em] text-brand-navy">
                            {getStartTimeLabel(cls.timeLabel)}
                          </div>
                          <div className="font-label text-[12px] text-light-outline mt-0.5">
                            {cls.timeLabel}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 min-w-0 flex-1">
                          <div className="flex flex-col gap-0.5">
                            <h3 className="font-display font-semibold text-[20px] sm:text-[22px] leading-[1.2] tracking-[-0.02em] text-brand-navy">
                              {cls.name}
                            </h3>
                            <span className="font-label text-[12px] text-light-outline">
                              {cls.meta}
                            </span>
                          </div>

                          <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant max-w-[54ch]">
                            {cls.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <div
                              className="flex items-center gap-1.5"
                              aria-hidden="true"
                            >
                              {Array.from({ length: cls.capacity }, (_, i) => {
                                const isTaken = i < taken;
                                return (
                                  <span
                                    key={i}
                                    className={`h-2.5 w-2.5 rounded-full transition-colors ${
                                      isTaken
                                        ? "bg-light-outline-variant"
                                        : "bg-light-primary"
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <span className="font-label font-medium text-[12px] text-light-on-surface-variant tabular-nums">
                              {remaining === 0
                                ? "Sold out"
                                : `${remaining} of ${cls.capacity} spots left`}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Price + Booking Controls */}
                      <div className="flex flex-col items-stretch lg:items-end gap-2.5 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-light-outline-variant/60 lg:pl-7">
                        <div className="flex items-baseline lg:justify-end gap-1 tabular-nums">
                          <span className="font-title font-semibold text-[18px] text-brand-navy">
                            {formatPhp(cls.pricePhp)}
                          </span>
                          <span className="font-label text-[12px] text-light-outline">
                            / class
                          </span>
                        </div>

                        {remaining === 0 ? (
                          onWaitlist ? (
                            <span className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-court-tint border border-court-border text-brand-navy font-label font-semibold text-[13px]">
                              On Waitlist ✓
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setWaitlistOpenId(
                                  waitlistOpenId === cls.id ? null : cls.id,
                                )
                              }
                              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-light-surface-container border border-light-outline-variant text-brand-navy font-label font-semibold text-[13px] hover:bg-light-surface-container-high cta-pill-motion"
                            >
                              Join Waitlist
                            </button>
                          )
                        ) : (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                            <select
                              aria-label={`Spots for ${cls.name}`}
                              value={currentSpots}
                              onChange={(e) =>
                                setSpotCounts((prev) => ({
                                  ...prev,
                                  [cls.id]: Number(e.target.value),
                                }))
                              }
                              className="min-w-[132px] min-h-[44px] px-4 rounded-full border border-light-outline-variant bg-light-background text-brand-navy font-label font-medium text-[13px] tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                            >
                              <option value={0}>Select spots</option>
                              {Array.from(
                                { length: maxSelectable },
                                (_, i) => i + 1,
                              ).map((count) => (
                                <option key={count} value={count}>
                                  {count === 1 ? "1 Spot" : `${count} Spots`}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              disabled={currentSpots < 1}
                              onClick={() => openClassCheckout(cls.id)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed whitespace-nowrap tabular-nums"
                            >
                              <span>
                                {currentSpots > 0
                                  ? `Reserve ${formatPhp(totalForButton)} →`
                                  : "Select spots"}
                              </span>
                            </button>
                          </div>
                        )}

                        {currentSpots > 0 && remaining > 0 && (
                          <p className="font-body text-[12px] text-light-outline tabular-nums">
                            {formatPhp(Math.round(totalForButton * 0.4))} due
                            now ·{" "}
                            {formatPhp(
                              totalForButton - Math.round(totalForButton * 0.4),
                            )}{" "}
                            at desk
                          </p>
                        )}
                      </div>
                    </div>

                    {remaining === 0 &&
                      waitlistOpenId === cls.id &&
                      !onWaitlist && (
                        <form
                          onSubmit={(e) => handleJoinWaitlist(e, cls.id)}
                          className="px-6 py-4 bg-light-background/70 border-t border-light-outline-variant flex flex-wrap items-center gap-2.5"
                        >
                          <label
                            htmlFor={`waitlist-${cls.id}`}
                            className="sr-only"
                          >
                            Waitlist email for {cls.name}
                          </label>
                          <input
                            id={`waitlist-${cls.id}`}
                            type="email"
                            autoComplete="email"
                            required
                            value={waitlistEmails[cls.id] ?? ""}
                            onChange={(e) =>
                              setWaitlistEmails((prev) => ({
                                ...prev,
                                [cls.id]: e.target.value,
                              }))
                            }
                            placeholder="Enter email for waitlist alert (demo)"
                            aria-label={`Waitlist email for ${cls.name}`}
                            className="flex-1 min-w-[220px] min-h-[44px] px-4 rounded-full border border-light-outline-variant bg-light-surface text-brand-navy font-body text-[13px] focus:outline-none focus:border-light-primary"
                          />
                          <button
                            type="submit"
                            className="min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion"
                          >
                            Notify Me
                          </button>
                        </form>
                      )}
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>
      )}

      {/* Band 3 (Alt): Streamlined 1-on-1 Private Coaches */}
      {mode === "coaches" && (
        <section
          id="wellness-panel-coaches"
          role="tabpanel"
          aria-labelledby="wellness-tab-coaches"
          className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-5"
        >
          <h2 className="font-display font-bold text-[24px] sm:text-[30px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            1-on-1 Private Coaches
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {COACHES.map((coach, idx) => {
              const bookedSlots = getBookedCoachSlots(coach.id, selectedDateId);
              const activeSlot = selectedCoachSlots[coach.id];
              const hasValidSelection = Boolean(
                activeSlot && !bookedSlots.includes(activeSlot),
              );
              const openCount = coach.slots.filter(
                (slot) => !bookedSlots.includes(slot),
              ).length;
              const hasOpenSlot = openCount > 0;

              return (
                <ScrollReveal
                  key={coach.id}
                  delayMs={idx * 80}
                  className="h-full"
                >
                  <article className="h-full bg-light-surface rounded-xl shadow-elevated-card p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-full bg-brand-navy text-light-on-primary font-display font-bold text-[16px] tracking-[-0.02em] flex items-center justify-center shrink-0">
                            {coach.initials}
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <h3 className="font-display font-semibold text-[21px] leading-[1.2] tracking-[-0.02em] text-brand-navy">
                              {coach.name}
                            </h3>
                            <span className="font-body text-[14px] text-light-on-surface-variant">
                              {coach.specialty}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 tabular-nums">
                          <span className="font-title font-semibold text-[16px] text-brand-navy">
                            {formatPhp(coach.pricePhp)}
                            <span className="font-label font-normal text-[12px] text-light-outline">
                              {" "}
                              / hr
                            </span>
                          </span>
                          <span className="font-label text-[12px] text-light-outline">
                            {openCount === 0
                              ? "Fully booked"
                              : `${openCount} ${openCount === 1 ? "slot" : "slots"} open`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="font-label font-semibold text-[12px] text-light-primary">
                          {coach.credentials}
                        </span>
                        <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
                          {coach.bio}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 pt-4 border-t border-light-outline-variant/60">
                      <div className="flex flex-col gap-2.5">
                        <span className="font-label font-medium text-[12px] text-light-outline">
                          Available 1-Hour Windows ({selectedDate.label})
                        </span>
                        <div className="grid grid-cols-3 gap-2.5">
                          {coach.slots.map((slot) => {
                            const isBooked = bookedSlots.includes(slot);
                            const isSelected =
                              !isBooked && activeSlot === slot;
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
                                    ? "min-h-[44px] px-3 rounded-md bg-light-surface-container text-light-outline line-through font-label font-medium text-[13px] tabular-nums cursor-not-allowed"
                                    : isSelected
                                      ? "min-h-[44px] px-3 rounded-md bg-brand-navy text-light-on-primary shadow-selected-charcoal font-label font-semibold text-[13px] tabular-nums active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change"
                                      : "min-h-[44px] px-3 rounded-md bg-light-background border border-light-outline-variant hover:border-light-primary font-label font-medium text-[13px] text-brand-navy tabular-nums active:scale-[0.98] transition-[transform,background-color,border-color,color] duration-state-change ease-state-change"
                                }
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                          {hasValidSelection
                            ? `${activeSlot} · ${formatPhp(Math.round(coach.pricePhp * 0.4))} deposit`
                            : "Pick a window above to reserve"}
                        </span>

                        <button
                          type="button"
                          disabled={!hasOpenSlot || !hasValidSelection}
                          onClick={() => openCoachCheckout(coach.id)}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap tabular-nums"
                        >
                          <span>
                            {!hasOpenSlot
                              ? "Fully Booked"
                              : hasValidSelection
                                ? `Book Coach ${formatPhp(coach.pricePhp)} →`
                                : "Select a time slot"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>
      )}

      {/* Band 4: High-Contrast Charcoal Studio Ritual Band */}
      <section className="bg-brand-navy text-light-inverse-on-surface py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-10">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="flex flex-col gap-2">
                <span className="font-label font-semibold text-[13px] uppercase tracking-[0.08em] text-light-inverse-primary">
                  The Studio Ritual
                </span>
                <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-light-inverse-on-surface max-w-[24ch]">
                  Built to bookend your time on court
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/cafe"
                  className="cta-pill-motion inline-flex items-center justify-center h-[44px] px-5 rounded-full bg-white/10 border border-white/15 text-light-on-primary font-label font-semibold text-[13px] hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
                >
                  Post-Class Matcha &amp; Bowls
                </Link>
                <Link
                  href="/pickleball"
                  className="cta-pill-motion inline-flex items-center justify-center h-[44px] px-5 rounded-full bg-court-tint border border-court-border text-brand-navy font-label font-semibold text-[13px] hover:bg-court-tint-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
                >
                  Pair with a Court Session
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {STUDIO_RITUAL_STEPS.map((item, idx) => (
              <li key={item.step} className="h-full">
                <ScrollReveal delayMs={idx * 100} className="h-full">
                  <div className="h-full border-t border-white/15 pt-6 flex flex-col gap-3">
                    <span className="font-display font-bold text-[15px] text-light-inverse-primary tabular-nums">
                      {item.step}
                    </span>
                    <h3 className="font-title font-semibold text-[20px] leading-[1.3] tracking-[-0.01em] text-light-inverse-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-[14px] leading-[1.6] text-white/75">
                      {item.detail}
                    </p>
                  </div>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {drawerOpen || checkoutSelection ? (
        <CheckoutDrawer
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            setStorageVersion((v) => v + 1);
          }}
          selection={checkoutSelection}
        />
      ) : null}
    </div>
  );
}
