"use client";
import { useLive } from "./LiveProvider";

/** Browser notification permission. Asked ONLY when the user clicks the button. */
export default function PermissionControl() {
  const { permission, askPermission } = useLive();

  if (permission === "unsupported") {
    return <p className="muted">This browser does not support notifications. You will still get in-app alerts.</p>;
  }
  if (permission === "denied") {
    return (
      <p className="muted" role="status">
        Browser alerts are blocked. You will still get in-app alerts. To change this, allow notifications for this site in your browser settings.
      </p>
    );
  }
  if (permission === "granted") {
    return <p className="muted" role="status">Browser alerts are on (shown when this tab is in the background).</p>;
  }
  return (
    <div>
      <p className="muted">Want alerts when this tab is in the background? Your browser will ask for permission.</p>
      <button className="secondary" onClick={askPermission}>Allow browser alerts</button>
    </div>
  );
}
