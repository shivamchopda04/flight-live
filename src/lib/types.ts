// Shapes shared by the server (feed, API routes) and the browser (hooks, components).

export type FlightField = "status" | "gate" | "delay";

export interface FlightState {
  id: string;
  number: string;
  from: string;
  to: string;
  scheduled: string;
  status: string;
  gate: string;
  delayMin: number;
}

/** One small numbered event, exactly what travels down the SSE pipe. */
export interface FlightEvent {
  id: number; // increases by 1 every event: this is the SSE "id:" used for Last-Event-ID
  flightId: string;
  field: FlightField;
  value: string | number;
  at: number; // time the event was created (ms)
}

export interface QuietHours { enabled: boolean; start: string; end: string } // "22:00" to "07:00"

export interface Prefs {
  notify: Record<string, boolean>; // "Notify me" per flight id
  sms: { enabled: boolean; phone: string };
  quiet: QuietHours;
}

export const defaultPrefs: Prefs = {
  notify: {},
  sms: { enabled: false, phone: "" },
  quiet: { enabled: false, start: "22:00", end: "07:00" },
};
