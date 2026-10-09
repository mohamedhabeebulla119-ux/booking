import Link from "next/link";
import { siteConfig } from "@/config/site.config";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-sky-900 to-indigo-900 text-white py-24 px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl">
          Experience Sri Lanka’s Coastal Serenity
        </h1>
        <p className="mt-4 text-lg text-sky-100 max-w-2xl">
          Luxury beachfront stays in Bentota. Book your room with real-time availability, multi-currency support, and best rate guarantee.
        </p>

        {/* Quick Search Bar Placeholder */}
        <div className="mt-8 bg-white p-4 rounded-2xl shadow-xl max-w-3xl w-full grid grid-cols-1 sm:grid-cols-4 gap-3 text-left text-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase">Check-in</label>
            <input type="date" className="w-full text-sm font-medium border border-slate-200 rounded p-1.5 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase">Check-out</label>
            <input type="date" className="w-full text-sm font-medium border border-slate-200 rounded p-1.5 focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase">Guests</label>
            <select className="w-full text-sm font-medium border border-slate-200 rounded p-1.5 focus:outline-none bg-white">
              <option>1 Adult</option>
              <option>2 Adults</option>
              <option>2 Adults, 1 Child</option>
            </select>
          </div>
          <div className="flex items-end">
            <Link
              href="/rooms"
              className="w-full py-2 bg-sky-600 text-white font-medium rounded-lg text-sm text-center hover:bg-sky-700 transition-colors"
            >
              Search
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Rooms / Sri Lanka Highlights Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Accommodations</h2>
            <p className="text-slate-500 text-sm mt-1">Handpicked suites and beach villas designed for comfort</p>
          </div>
          <Link href="/rooms" className="text-sky-600 text-sm font-semibold hover:underline">
            View All Rooms →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <div className="h-44 bg-slate-100 rounded-lg mb-4 flex items-center justify-center text-slate-400">Deluxe Ocean Suite</div>
            <h3 className="font-bold text-slate-800">Deluxe Ocean Suite</h3>
            <p className="text-xs text-slate-500 mt-1">Direct Indian ocean views, king bed, private balcony.</p>
          </div>
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <div className="h-44 bg-slate-100 rounded-lg mb-4 flex items-center justify-center text-slate-400">Garden Villa</div>
            <h3 className="font-bold text-slate-800">HotelBoss Garden Villa</h3>
            <p className="text-xs text-slate-500 mt-1">Lush tropical garden surroundings, private plunge pool.</p>
          </div>
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <div className="h-44 bg-slate-100 rounded-lg mb-4 flex items-center justify-center text-slate-400">Presidential Beach Suite</div>
            <h3 className="font-bold text-slate-800">Presidential Beach Suite</h3>
            <p className="text-xs text-slate-500 mt-1">Exclusive beach access, spacious dining area, butler service.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
