import SettingsPanel from "@/components/SettingsPanel";

export const metadata = { title: "Notification settings" };

export default function SettingsPage() {
  return (
    <>
      <h1>Notification settings</h1>
      <p className="muted">
        Leave the Flights page and come here: if a flight has "Notify me" on, its toasts still appear on this page,
        because the stream and the toasts live in shared state in the layout.
      </p>
      <SettingsPanel />
    </>
  );
}
