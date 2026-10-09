import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site.config";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-3">{siteConfig.name}</h3>
          <p className="text-sm text-slate-400 mb-2">{siteConfig.description}</p>
          <p className="text-xs text-slate-500">{siteConfig.location.address}</p>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/rooms" className="hover:text-white">Our Rooms</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact & Location</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Customer Support</h4>
          <ul className="space-y-2 text-sm">
            <li>Phone: {siteConfig.contact.phone}</li>
            <li>Email: {siteConfig.contact.email}</li>
            <li>WhatsApp: {siteConfig.contact.whatsapp}</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Sri Lanka Tourism</h4>
          <p className="text-xs text-slate-400">
            Registered with Sri Lanka Tourism Development Authority (SLTDA).
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-slate-800 text-xs text-slate-500 text-center">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
};
