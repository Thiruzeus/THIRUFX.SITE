import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the THIRUFX engineering and support desk for platform or workspace inquiries.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
