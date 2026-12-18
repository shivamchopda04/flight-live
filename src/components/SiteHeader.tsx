"use client";
import Link from "next/link";
import { useLive } from "./LiveProvider";

const LABEL = { idle: "Stream paused", connecting: "Connecting", live: "Live", reconnecting: "Reconnecting", offline: "Offline" } as const;

export default function SiteHeader() {
  const { connection } = useLive();
  return (
    <header className="top">
      <nav>
        <Link href="/">Flights</Link>
        <Link href="/settings">Notification settings</Link>
      </nav>
      <span className={`pill ${connection}`} aria-label={`Connection: ${LABEL[connection]}`}>{LABEL[connection]}</span>
    </header>
  );
}
