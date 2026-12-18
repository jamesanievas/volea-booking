"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "./Navbar";

export function Footer() {
  const pathname = usePathname();

  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/volea-logo.svg"
              alt="Volea logo"
              className="h-7 w-auto object-contain"
            />
            <span className="font-body text-body-sm text-light-on-surface-variant">
              © 2026 Volea Sports &amp; Wellness Club · Tanay, Rizal, Philippines
            </span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-5">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    isActive
                      ? "inline-flex items-center min-h-[28px] py-1 font-label text-label-md text-brand-navy"
                      : "inline-flex items-center min-h-[28px] py-1 font-label text-label-md text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change ease-state-change"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              className={
                pathname === "/admin"
                  ? "inline-flex items-center min-h-[28px] py-1 font-label text-label-md text-brand-navy"
                  : "inline-flex items-center min-h-[28px] py-1 font-label text-label-md text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change ease-state-change"
              }
            >
              Demo Admin
            </Link>
          </nav>
        </div>

        <div className="pt-3 border-t border-brand-navy/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] font-body text-light-on-surface-variant">
          <span>
            Concept project — no real bookings or payments. Built as a
            portfolio demo.
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/contact#faq"
              className="inline-flex items-center min-h-[28px] py-1 hover:text-brand-navy"
            >
              FAQ &amp; Weather Policy
            </Link>
            <Link
              href="/contact#policies"
              className="inline-flex items-center min-h-[28px] py-1 hover:text-brand-navy"
            >
              Terms &amp; Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
