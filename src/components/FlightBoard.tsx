"use client";
import { useState } from "react";
import { FLIGHT_IDS } from "@/data/flights";
import { useFlightStream } from "@/hooks/useFlightStream";
import ConnectionBanner from "./ConnectionBanner";
import FlightCard from "./FlightCard";

// Task A version: the board opens the stream itself and shows 3 live flight cards.
export default function FlightBoard() {
  const [attempt, setAttempt] = useState(0);
  const { connection, flights, changes, updatedAt } = useFlightStream(true, attempt);

  return (
    <section aria-label="Live flights">
      <ConnectionBanner connection={connection} onRetry={() => setAttempt((n) => n + 1)} />
      <div className="grid">
        {FLIGHT_IDS.map((id) => (
          <FlightCard key={id} flightId={id} flight={flights[id]} connection={connection} change={changes[id]} updatedAt={updatedAt[id]} />
        ))}
      </div>
    </section>
  );
}
