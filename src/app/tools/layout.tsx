import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trading Tools & Calculators",
  description: "Calculate position size, pip value, margin requirements, and risk-to-reward ratios.",
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
