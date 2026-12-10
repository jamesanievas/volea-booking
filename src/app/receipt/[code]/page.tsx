import type { Metadata } from "next";
import { ReceiptView } from "@/components/ReceiptView";

export const metadata: Metadata = {
  title: "Guest Online Receipt — Volea",
  description:
    "View your Volea booking code, check-in QR pass, and 40%/60% PHP deposit breakdown.",
};

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <ReceiptView code={code} />;
}
