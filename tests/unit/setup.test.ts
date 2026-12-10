import { describe, expect, it } from "vitest";
import { NAV_LINKS } from "@/components/Navbar";

describe("Phase 0 navigation setup", () => {
  it("exposes the 5 public Volea navbar routes in exact order", () => {
    expect(NAV_LINKS).toEqual([
      { href: "/", label: "Home" },
      { href: "/pickleball", label: "Pickleball" },
      { href: "/wellness", label: "Wellness" },
      { href: "/cafe", label: "Cafe" },
      { href: "/contact", label: "Contact" },
    ]);
  });
});
