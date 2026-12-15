import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Front Desk Admin",
  description:
    "Protected front-desk dashboard for verifying 40% deposits, tracking 60% venue balances, and messaging guests.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
