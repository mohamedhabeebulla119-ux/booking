import React from "react";
import { Card } from "@/components/ui/card";

export default function CustomerReviewsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Reviews & Ratings</h1>
        <p className="text-xs text-slate-500 mt-1">Share your feedback on completed stays</p>
      </div>

      <Card>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-slate-800">Deluxe Ocean Suite</h3>
            <p className="text-xs text-amber-500 mt-0.5">★★★★★ 5.0</p>
          </div>
          <span className="text-xs text-slate-400">Stayed in Sept 2026</span>
        </div>
        <p className="text-sm text-slate-600 mt-3">
          &ldquo;Unbelievable ocean view and exceptional Sri Lankan breakfast. The staff were very hospitable.&rdquo;
        </p>
      </Card>
    </div>
  );
}
