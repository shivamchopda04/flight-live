"use client";
import { useLive } from "./LiveProvider";

// Toasts are announced politely to screen readers and can be closed with the keyboard.
export default function ToastViewport() {
  const { toasts, dismissToast } = useLive();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone}`}>
          <span>{t.title}</span>
          <button className="secondary" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">&times;</button>
        </div>
      ))}
    </div>
  );
}
