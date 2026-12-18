import FlightBoard from "@/components/FlightBoard";

export default function Home() {
  return (
    <>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Live flight status</h1>
        <p className="muted">
          Polling asks. Real-time tells. These cards are updated by the server over one open connection (SSE),
          so a gate change appears without a refresh. Flight data is simulated.
        </p>
      </div>
      <FlightBoard />
    </>
  );
}
