'use client'

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";

export default function CatalogPagination({
  page = 1,
  totalPages = 1,
  totalRecords = null,
  limit = 10,
  onPageChange,
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const count = typeof totalRecords === "number" ? totalRecords : null;
  const start = count && count > 0 ? (page - 1) * limit + 1 : (count === 0 ? 0 : (page - 1) * limit + 1);
  const end = count !== null ? Math.min(page * limit, count) : page * limit;

  // Build page numbers to display with smart ellipsis if > 7 pages
  const getPages = () => {
    if (safeTotalPages <= 7) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }
    if (page <= 4) {
      return [1, 2, 3, 4, 5, "...", safeTotalPages];
    }
    if (page >= safeTotalPages - 3) {
      return [1, "...", safeTotalPages - 4, safeTotalPages - 3, safeTotalPages - 2, safeTotalPages - 1, safeTotalPages];
    }
    return [1, "...", page - 1, page, page + 1, "...", safeTotalPages];
  };

  const pages = getPages();

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white select-none shrink-0 rounded-b-xl">
      <div className="text-xs text-gray-500">
        {count !== null ? (
          count === 0 ? (
            <span>No records found</span>
          ) : (
            <span>
              Showing <strong className="font-semibold text-gray-800">{start}</strong> to{" "}
              <strong className="font-semibold text-gray-800">{end}</strong> of{" "}
              <strong className="font-semibold text-gray-800">{count}</strong> records
            </span>
          )
        ) : (
          <span>
            Page <strong className="font-semibold text-gray-800">{page}</strong> of{" "}
            <strong className="font-semibold text-gray-800">{safeTotalPages}</strong>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed text-xs transition-colors cursor-pointer"
          title="Previous Page"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
        </button>

        {pages.map((pg, idx) =>
          pg === "..." ? (
            <span key={`dots-${idx}`} className="w-7 h-7 flex items-center justify-center text-xs text-gray-400 font-mono">
              …
            </span>
          ) : (
            <button
              key={pg}
              type="button"
              onClick={() => onPageChange(pg)}
              disabled={safeTotalPages <= 1 && pg === 1}
              className={`w-7 h-7 rounded-md text-xs font-medium border transition-colors ${
                page === pg
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs cursor-default"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
              }`}
            >
              {pg}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
          disabled={page >= safeTotalPages}
          className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed text-xs transition-colors cursor-pointer"
          title="Next Page"
        >
          <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
        </button>
      </div>
    </div>
  );
}
