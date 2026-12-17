"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { Menu, X, User, LogOut, ChevronDown, Calendar, ShieldCheck } from "lucide-react";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, isGuest, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);

  // If on the homepage, the custom TiffanyHeader is rendered directly
  if (pathname === "/") {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-neutral-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between">
        {/* Brand Logo */}
        <Logo />

        {/* Navigation Links */}
        <nav id="site-links" onClick={() => setMenuOpen(false)} className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto flex-col bg-white px-5 py-3 shadow-md max-lg:[&>a]:py-3 lg:static lg:flex lg:flex-row lg:items-center lg:space-x-8 lg:bg-transparent lg:p-0 lg:shadow-none text-xs uppercase tracking-wide font-bold text-neutral-700`}>
          <Link
            href="/rooms"
            className={`transition-colors py-1 ${
              pathname.startsWith("/rooms")
                ? "text-brand-600 border-b-2 border-brand-600"
                : "hover:text-brand-600"
            }`}
          >
            Rooms & Suites
          </Link>
          <Link
            href="/about"
            className={`transition-colors py-1 ${
              pathname.startsWith("/about")
                ? "text-brand-600 border-b-2 border-brand-600"
                : "hover:text-brand-600"
            }`}
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className={`transition-colors py-1 ${
              pathname.startsWith("/contact")
                ? "text-brand-600 border-b-2 border-brand-600"
                : "hover:text-brand-600"
            }`}
          >
            Contact & Inquiries
          </Link>
          <Link href="/bookings" className="lg:hidden">My bookings</Link>
          {user && <>
            <Link href="/dashboard" className="sm:hidden">Guest Portal</Link>
            {user.role === "ADMIN" && <Link href="/admin" className="sm:hidden">Admin Dashboard</Link>}
            <button type="button" onClick={logout} className="py-3 text-left sm:hidden">Sign Out</button>
          </>}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1 sm:gap-4">


          {/* User Authentication Menu */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                aria-label="Account" onClick={() => { setMenuOpen(false); setDropdownOpen(!dropdownOpen); }}
                className="flex items-center max-sm:hidden space-x-2 bg-neutral-100 hover:bg-neutral-200/80 px-3 py-1.5 rounded-full border border-neutral-200 transition-all text-xs font-bold text-neutral-800"
              >
                <div className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {user?.firstName?.charAt(0) || "U"}
                </div>
                <span className="hidden sm:inline">{user?.firstName}</span>
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute max-sm:left-[-6rem] sm:right-0 mt-2 w-52 bg-white rounded-2xl shadow-sm border border-neutral-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-1"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-3.5 py-2 border-b border-neutral-100">
                    <p className="text-xs font-bold text-neutral-900 truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-neutral-400" /> Guest Portal
                  </Link>
                  <Link
                    href="/bookings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" /> My Bookings
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-brand-600 hover:bg-brand-50 transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-600" /> Admin Dashboard
                    </Link>
                  )}
                  <div className="border-t border-neutral-100 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-500" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/bookings"
              className="hidden lg:block text-xs font-bold uppercase tracking-wider text-neutral-700 hover:text-brand-600 px-3 py-1.5 transition-colors"
            >
              My booking
            </Link>
          )}

          <Link
            href="/rooms"
            className="whitespace-nowrap px-3 sm:px-5 py-3 sm:py-2 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all"
          >
            Book Now
          </Link>
          <button type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen}
            aria-controls="site-links" className="p-2.5 lg:hidden"
            onClick={() => { setDropdownOpen(false); setMenuOpen(!menuOpen); }}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
};
