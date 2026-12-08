"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  Menu,
  X,
  Phone,
  User,
  Calendar,
  ChevronRight,
  LogOut,
  ShieldCheck,
  Check,
} from "lucide-react";
import { hotelInfo } from "@/data/hotel.data";

export const HotelHeader: React.FC = () => {
  const { user, isGuest, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinks = [
    { label: "Home", href: "#top", action: () => scrollToSection("top") },
    { label: "Rooms & Suites", href: "#rooms", action: () => scrollToSection("rooms") },
    { label: "Facilities", href: "#facilities", action: () => scrollToSection("facilities") },
    { label: "Gallery", href: "#gallery", action: () => scrollToSection("gallery") },
    { label: "About Us", href: "#about", action: () => scrollToSection("about") },
    { label: "Contact", href: "#contact", action: () => scrollToSection("contact") },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 shadow-sm border-b border-neutral-200 py-3.5"
          : "bg-white/90 border-b border-neutral-200/70 py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* 1. Hotel Logo & Name */}
          <Link
            href="/"
            className="flex items-center space-x-3 group focus:outline-none"
            aria-label="The Grand Luminary Hotel Home"
          >
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-brand-600/50 flex items-center justify-center text-brand-600 shadow-sm group-hover:border-brand-600 transition-colors">
              <span className="font-bold text-lg tracking-wider">GL</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base sm:text-lg tracking-wider text-neutral-900 leading-none group-hover:text-brand-600 transition-colors">
                {hotelInfo.name.toUpperCase()}
              </span>
              <span className="text-[10px] uppercase tracking-wide text-neutral-500 font-semibold mt-1">
                {hotelInfo.tagline}
              </span>
            </div>
          </Link>

          {/* 2. Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="text-xs uppercase tracking-wide font-bold text-neutral-700 hover:text-brand-600 transition-colors duration-200 py-1"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* 3. Header Action Buttons */}
          <div className="hidden sm:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-neutral-900 px-2.5 py-1 rounded-full bg-white border border-neutral-200">
                  Hi, {user.firstName || "Guest"}
                </span>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="text-[11px] font-bold text-brand-600 hover:text-brand-700 px-2.5 py-1 rounded-md border border-brand-600/40 hover:bg-brand-600/10 transition-colors"
                  >
                    Admin ↗
                  </Link>
                )}
                <button
                  onClick={() => logout()}
                  title="Sign out"
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-xs uppercase tracking-wide font-bold text-neutral-700 hover:text-brand-600 px-3 py-2 rounded-lg transition-colors duration-200"
              >
                Sign In
              </Link>
            )}

            {/* Prominent Book Now Button */}
            <button
              onClick={() => scrollToSection("booking-search")}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wide shadow-sm hover:shadow transition-all duration-200"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Now</span>
            </button>
          </div>

          {/* 4. Mobile Menu Button */}
          <div className="flex items-center space-x-2 lg:hidden">
            <button
              onClick={() => scrollToSection("booking-search")}
              className="sm:hidden px-3.5 py-1.5 rounded-full bg-brand-600 text-white text-[11px] font-bold uppercase tracking-wider"
            >
              Book Now
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-neutral-900 hover:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bg-white border-b border-neutral-200 shadow-sm animate-in slide-in-from-top-2 duration-200 z-50">
          <div className="max-w-7xl mx-auto px-6 py-6 space-y-4">
            <nav className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={link.action}
                  className="flex items-center justify-between text-left py-2.5 text-sm uppercase tracking-wide font-bold text-neutral-900 hover:text-brand-600 border-b border-white transition-colors"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-neutral-300" />
                </button>
              ))}
            </nav>

            <div className="pt-2 flex flex-col space-y-3">
              {user ? (
                <div className="flex items-center justify-between py-2 text-sm text-neutral-900">
                  <span className="font-semibold">Signed in as {user.firstName}</span>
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
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center text-xs uppercase tracking-wide font-bold text-neutral-900 bg-white rounded-xl hover:bg-neutral-200 transition-colors"
                >
                  Sign In to Account
                </Link>
              )}

              <button
                onClick={() => scrollToSection("booking-search")}
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs uppercase tracking-wide font-bold shadow-md flex items-center justify-center space-x-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Your Stay</span>
              </button>
            </div>

            <div className="pt-3 border-t border-white text-center text-xs text-neutral-500">
              <p className="italic">{hotelInfo.name} • {hotelInfo.addressPlaceholder}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
