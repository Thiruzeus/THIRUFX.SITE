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
  Zap,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const adminNav = [
    { label: "Admin Overview", href: "/admin", icon: Zap },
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
      className={`bg-surface-1 border-r border-line flex flex-col shrink-0 transition-all duration-200 z-30 font-mono text-xs ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="h-14 border-b border-line flex items-center justify-between px-3.5 bg-surface-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-accent flex items-center justify-center text-accent-ink">
            <ShieldAlert className="w-4 h-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-display text-sm text-text tracking-tight uppercase">
                THIRUFX ADMIN
              </span>
              <span className="text-[9px] text-muted">Control Plane</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-sm text-muted hover:text-text hover:bg-surface-3 transition-colors"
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
              className={`flex items-center gap-2.5 px-3 py-2 rounded-sm transition-colors ${
                isActive
                  ? "bg-accent text-accent-ink font-bold shadow-sm"
                  : "text-muted hover:text-text hover:bg-surface-2"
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
          className="flex items-center gap-2 px-3 py-2 rounded-sm text-muted hover:text-text hover:bg-surface-2 transition-colors text-xs"
        >
          <span>&larr; Return to Portal</span>
        </Link>
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              sessionStorage.removeItem("thirufx_admin_auth");
              window.location.reload();
            }
          }}
          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-sm text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors text-[11px]"
        >
          <span>Lock Admin Session</span>
        </button>
      </div>
    </aside>
  );
}
