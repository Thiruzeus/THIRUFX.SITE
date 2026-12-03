"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { ShieldAlert, Lock, Key, AlertTriangle, LogOut, Server } from "lucide-react";
import { usePlatformApp } from "@/context/PlatformContext";
import { apiClient } from "@/services/api-client";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, setUser, logoutUser } = usePlatformApp();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [bootstrapKey, setBootstrapKey] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [isCloud, setIsCloud] = useState(false);

  useEffect(() => {
    let active = true;
    const cloud = apiClient.isCloudConfigured();
    setIsCloud(cloud);
    // Clean up any legacy insecure client-only admin flag
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem("thirufx_admin_auth");
      } catch {}
    }

    if (!cloud || !apiClient.getToken()) {
      setIsAuthenticated(false);
      return;
    }

    apiClient
      .fetchCurrentUser()
      .then((remoteUser) => {
        if (!active) return;
        if (remoteUser && remoteUser.role === "admin") {
          setIsAuthenticated(true);
          setUser((prev) => ({
            ...prev,
            name: remoteUser.name,
            email: remoteUser.email,
            role: "admin",
            plan: remoteUser.plan || "Platform Administrator",
          }));
        } else {
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });

    return () => {
      active = false;
    };
  }, [setUser, user.role]);

  const handleAdminElevate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setVerifying(true);
    const res = await apiClient.elevateAdmin(bootstrapKey);
    setVerifying(false);

    if (!res.ok || !res.user || res.user.role !== "admin") {
      setErrorMsg(res.error || "Server-side admin verification denied.");
      return;
    }

    setUser((prev) => ({
      ...prev,
      name: res.user!.name,
      email: res.user!.email,
      role: "admin",
      plan: res.user!.plan || "Platform Administrator",
    }));
    setBootstrapKey("");
    setIsAuthenticated(true);
  };

  const handleLockSession = async () => {
    await logoutUser();
    setIsAuthenticated(false);
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#080A0F] flex items-center justify-center font-mono text-xs text-[#8B95A7]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded bg-accent" />
          <span>Verifying server RBAC permissions...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#E8EDF5] font-mono text-xs">
        <RoleSwitcherBar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#10141D] border border-[#242B38] rounded p-6 sm:p-8 space-y-6 relative">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#151A24] border border-[#242B38] flex items-center justify-center text-accent">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-[#E8EDF5] uppercase tracking-tight font-sans">
                  Admin Console Restricted
                </h1>
                <p className="text-[#8B95A7] text-[11px]">
                  Server-Enforced RBAC Verification Required
                </p>
              </div>
            </div>

            <div className="p-3 rounded bg-[#151A24] border border-[#242B38] text-[#8B95A7] text-[11px] leading-relaxed flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-trade-warn mt-0.5" />
              <div>
                Client-side admin privilege elevation is disabled. Administrative access requires a signed server session with{" "}
                <code className="text-[#E8EDF5]">role=&quot;admin&quot;</code> verified by the Cloudflare Worker + D1 backend.
              </div>
            </div>

            {!isCloud ? (
              <div className="p-4 rounded bg-[#151A24] border border-trade-warn/30 space-y-3 text-[11px]">
                <div className="flex items-center gap-2 text-trade-warn font-bold uppercase">
                  <Server className="w-4 h-4" />
                  <span>Backend Worker Not Connected</span>
                </div>
                <p className="text-[#8B95A7] leading-relaxed">
                  Configure <code className="text-[#E8EDF5]">NEXT_PUBLIC_API_BASE_URL</code> (or set your Worker URL in Dashboard Settings) and sign in with an Admin account to unlock the Control Plane.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Link href="/dashboard/settings" className="btn-secondary px-3 py-1.5 text-[11px]">
                    Configure Worker URL
                  </Link>
                  <Link href="/login" className="btn-primary px-3 py-1.5 text-[11px]">
                    Sign In
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminElevate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase text-[#8B95A7] font-bold">
                    Server Admin Bootstrap Key
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-[#8B95A7] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      value={bootstrapKey}
                      onChange={(e) => {
                        setBootstrapKey(e.target.value);
                        setErrorMsg("");
                      }}
                      placeholder="Verified against Worker ADMIN_BOOTSTRAP_KEY..."
                      className="w-full bg-[#151A24] border border-[#242B38] rounded pl-9 pr-3 py-2 text-[#E8EDF5] text-xs focus:outline-none focus:border-accent"
                      autoFocus
                    />
                  </div>
                  {errorMsg && (
                    <p className="text-trade-down text-[10px] font-semibold">{errorMsg}</p>
                  )}
                  {!apiClient.getToken() && (
                    <p className="text-trade-warn text-[10px]">
                      You must <Link href="/login" className="underline font-bold">sign in</Link> first before verifying admin elevation.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full py-2 px-4 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{verifying ? "Verifying with Worker..." : "Verify Server RBAC & Unlock"}</span>
                </button>
              </form>
            )}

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
          <span className="font-bold">VERIFIED ADMIN SESSION</span>
          <span className="text-[#8B95A7] hidden sm:inline">• Server-Enforced RBAC ({user.email})</span>
        </div>
        <button
          onClick={handleLockSession}
          className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#151A24] hover:bg-[#151A24] text-[#E8EDF5] border border-[#242B38] transition-colors text-[10px] font-semibold"
          title="Sign Out & Lock Console"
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
