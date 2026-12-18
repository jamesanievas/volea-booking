import { NextResponse } from "next/server";
import {
  getAvailability,
  getManilaNow,
  isValidDateId,
} from "@/data/sample-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawDate = searchParams.get("date")?.trim();
  if (rawDate && !isValidDateId(rawDate)) {
    return NextResponse.json({ error: "Invalid date format." }, { status: 400 });
  }
  const dateId = rawDate ?? getManilaNow().dateId;

  // shortcut: returns deterministic mock JSON; swap body with Postgres/Supabase query in production
  const data = getAvailability(dateId);
  return NextResponse.json(data);
}
