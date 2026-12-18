# Live Flight Status and Notifications

Real-time and notifications assignment (feeds the Day 21 mini project). Next.js 14 (App Router) and TypeScript. No database, no accounts and no keys are needed. Flight data is simulated.

## Run it (VS Code)

```bash
npm install
npm run dev        # open http://localhost:3000
```

Stop it with Ctrl + C in the terminal. `.env.example` lists optional settings; the app runs without a `.env.local`.

## Assignment A: Live flight status card

| Requirement | Where |
|---|---|
| SSE route handler streaming simulated events (status, gate, delay) with ids | `src/app/api/flights/stream/route.ts`, feed in `src/lib/flightFeed.ts` |
| Client card listening via `EventSource` in `useEffect` with cleanup | `src/hooks/useFlightStream.ts` |
| Connecting, live, reconnecting and offline states and "Updated Xs ago" | `ConnectionBanner.tsx`, `FlightCard.tsx` |
| Changed field highlighted briefly, announced via `aria-live`, 3 flights shown | `FlightCard.tsx`, `FlightBoard.tsx` |

## Assignment B: Notifications

| Requirement | Where |
|---|---|
| "Notify me" toggle per flight, saved as a user preference | `FlightBoard.tsx`, `LiveProvider.tsx` (saved in the browser and copied to the server) |
| In-app toasts across pages through shared state | `LiveProvider.tsx` (in the layout), `ToastViewport.tsx` |
| Browser notification permission only on click, denied state handled | `PermissionControl.tsx` |
| Stub `sendSms` logger, `.env.example`, channel table | `src/lib/sms.ts`, `.env.example`, table below |

## Channel table

| Channel | Used for | Cost | Needs | Triggered by |
|---|---|---|---|---|
| In-app toast | Any change on a flight with Notify me ON, while the app is open | Free | Nothing | Browser, from the live stream |
| Browser notification | Same changes, only when the tab is in the background | Free | Permission (asked on a click) | Browser, from the live stream |
| SMS (stub) | **Critical only**: gate change, delay of 30 min or more, boarding, cancelled | Paid per message in real life | Opt-in, phone number, easy opt-out (the toggle) | Server (`flightFeed.ts` calls `sendSms`) |
| Email | Booking receipts and rich details | Free or cheap | Not built here | n/a |

Quiet hours (stretch) skip browser alerts and SMS. In-app toasts still appear quietly.

## How the stream works

1. The browser opens `GET /api/flights/stream` once (`new EventSource`).
2. The server sends a `snapshot` (all flights), then small numbered events: `id: 104`, `event: update`, `data: {...}`.
3. If the connection drops, the browser reconnects by itself and sends `Last-Event-ID`. The server replays only the missed events. This is the "Resume via Last-Event-ID" stretch goal.
4. The stream is open only while something needs it: the flight board is on screen, or any Notify me is ON. When neither is true, `es.close()` runs in the effect cleanup and the server logs `client disconnected`.

## Testing

**Connection drop (DevTools):**
1. Open the Flights page, then DevTools > Network. Filter by `stream`. You will see one pending `stream` request (type `eventsource`).
2. Tick **Offline** in the Network tab. The banner changes to "Reconnecting..." and then "Offline, showing last known info". The "Updated Xs ago" counter keeps counting.
3. Untick Offline (or click "Try again"). It reconnects with the `Last-Event-ID` request header and goes back to "Live updates active".

**Stream cleanup:**
1. With the board open, visit `http://localhost:3000/api/flights/stats`. `openStreams` is 1.
2. Go to the Settings page with every Notify me OFF. Reload `/api/flights/stats`: `openStreams` is 0, and the terminal shows `[SSE] client disconnected`.
3. Turn Notify me ON for a flight and go to Settings: the stream stays open, because a notification may still arrive.

**Notifications:**
1. Turn Notify me ON for 6E 204 and click "Change gate of 6E 204". A toast appears, and the card row is highlighted for a few seconds.
2. Go to Settings and click the demo button on another tab or window: the toast still appears on Settings.
3. Click "Allow browser alerts", choose Allow, switch to another browser tab, and trigger a gate change. A system notification appears. Choose Block to see the denied message.
4. On Settings, enable SMS with a number such as +919876543210, then trigger a gate change. The "Recent stub SMS" list and the terminal show the (masked) message. A delay of 10 min sends nothing, and a delay of 40 min does.

## Stretch goals

- Done: resume via Last-Event-ID (the server replays missed events).
- Done: quiet hours setting.
- Not done: real push with Firebase and a service worker, a custom backoff (the browser retries every 3 seconds, set with `retry:`), WebSocket support chat.

## Honest limits

The notification here uses the browser Notification API, which shows alerts while the browser is open (even in a background tab). Real push that works with the browser closed needs a service worker and a push provider such as Firebase.
