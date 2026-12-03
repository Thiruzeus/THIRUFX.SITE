"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Menu, X } from "lucide-react";

export default function PublicNavbar() {
  const pathname = usePathname();
  const normalizedPath = pathname ? pathname.replace(/\/$/, "") || "/" : "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Features", href: "/features" },
    { label: "About", href: "/about" },
  ];

  const ensureNav = (targetHref: string) => {
    if (typeof window === "undefined") return;
    const startPath = window.location.pathname;
    const targetNorm = targetHref.replace(/\/$/, "") || "/";
    if ((startPath.replace(/\/$/, "") || "/") === targetNorm) return;
    setTimeout(() => {
      if (window.location.pathname === startPath) {
        window.location.assign(targetHref);
      }
    }, 200);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#080A0F] border-b border-[#252B36]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6] rounded-sm"
        >
          <div className="w-7 h-7 rounded-sm bg-[#C62828] flex items-center justify-center text-white">
            <Zap className="w-4 h-4 fill-current stroke-none" />
          </div>
          <span className="font-sans font-bold text-lg tracking-tight text-[#F1F3F6]">
            THIRU<span className="text-[#E53935]">FX</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = normalizedPath === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => ensureNav(link.href)}
                className={`px-3.5 py-2 text-sm font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6] ${
                  isActive
                    ? "text-[#F1F3F6] bg-[#10141D]"
                    : "text-[#939BAA] hover:text-[#F1F3F6] hover:bg-[#10141D]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            onClick={() => ensureNav("/login")}
            className="text-sm font-medium text-[#939BAA] hover:text-[#F1F3F6] px-3 py-2 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
          >
            Login
          </Link>
          <Link
            href="/register"
            onClick={() => ensureNav("/register")}
            className="px-4 py-2 rounded-sm bg-[#C62828] hover:bg-[#B71C1C] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-sm text-[#939BAA] hover:text-[#F1F3F6] hover:bg-[#10141D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
          aria-label="Toggle Navigation Menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#080A0F] border-b border-[#252B36] px-4 pt-2 pb-5 space-y-3">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = normalizedPath === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-sm text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6] ${
                    isActive
                      ? "text-[#F1F3F6] bg-[#10141D]"
                      : "text-[#939BAA] hover:text-[#F1F3F6] hover:bg-[#10141D]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-[#252B36] flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2 text-sm font-medium text-[#939BAA] hover:text-[#F1F3F6] border border-[#252B36] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2 text-sm font-semibold bg-[#C62828] hover:bg-[#B71C1C] text-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1F3F6]"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
