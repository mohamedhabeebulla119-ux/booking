import React from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AdminNewRoomPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/admin/rooms" className="text-xs text-brand-600 hover:underline">
        ← Back to Rooms
      </Link>
      <h1 className="text-2xl font-bold text-neutral-900">Add New Room</h1>

      <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
        <Input label="Room Number" placeholder="e.g. 102" />
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Room Type</label>
          <select className="w-full border border-neutral-300 rounded-lg p-2 text-sm bg-white">
            <option>Deluxe Ocean Suite</option>
            <option>Superior Garden Villa</option>
            <option>Presidential Suite</option>
          </select>
        </div>
        <Input label="Floor Number" type="number" defaultValue="1" />
        <Input label="Custom Price Overwrite (Optional LKR)" placeholder="Leave blank to use base type price" />
        <Button size="md">Create Room</Button>
      </div>
    </div>
  );
}
