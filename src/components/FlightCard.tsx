"use client";
import type { ReactNode } from "react";
import { useNow } from "@/hooks/useNow";
import type { Change, Connection } from "@/hooks/useFlightStream";
import { FLIGHT_INFO } from "@/data/flights";
import type { FlightState } from "@/lib/types";

interface Props {
  flightId: string;
  flight?: FlightState; // undefined until the first snapshot arrives
  connection: Connection;
  change?: Change;
  updatedAt?: number;
  footer?: ReactNode; // Task B puts the "Notify me" controls here
}

const HIGHLIGHT_MS = 4000;

function statusPill(connection: Connection, updatedAt: number | undefined, now: number) {
  const ago = updatedAt ? `${Math.max(0, Math.round((now - updatedAt) / 1000))}s ago` : "";
  if (connection === "live") return { cls: "pill live", text: `Live \u2022 Updated ${ago}` };
  if (connection === "connecting") return { cls: "pill connecting", text: "Connecting..." };
  if (connection === "reconnecting") return { cls: "pill reconnecting", text: `Reconnecting... Updated ${ago}` };
  if (connection === "offline") return { cls: "pill offline", text: `Offline \u2022 Updated ${ago}` };
  return { cls: "pill", text: "Not connected" };
}

export default function FlightCard({ flightId, flight, connection, change, updatedAt, footer }: Props) {
  const now = useNow(1000);
  const info = FLIGHT_INFO[flightId];
  const pill = statusPill(connection, updatedAt, now);
  const fresh = (field: Change["field"]) => !!change && change.field === field && now - change.at < HIGHLIGHT_MS;

  return (
    <article className="flight" aria-labelledby={`h-${flightId}`}>
      <header className="flight-head">
        <div>
          <h3 id={`h-${flightId}`}>Flight {info.number}</h3>
          <div className="muted">{info.from} to {info.to} &middot; scheduled {info.scheduled}</div>
        </div>
        <span className={pill.cls}>{pill.text}</span>
      </header>

      {!flight ? (
        <p className="muted" aria-busy="true">Waiting for the first update...</p>
      ) : (
        <dl className="rows">
          <div className={`row${fresh("status") ? " changed" : ""}`}>
            <dt>Status</dt>
            <dd>{flight.status}{fresh("status") && <span className="tag">Changed!</span>}</dd>
          </div>
          <div className={`row${fresh("gate") ? " changed" : ""}`}>
            <dt>Boarding gate</dt>
            <dd>Gate {flight.gate}{fresh("gate") && <span className="tag">Changed!</span>}</dd>
          </div>
          <div className={`row${fresh("delay") ? " changed" : ""}`}>
            <dt>Delay</dt>
            <dd>{flight.delayMin > 0 ? `${flight.delayMin} min` : "None"}{fresh("delay") && <span className="tag">Changed!</span>}</dd>
          </div>
        </dl>
      )}

      {/* Read out politely by screen readers when something changes (aria-live) */}
      <div className="sr-only" role="status" aria-live="polite">{change?.message ?? ""}</div>

      {footer}
    </article>
  );
}
