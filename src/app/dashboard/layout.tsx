"use client";

import React from "react";
import TraderSidebar from "@/components/dashboard/TraderSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <div className="flex-1 flex overflow-hidden">
        <TraderSidebar />
        <main className="flex-1 overflow-y-auto bg-[#07090e]">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}
