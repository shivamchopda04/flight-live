import { NextResponse } from "next/server";
import { getSmsLog } from "@/lib/sms";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ log: getSmsLog() });
}
