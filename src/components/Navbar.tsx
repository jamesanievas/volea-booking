"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/pickleball", label: "Pickleball" },
  { href: "/wellness", label: "Wellness" },
  { href: "/cafe", label: "Cafe" },
  { href: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="w-full py-5 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-y-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Link
          href="/"
          className="justify-self-start flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
        >
          <img
            src="/images/volea-logo.jpeg"
            alt="Volea logo"
            className="mix-blend-multiply h-[28px] w-auto object-contain"
          />
          <span className="font-display font-bold text-[18px] leading-none tracking-[-0.02em] text-brand-navy">
            Volea
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="order-3 w-full justify-center md:order-none md:w-auto md:justify-self-center flex items-center gap-5 sm:gap-[28px]"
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
                    ? "font-label font-semibold text-[14px] text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
                    : "font-label font-medium text-[14px] text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/pickleball"
          className="justify-self-end inline-flex items-center justify-center h-[36px] px-4 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[14px] shadow-btn-primary-sm hover:bg-light-primary-container hover:-translate-y-px active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change ease-state-change whitespace-nowrap"
        >
          Book a Court
        </Link>
      </div>
    </header>
  );
}
