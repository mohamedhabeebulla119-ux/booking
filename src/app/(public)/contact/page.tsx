import React from "react";
import { siteConfig } from "@/config/site.config";

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-neutral-900 mb-6">Contact & Location</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-neutral-600">
        <div>
          <h2 className="font-semibold text-neutral-800 text-lg mb-2">HotellBos</h2>
          <p>{siteConfig.location.address}</p>
          <p className="mt-4"><strong>Phone:</strong> {siteConfig.contact.phone}</p>
          <p><strong>WhatsApp:</strong> {siteConfig.contact.whatsapp}</p>
          <p><strong>Email:</strong> {siteConfig.contact.email}</p>
        </div>
        <div className="bg-neutral-100 rounded-xl p-6 flex items-center justify-center text-neutral-400">
          Google Map Sri Lanka Location
        </div>
      </div>
    </div>
  );
}
