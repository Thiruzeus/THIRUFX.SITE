"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlatform } from "@/context/PlatformContext";
import {
  TrendingUp,
  LayoutDashboard,
  Terminal,
  ListFilter,
  BookMarked,
  LineChart,
  BookOpen,
  Calendar,
  Wrench,
  Library,
  Clock,
  Sparkles,
  Code2,
  Users,
  Trophy,
  Gift,
  User,
  Settings,
  CreditCard,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Shield,
} from "lucide-react";

export default function TraderSidebar() {
  const pathname = usePathname();
  const { user, setAiDrawerOpen } = usePlatform();
  const [collapsed, setCollapsed] = useState(false);

  const mainNav = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Terminal", href: "/dashboard/terminal", icon: Terminal, highlight: true },
    { label: "Watchlist", href: "/dashboard/watchlist", icon: ListFilter },
    { label: "Journal", href: "/dashboard/journal", icon: BookMarked },
    { label: "Analytics", href: "/dashboard/analytics", icon: LineChart },
    { label: "Playbooks", href: "/dashboard/playbooks", icon: BookOpen },
    { label: "Calendar", href: "/dashboard/calendar", icon: Calendar },
    { label: "Tools & Calc", href: "/dashboard/tools", icon: Wrench },
    { label: "Market Sessions", href: "/dashboard/sessions", icon: Clock },
  ];

  const secondaryNav = [
    { label: "Academy LMS", href: "/dashboard/education", icon: BookOpen },
    { label: "PDF Library", href: "/dashboard/library", icon: Library },
    { label: "Indicators", href: "/dashboard/indicators", icon: TrendingUp },
    { label: "Scripts Market", href: "/dashboard/scripts", icon: Code2 },
    { label: "Community", href: "/dashboard/community", icon: Users },
    { label: "Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
    { label: "Rewards & XP", href: "/dashboard/rewards", icon: Gift },
  ];

  const accountNav = [
    { label: "Trader Profile", href: "/dashboard/profile", icon: User },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Billing & Plans", href: "/dashboard/billing", icon: CreditCard },
  ];

  return (
    <aside
      className={`bg-[#080b13] border-r border-line flex flex-col shrink-0 transition-all duration-200 z-30 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 border-b border-line flex items-center justify-between px-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-sky-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="font-bold text-sm text-white font-mono tracking-tight">
              THIRU<span className="text-sky-400">FX</span>
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
          title="Toggle Sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* User Badge / Paper Balance */}
      {!collapsed && (
        <div className="p-3 border-b border-line bg-[#0c101a] space-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-slate-400 text-[10px]">SIMULATED EQUITY</span>
            <span className="px-1.5 py-0.2 rounded bg-sky-950 text-sky-400 font-mono text-[9px] border border-sky-800">
              {user.role.toUpperCase()}
            </span>
          </div>
          <div className="font-mono font-bold text-white text-base">
            ${user.paperBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>XP: {user.xp} (Lvl {user.level})</span>
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> AI Help
            </button>
          </div>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4 text-xs font-medium">
        {/* Core Trading */}
        <div className="space-y-1">
          {!collapsed && (
            <span className="px-2 text-[10px] uppercase font-mono text-slate-500 font-semibold">
              Trading
            </span>
          )}
          {mainNav.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                  isActive
                    ? "bg-sky-600 text-white font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                } ${item.highlight && !isActive ? "text-sky-300" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : ""}`} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Growth & Ecosystem */}
        <div className="space-y-1">
          {!collapsed && (
            <span className="px-2 text-[10px] uppercase font-mono text-slate-500 font-semibold">
              Ecosystem
            </span>
          )}
          {secondaryNav.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                  isActive
                    ? "bg-sky-600 text-white font-semibold"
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

        {/* Account Management */}
        <div className="space-y-1 pt-2 border-t border-line">
          {!collapsed && (
            <span className="px-2 text-[10px] uppercase font-mono text-slate-500 font-semibold">
              Account
            </span>
          )}
          {accountNav.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                  isActive
                    ? "bg-sky-600 text-white font-semibold"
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
      </div>

      {/* Admin Quick Jump (if Admin) */}
      {user.role === "admin" && (
        <div className="p-2 border-t border-line">
          <Link
            href="/admin"
            className="flex items-center gap-2 px-2.5 py-2 rounded bg-amber-950/60 border border-amber-800/60 text-amber-300 font-mono text-xs font-semibold hover:bg-amber-900/80 transition-colors"
          >
            <Shield className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Admin Dashboard</span>}
          </Link>
        </div>
      )}

      {/* Exit to Public Site */}
      <div className="p-2 border-t border-line">
        <Link
          href="/"
          className="flex items-center gap-2 px-2.5 py-2 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs font-mono"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Exit to Public Site</span>}
        </Link>
      </div>
    </aside>
  );
}
