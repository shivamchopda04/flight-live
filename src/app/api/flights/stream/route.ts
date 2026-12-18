import { eventsSince, getFlights, getLatestId, clientCount, oldestLoggedId, subscribe } from "@/lib/flightFeed";
import type { FlightEvent } from "@/lib/types";

export const dynamic = "force-dynamic"; // never cache a stream
export const runtime = "nodejs";

/** One SSE "frame": id + event name + JSON data, ended by a blank line. */
const frame = (name: string, id: number, data: unknown) =>
  `id: ${id}\nevent: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

export async function GET(req: Request) {
  const enc = new TextEncoder();
  // After a drop, the browser reconnects by itself and sends the last id it saw in this header.
  const last = Number(req.headers.get("last-event-id"));
  const canResume = Number.isFinite(last) && last >= oldestLoggedId() - 1 && last <= getLatestId() && last > 0;

  let closeAll = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (text: string) => {
        try { controller.enqueue(enc.encode(text)); } catch { /* connection already closed */ }
      };

      send("retry: 3000\n\n"); // browser waits 3 s before reconnecting

      if (canResume) {
        eventsSince(last).forEach((e) => send(frame("update", e.id, e))); // replay what was missed
      } else {
        send(frame("snapshot", getLatestId(), { flights: getFlights() })); // full current state
      }

      const unsubscribe = subscribe((e: FlightEvent) => send(frame("update", e.id, e)));
      const heartbeat = setInterval(() => send(": ping\n\n"), 15000); // keeps proxies from closing it
      console.log(`[SSE] client connected${canResume ? ` (resumed after id ${last})` : ""}. Open streams: ${clientCount()}`);

      closeAll = () => {
        clearInterval(heartbeat);
        unsubscribe();
        try { controller.close(); } catch { /* already closed */ }
        console.log(`[SSE] client disconnected. Open streams: ${clientCount()}`);
        closeAll = () => {};
      };
      req.signal.addEventListener("abort", () => closeAll()); // tab closed, navigated away, or es.close()
    },
    cancel() {
      closeAll();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
