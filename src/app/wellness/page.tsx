import type { Metadata } from "next";
import { WellnessBooking } from "@/components/WellnessBooking";

export const metadata: Metadata = {
  title: "Wellness Studio & Coaching",
  description:
    "Reserve Reformer Pilates, Mobility & Recovery Flow, or a 1-on-1 private coach at Volea Tanay, Rizal with a 40% QR deposit.",
};

export default function WellnessPage() {
  return <WellnessBooking />;
}
