"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/common/logo";
import { useHotelInfo } from "@/features/settings/use-hotel-info";
import { siteConfig } from "@/config/site.config";

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const hotel = useHotelInfo(); // contact details from admin Settings

  // The home page has its own full-screen hero instead
  if (pathname === "/") return null;
  const phone = pathname === "/contact" ? siteConfig.contact.whatsapp : hotel?.contactPhone;

  return (
    <footer className="bg-white text-neutral-600 pt-14 pb-10 border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <div className="mb-4">
            <Logo />
          </div>
          {hotel?.address && <p className="text-xs text-neutral-600 leading-relaxed">{hotel.address}</p>}
        </div>

        <div>
          <h4 className="text-neutral-900 font-bold text-xs uppercase tracking-wide mb-4">Pages</h4>
          <ul className="space-y-2.5 text-xs text-neutral-600">
            <li><Link href="/rooms" className="hover:text-brand-600 transition-colors">Rooms &amp; prices</Link></li>
            <li><Link href="/about" className="hover:text-brand-600 transition-colors">About</Link></li>
            <li><Link href="/contact" className="hover:text-brand-600 transition-colors">Contact</Link></li>
            <li><Link href="/bookings" className="hover:text-brand-600 transition-colors">My bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-neutral-900 font-bold text-xs uppercase tracking-wide mb-4">Contact</h4>
          <ul className="space-y-2 text-xs text-neutral-600">
            {phone && (
              <li>
                Phone: <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-brand-600">{phone}</a>
              </li>
            )}
            {hotel?.contactEmail && (
              <li>
                Email: <a href={`mailto:${hotel.contactEmail}`} className="hover:text-brand-600">{hotel.contactEmail}</a>
              </li>
            )}
            {hotel?.cancellationPolicy && <li className="pt-2 text-neutral-500">{hotel.cancellationPolicy}</li>}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-neutral-200 text-xs text-neutral-500">
        <p>© {new Date().getFullYear()} {siteConfig.name} ({siteConfig.domain})</p>
      </div>
    </footer>
  );
};
