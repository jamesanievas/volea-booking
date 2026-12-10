import type { Metadata } from "next";
import { PickleballBooking } from "@/components/PickleballBooking";

export const metadata: Metadata = {
  title: "Reserve a Court — Volea Pickleball",
  description:
    "Reserve one of 4 indoor pickleball hardcourts in BGC, Metro Manila. ₱650 off-peak / ₱850 prime with 40% GCash or Maya QR deposit.",
};

export default function PickleballPage() {
  return <PickleballBooking />;
}
