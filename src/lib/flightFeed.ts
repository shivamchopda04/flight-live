import { INITIAL_FLIGHTS } from "@/data/flights";
import { describeEvent, isCritical } from "@/lib/messages";
import { isQuietNow } from "@/lib/quiet";
import { allPrefs, anyoneWantsNotifications } from "@/lib/prefsStore";
import { sendSms } from "@/lib/sms";
import type { FlightEvent, FlightField, FlightState } from "@/lib/types";

/**
 * The simulated "Flight Data Source". One copy lives on the server (globalThis survives dev hot reloads).
 * It keeps the current state, a short log of numbered events, and a list of open SSE connections.
 */
interface Feed {
  flights: Record<string, FlightState>;
  log: FlightEvent[];
  nextId: number;
  listeners: Set<(e: FlightEvent) => void>;
  timer: ReturnType<typeof setInterval> | null;
}

const g = globalThis as unknown as { __feed?: Feed };
function feed(): Feed {
  if (!g.__feed) {
    g.__feed = {
      flights: Object.fromEntries(INITIAL_FLIGHTS.map((f) => [f.id, { ...f }])),
      log: [],
      nextId: 100,
      listeners: new Set(),
      timer: null,
    };
  }
  return g.__feed;
}

const GATES = ["A3", "A7", "B12", "B14", "C4", "C7", "D2", "D9"];
const STATUSES = ["On time", "Boarding", "Delayed", "Gate closed", "Departed"];
const DELAYS = [0, 10, 25, 40, 55];
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export const getFlights = () => feed().flights;
export const getLatestId = () => feed().nextId - 1;
export const clientCount = () => feed().listeners.size;
export const oldestLoggedId = () => feed().log[0]?.id ?? feed().nextId;
export const eventsSince = (lastId: number) => feed().log.filter((e) => e.id > lastId);

/** Add a listener (one per open browser tab). Returns the function that removes it (cleanup). */
export function subscribe(fn: (e: FlightEvent) => void): () => void {
  const f = feed();
  f.listeners.add(fn);
  ensureTicker();
  return () => {
    f.listeners.delete(fn);
    refreshTicker();
  };
}

function randomValue(flightId: string, field: FlightField): string | number {
  const cur = feed().flights[flightId];
  if (field === "gate") return pick(GATES.filter((x) => x !== cur.gate));
  if (field === "delay") return pick(DELAYS.filter((x) => x !== cur.delayMin));
  return pick(STATUSES.filter((x) => x !== cur.status));
}

/** Change one field, number the event, store it, tell every open stream, and route SMS. */
export function applyEvent(flightId: string, field: FlightField, value?: string | number): FlightEvent | null {
  const f = feed();
  const flight = f.flights[flightId];
  if (!flight) return null;
  const v = value ?? randomValue(flightId, field);

  if (field === "gate") flight.gate = String(v);
  else if (field === "delay") flight.delayMin = Number(v);
  else flight.status = String(v);

  const event: FlightEvent = { id: f.nextId++, flightId, field, value: v, at: Date.now() };
  f.log.push(event);
  if (f.log.length > 200) f.log.shift();
  f.listeners.forEach((fn) => fn(event));
  routeSms(event);
  return event;
}

/** Channel routing on the server: SMS is for CRITICAL changes only, and only for people who opted in. */
function routeSms(event: FlightEvent) {
  if (!isCritical(event)) return;
  for (const p of allPrefs()) {
    if (!p.notify[event.flightId] || !p.sms.enabled || !p.sms.phone) continue;
    if (isQuietNow(p.quiet, p.tzOffsetMin)) continue; // respect quiet hours
    void sendSms(p.sms.phone, describeEvent(event));
  }
}

export function randomEvent() {
  const flightId = pick(INITIAL_FLIGHTS).id;
  const field = pick<FlightField>(["gate", "delay", "status"]);
  return applyEvent(flightId, field);
}

// The fake feed only runs while someone needs it: an open stream, or someone with "Notify me" on.
function ensureTicker() {
  const f = feed();
  if (f.timer) return;
  const ms = Number(process.env.FEED_INTERVAL_MS) || 8000;
  f.timer = setInterval(randomEvent, ms);
}

export function refreshTicker() {
  const f = feed();
  const needed = f.listeners.size > 0 || anyoneWantsNotifications();
  if (needed) ensureTicker();
  else if (f.timer) {
    clearInterval(f.timer);
    f.timer = null;
  }
}
