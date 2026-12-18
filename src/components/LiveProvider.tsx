"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFlightStream, type Change, type Connection } from "@/hooks/useFlightStream";
import { describeEvent } from "@/lib/messages";
import { isQuietNow } from "@/lib/quiet";
import { defaultPrefs, type FlightEvent, type FlightState, type Prefs } from "@/lib/types";

export interface Toast { id: number; title: string; tone: "info" | "warn" }
export type Permission = NotificationPermission | "unsupported";

interface LiveContext {
  // live data
  connection: Connection;
  flights: Record<string, FlightState>;
  changes: Record<string, Change>;
  updatedAt: Record<string, number>;
  reconnect: () => void;
  registerWatcher: () => () => void;
  // preferences
  prefs: Prefs;
  toggleNotify: (flightId: string) => void;
  updatePrefs: (fn: (p: Prefs) => Prefs) => void;
  // browser notification permission
  permission: Permission;
  askPermission: () => Promise<void>;
  // toasts
  toasts: Toast[];
  dismissToast: (id: number) => void;
}

const Ctx = createContext<LiveContext | null>(null);
export function useLive() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLive must be used inside <LiveProvider>");
  return c;
}

const PREFS_KEY = "flight-prefs-v1";
const CLIENT_KEY = "flight-client-id";

/**
 * Shared state for the whole app (Day 12 idea): live data, "Notify me" preferences and toasts.
 * It lives in the layout, so it survives page changes. That is why a toast can appear on /settings.
 */
export default function LiveProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);
  const [hydrated, setHydrated] = useState(false);
  const [clientId, setClientId] = useState("");
  const [permission, setPermission] = useState<Permission>("default");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [watchers, setWatchers] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const toastId = useRef(0);

  // Read saved preferences from the browser (only after mount, to avoid a server/browser mismatch).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      if (saved) setPrefs({ ...defaultPrefs, ...JSON.parse(saved) });
    } catch { /* ignore a corrupt value */ }
    let id = localStorage.getItem(CLIENT_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(CLIENT_KEY, id);
    }
    setClientId(id);
    setPermission(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    setHydrated(true);
  }, []);

  // Save preferences in the browser AND copy them to the server (so it can route SMS).
  useEffect(() => {
    if (!hydrated || !clientId) return;
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    const t = setTimeout(() => {
      fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, prefs, tzOffsetMin: new Date().getTimezoneOffset() }),
      }).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [prefs, hydrated, clientId]);

  const prefsRef = useRef(prefs);
  const permissionRef = useRef(permission);
  useEffect(() => {
    prefsRef.current = prefs;
    permissionRef.current = permission;
  });

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const pushToast = useCallback((title: string, tone: Toast["tone"]) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, title, tone }]); // keep at most 4
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 7000);
  }, []);

  // Called for every live event. Only flights with "Notify me" ON produce alerts.
  const handleUpdate = useCallback((e: FlightEvent) => {
    const p = prefsRef.current;
    if (!p.notify[e.flightId]) return;
    const message = describeEvent(e);
    const quiet = isQuietNow(p.quiet, new Date().getTimezoneOffset());

    // Channel 1: in-app toast (free and gentle). Shown on every page.
    pushToast(message, e.field === "gate" ? "warn" : "info");

    // Channel 2: browser notification, only if the tab is in the background, permission was granted, not quiet hours.
    if (permissionRef.current === "granted" && document.hidden && !quiet) {
      try {
        new Notification("Travel portal", { body: message, tag: e.flightId });
      } catch { /* some mobile browsers need a service worker: ignore */ }
    }
    // Channel 3 (SMS) is decided on the SERVER, for critical changes only. See lib/flightFeed.ts.
  }, [pushToast]);

  // The stream is open only while something needs it: a visible flight board, or any "Notify me" ON.
  const anyNotify = Object.values(prefs.notify).some(Boolean);
  const enabled = hydrated && (watchers > 0 || anyNotify);
  const stream = useFlightStream(enabled, attempt, handleUpdate);

  const registerWatcher = useCallback(() => {
    setWatchers((n) => n + 1);
    return () => setWatchers((n) => n - 1);
  }, []);

  const toggleNotify = useCallback((flightId: string) => {
    setPrefs((p) => ({ ...p, notify: { ...p.notify, [flightId]: !p.notify[flightId] } }));
  }, []);
  const updatePrefs = useCallback((fn: (p: Prefs) => Prefs) => setPrefs(fn), []);

  // Must be called from a click handler. Never on page load.
  const askPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return setPermission("unsupported");
    setPermission(await Notification.requestPermission());
  }, []);

  const value = useMemo<LiveContext>(
    () => ({
      ...stream,
      reconnect: () => setAttempt((n) => n + 1),
      registerWatcher, prefs, toggleNotify, updatePrefs, permission, askPermission, toasts, dismissToast,
    }),
    [stream, registerWatcher, prefs, toggleNotify, updatePrefs, permission, askPermission, toasts, dismissToast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
