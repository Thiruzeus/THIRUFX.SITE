"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlatformApp } from "@/context/PlatformContext";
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
  Radio,
  X,
} from "lucide-react";

export default function TraderSidebar({
  mobileOpen = false,
  onCloseMobile,
}: {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const { user, setAiDrawerOpen } = usePlatformApp();
  const [collapsed, setCollapsed] = useState(false);

  const mainNav = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Terminal", href: "/dashboard/terminal", icon: Terminal, highlight: true },
    { label: "Connections", href: "/dashboard/connections", icon: Radio },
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

  const sidebarBody = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    return (
      <aside
        className={`bg-[#0B0E14] border-r border-[#242B38] flex flex-col shrink-0 transition-all duration-200 font-mono text-xs h-full ${
          isMobileDrawer ? "w-64" : isCollapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 border-b border-[#242B38] flex items-center justify-between px-3.5 shrink-0">
          <Link href="/" onClick={() => onCloseMobile?.()} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-accent flex items-center justify-center text-white">
              <Zap className="w-3.5 h-3.5 fill-current stroke-none" />
            </div>
            {!isCollapsed && (
              <span className="font-display text-lg text-[#E8EDF5] tracking-tight uppercase">
                THIRU<span className="text-accent">FX</span>
              </span>
            )}
          </Link>
          {isMobileDrawer ? (
            <button
              onClick={onCloseMobile}
              className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24] transition-colors"
              aria-label="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1 rounded text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24] transition-colors"
              title="Toggle Sidebar"
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* User Badge / Paper Balance */}
        {!isCollapsed && (
          <div className="p-3 border-b border-[#242B38] bg-[#10141D] space-y-1 text-xs shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[#8B95A7] text-[10px] uppercase font-bold">Simulated Equity</span>
              <span className="px-1.5 py-0.5 rounded bg-[#151A24] text-accent font-bold text-[9px] border border-[#242B38]">
                {user.role.toUpperCase()}
              </span>
            </div>
            <div className="font-bold text-[#E8EDF5] text-base tabular-nums">
              ${user.paperBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#8B95A7]">
              <span>XP: {user.xp} (Lvl {user.level})</span>
              <button
                onClick={() => {
                  setAiDrawerOpen(true);
                  onCloseMobile?.();
                }}
                className="text-accent hover:underline font-semibold flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" /> AI Help
              </button>
            </div>
          </div>
        )}

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4 text-xs font-medium">
          <div className="space-y-0.5">
            {!isCollapsed && (
              <span className="px-2 text-[10px] uppercase text-[#8B95A7] font-bold tracking-wider">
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
                  onClick={() => onCloseMobile?.()}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                    isActive
                      ? "bg-accent text-white font-semibold"
                      : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : ""}`} />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>

          <div className="space-y-0.5">
            {!isCollapsed && (
              <span className="px-2 text-[10px] uppercase text-[#8B95A7] font-bold tracking-wider">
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
                  onClick={() => onCloseMobile?.()}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                    isActive
                      ? "bg-accent text-white font-semibold"
                      : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>

          <div className="space-y-0.5 pt-2 border-t border-[#242B38]">
            {!isCollapsed && (
              <span className="px-2 text-[10px] uppercase text-[#8B95A7] font-bold tracking-wider">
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
                  onClick={() => onCloseMobile?.()}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-colors ${
                    isActive
                      ? "bg-accent text-white font-semibold"
                      : "text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24]"
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {user.role === "admin" && (
          <div className="p-2 border-t border-[#242B38]">
            <Link
              href="/admin"
              onClick={() => onCloseMobile?.()}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#151A24] border border-trade-warn/30 text-trade-warn font-semibold hover:bg-[#151A24] transition-colors"
            >
              <Shield className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span>Admin Console</span>}
            </Link>
          </div>
        )}

        <div className="p-2 border-t border-[#242B38]">
          <Link
            href="/"
            onClick={() => onCloseMobile?.()}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded text-[#8B95A7] hover:text-[#E8EDF5] hover:bg-[#151A24] transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Public Website</span>}
          </Link>
        </div>
      </aside>
    );
  };

  return (
    <>
      <div className="hidden md:flex h-full z-30">{sidebarBody(false)}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="h-full z-10">{sidebarBody(true)}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => onCloseMobile?.()}
          />
        </div>
      )}
    </>
  );
}
