import type { Metadata } from "next";
import { PickleballBooking } from "@/components/PickleballBooking";

export const metadata: Metadata = {
  title: "Pickleball Court Booking",
  description:
    "Reserve one of four climate-controlled indoor pickleball hardcourts at Volea Sports & Wellness Club in Tanay, Rizal.",
};

export default function PickleballPage() {
  return <PickleballBooking />;
}
