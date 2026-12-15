import type { Metadata } from "next";
import { ReceiptView } from "@/components/ReceiptView";

export const metadata: Metadata = {
  title: "Booking Receipt",
  description:
    "View your Volea Sports & Wellness Club reservation details, digital check-in pass, and booking summary.",
};

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <ReceiptView code={code} />;
}
