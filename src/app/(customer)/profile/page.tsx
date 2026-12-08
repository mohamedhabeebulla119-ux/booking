import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CustomerProfilePage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Profile & Preferences</h1>
        <p className="text-xs text-neutral-500 mt-1">Manage personal information and contact settings</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="First Name" defaultValue="John" />
          <Input label="Last Name" defaultValue="Doe" />
        </div>
        <Input label="Email" defaultValue="john.doe@example.com" disabled />
        <Input label="Phone Number" defaultValue="+94 77 123 4567" />
        <Input label="Country of Residence" defaultValue="Sri Lanka" />
        <Button size="md">Save Changes</Button>
      </div>
    </div>
  );
}
