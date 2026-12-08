'use client'

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBoxOpen,
  faSpinner,
  faTriangleExclamation,
  faArrowRotateRight,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

export default function LowStockProducts({
  products = [],
  loading = false,
  error = null,
  onRetry,
  threshold = 10,
}) {
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Low-Stock Products</h3>
          <p className="text-xs text-text-muted mt-0.5">
            Products with stock &le; {threshold} units
          </p>
        </div>
        <Link
          href="/admin-panel/product-catalogs"
          className="text-xs text-primary hover:underline font-medium transition-colors whitespace-nowrap"
        >
          View all
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 gap-2.5">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-xl" />
          <p className="text-xs text-text-muted">Checking product inventory…</p>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 gap-2.5 text-center">
          <div className="w-10 h-10 rounded-full bg-red-500/10 text-danger flex items-center justify-center">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </div>
          <p className="text-xs text-danger font-medium">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-primary text-xs font-medium hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : products.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 gap-2 text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-success flex items-center justify-center">
            <FontAwesomeIcon icon={faCircleCheck} />
          </div>
          <p className="text-xs font-medium text-text-primary">All products are well stocked</p>
          <p className="text-[11px] text-text-muted">No items currently at or below {threshold} units.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Product</th>
                <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Category</th>
                <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Brand</th>
                <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Price</th>
                <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Stock</th>
                <th className="text-left text-xs font-medium text-text-muted pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {products.map((item) => {
                const isOut = item.stock <= 0;
                const price = item.salePrice || item.actualPrice;
                return (
                  <tr key={item.id} className="hover:bg-surface-muted transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-8 h-8 rounded-md object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-md bg-surface-muted flex items-center justify-center text-text-muted shrink-0">
                            <FontAwesomeIcon icon={faBoxOpen} className="text-xs" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-text-primary truncate max-w-[180px]">{item.name}</p>
                          {item.sku && <p className="text-[10px] font-mono text-text-muted">{item.sku}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-text-secondary whitespace-nowrap">
                      {item.categoryName || "—"}
                    </td>
                    <td className="py-3 pr-4 text-xs text-text-secondary whitespace-nowrap">
                      {item.brandName || "—"}
                    </td>
                    <td className="py-3 pr-4 text-xs font-semibold text-text-primary whitespace-nowrap">
                      {price !== "" && price !== null && price !== undefined ? `₹${Number(price).toLocaleString()}` : "—"}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          isOut
                            ? "bg-red-500/10 text-danger border-red-500/25"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                        }`}
                      >
                        {isOut ? "Out of stock (0)" : `${item.stock} left`}
                      </span>
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                          item.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                            : "bg-surface-muted text-text-muted border-border"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
