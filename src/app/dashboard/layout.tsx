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
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5]">
      <RoleSwitcherBar />
      <div className="flex-1 flex overflow-hidden">
        <TraderSidebar />
        <main className="flex-1 overflow-y-auto bg-[#080A0F]">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}
