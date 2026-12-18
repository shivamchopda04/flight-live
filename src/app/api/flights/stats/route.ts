import { NextResponse } from "next/server";
import { clientCount, getFlights, getLatestId } from "@/lib/flightFeed";

export const dynamic = "force-dynamic";

// Handy to PROVE stream cleanup: open the page, then leave it, and watch "openStreams" go back to 0.
export function GET() {
  return NextResponse.json({ openStreams: clientCount(), latestEventId: getLatestId(), flights: getFlights() });
}
