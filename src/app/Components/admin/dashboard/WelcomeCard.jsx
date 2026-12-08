'use client'

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxesStacked } from "@fortawesome/free-solid-svg-icons";

export default function WelcomeCard({
  totalProducts = null,
  lowStockCount = 0,
  outOfStockCount = 0,
  loading = false,
}) {
  return (
    <div className="bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl p-6 shadow-sm text-white flex flex-col justify-between h-full">
      <div>
        <p className="text-emerald-100 text-xs font-medium uppercase tracking-wider">Welcome back</p>
        <h2 className="text-lg font-bold mt-1">Catalog Overview</h2>
        <p className="text-emerald-100 text-sm mt-1.5 leading-relaxed">
          {loading
            ? "Loading your latest catalog and inventory counts…"
            : typeof totalProducts === "number"
              ? `You currently have ${totalProducts.toLocaleString()} product${totalProducts === 1 ? "" : "s"} in your catalog.`
              : "Monitor your store catalog and low-stock items from here."}
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-emerald-100 text-xs">Low-Stock Alerts</p>
          {loading ? (
            <div className="h-8 w-20 bg-white/20 rounded animate-pulse mt-1" />
          ) : (
            <p className="text-3xl font-bold mt-0.5">{lowStockCount}</p>
          )}
          {!loading && (
            <p className="text-emerald-100 text-[11px] mt-1">
              {outOfStockCount} out of stock
            </p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center text-2xl select-none">
          <FontAwesomeIcon icon={faBoxesStacked} />
        </div>
      </div>

      <Link
        href="/admin-panel/product-catalogs"
        className="mt-5 w-fit bg-surface text-primary text-xs font-semibold px-4 py-2 rounded-lg hover:bg-surface-muted transition-colors inline-block"
      >
        Manage Products
      </Link>
    </div>
  );
}