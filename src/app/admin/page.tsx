import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Demo Admin",
  description:
    "Concept front-desk dashboard showing today's court occupancy and demo bookings.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
