import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Get Started",
  description: "Create a THIRUFX account to access charting, tools, and journal sync.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
