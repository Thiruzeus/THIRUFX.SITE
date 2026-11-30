"use client";

import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <div className="flex-1 flex overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-[#07090e] p-4 sm:p-6">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}
