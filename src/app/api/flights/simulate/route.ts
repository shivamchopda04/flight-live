import { NextResponse } from "next/server";
import { FLIGHT_IDS } from "@/data/flights";
import { applyEvent } from "@/lib/flightFeed";
import type { FlightField } from "@/lib/types";

// Demo button: make a flight event happen right now instead of waiting for the random feed.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const flightId = typeof b?.flightId === "string" ? b.flightId : "";
  const field = b?.field as FlightField;
  if (!FLIGHT_IDS.includes(flightId) || !["gate", "delay", "status"].includes(field)) {
    return NextResponse.json({ error: "Send flightId and field (gate, delay or status)" }, { status: 400 });
  }
  const value = typeof b?.value === "string" || typeof b?.value === "number" ? b.value : undefined;
  return NextResponse.json({ event: applyEvent(flightId, field, value) });
}
