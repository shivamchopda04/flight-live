"use client";
import { useEffect, useState } from "react";
import { useLive } from "./LiveProvider";
import PermissionControl from "./PermissionControl";

interface SmsEntry { at: number; to: string; message: string }

export default function SettingsPanel() {
  const { prefs, updatePrefs } = useLive();
  const [log, setLog] = useState<SmsEntry[]>([]);

  // Demo only: show the messages our stub "sent" (they only go to the server terminal).
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/sms-log").then((r) => r.json()).then((d) => alive && setLog(d.log)).catch(() => {});
    load();
    const t = setInterval(load, 3000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  return (
    <>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Browser alerts</h2>
        <PermissionControl />
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>SMS for critical changes</h2>
        <p className="muted">
          SMS costs money per message, so it is used only for critical changes (gate change, delay of 30 min or more,
          boarding or cancelled). You can turn it off at any time. In this project SMS is a stub that only writes to the server log.
        </p>
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={prefs.sms.enabled}
            onChange={(e) => updatePrefs((p) => ({ ...p, sms: { ...p.sms, enabled: e.target.checked } }))}
          />
          <span>Text me about critical changes (I agree to receive SMS)</span>
        </label>
        <p>
          <label htmlFor="phone">Mobile number</label><br />
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            placeholder="+919876543210"
            value={prefs.sms.phone}
            onChange={(e) => updatePrefs((p) => ({ ...p, sms: { ...p.sms, phone: e.target.value.replace(/[^\d+]/g, "") } }))}
          />
        </p>
        <h3>Recent stub SMS (demo)</h3>
        {log.length === 0 ? (
          <p className="muted">Nothing sent yet. Turn on Notify me for a flight, enable SMS with a number, then trigger a gate change.</p>
        ) : (
          <ul>{log.map((l, i) => <li key={i}>{new Date(l.at).toLocaleTimeString()} to {l.to}: {l.message}</li>)}</ul>
        )}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Quiet hours</h2>
        <p className="muted">During quiet hours we skip browser alerts and SMS. In-app toasts are still shown quietly.</p>
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={prefs.quiet.enabled}
            onChange={(e) => updatePrefs((p) => ({ ...p, quiet: { ...p.quiet, enabled: e.target.checked } }))}
          />
          <span>Respect quiet hours</span>
        </label>
        <p>
          <label htmlFor="qs">From </label>
          <input id="qs" type="time" value={prefs.quiet.start}
            onChange={(e) => updatePrefs((p) => ({ ...p, quiet: { ...p.quiet, start: e.target.value } }))} />
          {" "}<label htmlFor="qe">to </label>
          <input id="qe" type="time" value={prefs.quiet.end}
            onChange={(e) => updatePrefs((p) => ({ ...p, quiet: { ...p.quiet, end: e.target.value } }))} />
        </p>
      </section>
    </>
  );
}
