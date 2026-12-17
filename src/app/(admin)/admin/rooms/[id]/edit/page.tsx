import React from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function AdminEditRoomPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/admin/rooms" className="text-xs text-brand-600 hover:underline">
        ← Back to Rooms
      </Link>
      <h1 className="text-2xl font-bold text-neutral-900">Edit Room {(await params).id}</h1>

      <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
        <Input label="Room Number" defaultValue={(await params).id} />
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
          <select className="w-full border border-neutral-300 rounded-lg p-2 text-sm bg-white">
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
          </select>
        </div>
        <Button size="md">Save Room Changes</Button>
      </div>
    </div>
  );
}
