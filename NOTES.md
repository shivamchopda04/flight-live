# Notes

## 1. Explore

**EventSource (MDN)**
- `new EventSource(url)` opens one long-lived HTTP connection. The server only sends, the browser only listens (one way).
- Events: `open`, `message` (and any named event via `addEventListener`), `error`. `readyState` is 0 CONNECTING, 1 OPEN or 2 CLOSED. `close()` ends it.
- If the connection drops, the browser reconnects by itself, waits the `retry:` time and sends the `Last-Event-ID` header.

**Notification API (MDN)**
- `Notification.permission` is `default`, `granted` or `denied`. `Notification.requestPermission()` asks the user.
- Browsers expect the request to come from a user gesture (a click). `denied` is hard to undo, so we ask politely and explain why first.

**Push provider quickstart (skimmed)**
- Real push needs a service worker, a device token stored on our server and a provider (such as Firebase) to deliver it when the tab is closed. I did not build this part (stretch).

(add what you personally read and noticed here)

## Check-in answers

1. **Why is SSE a better fit than WebSocket for a flight status card?** The card only needs updates from the server to the browser (one way). SSE is lighter, uses a normal HTTP connection and has automatic reconnect and `Last-Event-ID` built in. WebSocket is better when both sides must send at any time, like a support chat.
2. **What should the card show when the connection drops?** It must say it is not live: "Reconnecting..." first, then "Offline, showing last known info", with the last known data and "Updated Xs ago". It should not pretend to be live.
3. **Why ask notification permission after a tap and not on page load?** A sudden prompt with no context is annoying and gets denied, and a denied permission is hard to undo. After a tap the user understands why we ask, and browsers expect a user gesture.
4. **Which channel for "boarding in 10 minutes"?** Push plus SMS. It is urgent: push is free and instant when the phone has data, and SMS still works with no data or app. SMS costs money, which is justified only because it is critical.

## 4. Reflect

What I learned:

- (add 2 or 3 lines in your own words)

Questions for the trainer:

- (add your questions here)
