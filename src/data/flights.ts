import type { FlightState } from "@/lib/types";

// Simulated demo data. Not real flight information.
export const INITIAL_FLIGHTS: FlightState[] = [
  { id: "6E204", number: "6E 204", from: "Delhi", to: "Goa", scheduled: "09:55", status: "On time", gate: "B12", delayMin: 0 },
  { id: "AI663", number: "AI 663", from: "Mumbai", to: "Delhi", scheduled: "11:20", status: "On time", gate: "A3", delayMin: 0 },
  { id: "UK811", number: "UK 811", from: "Bengaluru", to: "Pune", scheduled: "14:05", status: "On time", gate: "C7", delayMin: 0 },
];

export const FLIGHT_INFO: Record<string, FlightState> = Object.fromEntries(INITIAL_FLIGHTS.map((f) => [f.id, f]));
export const FLIGHT_IDS = INITIAL_FLIGHTS.map((f) => f.id);
