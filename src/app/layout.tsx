import "./globals.css";
import Link from "next/link";

export const metadata = { title: "Live flight status", description: "Real-time and notifications assignment" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <nav><Link href="/">Flights</Link></nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
