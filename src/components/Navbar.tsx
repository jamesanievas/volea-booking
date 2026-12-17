"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClubAssistant } from "./ClubAssistant";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/pickleball", label: "Pickleball" },
  { href: "/wellness", label: "Wellness" },
  { href: "/cafe", label: "Cafe" },
  { href: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full py-5 bg-transparent">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 bg-light-background/85 backdrop-blur-md border-b border-brand-navy/[0.08] transition-opacity duration-[610ms] ease-surface-enter ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-y-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Link
          href="/"
          className="volea-brand-link justify-self-start flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
        >
          <span className="volea-brand-mark relative flex items-center justify-center shrink-0">
            <span aria-hidden="true" className="volea-brand-aura" />
            <img
              src="/images/volea-logo.png"
              alt="Volea logo"
              className="volea-brand-logo relative z-10 h-[36px] w-auto object-contain"
            />
          </span>
          <span className="volea-brand-wordmark relative font-display font-bold text-[24px] leading-none tracking-[-0.02em] text-brand-navy">
            Volea
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="volea-nav order-3 w-full justify-center md:order-none md:w-auto md:justify-self-center flex items-center gap-1 sm:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "volea-nav-link relative inline-flex items-center px-2.5 sm:px-3 py-1.5 font-label font-semibold text-[16.5px] text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-full"
                    : "volea-nav-link relative inline-flex items-center px-2.5 sm:px-3 py-1.5 font-label font-medium text-[16.5px] text-light-on-surface-variant hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-full"
                }
              >
                <span aria-hidden="true" className="volea-nav-pill" />
                <span className="volea-nav-label-wrap relative z-10 inline-grid overflow-hidden">
                  <span className="volea-nav-label-rest col-start-1 row-start-1">
                    {link.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="volea-nav-label-hover col-start-1 row-start-1 font-semibold text-light-primary"
                  >
                    {link.label}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <ClubAssistant />
      </div>
    </header>
  );
}
