import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminReviewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Review Moderation</h1>
        <p className="text-xs text-slate-500 mt-1">Approve or hide customer reviews on the public site</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-slate-900">Deluxe Ocean Suite - John Doe</h3>
            <p className="text-xs text-amber-500">★★★★★ 5/5</p>
          </div>
          <Badge variant="warning">Pending Approval</Badge>
        </div>
        <p className="text-sm text-slate-600">
          &ldquo;Unbelievable ocean view and exceptional Sri Lankan breakfast. The staff were very hospitable.&rdquo;
        </p>
        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <Button size="sm">Approve Review</Button>
          <Button size="sm" variant="outline">Reject</Button>
        </div>
      </div>
    </div>
  );
}
