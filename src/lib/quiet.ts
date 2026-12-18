import type { QuietHours } from "@/lib/types";

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/**
 * Is it quiet hours for this person right now?
 * tzOffsetMin is the browser's Date.getTimezoneOffset() (India = -330), so local = UTC - offset.
 */
export function isQuietNow(q: QuietHours, tzOffsetMin: number, nowMs: number = Date.now()): boolean {
  if (!q.enabled) return false;
  const local = (((Math.floor(nowMs / 60000) - tzOffsetMin) % 1440) + 1440) % 1440;
  const start = toMin(q.start);
  const end = toMin(q.end);
  return start <= end ? local >= start && local < end : local >= start || local < end; // handles 22:00 to 07:00
}
