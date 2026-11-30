"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlatform } from "@/context/PlatformContext";
import {
  Zap,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

export default function PublicNavbar() {
  const pathname = usePathname();
  const { user } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "Terminal", href: "/terminal" },
    { label: "Indicators", href: "/indicators" },
    { label: "Journal", href: "/journal" },
    { label: "Tools", href: "/tools" },
    { label: "Education", href: "/education" },
    { label: "Community", href: "/community" },
    { label: "Pricing", href: "/pricing" },
    { label: "Docs", href: "/docs" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#08080a]/90 border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between">
          {/* Brand Logo: Bolt mark + THIRUFX in Anton */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-sm bg-accent flex items-center justify-center text-accent-ink transition-transform group-hover:scale-105">
              <Zap className="w-4 h-4 fill-current stroke-none" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-2xl tracking-tight text-text uppercase">
                THIRU<span className="text-accent">FX</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-all relative ${
                    isActive
                      ? "text-accent"
                      : "text-text-2 hover:text-text hover:bg-surface-1"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-accent" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-text-2 hover:text-text px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard/terminal"
              className="btn-primary flex items-center gap-1.5 text-xs px-4 py-2 font-semibold shadow-md"
            >
              <span>Enter Terminal</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-sm text-text-2 hover:text-text hover:bg-surface-2 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#08080a] border-b border-line px-4 pt-2 pb-6 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2.5 rounded-sm text-xs font-semibold ${
                    pathname === link.href
                      ? "text-accent bg-surface-2"
                      : "text-text-2 hover:text-text hover:bg-surface-1"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-line flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-xs font-semibold text-text-2 hover:text-text"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard/terminal"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary text-center py-2.5 text-xs font-bold"
              >
                Enter Terminal
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Mandatory Status Line Strip */}
      <div className="bg-[#0e0e12] border-b border-line py-1.5 px-4 text-center text-[11px] font-mono text-muted select-none">
        <span className="text-trade-warn font-semibold">STATUS:</span> THIRUFX Ecosystem 2.0 in active development. Market execution operates on zero-risk paper simulation.
      </div>
    </>
  );
}
