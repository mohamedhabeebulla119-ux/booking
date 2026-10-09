import React from "react";
import Link from "next/link";
import { CurrencySelector } from "./currency-selector";
import { LanguageSelector } from "./language-selector";

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-sky-700 tracking-tight">
          HotelBoss
        </Link>
        <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-700">
          <Link href="/rooms" className="hover:text-sky-600 transition-colors">Rooms & Suites</Link>
          <Link href="/about" className="hover:text-sky-600 transition-colors">About</Link>
          <Link href="/contact" className="hover:text-sky-600 transition-colors">Contact</Link>
        </nav>
        <div className="flex items-center space-x-4">
          <CurrencySelector />
          <LanguageSelector />
          <Link
            href="/login"
            className="text-sm font-medium text-slate-700 hover:text-sky-600"
          >
            Sign In
          </Link>
          <Link
            href="/rooms"
            className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700 transition-colors"
          >
            Book Now
          </Link>
        </div>
      </div>
    </header>
  );
};
