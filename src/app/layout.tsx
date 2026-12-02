import type { Metadata } from "next";
import "@/styles/globals.css";
import { PlatformProvider } from "@/context/PlatformContext";

const SITE_URL = "https://thirufx.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "THIRUFX — Professional Trading Workstation & Ecosystem",
    template: "%s | THIRUFX",
  },
  description:
    "All-in-one institutional trading ecosystem. Advanced multi-timeframe charting terminal, 20 drawing tools, automated performance journal, market structure analytics, indicators suite, and trader education.",
  keywords: [
    "THIRUFX",
    "ZEUS Terminal",
    "Trading Workstation",
    "Forex Charting",
    "CME Futures",
    "Performance Journal",
    "Technical Indicators",
    "Paper Trading",
  ],
  authors: [{ name: "THIRUFX" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "THIRUFX",
    title: "THIRUFX — Professional Trading Workstation & Ecosystem",
    description:
      "Multi-timeframe Lightweight Charts terminal, 20 interactive drawing tools, live BiQuote SignalR data, performance journal with before/after review, and paper execution desk.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "THIRUFX ZEUS Trading Workstation & Ecosystem",
      },
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "THIRUFX ZEUS Trading Workstation & Ecosystem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "THIRUFX — Professional Trading Workstation & Ecosystem",
    description:
      "Multi-timeframe Lightweight Charts terminal, 20 interactive drawing tools, live BiQuote data, and automated performance journal.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const SW_CLEANUP_SCRIPT = `(function(){try{if(typeof window==='undefined')return;var hadController=Boolean(navigator.serviceWorker&&navigator.serviceWorker.controller);var clean=function(){if('caches'in window){caches.keys().then(function(keys){return Promise.all(keys.map(function(k){return caches.delete(k);}));}).catch(function(){});}};if('serviceWorker'in navigator){navigator.serviceWorker.getRegistrations().then(function(regs){if(!regs||regs.length===0){clean();return;}Promise.all(regs.map(function(r){return r.unregister();})).then(function(){clean();if(hadController&&!sessionStorage.getItem('thirufx_sw_cleaned')){sessionStorage.setItem('thirufx_sw_cleaned','1');window.location.reload();}}).catch(function(){});}).catch(function(){});}else{clean();}}catch(e){}})();`;

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "THIRUFX ZEUS Trading Workstation",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Institutional multi-timeframe charting terminal, performance journal, risk calculators, and trader education ecosystem.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: SW_CLEANUP_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="bg-[#080A0F] text-[#E8EDF5] antialiased selection:bg-accent selection:text-white">
        <PlatformProvider>{children}</PlatformProvider>
      </body>
    </html>
  );
}
