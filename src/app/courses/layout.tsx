import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trading Courses",
  description: "Structured market structure, risk management, and execution discipline courses.",
};

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
