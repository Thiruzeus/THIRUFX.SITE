import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trader Education",
  description: "Learn technical analysis, position sizing, and systematic journaling on THIRUFX.",
};

export default function EducationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
