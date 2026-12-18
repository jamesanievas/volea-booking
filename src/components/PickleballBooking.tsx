"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CheckoutSelection } from "@/components/CheckoutDrawer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SpaceAmbientVideo } from "@/components/SpaceAmbientVideo";
import {
  calculateCourtTotal,
  CLUB_SPECS,
  COURT_HOURS,
  COURTS,
  type DayAvailabilityResponse,
  formatHour12,
  formatHourRange,
  formatPhp,
  getBookingDates,
  getHourRate,
  getPastCourtHours,
  getReservedCourtHours,
  MAX_COURT_HOURS,
  MAX_PADDLE_RENTALS,
  PADDLE_RENTAL_PHP,
  toggleCourtSlot,
  validateCourtSelection,
} from "@/data/sample-data";

const CheckoutDrawer = dynamic(
  () => import("@/components/CheckoutDrawer").then((m) => m.CheckoutDrawer),
  { ssr: false },
);

type TimePeriodId = "morning" | "afternoon" | "evening";

const TIME_PERIODS: {
  id: TimePeriodId;
  label: string;
  rangeLabel: string;
  hours: number[];
}[] = [
  {
    id: "morning",
    label: "Morning",
    rangeLabel: "6:00 AM – 12:00 PM",
    hours: [6, 7, 8, 9, 10, 11],
  },
  {
    id: "afternoon",
    label: "Afternoon",
    rangeLabel: "12:00 PM – 6:00 PM",
    hours: [12, 13, 14, 15, 16, 17],
  },
  {
    id: "evening",
    label: "Evening",
    rangeLabel: "6:00 PM – 10:00 PM",
    hours: [18, 19, 20, 21],
  },
];

export function PickleballBooking() {
  const bookingDates = useMemo(() => getBookingDates(14), []);

  const [selectedDateId, setSelectedDateId] = useState<string>(
    bookingDates[0].id,
  );
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriodId>("morning");
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [paddleCount, setPaddleCount] = useState<number>(0);
  const [availability, setAvailability] =
    useState<DayAvailabilityResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [storageVersion, setStorageVersion] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoaded, setDrawerLoaded] = useState(false);
  const [gridNotice, setGridNotice] = useState<{
    kind: "court-switch" | "max-hours";
    title: string;
    detailPrefix: string;
  } | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const autoFocusedDateRef = useRef<string | null>(null);
  const availabilityCacheRef = useRef<Map<string, DayAvailabilityResponse>>(
    new Map(),
  );

  const loadAvailability = useCallback(
    async (dateId: string, options?: { force?: boolean }) => {
      if (!options?.force) {
        const cached = availabilityCacheRef.current.get(dateId);
        if (cached) {
          setAvailability(cached);
          setFetchError(null);
          setLoading(false);
          return;
        }
      }
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(
          `/api/availability?date=${encodeURIComponent(dateId)}`,
        );
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = (await res.json()) as DayAvailabilityResponse;
        availabilityCacheRef.current.set(dateId, data);
        setAvailability(data);
      } catch {
        setFetchError(
          "Could not load live court availability. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    setStorageVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    void loadAvailability(selectedDateId);
  }, [selectedDateId, loadAvailability]);

  // Merge API availability with localStorage bookings so demo reservations persist across refresh
  const courtRows = useMemo(() => {
    void storageVersion;
    const pastSet = new Set(
      availability?.dateId === selectedDateId
        ? availability.courts[0]?.pastHours ?? []
        : getPastCourtHours(selectedDateId),
    );

    return COURTS.map((court) => {
      const apiCourt =
        availability?.dateId === selectedDateId
          ? availability.courts.find((c) => c.courtId === court.id)
          : undefined;
      const localReserved = getReservedCourtHours(court.id, selectedDateId);
      const reservedSet = new Set<number>([
        ...(apiCourt?.reservedHours ?? []),
        ...localReserved,
      ]);
      const availableCount = COURT_HOURS.filter(
        (h) => !reservedSet.has(h) && !pastSet.has(h),
      ).length;
      return {
        court,
        reservedSet,
        pastSet,
        availableCount,
      };
    });
  }, [availability, selectedDateId, storageVersion]);

  const periodStatus = useMemo(() => {
    const map = {} as Record<
      TimePeriodId,
      { openCount: number; allPast: boolean }
    >;
    for (const p of TIME_PERIODS) {
      let openCount = 0;
      let allPast = true;
      for (const row of courtRows) {
        for (const h of p.hours) {
          if (!row.pastSet.has(h)) allPast = false;
          if (!row.reservedSet.has(h) && !row.pastSet.has(h)) openCount++;
        }
      }
      map[p.id] = { openCount, allPast };
    }
    return map;
  }, [courtRows]);

  // Auto-focus the first open period once per date load; never override manual tab clicks
  useEffect(() => {
    if (
      loading ||
      availability?.dateId !== selectedDateId ||
      autoFocusedDateRef.current === selectedDateId
    ) {
      return;
    }
    autoFocusedDateRef.current = selectedDateId;
    setSelectedPeriod((prev) => {
      if (periodStatus[prev].openCount > 0) return prev;
      const firstWithOpen = TIME_PERIODS.find(
        (p) => periodStatus[p.id].openCount > 0,
      );
      return firstWithOpen ? firstWithOpen.id : prev;
    });
  }, [loading, availability?.dateId, selectedDateId, periodStatus]);

  const activePeriod =
    TIME_PERIODS.find((p) => p.id === selectedPeriod) ?? TIME_PERIODS[0];
  const activePeriodStatus = periodStatus[activePeriod.id];
  const nextOpenPeriod = TIME_PERIODS.find(
    (p) => p.id !== activePeriod.id && periodStatus[p.id].openCount > 0,
  );

  const activeRow = selectedCourtId
    ? courtRows.find((r) => r.court.id === selectedCourtId) ?? null
    : null;
  const selectedCourt = activeRow?.court ?? null;
  const selectedDate =
    bookingDates.find((d) => d.id === selectedDateId) ?? bookingDates[0];

  const reservedForSelectedCourt = useMemo(
    () => (activeRow ? Array.from(activeRow.reservedSet) : []),
    [activeRow],
  );

  const totalOpenToday = useMemo(
    () => courtRows.reduce((sum, r) => sum + r.availableCount, 0),
    [courtRows],
  );

  // Drop selected hours that became reserved or past
  useEffect(() => {
    if (!activeRow) return;
    setSelectedHours((prev) =>
      prev.filter(
        (h) => !activeRow.reservedSet.has(h) && !activeRow.pastSet.has(h),
      ),
    );
  }, [activeRow]);

  const pricing = useMemo(
    () => calculateCourtTotal(selectedHours, paddleCount),
    [selectedHours, paddleCount],
  );
  const courtSubtotal = useMemo(
    () => selectedHours.reduce((sum, h) => sum + getHourRate(h), 0),
    [selectedHours],
  );
  const paddleSubtotal = paddleCount * PADDLE_RENTAL_PHP;
  const selectionCheck = useMemo(
    () =>
      validateCourtSelection(selectedHours, reservedForSelectedCourt, {
        dateId: selectedDateId,
      }),
    [selectedHours, reservedForSelectedCourt, selectedDateId],
  );

  const selectedCountByPeriod = useMemo(() => {
    const counts: Record<TimePeriodId, number> = {
      morning: 0,
      afternoon: 0,
      evening: 0,
    };
    for (const h of selectedHours) {
      const period = TIME_PERIODS.find((p) => p.hours.includes(h));
      if (period) counts[period.id]++;
    }
    return counts;
  }, [selectedHours]);

  const selectedPeriods = useMemo(
    () => TIME_PERIODS.filter((p) => selectedCountByPeriod[p.id] > 0),
    [selectedCountByPeriod],
  );

  const hasHiddenSelectedSlots = useMemo(
    () =>
      selectedPeriods.some((p) => p.id !== activePeriod.id) &&
      selectedHours.length > 0,
    [selectedPeriods, activePeriod.id, selectedHours.length],
  );

  const showCrossPeriodBanner =
    Boolean(selectedCourt) &&
    selectedHours.length > 0 &&
    (selectedPeriods.length > 1 || hasHiddenSelectedSlots);

  const crossPeriodTitle = useMemo(() => {
    if (!selectedCourt) return "";
    if (selectedPeriods.length > 1) {
      const names = selectedPeriods.map((p) => p.label);
      const joined =
        names.length === 2
          ? `${names[0]} & ${names[1]}`
          : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
      return `${selectedCourt.name} selected across ${joined}`;
    }
    const onlyPeriod = selectedPeriods[0];
    if (!onlyPeriod) return "";
    const count = selectedHours.length;
    return `${selectedCourt.name} has ${count} ${count === 1 ? "slot" : "slots"} selected in ${onlyPeriod.label}`;
  }, [selectedCourt, selectedPeriods, selectedHours.length]);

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

  function handleSelectDate(dateId: string) {
    setSelectedDateId(dateId);
    setSelectedCourtId(null);
    setSelectedHours([]);
    setGridNotice(null);
  }

  function handleRemoveHour(hour: number) {
    setGridNotice(null);
    setSelectedHours((prev) => {
      const next = prev.filter((h) => h !== hour);
      if (next.length === 0) setSelectedCourtId(null);
      return next;
    });
  }

  function handleClearSelection() {
    setSelectedCourtId(null);
    setSelectedHours([]);
    setGridNotice(null);
  }

  function handleCellClick(courtId: string, hour: number) {
    const row = courtRows.find((r) => r.court.id === courtId);
    if (!row || row.reservedSet.has(hour) || row.pastSet.has(hour)) return;

    if (courtId !== selectedCourtId) {
      if (selectedCourtId && selectedHours.length > 0) {
        const prevCourt = COURTS.find((c) => c.id === selectedCourtId);
        setGridNotice({
          kind: "court-switch",
          title: `Switched from ${prevCourt?.name ?? "Previous court"} to ${row.court.name} — only one court can be booked per reservation.`,
          detailPrefix: "Want to reserve 2 or more courts at the same time?",
        });
      } else {
        setGridNotice(null);
      }
      setSelectedCourtId(courtId);
      setSelectedHours([hour]);
      return;
    }

    if (
      !selectedHours.includes(hour) &&
      selectedHours.length >= MAX_COURT_HOURS
    ) {
      setGridNotice({
        kind: "max-hours",
        title: `Maximum of ${MAX_COURT_HOURS} hours per online reservation reached.`,
        detailPrefix: "Need a longer session or private event?",
      });
      return;
    }

    setGridNotice(null);
    const next = toggleCourtSlot(selectedHours, hour, Array.from(row.reservedSet));
    setSelectedHours(next);
    if (next.length === 0) {
      setSelectedCourtId(null);
    }
  }

  function handleGridKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number,
  ) {
    const maxCol = activePeriod.hours.length - 1;
    let nextRow = rowIdx;
    let nextCol = colIdx;
    if (e.key === "ArrowRight") nextCol = Math.min(maxCol, colIdx + 1);
    else if (e.key === "ArrowLeft") nextCol = Math.max(0, colIdx - 1);
    else if (e.key === "ArrowDown")
      nextRow = Math.min(COURTS.length - 1, rowIdx + 1);
    else if (e.key === "ArrowUp") nextRow = Math.max(0, rowIdx - 1);
    else return;

    e.preventDefault();
    const target = gridRef.current?.querySelector<HTMLButtonElement>(
      `button[data-grid-row="${nextRow}"][data-grid-col="${nextCol}"]`,
    );
    target?.focus();
  }

  const checkoutSelection: CheckoutSelection | null =
    selectionCheck.valid && selectedCourt
      ? {
          kind: "court",
          summaryTitle:
            paddleCount > 0
              ? `${selectedCourt.name} · Indoor + ${paddleCount} ${paddleCount === 1 ? "Paddle" : "Paddles"}`
              : `${selectedCourt.name} · Indoor`,
          summarySchedule: `${selectedDate.label} · ${formatHourRange(selectedHours)}`,
          totalLabel: `Total (${rateSummaryLabel})`,
          reservationTitle:
            paddleCount > 0
              ? `${selectedCourt.name} · Indoor (${selectedHours.length} ${selectedHours.length === 1 ? "Hour" : "Hours"}, ${paddleCount} ${paddleCount === 1 ? "Paddle" : "Paddles"})`
              : `${selectedCourt.name} · Indoor (${selectedHours.length} ${selectedHours.length === 1 ? "Hour" : "Hours"})`,
          scheduleLabel: `${selectedDate.label} · ${formatHourRange(selectedHours)} (Asia/Manila)`,
          totalPhp: pricing.total,
          depositPhp: pricing.deposit,
          venueBalancePhp: pricing.venueBalance,
          dateId: selectedDate.id,
          courtId: selectedCourt.id,
          hours: [...selectedHours].sort((a, b) => a - b),
          paddleCount,
        }
      : null;

  const gridColsClass =
    activePeriod.hours.length === 4
      ? "grid-cols-[96px_repeat(4,minmax(0,1fr))]"
      : "grid-cols-[96px_repeat(6,minmax(0,1fr))]";

  return (
    <div className="bg-light-background relative">
      {/* Compact Editorial Court-Hall Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4 hero-enter">
          <div className="flex flex-col gap-2">
            <h1 className="font-display font-bold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-brand-navy">
              Reserve a Court
            </h1>
            <p className="font-body text-[15px] sm:text-[16px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[54ch]">
              {CLUB_SPECS.surface}.
            </p>
          </div>

          {/* Grounded Rate & Hall Spec Strip */}
          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant max-w-[560px]">
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-on-surface-variant">
                Off-Peak (6 AM – 4 PM)
              </dt>
              <dd className="font-title font-semibold text-[15px] text-brand-navy tabular-nums mt-0.5">
                ₱650 / hr
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-on-surface-variant">
                Prime (4 PM – 10 PM)
              </dt>
              <dd className="font-title font-semibold text-[15px] text-light-primary tabular-nums mt-0.5">
                ₱850 / hr
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-label text-[12px] text-light-on-surface-variant">
                Every Court
              </dt>
              <dd className="font-title font-semibold text-[15px] text-brand-navy mt-0.5">
                X-26 balls free
              </dd>
            </div>
          </dl>
        </div>

        <div
          className="lg:col-span-5 hero-enter"
          style={{ animationDelay: "160ms" }}
        >
          <div className="relative w-full aspect-[16/9] rounded-xl overflow-clip shadow-hero-media bg-pool-tint">
            <SpaceAmbientVideo
              src="/videos/volea-courts.mp4"
              poster={selectedCourt?.image ?? COURTS[0].image}
              ariaLabel={
                selectedCourt
                  ? `Volea's Indoor ${selectedCourt.name} inside the modern pickleball hall`
                  : "Volea's indoor pickleball courts hall"
              }
              priority
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </section>

      {/* Two-Column Workspace */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* 14-Day Live Manila Date Strip */}
          <ScrollReveal>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title font-semibold text-[16px] text-brand-navy">
                  1. Choose a Date
                </h2>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  Next 14 days · Asia/Manila time
                </span>
              </div>

              <div
                className="flex gap-2.5 overflow-x-auto pb-3 -mx-1 px-1"
                role="group"
                aria-label="Available booking dates"
              >
                {bookingDates.map((date) => {
                  const isSelected = selectedDateId === date.id;
                  return (
                    <button
                      key={date.id}
                      type="button"
                      onClick={() => handleSelectDate(date.id)}
                      aria-pressed={isSelected}
                      data-date-id={date.id}
                      className={
                        isSelected
                          ? "min-w-[78px] min-h-[68px] px-3 py-2.5 rounded-md bg-brand-navy text-light-inverse-on-surface shadow-selected-charcoal flex flex-col items-center justify-center gap-0.5 tabular-nums shrink-0 motion-safe:active:scale-[0.98] transition-[transform,background-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                          : "min-w-[78px] min-h-[68px] px-3 py-2.5 rounded-md bg-light-surface border border-light-outline-variant hover:border-brand-navy/40 hover:bg-light-surface-container/60 text-brand-navy flex flex-col items-center justify-center gap-0.5 tabular-nums shrink-0 motion-safe:active:scale-[0.98] transition-[transform,background-color,border-color,color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                      }
                    >
                      <span
                        className={`font-label font-semibold text-[11px] ${
                          isSelected
                            ? "text-light-inverse-primary"
                            : "text-light-on-surface-variant"
                        }`}
                      >
                        {date.isToday ? "TODAY" : date.dayShort}
                      </span>
                      <span
                        className={`font-title font-semibold text-[18px] leading-tight ${
                          isSelected ? "text-white" : "text-brand-navy"
                        }`}
                      >
                        {date.dayNum}
                      </span>
                      <span
                        className={`font-body text-[11px] ${
                          isSelected
                            ? "text-light-surface-container-highest"
                            : "text-light-on-surface-variant"
                        }`}
                      >
                        {date.monthShort}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          {/* Court Availability Matrix Card */}
          <ScrollReveal delayMs={120}>
            <div className="bg-light-surface rounded-xl p-5 sm:p-6 shadow-elevated-card flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-title font-semibold text-[18px] text-brand-navy">
                    2. Pick a Court &amp; Time
                  </h2>
                  <span className="font-body text-[13px] text-light-on-surface-variant">
                    {selectedDate.label} · Tap up to {MAX_COURT_HOURS} open
                    hours on any court (non-consecutive times allowed)
                  </span>
                </div>

                {/* Morning / Afternoon / Evening Filter (Charcoal Selected Control) */}
                <div
                  role="tablist"
                  aria-label="Time of day"
                  className="inline-flex items-center p-1 rounded-full bg-light-surface-container self-start sm:self-auto"
                >
                  {TIME_PERIODS.map((period) => {
                    const isActive = period.id === activePeriod.id;
                    const status = periodStatus[period.id];
                    const selectedInPeriod = selectedCountByPeriod[period.id];
                    const isPeriodEmpty =
                      !loading &&
                      !fetchError &&
                      availability?.dateId === selectedDateId &&
                      status.openCount === 0;
                    return (
                      <button
                        key={period.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={
                          selectedInPeriod > 0
                            ? `${period.label}, ${selectedInPeriod} selected`
                            : isPeriodEmpty
                              ? `${period.label} (${status.allPast ? "closed" : "fully booked"})`
                              : period.label
                        }
                        onClick={() => setSelectedPeriod(period.id)}
                        className={
                          isActive
                            ? "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-brand-navy text-light-inverse-on-surface shadow-selected-charcoal font-label font-semibold text-[13px] transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                            : isPeriodEmpty
                              ? "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-light-on-surface-variant hover:text-brand-navy font-label font-medium text-[13px] transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                              : "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-light-on-surface-variant hover:text-brand-navy font-label font-medium text-[13px] transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        }
                      >
                        <span>{period.label}</span>
                        {selectedInPeriod > 0 && (
                          <span
                            data-testid={`period-count-${period.id}`}
                            className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-sm bg-light-primary text-white font-label font-bold text-[11px] leading-none tabular-nums"
                          >
                            {selectedInPeriod}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {loading ? (
                <div
                  className="flex flex-col gap-3 py-4"
                  role="status"
                  aria-label="Loading court availability"
                >
                  {COURTS.map((c) => (
                    <div
                      key={c.id}
                      className="h-14 rounded-md bg-light-surface-container animate-pulse"
                    />
                  ))}
                </div>
              ) : fetchError ? (
                <div
                  role="alert"
                  className="rounded-md bg-light-error-container text-light-on-error-container p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <span className="font-body text-[14px]">{fetchError}</span>
                    <button
                      type="button"
                      onClick={() => void loadAvailability(selectedDateId, { force: true })}
                      className="min-h-[44px] px-4 rounded-full bg-light-surface text-brand-navy font-label font-semibold text-[13px] volea-btn-surface"
                    >
                    Retry
                  </button>
                </div>
              ) : totalOpenToday === 0 ? (
                <div className="rounded-md bg-light-background border border-light-outline-variant p-6 text-center flex flex-col items-center gap-2">
                  <span className="font-title font-semibold text-[16px] text-brand-navy">
                    No open slots remaining for {selectedDate.label}
                  </span>
                  <p className="font-body text-[13px] text-light-on-surface-variant">
                    All sessions for today have passed or are booked. Select
                    tomorrow to view open courts.
                  </p>
                  {bookingDates[1] && (
                    <button
                      type="button"
                      onClick={() => handleSelectDate(bookingDates[1].id)}
                      className="mt-1 min-h-[44px] px-5 rounded-full bg-brand-navy text-light-inverse-on-surface font-label font-semibold text-[13px] volea-btn-charcoal"
                    >
                      View {bookingDates[1].label} →
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {activePeriodStatus.openCount === 0 && (
                    <div
                      role="status"
                      aria-live="polite"
                      data-testid="period-unavailable-notice"
                      className="rounded-md bg-court-tint border border-court-border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label font-semibold text-[13px] text-brand-navy">
                          {activePeriodStatus.allPast
                            ? `${activePeriod.label} slots have passed for ${selectedDate.label}`
                            : `All ${activePeriod.label.toLowerCase()} courts are booked for ${selectedDate.label}`}
                        </span>
                        <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                          {activePeriodStatus.allPast
                            ? `${activePeriod.rangeLabel} is closed based on current Asia/Manila time.`
                            : `Every court in ${activePeriod.rangeLabel} is already reserved.`}
                        </span>
                      </div>
                      {nextOpenPeriod && (
                        <button
                          type="button"
                          onClick={() => setSelectedPeriod(nextOpenPeriod.id)}
                          className="min-h-[36px] px-3.5 rounded-full bg-light-surface text-light-primary volea-btn-tint hover:bg-court-tint-hover font-label font-semibold text-[12px] transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
                        >
                          View {nextOpenPeriod.label} (
                          {periodStatus[nextOpenPeriod.id].openCount} open) →
                        </button>
                      )}
                    </div>
                  )}

                  {showCrossPeriodBanner && (
                    <div
                      role="status"
                      aria-live="polite"
                      data-testid="cross-period-banner"
                      className="selection-tray-card rounded-btn bg-light-surface overflow-hidden flex flex-col"
                    >
                      <div className="bg-light-surface-container border-b border-light-outline-variant px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-title font-semibold text-[13px] text-brand-navy">
                          {crossPeriodTitle}
                        </span>
                        <button
                          type="button"
                          onClick={handleClearSelection}
                          className="font-label font-semibold text-[12px] text-light-primary hover:text-light-primary-container underline transition-colors"
                        >
                          Clear all
                        </button>
                      </div>
                      <div className="px-4 py-3 flex flex-wrap items-center gap-2 tabular-nums">
                        {selectedHours.map((h) => {
                          const slotPeriod = TIME_PERIODS.find((p) =>
                            p.hours.includes(h),
                          );
                          return (
                            <span
                              key={h}
                              className="inline-flex items-stretch rounded-sm border border-light-outline-variant overflow-hidden bg-light-surface shadow-btn-utility"
                            >
                              {slotPeriod && (
                                <span className="px-2 py-1 bg-brand-navy text-white font-label font-semibold text-[11px] flex items-center">
                                  {slotPeriod.label}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 text-[12px] font-label font-medium text-brand-navy">
                                <span>
                                  {formatHour12(h)}–{formatHour12(h + 1)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveHour(h)}
                                  aria-label={`Remove ${formatHour12(h)} to ${formatHour12(h + 1)}`}
                                  className="w-5 h-5 rounded-sm text-light-on-surface-variant hover:text-brand-navy hover:bg-light-surface-container flex items-center justify-center text-[13px] leading-none transition-colors"
                                >
                                  ×
                                </button>
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {gridNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      data-testid={
                        gridNotice.kind === "court-switch"
                          ? "court-switch-notice"
                          : "max-hours-notice"
                      }
                      className="grid-notice-alert rounded-btn bg-brand-navy text-light-inverse-on-surface px-4 py-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="grid-notice-beacon mt-1.5"
                        />
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title font-semibold text-[14px] leading-snug text-white">
                            {gridNotice.title}
                          </span>
                          <span className="font-body text-[13px] leading-snug text-light-surface-container-highest">
                            {gridNotice.detailPrefix}{" "}
                            <Link
                              href="/contact"
                              className="font-label font-semibold text-light-inverse-primary underline hover:text-white"
                            >
                              Contact reception
                            </Link>
                            .
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGridNotice(null)}
                        aria-label="Dismiss notice"
                        className="min-w-[30px] min-h-[30px] -mr-1 -mt-0.5 rounded-sm text-light-surface-container-highest hover:text-white hover:bg-white/10 flex items-center justify-center font-label text-[16px] leading-none transition-colors shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  <div
                    ref={gridRef}
                    className="overflow-x-auto -mx-1 px-1"
                    role="grid"
                    aria-label={`${activePeriod.label} court availability for ${selectedDate.label}`}
                  >
                  <div className="min-w-[540px] flex flex-col gap-2.5">
                    {/* Column Header Bar */}
                    <div
                      role="row"
                      className={`grid ${gridColsClass} gap-2 items-center px-2 py-2 rounded-md bg-light-background`}
                    >
                      <span
                        role="columnheader"
                        className="font-label font-semibold text-[12px] text-light-on-surface-variant uppercase tracking-[0.04em]"
                      >
                        {activePeriod.label}
                      </span>
                      {activePeriod.hours.map((hour) => {
                        const isPrime = hour >= 16;
                        return (
                          <div
                            key={hour}
                            role="columnheader"
                            className={`flex flex-col items-center text-center tabular-nums py-1 rounded-sm ${
                              isPrime ? "bg-court-tint/80" : ""
                            }`}
                          >
                            <span className="font-label font-semibold text-[12px] text-brand-navy">
                              {formatHour12(hour)}
                            </span>
                            <span
                              className={`font-body text-[11px] ${
                                isPrime
                                  ? "text-light-primary font-semibold"
                                  : "text-light-on-surface-variant"
                              }`}
                            >
                              {isPrime ? "Prime · ₱850" : formatPhp(getHourRate(hour))}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* 4 Court Rows */}
                    {courtRows.map((row, rowIdx) => {
                      const periodOpenCount = activePeriod.hours.filter(
                        (h) => !row.reservedSet.has(h) && !row.pastSet.has(h),
                      ).length;
                      const isRowActive = selectedCourtId === row.court.id;

                      return (
                        <div
                          key={row.court.id}
                          role="row"
                          className={`grid ${gridColsClass} gap-2 items-center px-2 py-1 rounded-md transition-colors duration-state-change ${
                            isRowActive ? "bg-light-background/80" : ""
                          }`}
                        >
                          <div role="rowheader" className="flex flex-col pr-1">
                            <span className="inline-flex items-center font-title font-semibold text-[14px] text-brand-navy">
                              {row.court.name}
                            </span>
                            <span className="font-body text-[11px] text-light-on-surface-variant tabular-nums">
                              {periodOpenCount > 0
                                ? `${periodOpenCount} open`
                                : activePeriodStatus.allPast
                                  ? "Closed"
                                  : "Full"}
                            </span>
                          </div>

                          {activePeriod.hours.map((hour, colIdx) => {
                            const isPast = row.pastSet.has(hour);
                            const isReserved = row.reservedSet.has(hour);
                            const isUnavailable = isPast || isReserved;
                            const isSelected =
                              selectedCourtId === row.court.id &&
                              selectedHours.includes(hour);
                            const rate = getHourRate(hour);

                            return (
                              <button
                                key={hour}
                                type="button"
                                role="gridcell"
                                disabled={isUnavailable}
                                aria-selected={isSelected}
                                aria-label={`${row.court.name}, ${formatHour12(hour)} to ${formatHour12(hour + 1)}, ${isPast ? "closed" : isReserved ? "booked" : `${formatPhp(rate)} open`}`}
                                data-grid-row={rowIdx}
                                data-grid-col={colIdx}
                                data-court-id={row.court.id}
                                data-slot-hour={hour}
                                data-slot-state={
                                  isPast
                                    ? "past"
                                    : isReserved
                                      ? "reserved"
                                      : isSelected
                                        ? "selected"
                                        : "open"
                                }
                                onClick={() =>
                                  handleCellClick(row.court.id, hour)
                                }
                                onKeyDown={(e) =>
                                  handleGridKeyDown(e, rowIdx, colIdx)
                                }
                                className={
                                  isUnavailable
                                    ? "min-h-[48px] px-2 rounded bg-light-surface-container/80 text-light-on-surface-variant text-[12px] font-label cursor-not-allowed flex items-center justify-center"
                                    : isSelected
                                      ? "min-h-[48px] px-2 rounded bg-light-primary border border-light-primary-container text-light-on-primary shadow-btn-primary-sm text-[12px] font-label font-semibold flex items-center justify-center gap-1 motion-safe:active:scale-[0.98] transition-[transform,background-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1"
                                      : "min-h-[48px] px-2 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:bg-court-tint text-brand-navy text-[12px] font-label font-medium flex items-center justify-center motion-safe:active:scale-[0.98] transition-[transform,background-color,border-color] duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-1"
                                }
                              >
                                {isPast ? (
                                  <span>Closed</span>
                                ) : isReserved ? (
                                  <span>Booked</span>
                                ) : isSelected ? (
                                  <span className="slot-check-enter">
                                    ✓ Picked
                                  </span>
                                ) : (
                                  <span>Open</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
                </div>
              )}

              {/* Compact Visual Legend & Clinics Link */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant text-[12px] font-body text-light-on-surface-variant">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm bg-light-surface border border-light-outline-variant"
                      aria-hidden="true"
                    />
                    Open
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm bg-light-primary"
                      aria-hidden="true"
                    />
                    Picked
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm bg-light-surface-container"
                      aria-hidden="true"
                    />
                    Booked
                  </span>
                </div>
                <Link
                  href="/contact#faq"
                  className="inline-flex items-center gap-1 font-label font-medium text-brand-navy hover:text-light-primary transition-colors"
                >
                  <span>Beginner clinics &amp; paddle rentals</span>
                  <span aria-hidden="true" className="link-arrow">→</span>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* RIGHT (4 cols, sticky): Match Slip Booking Summary */}
        <aside
          aria-label="Your Booking Summary"
          className="lg:col-span-4 lg:sticky lg:top-24"
        >
          <ScrollReveal delayMs={120}>
            <div className="rounded-xl bg-light-surface shadow-elevated-card overflow-hidden">
              {/* High-Contrast Charcoal Ticket Cap */}
              <div className="bg-brand-navy text-light-inverse-on-surface px-5 py-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label font-semibold text-[11px] uppercase tracking-[0.08em] text-light-inverse-primary">
                    Booking summary
                  </span>
                  {selectedHours.length > 0 && (
                    <span
                      data-testid="summary-hours-badge"
                      className="px-3 py-1 rounded-sm bg-white/15 border border-white/20 font-title font-semibold text-[14px] leading-none text-white tabular-nums shrink-0"
                    >
                      {selectedHours.length}{" "}
                      {selectedHours.length === 1 ? "hr" : "hrs"}
                    </span>
                  )}
                </div>
                <h2 className="font-display font-semibold text-[21px] leading-snug text-white">
                  {selectedCourt
                    ? `${selectedCourt.name} · Indoor`
                    : "No court selected yet"}
                </h2>
                <span className="font-body text-[13px] text-light-surface-container-highest tabular-nums">
                  {selectedCourt && selectedHours.length > 0
                    ? `${selectedDate.label} · ${formatHourRange(selectedHours)}`
                    : `${selectedDate.label} · Pick a court & time to begin`}
                </span>
              </div>

              {/* Ticket Body */}
              <div className="p-5 flex flex-col gap-4">
                {/* Equipment Rentals & Included Balls */}
                <div className="rounded-md bg-light-surface-container/60 p-3.5 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label font-semibold text-[13px] text-brand-navy">
                        Paddle Rental
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                        Carbon-face · {formatPhp(PADDLE_RENTAL_PHP)} / paddle
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease paddle rentals"
                        disabled={paddleCount <= 0}
                        onClick={() =>
                          setPaddleCount((c) => Math.max(0, c - 1))
                        }
                        className="w-9 h-9 rounded-full bg-light-surface text-brand-navy font-label font-semibold text-[15px] volea-btn-surface hover:border-brand-navy disabled:border disabled:border-light-outline-variant disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      >
                        −
                      </button>
                      <span
                        data-testid="paddle-count"
                        className="w-6 text-center font-title font-semibold text-[14px] text-brand-navy tabular-nums"
                      >
                        {paddleCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase paddle rentals"
                        disabled={paddleCount >= MAX_PADDLE_RENTALS}
                        onClick={() =>
                          setPaddleCount((c) =>
                            Math.min(MAX_PADDLE_RENTALS, c + 1),
                          )
                        }
                        className="w-9 h-9 rounded-full bg-light-surface text-brand-navy font-label font-semibold text-[15px] volea-btn-surface hover:border-brand-navy disabled:border disabled:border-light-outline-variant disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-brand-navy/[0.08]">
                    <div className="flex flex-col">
                      <span className="font-label font-semibold text-[13px] text-brand-navy">
                        Indoor Balls (Franklin X-26)
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        Provided at reception for every court
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-surface border border-light-outline-variant text-brand-navy font-label font-semibold text-[11px] shrink-0">
                      Included Free
                    </span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="flex flex-col gap-1.5 font-body text-[14px] text-light-on-surface-variant tabular-nums">
                  <div className="flex items-center justify-between">
                    <span>{rateSummaryLabel}</span>
                    <span className="font-title font-medium text-[14px] text-brand-navy">
                      {formatPhp(courtSubtotal)}
                    </span>
                  </div>
                  {paddleCount > 0 && (
                    <div className="flex items-center justify-between">
                      <span>
                        Paddle rental ({paddleCount} ×{" "}
                        {formatPhp(PADDLE_RENTAL_PHP)})
                      </span>
                      <span className="font-title font-medium text-[14px] text-brand-navy">
                        {formatPhp(paddleSubtotal)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1.5 border-t border-brand-navy/[0.06]">
                    <span className="font-label font-semibold text-brand-navy">
                      Total
                    </span>
                    <span className="font-title font-semibold text-[15px] text-brand-navy">
                      {formatPhp(pricing.total)}
                    </span>
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-brand-navy/10" />

                {/* Deposit Split */}
                <div className="flex flex-col gap-1.5 tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="font-label font-semibold text-[14px] text-light-primary">
                      Reservation deposit (40%)
                    </span>
                    <span className="font-title font-semibold text-[18px] text-light-primary">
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

                {/* Single Primary Terracotta CTA */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={!selectionCheck.valid}
                    onClick={() => {
                      setDrawerLoaded(true);
                      setDrawerOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[15px] volea-btn-primary hover:bg-light-primary-container cta-pill-motion disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
                  >
                    <span>
                      {selectionCheck.valid
                        ? `Reserve Court (${formatPhp(pricing.deposit)} deposit) →`
                        : "Select at least 1 hour"}
                    </span>
                  </button>
                  <p className="text-center font-body text-[12px] text-light-on-surface-variant leading-[1.45]">
                    Concept demo · 10-min slot hold · Booking 2+ courts?{" "}
                    <Link
                      href="/contact"
                      className="text-brand-navy hover:text-light-primary underline font-label font-medium"
                    >
                      Contact reception
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </aside>
      </section>

      {/* Sticky Mobile Bottom Bar */}
      <div className="lg:hidden sticky bottom-0 z-30 bg-light-surface/95 backdrop-blur-md border-t border-light-outline-variant px-4 py-3 shadow-elevated-card">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex flex-col tabular-nums min-w-0">
            <span className="font-label text-[11px] text-light-on-surface-variant truncate">
              {selectedCourt && selectedHours.length > 0
                ? `${selectedCourt.name} · ${formatHourRange(selectedHours)}`
                : "Select open slot(s)"}
            </span>
            <span className="font-title font-semibold text-[16px] text-brand-navy">
              {selectedHours.length > 0
                ? `${formatPhp(pricing.total)} (${formatPhp(pricing.deposit)} deposit)`
                : "₱0"}
            </span>
          </div>
          <button
            type="button"
            disabled={!selectionCheck.valid}
            onClick={() => {
              setDrawerLoaded(true);
              setDrawerOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] volea-btn-primary hover:bg-light-primary-container disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed shrink-0 whitespace-nowrap"
          >
            Reserve →
          </button>
        </div>
      </div>

      {drawerLoaded ? (
        <CheckoutDrawer
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            availabilityCacheRef.current.delete(selectedDateId);
            setStorageVersion((v) => v + 1);
          }}
          selection={checkoutSelection}
        />
      ) : null}
    </div>
  );
}
