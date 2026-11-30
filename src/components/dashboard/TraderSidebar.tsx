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
  ChevronRight,
  LogOut,
  Shield,
  Zap,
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
      className={`bg-surface-1 border-r border-line flex flex-col shrink-0 transition-all duration-200 z-30 font-mono text-xs ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 border-b border-line flex items-center justify-between px-3.5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-accent flex items-center justify-center text-accent-ink">
            <Zap className="w-3.5 h-3.5 fill-current stroke-none" />
          </div>
          {!collapsed && (
            <span className="font-display text-lg text-text tracking-tight uppercase">
              THIRU<span className="text-accent">FX</span>
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-sm text-muted hover:text-text hover:bg-surface-2 transition-colors"
          title="Toggle Sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* User Badge / Paper Balance */}
      {!collapsed && (
        <div className="p-3 border-b border-line bg-surface-2 space-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted text-[10px] uppercase">Simulated Equity</span>
            <span className="px-1.5 py-0.2 rounded-sm bg-surface-3 text-accent font-bold text-[9px] border border-line">
              {user.role.toUpperCase()}
            </span>
          </div>
          <div className="font-bold text-text text-base tabular-nums">
            ${user.paperBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted">
            <span>XP: {user.xp} (Lvl {user.level})</span>
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="text-accent hover:underline font-semibold flex items-center gap-1"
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
            <span className="px-2 text-[10px] uppercase text-muted/70 font-semibold">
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
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-sm transition-colors ${
                  isActive
                    ? "bg-accent text-accent-ink font-bold"
                    : "text-muted hover:text-text hover:bg-surface-2"
                } ${item.highlight && !isActive ? "text-accent" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-accent-ink" : ""}`} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Growth & Ecosystem */}
        <div className="space-y-1">
          {!collapsed && (
            <span className="px-2 text-[10px] uppercase text-muted/70 font-semibold">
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
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-sm transition-colors ${
                  isActive
                    ? "bg-accent text-accent-ink font-bold"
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

        {/* Account Management */}
        <div className="space-y-1 pt-2 border-t border-line">
          {!collapsed && (
            <span className="px-2 text-[10px] uppercase text-muted/70 font-semibold">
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
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-sm transition-colors ${
                  isActive
                    ? "bg-accent text-accent-ink font-bold"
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
      </div>

      {/* Admin Quick Jump */}
      {user.role === "admin" && (
        <div className="p-2 border-t border-line">
          <Link
            href="/admin"
            className="flex items-center gap-2 px-2.5 py-2 rounded-sm bg-trade-warn/10 border border-trade-warn/30 text-trade-warn font-semibold hover:bg-trade-warn/20 transition-colors"
          >
            <Shield className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Admin Console</span>}
          </Link>
        </div>
      )}

      {/* Exit to Public Site */}
      <div className="p-2 border-t border-line">
        <Link
          href="/"
          className="flex items-center gap-2 px-2.5 py-2 rounded-sm text-muted hover:text-text hover:bg-surface-2 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Public Website</span>}
        </Link>
      </div>
    </aside>
  );
}
