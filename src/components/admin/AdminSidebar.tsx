"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldAlert,
  Users,
  CreditCard,
  DollarSign,
  GraduationCap,
  Calendar,
  FileText,
  Sliders,
  Code,
  MessageSquare,
  Gift,
  HelpCircle,
  BarChart3,
  Settings,
  ChevronRight,
  Menu,
  TrendingUp,
  LayoutDashboard,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const adminNav = [
    { label: "Admin Overview", href: "/admin", icon: LayoutDashboard },
    { label: "User Management", href: "/admin/users", icon: Users },
    { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
    { label: "Payments & Invoices", href: "/admin/payments", icon: DollarSign },
    { label: "Course Editor", href: "/admin/courses", icon: GraduationCap },
    { label: "Webinar Sessions", href: "/admin/sessions", icon: Calendar },
    { label: "Trading Blog CMS", href: "/admin/blog", icon: FileText },
    { label: "Indicators Hub", href: "/admin/indicators", icon: Sliders },
    { label: "Script Approvals", href: "/admin/scripts", icon: Code },
    { label: "Forum Moderation", href: "/admin/community", icon: MessageSquare },
    { label: "Quests & Rewards", href: "/admin/rewards", icon: Gift },
    { label: "Support Tickets", href: "/admin/support", icon: HelpCircle },
    { label: "System Telemetry", href: "/admin/analytics", icon: BarChart3 },
    { label: "Platform Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <aside
      className={`bg-[#06080e] border-r border-line flex flex-col shrink-0 transition-all duration-200 z-30 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="h-14 border-b border-line flex items-center justify-between px-3.5 bg-amber-950/20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-amber-600 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-xs text-amber-300 font-mono tracking-tight">
                THIRUFX ADMIN
              </span>
              <span className="text-[9px] text-slate-500 font-mono">Control Plane</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded text-slate-400 hover:text-white"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs font-medium">
        {adminNav.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded transition-colors ${
                isActive
                  ? "bg-amber-600 text-white font-semibold shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </div>

      <div className="p-2 border-t border-line space-y-1">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded text-sky-400 hover:bg-slate-800 text-xs font-mono"
        >
          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Return to Trader Portal</span>}
        </Link>
      </div>
    </aside>
  );
}
