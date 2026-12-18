"use client";
import { useEffect } from "react";
import { FLIGHT_IDS } from "@/data/flights";
import ConnectionBanner from "./ConnectionBanner";
import FlightCard from "./FlightCard";
import { useLive } from "./LiveProvider";
import PermissionControl from "./PermissionControl";

async function simulate(flightId: string, field: "gate" | "delay" | "status") {
  await fetch("/api/flights/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ flightId, field }),
  });
}

export default function FlightBoard() {
  const { connection, flights, changes, updatedAt, reconnect, registerWatcher, prefs, toggleNotify, permission } = useLive();

  // While this board is on screen, keep the stream open. When it unmounts, the stream may close.
  useEffect(() => registerWatcher(), [registerWatcher]);

  return (
    <section aria-label="Live flights">
      <ConnectionBanner connection={connection} onRetry={reconnect} />
      <div className="grid">
        {FLIGHT_IDS.map((id) => (
          <FlightCard
            key={id}
            flightId={id}
            flight={flights[id]}
            connection={connection}
            change={changes[id]}
            updatedAt={updatedAt[id]}
            footer={
              <div className="notify">
                <label className="switch">
                  <input type="checkbox" role="switch" checked={!!prefs.notify[id]} onChange={() => toggleNotify(id)} />
                  <span>Notify me about changes</span>
                </label>
                {prefs.notify[id] && permission === "default" && <PermissionControl />}
                {prefs.notify[id] && permission === "denied" && <PermissionControl />}
              </div>
            }
          />
        ))}
      </div>

      <div className="card demo">
        <h3 style={{ marginTop: 0 }}>Demo controls</h3>
        <p className="muted">The fake feed also creates a random event every few seconds. These buttons make one happen now.</p>
        <button onClick={() => simulate("6E204", "gate")}>Change gate of 6E 204</button>{" "}
        <button className="secondary" onClick={() => simulate("AI663", "delay")}>Change delay of AI 663</button>{" "}
        <button className="secondary" onClick={() => simulate("UK811", "status")}>Change status of UK 811</button>
      </div>
    </section>
  );
}
