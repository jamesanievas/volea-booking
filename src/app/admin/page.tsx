import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Front Desk Admin",
  description:
    "Protected front-desk dashboard for check-ins, 60% venue balance tracking, and slot cancellations.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
