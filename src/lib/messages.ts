import { FLIGHT_INFO } from "@/data/flights";
import type { FlightEvent } from "@/lib/types";

/** Human sentence for an event. Used for toasts, screen readers, browser alerts and SMS. */
export function describeEvent(e: FlightEvent): string {
  const n = FLIGHT_INFO[e.flightId]?.number ?? e.flightId;
  if (e.field === "gate") return `Gate changed: Flight ${n} now at ${e.value}`;
  if (e.field === "delay") {
    return Number(e.value) > 0 ? `Delay: Flight ${n} is delayed by ${e.value} min` : `Flight ${n} is back on time`;
  }
  return `Status: Flight ${n} is ${e.value}`;
}

/** Only these justify a paid SMS (see "Choosing the Right Channel"). */
export function isCritical(e: FlightEvent): boolean {
  if (e.field === "gate") return true;
  if (e.field === "delay") return Number(e.value) >= 30;
  return e.value === "Boarding" || e.value === "Cancelled";
}
