import React from "react";

export const StatsOverviewCards: React.FC = () => {
  const stats = [
    { label: "Total Bookings", value: "128", change: "+12% this month" },
    { label: "Current Occupancy", value: "82%", change: "+5% vs last week" },
    { label: "Revenue (LKR)", value: "Rs. 4.2M", change: "+18% vs last month" },
    { label: "Pending Check-ins", value: "14", change: "Today" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <div key={idx} className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
          <p className="text-xs font-medium text-neutral-500">{stat.label}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">{stat.value}</p>
          <p className="text-xs text-emerald-600 mt-1 font-medium">{stat.change}</p>
        </div>
      ))}
    </div>
  );
};
