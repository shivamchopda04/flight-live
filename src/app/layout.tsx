import "./globals.css";
import LiveProvider from "@/components/LiveProvider";
import SiteHeader from "@/components/SiteHeader";
import ToastViewport from "@/components/ToastViewport";

export const metadata = { title: "Live flight status", description: "Real-time and notifications assignment" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LiveProvider>
          <SiteHeader />
          <main>{children}</main>
          <ToastViewport />
        </LiveProvider>
      </body>
    </html>
  );
}
