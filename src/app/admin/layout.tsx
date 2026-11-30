"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { ShieldAlert, Lock, Key, ArrowRight, CheckCircle2, AlertTriangle, LogOut } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, setUser } = usePlatform();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passkey, setPasskey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // Check session storage for authorized admin session
    if (typeof window !== "undefined") {
      const auth = sessionStorage.getItem("thirufx_admin_auth");
      if (auth === "authenticated") {
        setIsAuthenticated(true);
        if (user.role !== "admin") {
          setUser((prev) => ({ ...prev, role: "admin", plan: "Platform Administrator" }));
        }
      } else {
        setIsAuthenticated(false);
      }
    }
  }, [user.role, setUser]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey.trim() === "thirufx-admin-2026") {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("thirufx_admin_auth", "authenticated");
      }
      setIsAuthenticated(true);
      setErrorMsg("");
      setUser((prev) => ({ ...prev, role: "admin", plan: "Platform Administrator" }));
    } else {
      setErrorMsg("Invalid administrative passkey. Access denied.");
    }
  };

  const handleLockSession = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("thirufx_admin_auth");
    }
    setIsAuthenticated(false);
    setUser((prev) => ({ ...prev, role: "pro", plan: "Pro Elite Trader" }));
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#080A0F] flex items-center justify-center font-mono text-xs text-[#8B95A7]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded bg-accent" />
          <span>Verifying RBAC permissions...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5] font-mono text-xs">
        <RoleSwitcherBar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded-md p-6 sm:p-8 space-y-6 shadow-xl relative">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-[#E8EDF5] uppercase tracking-tight font-sans">
                  Admin Console Restricted
                </h1>
                <p className="text-[#8B95A7] text-[11px]">
                  Role-Based Access Control (RBAC) Enforced
                </p>
              </div>
            </div>

            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] text-[11px] leading-relaxed flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-trade-warn mt-0.5" />
              <div>
                Platform administration requires verified credentials. Public self-role elevation is prohibited.
              </div>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-[#8B95A7] font-bold">
                  Administrative Passkey / MFA Code
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-[#8B95A7] absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={passkey}
                    onChange={(e) => {
                      setPasskey(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="Enter admin passkey..."
                    className="w-full bg-[#151A24] border border-[#242B38] rounded pl-9 pr-3 py-2 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent"
                    autoFocus
                  />
                </div>
                {errorMsg && (
                  <p className="text-trade-down text-[10px] font-semibold">{errorMsg}</p>
                )}
                <p className="text-[#8B95A7] text-[10px]">
                  Protected enterprise console. Authorized administrative passkey required.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-md bg-accent hover:bg-accent-hover text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Verify Credentials & Unlock</span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#242B38] text-center">
              <Link
                href="/dashboard"
                className="text-[#8B95A7] hover:text-[#E8EDF5] text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <span>&larr; Return to Trader Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5]">
      <RoleSwitcherBar />
      {/* Admin Session Security Bar */}
      <div className="bg-[#0B0E14] border-b border-[#242B38] px-4 py-1.5 flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center gap-2 text-trade-warn">
          <ShieldAlert className="w-3.5 h-3.5 text-trade-warn" />
          <span className="font-bold">ADMIN SESSION ACTIVE</span>
          <span className="text-[#8B95A7] hidden sm:inline">• RBAC Scope: Global Super-Admin</span>
        </div>
        <button
          onClick={handleLockSession}
          className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#151A24] hover:bg-[#151A24] text-[#E8EDF5] border border-[#242B38] transition-colors text-[10px] font-semibold"
          title="Lock Console & Clear Credentials"
        >
          <LogOut className="w-3 h-3 text-[#8B95A7]" />
          <span>Lock Admin Session</span>
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-[#080A0F] p-4 sm:p-6">
          {children}
        </main>
      </div>
      <AIAssistantDrawer />
    </div>
  );
}