'use client'

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCube,
  faUsers,
  faLayerGroup,
  faTags,
} from "@fortawesome/free-solid-svg-icons";

export default function KpiCards({ counts = {}, loading = false }) {
  const cards = [
    {
      label: "Total Products",
      value: counts.products,
      subtitle: "Catalog items",
      icon: faCube,
      color: "text-rose-600",
      bg: "bg-rose-50",
      border: "border-rose-100",
    },
    {
      label: "Total Customers",
      value: counts.customers,
      subtitle: "Registered users",
      icon: faUsers,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
      border: "border-cyan-100",
    },
    {
      label: "Total Categories",
      value: counts.categories,
      subtitle: "Product categories",
      icon: faLayerGroup,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-100",
    },
    {
      label: "Total Brands",
      value: counts.brands,
      subtitle: "Listed brands",
      icon: faTags,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-white rounded-xl border ${card.border} p-5 flex items-center gap-4 shadow-sm`}
        >
          {/* Icon */}
          <div className={`w-12 h-12 rounded-full ${card.bg} flex items-center justify-center shrink-0`}>
            <FontAwesomeIcon icon={card.icon} className={`${card.color} text-lg`} />
          </div>

          {/* Text */}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 truncate">{card.label}</p>
            {loading ? (
              <div className="h-6 w-16 bg-gray-100 rounded animate-pulse mt-1" />
            ) : (
              <p className="text-xl font-bold text-gray-800 mt-0.5">
                {typeof card.value === "number" ? card.value.toLocaleString() : "—"}
              </p>
            )}
            <p className="text-[11px] text-gray-400 mt-0.5 truncate">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
