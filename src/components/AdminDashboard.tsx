"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  BookingDetailDrawer,
  getStatusBadgeClass,
} from "@/components/BookingDetailDrawer";
import { LockIcon, SearchIcon } from "@/components/Icons";
import {
  ADMIN_SESSION_KEY,
  appendBookingMessage,
  type BookingMessage,
  type BookingRecord,
  type BookingStatus,
  calculateRevenueSummary,
  COURT_HOURS,
  COURTS,
  DEMO_ADMIN_PASSCODE,
  formatPhp,
  getAllBookings,
  getBookingDates,
  getBookingMessages,
  getReservedCourtHours,
  getUnreadMessageCount,
  getWaitlistEntries,
  markBookingMessagesRead,
  resetBookingStorage,
  SEEDED_RECEIPTS,
  updateBookingStatus,
  type WaitlistEntry,
} from "@/data/sample-data";

type StatusFilter = "all" | BookingStatus | "unread";

export function AdminDashboard() {
  const today = useMemo(() => getBookingDates(1)[0], []);

  const [authed, setAuthed] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    Object.values(SEEDED_RECEIPTS),
  );
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [version, setVersion] = useState(0);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<BookingMessage[]>([]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
        setAuthed(true);
      }
    } catch {
      // Ignore sessionStorage restriction
    }
  }, []);

  useEffect(() => {
    setBookings(getAllBookings());
    setWaitlist(getWaitlistEntries());
    if (selectedCode) {
      setActiveMessages(getBookingMessages(selectedCode));
    }
  }, [version, selectedCode]);

  useEffect(() => {
    const onStorage = () => setVersion((v) => v + 1);
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const revenue = useMemo(() => calculateRevenueSummary(bookings), [bookings]);
  const totalUnread = useMemo(() => {
    void version;
    return getUnreadMessageCount();
  }, [version]);

  const courtStats = useMemo(() => {
    void version;
    return COURTS.map((court) => {
      const reserved = getReservedCourtHours(court.id, today.id);
      const pct = Math.round((reserved.length / COURT_HOURS.length) * 100);
      return {
        court,
        bookedHours: reserved.length,
        totalHours: COURT_HOURS.length,
        pct,
      };
    });
  }, [today.id, version]);

  const avgOccupancy = Math.round(
    courtStats.reduce((sum, s) => sum + s.pct, 0) / courtStats.length,
  );

  const filteredBookings = useMemo(() => {
    void version;
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter === "unread") {
        if (getUnreadMessageCount(b.code) === 0) return false;
      } else if (statusFilter !== "all" && b.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        b.code.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q) ||
        b.paymentRef.toLowerCase().includes(q) ||
        b.reservationTitle.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, searchQuery, version]);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.code === selectedCode) ?? null,
    [bookings, selectedCode],
  );

  function grantDemoSession() {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Ignore sessionStorage restriction
    }
    setAuthed(true);
    setAuthError(null);
    setPasscodeInput("");
  }

  function handleSignIn(e: FormEvent) {
    e.preventDefault();
    if (passcodeInput.trim().toUpperCase() === DEMO_ADMIN_PASSCODE) {
      grantDemoSession();
      return;
    }
    setAuthError(`Invalid passcode. Use demo code ${DEMO_ADMIN_PASSCODE}.`);
  }

  function handleSignOut() {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore sessionStorage restriction
    }
    setSelectedCode(null);
    setAuthed(false);
  }

  function handleOpenBooking(code: string) {
    markBookingMessagesRead(code);
    setSelectedCode(code);
    setActiveMessages(getBookingMessages(code));
    setVersion((v) => v + 1);
  }

  function handleStatusChange(
    code: string,
    nextStatus: BookingStatus,
    note?: string,
  ) {
    const res = updateBookingStatus(code, nextStatus, note);
    if (res.ok) {
      setVersion((v) => v + 1);
    }
    return res;
  }

  function handleSendMessage(code: string, text: string) {
    appendBookingMessage(code, "staff", text, "Volea Front Desk");
    setVersion((v) => v + 1);
  }

  function handleReset() {
    resetBookingStorage();
    setSelectedCode(null);
    setVersion((v) => v + 1);
  }

  if (!authed) {
    return (
      <div className="bg-light-background py-14 px-4 sm:px-8 flex items-center justify-center">
        <section className="w-full max-w-md bg-light-surface rounded-xl p-7 sm:p-8 shadow-elevated-card flex flex-col gap-5 hero-enter">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-court-tint border border-court-border text-light-primary flex items-center justify-center">
              <LockIcon className="w-4 h-4" />
            </span>
            <div className="flex flex-col">
              <span className="font-label font-semibold text-[12px] uppercase tracking-[0.06em] text-light-primary">
                Front Desk Only
              </span>
              <h1 className="font-display font-bold text-[26px] leading-tight text-brand-navy">
                Staff Admin Sign In
              </h1>
            </div>
          </div>

          <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
            40% QRPh deposits verify automatically via webhook—no manual
            screenshot checking. Sign in to check guests in, collect 60% venue
            balances, and reply to booking threads.
          </p>

          <form onSubmit={handleSignIn} className="flex flex-col gap-3">
            <label
              htmlFor="admin-passcode"
              className="font-label font-semibold text-[13px] text-brand-navy"
            >
              Staff Passcode
            </label>
            <input
              id="admin-passcode"
              type="password"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder={`Enter demo code (${DEMO_ADMIN_PASSCODE})`}
              className="min-h-[44px] px-4 rounded-btn border border-light-outline-variant bg-light-background text-brand-navy font-body text-[14px] tabular-nums focus:outline-none focus:border-light-primary"
            />
            {authError && (
              <p
                role="alert"
                className="font-body text-[12px] text-light-error"
              >
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-full bg-brand-navy text-light-on-primary font-label font-semibold text-[14px] hover:opacity-90 transition-opacity"
            >
              Sign In to Front Desk
            </button>
          </form>

          <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2.5">
            <p className="font-body text-[12px] text-light-on-surface-variant">
              <strong>Portfolio Demo Mode:</strong> Passcode is{" "}
              <code className="px-1.5 py-0.5 rounded bg-light-surface-container font-mono text-brand-navy">
                {DEMO_ADMIN_PASSCODE}
              </code>{" "}
              (Phase 2 swaps this for per-staff Supabase Auth).
            </p>
            <button
              type="button"
              onClick={grantDemoSession}
              className="min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-cta hover:bg-light-primary-container transition-colors"
            >
              Enter Demo Front Desk →
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-light-background py-10">
      <section className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 hero-enter">
          <div className="flex flex-col gap-2">
            <span className="font-label font-semibold text-[13px] uppercase tracking-[0.06em] text-light-primary">
              Front Desk Operations · {today.label} (Asia/Manila)
            </span>
            <h1 className="font-display font-bold text-[34px] sm:text-[44px] leading-[1.06] tracking-[-0.03em] text-brand-navy">
              Club Occupancy &amp; Bookings
            </h1>
            <p className="font-body text-[15px] text-light-on-surface-variant max-w-[64ch]">
              40% QRPh deposits auto-confirm via gateway webhook. Use this
              dashboard for front-desk check-ins, 60% venue balance tracking,
              cancellations, and guest threads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 rounded-full bg-light-surface border border-light-outline-variant text-brand-navy font-label font-semibold text-[13px] hover:bg-light-surface-container-high"
            >
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] px-4 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[13px] hover:bg-light-surface-container-high"
            >
              Sign Out
            </button>
            <Link
              href="/pickleball"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[13px] shadow-btn-primary-cta hover:bg-light-primary-container"
            >
              + New Booking
            </Link>
          </div>
        </div>

        {/* Money Reconciliation Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-1.5">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.05em] text-light-primary">
              Auto-Verified Deposits (40%)
            </span>
            <span className="font-display font-bold text-[30px] text-brand-navy tabular-nums">
              {formatPhp(revenue.verifiedDepositPhp)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              {revenue.confirmedCount + revenue.completedCount} confirmed via
              QRPh webhook
            </span>
          </div>

          <div className="bg-light-surface rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-1.5">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.05em] text-light-on-surface-variant">
              Expected at Venue (60%)
            </span>
            <span className="font-display font-bold text-[30px] text-brand-navy tabular-nums">
              {formatPhp(revenue.pendingVenueBalancePhp)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              {revenue.confirmedCount} upcoming arrival
              {revenue.confirmedCount === 1 ? "" : "s"}
            </span>
          </div>

          <div className="bg-light-surface rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-1.5">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.05em] text-light-on-surface-variant">
              Collected at Venue (60%)
            </span>
            <span className="font-display font-bold text-[30px] text-brand-navy tabular-nums">
              {formatPhp(revenue.venueCollectedPhp)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              {revenue.completedCount} checked in &amp; paid in full
            </span>
          </div>

          <div className="bg-brand-navy text-light-on-primary rounded-xl p-5 shadow-elevated-card flex flex-col justify-between gap-1.5">
            <span className="font-label font-semibold text-[12px] uppercase tracking-[0.05em] text-light-inverse-primary">
              Total Collected
            </span>
            <span className="font-display font-bold text-[30px] tabular-nums">
              {formatPhp(revenue.totalCollectedPhp)}
            </span>
            <span className="font-body text-[12px] text-white/75 tabular-nums">
              Deposits + venue balances ({revenue.cancelledCount} cancelled)
            </span>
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

        {/* Bookings Queue */}
        <div className="bg-light-surface rounded-xl p-6 shadow-elevated-card flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-title font-semibold text-[18px] text-brand-navy">
                Bookings Queue ({filteredBookings.length})
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Click any booking to inspect proof, update payment status, or
                message the guest.
              </p>
            </div>

            <div className="relative min-w-[240px] flex-1 max-w-xs">
              <SearchIcon className="w-4 h-4 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, guest, or ref #..."
                aria-label="Search bookings"
                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-full border border-light-outline-variant bg-light-background text-brand-navy font-body text-[13px] focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `All (${bookings.length})` },
                {
                  id: "Confirmed (40% Paid)",
                  label: `Confirmed (${revenue.confirmedCount})`,
                },
                {
                  id: "Completed (100% Paid)",
                  label: `Completed (${revenue.completedCount})`,
                },
                {
                  id: "Cancelled / Refunded",
                  label: `Cancelled (${revenue.cancelledCount})`,
                },
                { id: "unread", label: `Unread Chat (${totalUnread})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[36px] px-3.5 rounded-full font-label font-semibold text-[12px] transition-colors ${
                    active
                      ? "bg-brand-navy text-light-on-primary"
                      : "bg-light-surface-container text-brand-navy hover:bg-light-surface-container-high"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant font-label text-[12px] text-light-on-surface-variant">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Guest</th>
                  <th className="py-2.5 pr-4">Reservation</th>
                  <th className="py-2.5 pr-4">Schedule</th>
                  <th className="py-2.5 pr-4">40% / 60%</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy/[0.06] font-body text-[13px] text-brand-navy tabular-nums">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-light-on-surface-variant"
                    >
                      No bookings match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => {
                    const unread = getUnreadMessageCount(b.code);
                    return (
                      <tr
                        key={b.code}
                        className="hover:bg-light-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 pr-4 font-label font-semibold">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenBooking(b.code)}
                              className="text-light-primary hover:underline"
                            >
                              {b.code}
                            </button>
                            {unread > 0 && (
                              <span
                                className="px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] font-semibold"
                                aria-label={`${unread} unread messages`}
                              >
                                {unread} new
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-col">
                            <span className="font-medium">{b.guestName}</span>
                            <span className="text-[11px] text-light-outline">
                              {b.paymentMethod} · {b.paymentRef}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4">{b.reservationTitle}</td>
                        <td className="py-3 pr-4 text-light-on-surface-variant">
                          {b.scheduleLabel}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-semibold">
                            {formatPhp(b.depositPhp)}
                          </span>
                          <span className="text-light-outline">
                            {" "}
                            / {formatPhp(b.venueBalancePhp)}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label font-semibold text-[11px] whitespace-nowrap ${getStatusBadgeClass(b.status)}`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenBooking(b.code)}
                            className="min-h-[34px] px-3.5 rounded-full bg-light-surface-container hover:bg-light-surface-container-high text-brand-navy font-label font-semibold text-[12px]"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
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
                  <span className="text-light-on-surface-variant">
                    {w.email}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <BookingDetailDrawer
        booking={selectedBooking}
        messages={activeMessages}
        onClose={() => setSelectedCode(null)}
        onStatusChange={handleStatusChange}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}
