import type { Metadata } from "next";
import "@/styles/globals.css";
import { PlatformProvider } from "@/context/PlatformContext";

export const metadata: Metadata = {
  title: "THIRUFX — Professional Trading Workstation & Ecosystem",
  description:
    "All-in-one trading ecosystem. Advanced multi-timeframe charting terminal, automated performance journal, market structure analytics, indicators suite, and trader education.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#08080a] text-text antialiased selection:bg-accent selection:text-accent-ink">
        <PlatformProvider>
          {children}
        </PlatformProvider>
      </body>
    </html>
  );
}
