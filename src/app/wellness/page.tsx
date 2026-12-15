import type { Metadata } from "next";
import { WellnessBooking } from "@/components/WellnessBooking";

export const metadata: Metadata = {
  title: "Wellness Studio & Coaching",
  description:
    "Join small-group Reformer Pilates and athletic mobility classes, or schedule private 1-on-1 coaching at Volea Wellness Studio in Tanay, Rizal.",
};

export default function WellnessPage() {
  return <WellnessBooking />;
}
