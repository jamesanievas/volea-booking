import { NextResponse } from "next/server";
import { getAvailability, getManilaNow } from "@/data/sample-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawDate = searchParams.get("date")?.trim();
  const dateId =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : getManilaNow().dateId;

  // shortcut: returns deterministic mock JSON; swap body with Postgres/Supabase query in production
  const data = getAvailability(dateId);
  return NextResponse.json(data);
}
