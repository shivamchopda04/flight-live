import { NextResponse } from "next/server";
import { FLIGHT_IDS } from "@/data/flights";
import { refreshTicker } from "@/lib/flightFeed";
import { setPrefs } from "@/lib/prefsStore";

// The browser copies its notification preferences here so the server can route SMS.
export async function PUT(req: Request) {
  const b = await req.json().catch(() => null);
  const clientId = typeof b?.clientId === "string" ? b.clientId : "";
  const p = b?.prefs;
  const tz = Number(b?.tzOffsetMin);

  if (!/^[A-Za-z0-9-]{8,64}$/.test(clientId) || !p || !Number.isFinite(tz)) {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }
  const notify: Record<string, boolean> = {};
  for (const id of FLIGHT_IDS) notify[id] = p.notify?.[id] === true;

  const phone = typeof p.sms?.phone === "string" ? p.sms.phone.trim() : "";
  if (phone && !/^\+?[0-9]{10,15}$/.test(phone)) {
    return NextResponse.json({ error: "Phone must be 10 to 15 digits" }, { status: 400 });
  }
  const hhmm = /^\d{2}:\d{2}$/;
  const quiet = {
    enabled: p.quiet?.enabled === true,
    start: hhmm.test(p.quiet?.start) ? p.quiet.start : "22:00",
    end: hhmm.test(p.quiet?.end) ? p.quiet.end : "07:00",
  };

  setPrefs(clientId, { notify, sms: { enabled: p.sms?.enabled === true, phone }, quiet, tzOffsetMin: tz });
  refreshTicker();
  return NextResponse.json({ ok: true });
}
