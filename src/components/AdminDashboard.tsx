"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  type BookingRecord,
  COURT_HOURS,
  COURTS,
  formatPhp,
  getBookingDates,
  getReservedCourtHours,
  getStoredBookings,
  getWaitlistEntries,
  resetBookingStorage,
  SEEDED_RECEIPTS,
  type WaitlistEntry,
} from "@/data/sample-data";

export function AdminDashboard() {
  const today = useMemo(() => getBookingDates(1)[0], []);
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    Object.values(SEEDED_RECEIPTS),
  );
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const stored = getStoredBookings();
    setBookings([...stored.slice().reverse(), ...Object.values(SEEDED_RECEIPTS)]);
    setWaitlist(getWaitlistEntries());
  }, [version]);

  const courtStats = useMemo(() => {
    void version;
    return COURTS.map((court) => {
      const reserved = getReservedCourtHours(court.id, today.id);
      const pct = Math.round((reserved.length / COURT_HOURS.length) * 100);
      return { court, bookedHours: reserved.length, totalHours: COURT_HOURS.length, pct };
    });
  }, [today.id, version]);

  const avgOccupancy = Math.round(
    courtStats.reduce((sum, s) => sum + s.pct, 0) / courtStats.length,
  );

  function handleReset() {
    resetBookingStorage();
    setVersion((v) => v + 1);
  }

  return (
    <div className="bg-light-background py-10">
      <section className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 hero-enter">
          <div className="flex flex-col gap-2">
            <span className="font-label font-semibold text-[13px] uppercase tracking-[0.06em] text-light-primary">
              Demo Front Desk View · {today.label} (Asia/Manila)
            </span>
            <h1 className="font-display font-bold text-[34px] sm:text-[44px] leading-[1.06] tracking-[-0.03em] text-brand-navy">
              Club Occupancy &amp; Bookings
            </h1>
            <p className="font-body text-[15px] text-light-on-surface-variant max-w-[60ch]">
              Read-only concept dashboard showing deterministic court occupancy
              for today alongside bookings saved in your browser.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 rounded-full bg-light-surface border border-light-outline-variant text-brand-navy font-label font-semibold text-[13px] hover:bg-light-surface-container-high"
            >
              Reset Local Demo Data
            </button>
            <Link
              href="/pickleball"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container"
            >
              + New Booking
            </Link>
          </div>
        </div>

        {/* Occupancy Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-brand-navy text-light-on-primary rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-2">
            <span className="font-label text-[12px] uppercase tracking-[0.05em] text-light-inverse-primary">
              Hall Average
            </span>
            <span className="font-display font-bold text-[34px] tabular-nums">
              {avgOccupancy}%
            </span>
            <span className="font-body text-[12px] text-white/75">
              Across 4 indoor courts
            </span>
          </div>

          {courtStats.map((stat) => (
            <div
              key={stat.court.id}
              className="bg-light-surface rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  {stat.court.name}
                </span>
                <span className="font-label font-semibold text-[13px] text-light-primary tabular-nums">
                  {stat.pct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary"
                  style={{ width: `${stat.pct}%` }}
                />
              </div>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {stat.bookedHours} of {stat.totalHours} hrs booked
              </span>
            </div>
          ))}
        </div>

        {/* Bookings Table */}
        <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title font-semibold text-[18px] text-brand-navy">
              Recent Demo Bookings ({bookings.length})
            </h2>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Seeded + localStorage overlay
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant font-label text-[12px] text-light-on-surface-variant">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Guest</th>
                  <th className="py-2.5 pr-4">Reservation</th>
                  <th className="py-2.5 pr-4">Schedule</th>
                  <th className="py-2.5 pr-4">Deposit</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy/[0.06] font-body text-[13px] text-brand-navy tabular-nums">
                {bookings.map((b) => (
                  <tr key={b.code}>
                    <td className="py-3 pr-4 font-label font-semibold">
                      <Link
                        href={`/receipt/${b.code}`}
                        className="text-light-primary hover:underline"
                      >
                        {b.code}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{b.guestName}</td>
                    <td className="py-3 pr-4">{b.reservationTitle}</td>
                    <td className="py-3 pr-4 text-light-on-surface-variant">
                      {b.scheduleLabel}
                    </td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatPhp(b.depositPhp)}
                    </td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-court-tint text-light-primary font-label text-[11px] whitespace-nowrap">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Waitlist Entries */}
        {waitlist.length > 0 && (
          <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-3">
            <h2 className="font-title font-semibold text-[18px] text-brand-navy">
              Class Waitlist Signups ({waitlist.length})
            </h2>
            <ul className="divide-y divide-brand-navy/[0.06] font-body text-[13px] text-brand-navy">
              {waitlist.map((w, i) => (
                <li
                  key={`${w.classId}-${w.dateId}-${i}`}
                  className="py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <span>
                    <strong>{w.classId}</strong> · {w.dateId}
                  </span>
                  <span className="text-light-on-surface-variant">{w.email}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
