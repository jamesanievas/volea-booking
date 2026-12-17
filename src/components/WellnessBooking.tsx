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

const CLASS_RHYTHM: Record<
  string,
  {
    phase: string;
    startDisplay: string;
    period: string;
    focus: string;
    panelClass: string;
    badgeClass: string;
  }
> = {
  "reformer-pilates": {
    phase: "Morning",
    startDisplay: "8:00",
    period: "AM",
    focus: "Core & Posture",
    panelClass: "bg-court-tint/70 border-court-border/70",
    badgeClass: "bg-light-surface text-light-primary border border-court-border",
  },
  "mobility-recovery": {
    phase: "Midday",
    startDisplay: "10:30",
    period: "AM",
    focus: "Joint Recovery",
    panelClass: "bg-[#E7ECE5]/80 border-[#E7ECE5]",
    badgeClass: "bg-light-surface text-brand-navy border border-light-outline-variant",
  },
  "footwork-conditioning": {
    phase: "Dusk",
    startDisplay: "5:30",
    period: "PM",
    focus: "Court Agility",
    panelClass: "bg-light-surface-container border-light-outline-variant/80",
    badgeClass: "bg-light-surface text-brand-navy border border-light-outline-variant",
  },
};

const COACH_FOCUS_TAGS: Record<string, readonly string[]> = {
  "coach-mara": ["Rotational Core", "Shoulder Longevity", "Full Reformer"],
  "coach-enzo": ["Third-Shot Drops", "Kitchen Transitions", "Lateral Speed"],
};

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
      {/* Band 1: Architectural Sanctuary Header + Compact Studio Video Ribbon */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-12 pb-6 flex flex-col gap-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end hero-enter">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
              Classes &amp; 1-on-1 Coaching
            </h1>
            <p className="font-body text-[17px] leading-[1.55] text-light-on-surface-variant max-w-[50ch]">
              A quiet, sun-lit studio built for Reformer Pilates, joint
              recovery, and court-ready conditioning. Small rooms, unhurried
              pacing, and private coaching tailored to how you move.
            </p>
          </div>

          <dl className="lg:col-span-5 grid grid-cols-3 gap-4 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-light-outline-variant lg:pl-8">
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Rooms
              </dt>
              <dd className="font-title font-semibold text-[15px] text-brand-navy mt-1">
                Studio A &amp; B
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Class Cap
              </dt>
              <dd className="font-title font-semibold text-[15px] text-brand-navy tabular-nums mt-1">
                8–10 guests
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-outline">
                Grip Socks
              </dt>
              <dd className="font-title font-semibold text-[15px] text-brand-navy tabular-nums mt-1">
                ₱250 at desk
              </dd>
            </div>
          </dl>
        </div>

        {/* Compact Architectural Studio Video Ribbon */}
        <div
          className="relative w-full h-[200px] sm:h-[236px] lg:h-[256px] rounded-xl overflow-clip shadow-elevated-card bg-pool-tint hero-enter"
          style={{ animationDelay: "140ms" }}
        >
          <SpaceAmbientVideo
            src="/videos/volea-wellness.mp4"
            poster="/images/volea_wellness_studio.webp"
            ariaLabel="Volea's bright minimalist indoor Reformer Pilates studio with pale oak floors, linen curtains, and reformer machines"
            priority
            className="w-full h-full object-cover object-center block"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-navy/65 via-brand-navy/20 to-transparent"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-4 sm:inset-x-6 bottom-3.5 sm:bottom-4 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface/90 backdrop-blur-sm shadow-glass-chip font-label font-medium text-[12px] text-brand-navy">
              <span
                className="w-2 h-2 rounded-full bg-light-primary"
                aria-hidden="true"
              />
              Pale Oak Studio · 21°C Climate · Linen Light
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-navy/85 backdrop-blur-sm font-label font-medium text-[12px] text-light-on-primary tabular-nums">
              {selectedDate.label} ·{" "}
              {mode === "classes"
                ? `${selectedDayClassSpots} class spots open`
                : `${selectedDayCoachSlots} private slots open`}
            </span>
          </div>
        </div>
      </section>

      {/* Band 2: Unified Studio Booking Desk (Centered Mode Switcher + 7-Day Live Manila Strip) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-10">
        <div className="bg-light-surface rounded-xl p-5 sm:p-7 shadow-elevated-card flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3 pb-6 border-b border-light-outline-variant">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.08em] text-light-primary">
              Choose Your Studio Experience
            </span>

            <div
              role="tablist"
              aria-label="Wellness booking mode"
              className="relative grid grid-cols-2 items-center w-full max-w-[540px] p-1.5 rounded-full bg-brand-navy shadow-selected-charcoal"
            >
              <span
                aria-hidden="true"
                data-active-tab={mode}
                className="pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-light-primary shadow-btn-primary-cta transition-transform duration-[440ms] ease-surface-enter"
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
                className={`relative z-10 inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[52px] px-3 sm:px-6 rounded-full font-label font-semibold text-[13px] sm:text-[15px] whitespace-nowrap transition-[color,transform] duration-state-change ease-state-change active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${
                  mode === "classes"
                    ? "text-light-on-primary"
                    : "text-white/75 hover:text-white"
                }`}
              >
                <span>Group Studio Classes</span>
                <span
                  aria-hidden="true"
                  className={`hidden sm:inline-flex items-center justify-center min-w-[24px] h-[22px] px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                    mode === "classes"
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-white/75"
                  }`}
                >
                  {selectedDayClassSpots}
                </span>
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
                className={`relative z-10 inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[52px] px-3 sm:px-6 rounded-full font-label font-semibold text-[13px] sm:text-[15px] whitespace-nowrap transition-[color,transform] duration-state-change ease-state-change active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${
                  mode === "coaches"
                    ? "text-light-on-primary"
                    : "text-white/75 hover:text-white"
                }`}
              >
                <span>1-on-1 Coaches</span>
                <span
                  aria-hidden="true"
                  className={`hidden sm:inline-flex items-center justify-center min-w-[24px] h-[22px] px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                    mode === "coaches"
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-white/75"
                  }`}
                >
                  {selectedDayCoachSlots}
                </span>
              </button>
            </div>

            <p className="font-body text-[13px] text-light-on-surface-variant">
              Live Studio Schedule · Asia/Manila — select a day below to check
              real-time openings.
            </p>
          </div>

          {/* 7-Day Live Manila Date Strip */}
          <div className="date-strip-scrollbar flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto pb-1">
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
                      ? "flex-1 min-w-[112px] min-h-[84px] px-4 py-3 rounded-md bg-brand-navy text-light-on-primary shadow-selected-charcoal flex flex-col items-start justify-between gap-1 tabular-nums shrink-0 active:scale-[0.98] transition-[transform,background-color,color,box-shadow] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                      : "flex-1 min-w-[112px] min-h-[84px] px-4 py-3 rounded-md bg-light-background border border-light-outline-variant hover:border-light-primary/60 text-brand-navy flex flex-col items-start justify-between gap-1 tabular-nums shrink-0 active:scale-[0.98] transition-[transform,background-color,border-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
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
                    className={`font-body text-[11px] ${
                      isSelected
                        ? "text-white/80"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    {mode === "classes"
                      ? `${availabilityCount} spots left`
                      : `${availabilityCount} slots left`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Active Schedule Panel */}
      {mode === "classes" && (
        <section
          id="wellness-panel-classes"
          role="tabpanel"
          aria-labelledby="wellness-tab-classes"
          className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-display font-bold text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                {selectedDate.isToday
                  ? "Today's Group Studio Classes"
                  : `${selectedDate.label} Group Studio Classes`}
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Three daily rhythms from morning alignment to dusk court
                conditioning.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-light-surface-container font-label font-medium text-[12px] text-brand-navy tabular-nums">
              40% QRPh deposit · Balance at studio desk
            </span>
          </div>

          <div className="flex flex-col gap-5">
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
              const rhythm = CLASS_RHYTHM[cls.id] ?? {
                phase: "Studio",
                startDisplay: cls.timeLabel.split(" ")[0],
                period: "",
                focus: "Guided Session",
                panelClass: "bg-light-surface-container border-light-outline-variant",
                badgeClass:
                  "bg-light-surface text-brand-navy border border-light-outline-variant",
              };

              return (
                <ScrollReveal key={cls.id} delayMs={idx * 100}>
                  <article className="bg-light-surface rounded-xl shadow-elevated-card overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      {/* Left Architectural Time Column */}
                      <div
                        className={`lg:col-span-3 p-6 flex flex-row lg:flex-col justify-between items-center lg:items-start gap-4 border-b lg:border-b-0 lg:border-r ${rhythm.panelClass}`}
                      >
                        <div className="flex flex-col gap-1">
                          <span className="font-label font-semibold text-[12px] text-light-on-surface-variant">
                            {rhythm.phase} Session
                          </span>
                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            <span className="font-display font-bold text-[32px] leading-none tracking-[-0.02em] text-brand-navy">
                              {rhythm.startDisplay}
                            </span>
                            {rhythm.period && (
                              <span className="font-label font-semibold text-[13px] text-light-on-surface-variant">
                                {rhythm.period}
                              </span>
                            )}
                          </div>
                          <span className="font-label text-[12px] text-light-outline tabular-nums">
                            {cls.timeLabel}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label font-semibold text-[11px] shrink-0 ${rhythm.badgeClass}`}
                        >
                          {rhythm.focus}
                        </span>
                      </div>

                      {/* Center Editorial Class Details + Visual Spot Meter */}
                      <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label font-medium text-[12px] text-light-outline">
                              {cls.meta}
                            </span>
                            <span
                              className="w-1 h-1 rounded-full bg-light-outline-variant"
                              aria-hidden="true"
                            />
                            <span className="font-label font-semibold text-[12px] text-light-primary tabular-nums">
                              {formatPhp(cls.pricePhp)} / class
                            </span>
                          </div>

                          <h3 className="font-display font-semibold text-[22px] leading-[1.2] tracking-[-0.02em] text-brand-navy">
                            {cls.name}
                          </h3>

                          <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant max-w-[48ch]">
                            {cls.description}
                          </p>
                        </div>

                        {/* Visual Room Occupancy Dots */}
                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-light-outline-variant/60">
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

                      {/* Right Action Dock */}
                      <div className="lg:col-span-4 p-6 pt-0 lg:pt-6 lg:border-l border-light-outline-variant/60 flex flex-col justify-center gap-3">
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
                          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-stretch xl:items-center gap-2.5">
                            <select
                              aria-label={`Spots for ${cls.name}`}
                              value={currentSpots}
                              onChange={(e) =>
                                setSpotCounts((prev) => ({
                                  ...prev,
                                  [cls.id]: Number(e.target.value),
                                }))
                              }
                              className="min-w-[126px] min-h-[44px] px-3.5 rounded-full border border-light-outline-variant bg-light-background text-brand-navy font-label font-medium text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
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
                              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed whitespace-nowrap tabular-nums"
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

      {/* 1-on-1 Private Coaches Dossiers */}
      {mode === "coaches" && (
        <section
          id="wellness-panel-coaches"
          role="tabpanel"
          aria-labelledby="wellness-tab-coaches"
          className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 flex flex-col gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="font-display font-bold text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
                1-on-1 Private Coaches
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                1-hour private session · Tailored instruction for {selectedDate.label}
              </p>
            </div>
            <span className="inline-flex items-center self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-light-surface-container font-label font-medium text-[12px] text-brand-navy tabular-nums">
              Private studio or court bay included
            </span>
          </div>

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
              const focusTags = COACH_FOCUS_TAGS[coach.id] ?? [];
              const headerBandClass =
                coach.avatarVariant === "tint"
                  ? "bg-court-tint/75 border-court-border/70"
                  : "bg-light-surface-container border-light-outline-variant/80";

              return (
                <ScrollReveal
                  key={coach.id}
                  delayMs={idx * 100}
                  className="h-full"
                >
                  <article className="h-full bg-light-surface rounded-xl shadow-elevated-card overflow-hidden flex flex-col">
                    {/* Architectural Coach Header Band */}
                    <div
                      className={`p-6 sm:p-7 border-b flex items-start justify-between gap-4 ${headerBandClass}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-brand-navy text-light-on-primary font-display font-bold text-[18px] tracking-[-0.02em] flex items-center justify-center shrink-0 shadow-selected-charcoal">
                          {coach.initials}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <h3 className="font-display font-semibold text-[22px] leading-[1.2] tracking-[-0.02em] text-brand-navy">
                            {coach.name}
                          </h3>
                          <span className="font-body text-[14px] text-light-on-surface-variant">
                            {coach.specialty}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label font-semibold text-[13px] text-brand-navy tabular-nums">
                          {formatPhp(coach.pricePhp)} / hr
                        </span>
                        <span className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
                          {openCount === 0
                            ? "Fully booked"
                            : `${openCount} ${openCount === 1 ? "slot" : "slots"} open`}
                        </span>
                      </div>
                    </div>

                    {/* Dossier Body */}
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                      <div className="flex flex-col gap-3">
                        <span className="font-label font-semibold text-[12px] text-light-primary">
                          {coach.credentials}
                        </span>
                        <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
                          {coach.bio}
                        </p>
                        {focusTags.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {focusTags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-1 rounded-sm bg-light-background border border-light-outline-variant font-label font-medium text-[11px] text-brand-navy"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Slot Selection Grid */}
                      <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant/70">
                        <span className="font-label font-semibold text-[12px] text-light-outline">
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

                      {/* Footer Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
