'use client'

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCube, faUsers, faLayerGroup, faTags } from "@fortawesome/free-solid-svg-icons";

export default function StatisticsCard({ counts = {}, loading = false }) {
  const stats = [
    { label: "Products", value: counts.products, icon: faCube, color: "text-rose-500", bg: "bg-rose-100" },
    { label: "Customers", value: counts.customers, icon: faUsers, color: "text-cyan-500", bg: "bg-cyan-100" },
    { label: "Categories", value: counts.categories, icon: faLayerGroup, color: "text-indigo-500", bg: "bg-indigo-100" },
    { label: "Brands", value: counts.brands, icon: faTags, color: "text-emerald-500", bg: "bg-emerald-100" },
  ];

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-800">Statistics</h3>
        <span className="text-xs text-gray-400">Live catalog totals</span>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center ${stat.bg}`}>
              <FontAwesomeIcon icon={stat.icon} className={`${stat.color} text-xs sm:text-sm`} />
            </div>
            <div className="min-w-0">
              {loading ? (
                <div className="h-5 w-12 bg-gray-100 rounded animate-pulse mb-1" />
              ) : (
                <p className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                  {typeof stat.value === "number" ? stat.value.toLocaleString() : "—"}
                </p>
              )}
              <p className="text-[11px] sm:text-xs text-gray-500 truncate">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}