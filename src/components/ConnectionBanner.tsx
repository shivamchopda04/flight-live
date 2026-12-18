import type { Connection } from "@/hooks/useFlightStream";

// "A live screen must say when it is not live."
const TEXT: Record<Connection, string> = {
  idle: "Live updates are paused",
  connecting: "Connecting to live feed...",
  live: "Live updates active",
  reconnecting: "Reconnecting...",
  offline: "Offline, showing last known info",
};

export default function ConnectionBanner({ connection, onRetry }: { connection: Connection; onRetry?: () => void }) {
  return (
    <div className={`banner ${connection}`} role="status" aria-live="polite">
      <span>{TEXT[connection]}</span>
      {connection === "offline" && onRetry && <button onClick={onRetry}>Try again</button>}
    </div>
  );
}
