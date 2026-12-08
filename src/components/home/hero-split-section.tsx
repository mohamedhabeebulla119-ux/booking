"use client";

import React, { useState } from "react";
import { isoDateFromToday } from "@/utils/date";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Twitter,
  Facebook,
  Phone,
  Calendar,
  ArrowRight,
  ChevronDown,
  Check,
} from "lucide-react";
import { CurrencySelector } from "@/components/common/currency-selector";
import { LanguageSelector } from "@/components/common/language-selector";
import { useAuth } from "@/features/auth/context/auth-context";
import { User as UserIcon, LogOut, Compass } from "lucide-react";


interface HeroSlide {
  id: number;
  image: string;
  roomName: string;
}

const slides: HeroSlide[] = [
  {
    id: 1,
    image: "/images/hotel-hero.jpg",
    roomName: "Deluxe Sunlit Suite",
  },
  {
    id: 2,
    image: "/images/hotel-hero-2.jpg",
    roomName: "Oceanfront Balcony Villa",
  },
];

export const HeroSplitSection: React.FC = () => {
  const router = useRouter();
  const { user, isGuest, logout } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [checkInDate, setCheckInDate] = useState(isoDateFromToday(1));
  const [checkOutDate, setCheckOutDate] = useState(isoDateFromToday(3));
  const [roomType, setRoomType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleBookNow = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("checkIn", checkInDate || isoDateFromToday(1));
    params.set("checkOut", checkOutDate || isoDateFromToday(3));
    if (roomType) params.set("room", roomType);
    params.set("adults", "2");
    router.push(`/rooms?${params.toString()}`);
  };


  return (
    <div className="w-full bg-brand-700 py-6 sm:py-10 px-3 sm:px-8 lg:px-14">
      {/* Centered Main Hero Card */}
      <div className="max-w-[1440px] mx-auto rounded-2xl sm:rounded-[2.5rem] shadow-sm overflow-hidden bg-white border border-neutral-200/40">
        
        {/* ===================== TOP NAVIGATION (SPLIT) ===================== */}
        <header className="grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Navigation (Warm Light Gray #EAE7E2) */}
          <div className="lg:col-span-7 bg-neutral-200 px-6 sm:px-10 py-5 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-8 h-8 rounded-full border border-neutral-700 flex items-center justify-center font-bold text-neutral-900 group-hover:scale-105 transition-transform">
                <Check className="w-4 h-4 text-neutral-800" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-neutral-900 text-sm tracking-wide uppercase">
                  YOUR LOGO
                </span>
              </div>
            </Link>

            <nav className="hidden sm:flex items-center space-x-8 text-[11px] font-bold tracking-wide text-neutral-600 uppercase">
              <Link href="/rooms" className="hover:text-brand-600 transition-colors">
                Event
              </Link>
              <Link href="/rooms" className="hover:text-brand-600 transition-colors">
                Gallery
              </Link>
              <Link href="/rooms" className="hover:text-brand-600 transition-colors">
                Room & Services
              </Link>
            </nav>
          </div>

          {/* Right Navigation (Vibrant Warm Coral #FA5B29) */}
          <div className="lg:col-span-5 bg-brand-600 px-6 sm:px-8 py-5 flex items-center justify-between">
            <nav className="hidden md:flex items-center space-x-6 text-[11px] font-bold tracking-wide text-white/90 uppercase">
              <Link href="/about" className="hover:text-white transition-colors">
                About
              </Link>
              <Link href="/rooms" className="hover:text-white transition-colors">
                News
              </Link>
              <Link href="/rooms" className="hover:text-white transition-colors">
                Pricing
              </Link>
            </nav>

            {/* User status & Search Bar */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Guest / User Badge */}
              {isGuest ? (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-2.5 py-1 rounded-full border border-white/40 transition-colors"
                >
                  <Compass className="w-3 h-3" />
                  <span className="hidden sm:inline">Guest •</span> Sign In
                </Link>
              ) : (
                <div className="flex items-center space-x-1.5 bg-white/20 px-2.5 py-1 rounded-full border border-white/40 text-white text-xs font-bold">
                  <span className="w-5 h-5 rounded-full bg-white text-brand-600 flex items-center justify-center text-[10px] font-bold">
                    {user?.firstName?.charAt(0) || "U"}
                  </span>
                  <span className="hidden sm:inline">{user?.firstName}</span>
                  <button
                    type="button"
                    onClick={() => logout()}
                    title="Sign Out"
                    className="text-white/80 hover:text-white pl-1"
                  >
                    <LogOut className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Pill Search Bar */}
              <div className="relative flex items-center border border-white/80 rounded-full px-3 py-1 bg-transparent hover:bg-white/10 transition">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white placeholder-white/80 text-xs font-normal w-16 sm:w-20 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Search"
                  onClick={() => router.push(`/rooms?q=${encodeURIComponent(searchQuery)}`)}
                  className="text-white hover:text-neutral-100 pl-1"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Currency & Language toggles */}
              <div className="hidden 2xl:flex items-center space-x-1 pl-1">
                <CurrencySelector />
                <LanguageSelector />
              </div>
            </div>
          </div>

        </header>

        {/* ===================== HERO MAIN SPLIT BODY ===================== */}
        <section className="relative grid grid-cols-1 lg:grid-cols-12 min-h-[540px] lg:min-h-[600px] bg-neutral-200">
          
          {/* LEFT HALF: Hotel Room Image Showcase */}
          <div className="lg:col-span-7 relative bg-neutral-200 p-4 sm:p-7 flex flex-col justify-between">
            
            {/* The Big Hotel Bedroom Photo Frame with deep curved top-right corner */}
            <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[490px] rounded-2xl sm:rounded-3xl rounded-tr-[5.5rem] sm:rounded-tr-[8rem] overflow-hidden shadow-md group">
              <Image
                src={slides[currentSlide].image}
                alt={slides[currentSlide].roomName}
                fill
                priority
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />

              {/* Subtle bottom gradient */}
              <div className="absolute inset-0 bg-black/35 pointer-events-none" />

              {/* Slider Arrows (Bottom Left of photo) */}
              <div className="absolute bottom-6 left-6 z-10 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous image"
                  className="w-8 h-8 rounded-full bg-white/75 hover:bg-white text-neutral-800 shadow flex items-center justify-center transition active:scale-90"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next image"
                  className="w-8 h-8 rounded-full bg-white/75 hover:bg-white text-neutral-800 shadow flex items-center justify-center transition active:scale-90"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Left Toolbar: Dark Phone Icon + Social Media Bar */}
            <div className="mt-3 flex items-center space-x-3">
              <Link
                href="/contact"
                className="w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center shadow hover:bg-black transition-transform hover:scale-105"
                title="Contact"
              >
                <Phone className="w-3.5 h-3.5" />
              </Link>

              {/* Social Bar */}
              <div className="flex items-center space-x-4 px-4 py-1.5 bg-neutral-200/70 rounded-full text-neutral-700 text-xs">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand-600 transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand-600 transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand-600 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT HALF: Solid Warm Coral Background */}
          <div className="lg:col-span-5 bg-brand-600 p-8 sm:p-12 lg:p-14 flex flex-col justify-center text-white relative">
            <div className="max-w-md">
              
              {/* Bold Typography matching reference */}
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold uppercase tracking-tight leading-[1.08] text-white">
                <span className="block font-semibold tracking-wide text-white">FIND YOUR</span>
                <span className="block font-bold text-white mt-1">OWN <span className="font-light">ROOM</span></span>
              </h1>

              {/* Description Paragraph */}
              <p className="mt-6 text-xs sm:text-sm text-white/95 leading-relaxed font-normal">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque at risus et 
                exrhoncus bibendum viverra id est. Aenean euismod mattis sagittis. Donec 
                hendrerit sed eros blandit faucibus.
              </p>

              {/* Learn More Pill Button */}
              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-block px-7 py-2.5 bg-white text-brand-600 font-bold text-xs uppercase tracking-wider rounded-full shadow-md hover:bg-neutral-50 transition transform hover:-translate-y-0.5"
                >
                  Learn More
                </Link>
              </div>

            </div>
          </div>

          {/* ===================== FLOATING BOOKING BAR ===================== */}
          {/* Overlapping the photo bottom and the orange right side */}
          <div className="lg:absolute lg:bottom-6 lg:left-[38%] lg:-translate-x-1/2 w-full lg:w-[68%] max-w-3xl px-4 sm:px-6 lg:px-0 mt-4 lg:mt-0 z-20">
            <form
              onSubmit={handleBookNow}
              className="bg-white rounded-2xl lg:rounded-full p-2.5 sm:p-3 shadow-sm border border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 w-full sm:flex-1 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                
                {/* 1. Check in */}
                <div className="px-4 py-1.5 text-left relative">
                  <label className="block text-[11px] font-bold text-brand-600">
                    Check in
                  </label>
                  <div className="mt-0.5">
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full text-xs font-semibold text-neutral-500 uppercase tracking-wider bg-transparent focus:outline-none cursor-pointer"
                      placeholder="SELECT"
                    />
                  </div>
                </div>

                {/* 2. Check out */}
                <div className="px-4 py-1.5 text-left relative">
                  <label className="block text-[11px] font-bold text-brand-600">
                    Check out
                  </label>
                  <div className="mt-0.5">
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full text-xs font-semibold text-neutral-500 uppercase tracking-wider bg-transparent focus:outline-none cursor-pointer"
                      placeholder="SELECT"
                    />
                  </div>
                </div>

                {/* 3. Room */}
                <div className="px-4 py-1.5 text-left relative">
                  <label className="block text-[11px] font-bold text-brand-600">
                    Room
                  </label>
                  <div className="mt-0.5">
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="w-full text-xs font-semibold text-neutral-500 uppercase tracking-wider bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="">SELECT</option>
                      <option value="deluxe">Deluxe Suite</option>
                      <option value="villa">Ocean Villa</option>
                      <option value="presidential">Presidential Suite</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* BOOK NOW Button (Muted Warm Taupe / Soft Stone) */}
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 bg-neutral-400 hover:bg-neutral-500 text-white font-bold text-[11px] uppercase tracking-wide rounded-2xl sm:rounded-full shadow transition-all active:scale-95 shrink-0"
              >
                Book Now
              </button>
            </form>
          </div>

        </section>

      </div>
    </div>
  );
};
