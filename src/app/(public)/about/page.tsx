import React from "react";
import { siteConfig } from "@/config/site.config";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-neutral-900 mb-4">About {siteConfig.name}</h1>
      <p className="text-neutral-600 leading-relaxed mb-6">
        Set on the golden beaches of Trincomalee on Sri Lanka's east coast, {siteConfig.name} offers world-class hospitality, blending traditional Sri Lankan warmth with contemporary luxury.
      </p>
    </div>
  );
}
