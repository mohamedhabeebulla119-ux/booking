"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { useAuth } from "@/features/auth/context/auth-context";
import { Menu, X, LogOut, User, Calendar, ShieldCheck } from "lucide-react";

export const TiffanyHeader: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Rooms & Suites", href: "/rooms" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="absolute top-0 left-0 right-0 z-40 border-b border-sunset bg-brand-600 text-white py-1.5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 1. Brand Logo */}
          <Logo tone="light" />

          {/* 2. Desktop Navigation Menu */}
          <nav className="hidden xl:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[13px] font-medium tracking-wide text-white/90 hover:text-brand-300 transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* 3. Right Action Controls */}
          <div className="hidden xl:flex items-center space-x-5 text-sm">

            {/* Authentication Indicator */}
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  href="/dashboard"
                  className="flex items-center space-x-1.5 text-xs font-semibold text-white hover:text-brand-300 transition"
                >
                  <User className="w-3.5 h-3.5 text-brand-300" />
                  <span>{user.firstName || "Account"}</span>
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="text-[11px] font-bold text-brand-300 hover:underline"
                  >
                    Admin ↗
                  </Link>
                )}
                <button
                  onClick={() => logout()}
                  title="Sign out"
                  className="text-white/60 hover:text-white transition p-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/bookings"
                className="text-xs font-semibold text-white/90 hover:text-white transition"
              >
                My booking
              </Link>
            )}

            {/* Book Now */}
            <Link
              href="/rooms"
              className="inline-flex items-center justify-center px-6 py-2 rounded-full bg-sunset hover:bg-sunset-hover active:scale-95 text-sunset-ink text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-md transition-all duration-200"
            >
              Book Now
            </Link>
          </div>

          {/* 4. Mobile Menu Toggle */}
          <div className="flex items-center gap-1 xl:hidden">
            <Link
              href="/rooms"
              className="whitespace-nowrap px-3 py-3 rounded-full bg-sunset text-sunset-ink hover:bg-sunset-hover text-xs font-bold uppercase tracking-wider"
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen} className="p-2.5 rounded-lg text-white hover:bg-white/10 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto bg-white text-neutral-900 border-b border-neutral-200 px-6 py-6 space-y-4 animate-in slide-in-from-top-2">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold tracking-wide text-neutral-700 hover:text-brand-600 py-2 border-b border-neutral-200 transition"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-2 flex flex-col space-y-3">
            {user ? (
              <div className="flex items-center justify-between text-sm text-neutral-700 py-2">
                <span>Signed in as {user.firstName}</span>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs text-red-600 font-bold"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center text-xs uppercase tracking-wide font-bold text-neutral-900 border border-neutral-200 hover:bg-neutral-50 rounded-xl transition"
              >
                My booking
              </Link>
            )}

            <Link
              href="/rooms"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 bg-sunset hover:bg-sunset-hover text-sunset-ink rounded-xl text-xs uppercase tracking-wide font-bold text-center transition"
            >
              Book Your Stay
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
