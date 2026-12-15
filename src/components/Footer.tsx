"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "./Navbar";

export function Footer() {
  const pathname = usePathname();

  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/images/volea-logo.png"
            alt="Volea logo"
            className="h-7 w-auto object-contain"
          />
          <span className="font-body text-body-sm text-light-on-surface-variant">
            © 2026 Volea Sports &amp; Wellness Club · Tanay, Rizal, Philippines
          </span>
        </div>

        <nav aria-label="Footer" className="flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? "font-label text-label-md text-brand-navy"
                    : "font-label text-label-md text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change ease-state-change"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
