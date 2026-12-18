"use client";
import { useEffect, useRef, useState } from "react";
import { describeEvent } from "@/lib/messages";
import type { FlightEvent, FlightState } from "@/lib/types";

export type Connection = "idle" | "connecting" | "live" | "reconnecting" | "offline";
export interface Change { field: FlightEvent["field"]; at: number; message: string }

function applyEventToFlight(f: FlightState, e: FlightEvent): FlightState {
  if (e.field === "gate") return { ...f, gate: String(e.value) };
  if (e.field === "delay") return { ...f, delayMin: Number(e.value) };
  return { ...f, status: String(e.value) };
}

/**
 * Opens ONE EventSource while `enabled` is true and closes it in the cleanup function.
 * (Opening in useEffect and closing in its return = "close when it leaves the screen".)
 * `attempt` lets a Retry button force a fresh connection.
 */
export function useFlightStream(enabled: boolean, attempt: number, onUpdate?: (e: FlightEvent) => void) {
  const [connection, setConnection] = useState<Connection>("idle");
  const [flights, setFlights] = useState<Record<string, FlightState>>({});
  const [changes, setChanges] = useState<Record<string, Change>>({});
  const [updatedAt, setUpdatedAt] = useState<Record<string, number>>({});

  // Keep the newest callback without restarting the stream every render.
  const onUpdateRef = useRef(onUpdate);
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  });

  useEffect(() => {
    if (!enabled) {
      setConnection("idle");
      return;
    }
    setConnection(navigator.onLine ? "connecting" : "offline");
    const es = new EventSource("/api/flights/stream");

    es.onopen = () => setConnection("live");
    es.onerror = () => {
      // The browser retries by itself (CONNECTING). If it gave up (CLOSED) we are offline.
      setConnection(!navigator.onLine || es.readyState === EventSource.CLOSED ? "offline" : "reconnecting");
    };

    es.addEventListener("snapshot", (ev) => {
      const data = JSON.parse((ev as MessageEvent).data) as { flights: Record<string, FlightState> };
      const now = Date.now();
      setFlights(data.flights);
      setUpdatedAt(Object.fromEntries(Object.keys(data.flights).map((id) => [id, now])));
      setConnection("live");
    });

    es.addEventListener("update", (ev) => {
      const e = JSON.parse((ev as MessageEvent).data) as FlightEvent;
      const now = Date.now();
      setFlights((prev) => (prev[e.flightId] ? { ...prev, [e.flightId]: applyEventToFlight(prev[e.flightId], e) } : prev));
      setChanges((prev) => ({ ...prev, [e.flightId]: { field: e.field, at: now, message: describeEvent(e) } }));
      setUpdatedAt((prev) => ({ ...prev, [e.flightId]: now }));
      onUpdateRef.current?.(e);
    });

    const goOffline = () => setConnection("offline");
    const goOnline = () => setConnection("reconnecting");
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    return () => {
      es.close(); // THIS is the cleanup: the server sees the disconnect and stops sending
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, [enabled, attempt]);

  return { connection, flights, changes, updatedAt };
}
