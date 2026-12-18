import type { Prefs } from "@/lib/types";

export type ServerPrefs = Prefs & { tzOffsetMin: number };

// The browser is the source of truth. It copies its preferences here so the SERVER can decide
// who gets an SMS even when no page is open. In-memory only (a real app would use a database).
const g = globalThis as unknown as { __prefs?: Map<string, ServerPrefs> };
const store = () => (g.__prefs ??= new Map<string, ServerPrefs>());

export const setPrefs = (clientId: string, p: ServerPrefs) => store().set(clientId, p);
export const allPrefs = () => Array.from(store().values());
export const anyoneWantsNotifications = () =>
  allPrefs().some((p) => Object.values(p.notify).some(Boolean));
