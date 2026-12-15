import type { Metadata } from "next";
import Link from "next/link";
import { HeroPhotoReel } from "@/components/HeroPhotoReel";
import { HeroShowcaseVideo } from "@/components/HeroShowcaseVideo";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CLUB_CONTACT } from "@/data/sample-data";

export const metadata: Metadata = {
  title: {
    absolute: "Volea | Indoor Pickleball, Wellness & Cafe",
  },
  description:
    "Experience Volea Sports & Wellness Club in Tanay, Rizal—championship indoor pickleball courts, a sunlit wellness studio, and a courtside specialty cafe.",
};

export default function HomePage() {
  return (
    <>
      {/* Split Hero: 5-col Left Copy + 7-col Right 16:10 Indoor Hall */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-5 relative flex flex-col gap-6 hero-enter">
          <h1 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.03em] text-brand-navy text-balance">
            Indoor pickleball, studio wellness &amp; a courtside cafe.
          </h1>

          <p className="font-body text-[17px] font-normal leading-[1.55] text-light-on-surface-variant max-w-[46ch] text-pretty">
            An architectural sanctuary for movement and community in Tanay,
            Rizal. Play on climate-controlled indoor hardcourts, restore in our
            sunlit Reformer Pilates studio, and gather over specialty espresso
            and ceremonial matcha.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href="/pickleball"
              className="inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-full bg-light-primary text-light-on-primary font-label font-semibold text-[15px] shadow-btn-primary-cta hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span>Book a Court</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/wellness"
              className="inline-flex items-center justify-center h-[46px] px-6 rounded-full bg-light-surface-container text-brand-navy font-label font-semibold text-[15px] hover:bg-light-surface-container-high active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,color] duration-state-change ease-state-change whitespace-nowrap"
            >
              <span>Explore Wellness</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-5 pt-6 border-t border-brand-navy/[0.08]">
            <div className="flex flex-col gap-1">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                4 Indoor Courts
              </span>
              <span className="font-body text-[13px] text-light-on-surface-variant">
                Climate-Controlled Hall
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                Wellness Studio
              </span>
              <span className="font-body text-[13px] text-light-on-surface-variant">
                Pilates &amp; Private Coaching
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-title font-semibold text-[15px] text-brand-navy">
                Club Cafe
              </span>
              <span className="font-body text-[13px] text-light-on-surface-variant">
                Specialty Coffee &amp; Matcha
              </span>
            </div>
          </div>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-[13px] text-light-on-surface-variant tabular-nums">
            <span
              className="material-symbols-outlined text-[16px] text-light-primary"
              aria-hidden="true"
            >
              schedule
            </span>
            <span>Open daily: Courts &amp; Studio 6:00 AM – 10:00 PM</span>
            <span aria-hidden="true">·</span>
            <span>Cafe 6:30 AM – 9:30 PM</span>
            <span aria-hidden="true">·</span>
            <span>Tanay, Rizal</span>
          </p>
        </div>

        <div
          className="lg:col-span-7 hero-enter"
          style={{ animationDelay: "60ms" }}
        >
          <HeroPhotoReel />
        </div>
      </section>

      {/* Dedicated Walkthrough Video Band */}
      <section className="bg-light-surface-container border-y border-brand-navy/[0.06] py-16 sm:py-20">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-10">
            <div className="flex flex-col items-center text-center gap-3 max-w-2xl mx-auto">
              <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
                Inside Volea
              </span>
              <h2 className="font-display font-bold text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] text-brand-navy text-balance">
                A closer look at our spaces and guest experience
              </h2>
              <p className="font-body text-[16px] sm:text-[17px] font-normal leading-[1.55] text-light-on-surface-variant text-pretty">
                Step inside our terracotta-and-slate pickleball hall, sunlit
                Reformer Pilates studio, and travertine courtside cafe—designed
                for effortless arrival and unhurried time on and off the court.
              </p>
            </div>

            <div className="max-w-5xl w-full mx-auto">
              <HeroShowcaseVideo />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Three Spaces */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-16 sm:pt-20 pb-20 flex flex-col gap-10">
        <div className="flex flex-col items-center text-center gap-2">
          <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-primary">
            Our Spaces
          </span>
          <h2 className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-brand-navy">
            Thoughtfully crafted under one indoor roof
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <ScrollReveal delayMs={0} className="h-full">
            <article className="group h-full bg-light-surface rounded-xl overflow-hidden shadow-elevated-card flex flex-col justify-between">
              <div className="flex flex-col">
                <div className="w-full aspect-[16/10] overflow-hidden bg-court-tint">
                  <img
                    src="/images/volea_indoor_pickleball_courts.jpeg"
                    alt="Volea's indoor 4-court pickleball hall with terracotta-and-slate hardcourts"
                    className="w-full h-full object-cover card-media-zoom"
                  />
                </div>
                <div className="px-6 pt-5 flex flex-col gap-2">
                  <h3 className="font-title font-semibold text-[20px] tracking-[-0.01em] text-brand-navy">
                    Pickleball Courts
                  </h3>
                  <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant">
                    Four tournament-grade indoor hardcourts finished in warm
                    terracotta and slate, paired with glare-free acoustic
                    lighting for all-weather play.
                  </p>
                </div>
              </div>
              <div className="px-6 pt-5 pb-6 flex flex-col gap-2.5">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  Climate-Controlled Hall
                </span>
                <Link
                  href="/pickleball"
                  className="inline-flex items-center gap-1.5 font-label font-semibold text-[14px] text-light-primary hover:underline w-fit"
                >
                  <span>Reserve a Court</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={60} className="h-full">
            <article className="group h-full bg-light-surface rounded-xl overflow-hidden shadow-elevated-card flex flex-col justify-between">
              <div className="flex flex-col">
                <div className="w-full aspect-[16/10] overflow-hidden bg-pool-tint">
                  <img
                    src="/images/volea_wellness_studio.jpeg"
                    alt="Volea's bright minimalist indoor Reformer Pilates studio with pale oak floors and linen curtains"
                    className="w-full h-full object-cover card-media-zoom"
                  />
                </div>
                <div className="px-6 pt-5 flex flex-col gap-2">
                  <h3 className="font-title font-semibold text-[20px] tracking-[-0.01em] text-brand-navy">
                    Wellness Studio
                  </h3>
                  <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant">
                    A calm, daylight-filled sanctuary of pale oak and natural
                    linen offering Reformer Pilates, athletic recovery, and
                    bespoke private coaching.
                  </p>
                </div>
              </div>
              <div className="px-6 pt-5 pb-6 flex flex-col gap-2.5">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  Small-Group &amp; Private Sessions
                </span>
                <Link
                  href="/wellness"
                  className="inline-flex items-center gap-1.5 font-label font-semibold text-[14px] text-light-primary hover:underline w-fit"
                >
                  <span>Explore the Studio</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="h-full">
            <article className="group h-full bg-light-surface rounded-xl overflow-hidden shadow-elevated-card flex flex-col justify-between">
              <div className="flex flex-col">
                <div className="w-full aspect-[16/10] overflow-hidden bg-court-tint">
                  <img
                    src="/images/volea_club_cafe.jpeg"
                    alt="Volea's minimalist indoor specialty coffee and matcha bar with limestone counter and oak shelving"
                    className="w-full h-full object-cover card-media-zoom"
                  />
                </div>
                <div className="px-6 pt-5 flex flex-col gap-2">
                  <h3 className="font-title font-semibold text-[20px] tracking-[-0.01em] text-brand-navy">
                    Club Cafe
                  </h3>
                  <p className="font-body text-[16px] font-normal leading-[1.55] text-light-on-surface-variant">
                    Single-origin espresso, first-harvest ceremonial matcha, and
                    wholesome recovery bowls crafted fresh at our travertine
                    courtside counter.
                  </p>
                </div>
              </div>
              <div className="px-6 pt-5 pb-6 flex flex-col gap-2.5">
                <span className="font-title font-semibold text-[15px] text-brand-navy">
                  Open Daily · Walk-In Welcome
                </span>
                <Link
                  href="/cafe"
                  className="inline-flex items-center gap-1.5 font-label font-semibold text-[14px] text-light-primary hover:underline w-fit"
                >
                  <span>View Menu</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </section>

      {/* Deep Espresso #1C1917 How It Works Band */}
      <section className="bg-brand-navy text-light-on-primary py-16">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-[14px] uppercase tracking-[0.06em] text-light-inverse-primary">
                Guest Experience
              </span>
              <h2 className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-light-on-primary">
                Effortless reservations in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch flex-1">
              <div className="bg-light-surface text-brand-navy rounded-xl p-6 shadow-elevated-card flex flex-col justify-center gap-2 h-full">
                <span className="font-title font-semibold text-[16px] text-brand-navy">
                  1. Select Your Experience
                </span>
                <p className="font-body text-[14px] leading-[1.5] text-light-on-surface-variant">
                  Choose an indoor court, studio class, or private coaching
                  session.
                </p>
              </div>

              <div className="bg-light-surface text-brand-navy rounded-xl p-6 shadow-elevated-card flex flex-col justify-center gap-2 h-full">
                <span className="font-title font-semibold text-[16px] text-brand-navy">
                  2. Confirm Your Booking
                </span>
                <p className="font-body text-[14px] leading-[1.5] text-light-on-surface-variant">
                  Complete guest registration and secure your time online.
                </p>
              </div>

              <div className="bg-light-surface text-brand-navy rounded-xl p-6 shadow-elevated-card flex flex-col justify-center gap-2 h-full">
                <span className="font-title font-semibold text-[16px] text-brand-navy">
                  3. Arrive &amp; Enjoy
                </span>
                <p className="font-body text-[14px] leading-[1.5] text-light-on-surface-variant">
                  Present your digital pass at reception upon arrival.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-light-surface text-brand-navy rounded-xl p-7 shadow-elevated-card flex flex-col justify-between gap-5 h-full">
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-lg text-brand-navy">
                Personal Concierge &amp; Inquiries
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-[55ch]">
                Connect with our reception team for private group bookings,
                corporate gatherings, equipment rentals, or tailored coaching
                requests.
              </p>
            </div>
            <a
              href={CLUB_CONTACT.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-btn-x py-btn-y rounded-btn bg-light-primary border border-light-primary-container text-light-on-primary font-label text-label-lg shadow-btn-drawer-submit hover:bg-light-primary-container cta-pill-motion focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 w-fit whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                chat_bubble_outline
              </span>
              <span>Contact Concierge</span>
            </a>
          </div>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
