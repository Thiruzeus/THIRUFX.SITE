import type { Metadata } from "next";
import "@/styles/globals.css";
import { PlatformProvider } from "@/context/PlatformContext";

export const metadata: Metadata = {
  title: "THIRUFX — The Institutional-Grade Trading Ecosystem",
  description:
    "All-in-one professional trading ecosystem. Advanced multi-timeframe charting terminal, automated performance journal, market structure analytics, indicators suite, and trader education.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#07090e] text-slate-100 antialiased selection:bg-sky-500 selection:text-slate-950">
        <PlatformProvider>
          {children}
        </PlatformProvider>
      </body>
    </html>
  );
}
