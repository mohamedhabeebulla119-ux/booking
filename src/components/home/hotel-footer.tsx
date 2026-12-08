"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  ShieldCheck,
  ArrowUp,
  Info,
  Check,
} from "lucide-react";
import { hotelInfo } from "@/data/hotel.data";

export const HotelFooter: React.FC = () => {
  const [activeLegalModal, setActiveLegalModal] = useState<"privacy" | "terms" | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer id="contact" className="bg-neutral-900 text-neutral-300 pt-16 pb-12 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid: 4 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-neutral-800/80">
          {/* Col 1: Hotel Brand & Description (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-brand-600/50 flex items-center justify-center text-brand-600 shadow-sm">
                <span className="font-bold text-lg">GL</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-wider text-white">
                  {hotelInfo.name.toUpperCase()}
                </span>
                <span className="text-[10px] uppercase tracking-wide text-brand-600 font-bold">
                  {hotelInfo.tagline}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              {hotelInfo.description}
            </p>

            {/* Social Media Links */}
            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-2">
                Connect With Us
              </span>
              <div className="flex items-center space-x-3 text-neutral-400">
                <a
                  href="#contact"
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-brand-600 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                  aria-label="Instagram profile"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-brand-600 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                  aria-label="Facebook page"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-brand-600 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                  aria-label="Twitter account"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-brand-600 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                  aria-label="LinkedIn profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Navigation Links (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-400">
              <li>
                <button
                  onClick={() => scrollToSection("top")}
                  className="hover:text-brand-600 transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("rooms")}
                  className="hover:text-brand-600 transition-colors"
                >
                  Rooms & Suites
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("facilities")}
                  className="hover:text-brand-600 transition-colors"
                >
                  Hotel Facilities
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("gallery")}
                  className="hover:text-brand-600 transition-colors"
                >
                  Visual Gallery
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("about")}
                  className="hover:text-brand-600 transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-brand-600 hover:text-brand-600 font-semibold inline-flex items-center space-x-1"
                >
                  <span>Admin Portal ↗</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact & Address Placeholders (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact & Inquiries (Placeholders)
            </h4>

            {/* Clearly marked placeholder banner */}
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-[11px] text-neutral-400 leading-relaxed flex items-start space-x-2">
              <Info className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
              <span>
                Demonstration placeholders: No real customer or hotel contact information is fabricated.
              </span>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-300">
              {/* Address Placeholder */}
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Address Placeholder</span>
                  <span className="text-neutral-400">{hotelInfo.addressPlaceholder}</span>
                </div>
              </div>

              {/* Phone Placeholder */}
              <div className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Phone Inquiries (Demo)</span>
                  <span className="text-neutral-400">{hotelInfo.phonePlaceholder}</span>
                </div>
              </div>

              {/* Email Placeholder */}
              <div className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Email Reservations (Demo)</span>
                  <span className="text-neutral-400">{hotelInfo.emailPlaceholder}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright and Legal Links */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            <p>
              © {new Date().getFullYear()} {hotelInfo.name}. All rights reserved.
              <span className="hidden sm:inline"> • Crafted for premium hospitality demonstration.</span>
            </p>
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={() => setActiveLegalModal("privacy")}
              className="hover:text-neutral-300 underline underline-offset-4 transition"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setActiveLegalModal("terms")}
              className="hover:text-neutral-300 underline underline-offset-4 transition"
            >
              Terms & Conditions
            </button>
            <button
              onClick={scrollToTop}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-brand-600 hover:text-white flex items-center justify-center transition border border-white/10"
              title="Scroll to top"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Legal Dialog Modal for Privacy / Terms */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 text-neutral-900 border border-neutral-200 shadow-sm relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-xl font-bold">
                {activeLegalModal === "privacy" ? "Privacy Policy (Demo Notice)" : "Terms & Conditions (Demo Notice)"}
              </h3>
              <button
                onClick={() => setActiveLegalModal(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 transition"
              >
                ✕
              </button>
            </div>

            <div className="text-xs sm:text-sm text-neutral-600 space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              <p>
                <strong>Demonstration Statement:</strong> This website is built as an interactive hotel booking frontend experience. Any sample guest interactions, cookies, and local session tokens are used solely for UI preview and demonstration purposes.
              </p>
              <p>
                No personal data, real credit cards, or actual financial transactions are processed on this site.
              </p>
              <p>
                Standard guest privacy rights, encryption standards, and booking policies will be fully instituted upon official production launch.
              </p>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex justify-end">
              <button
                onClick={() => setActiveLegalModal(null)}
                className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-600 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
