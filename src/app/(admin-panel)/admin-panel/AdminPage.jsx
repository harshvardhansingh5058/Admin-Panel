'use client'

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faArrowRotateRight } from "@fortawesome/free-solid-svg-icons";
import KpiCards from "../../Components/admin/dashboard/KpiCards";
import WelcomeCard from "../../Components/admin/dashboard/WelcomeCard";
import LowStockProducts from "../../Components/admin/dashboard/LowStockProducts";
import { getToken } from "@/lib/adminApi";
import { getApiError } from "@/lib/apiError";

const PRODUCT_API  = process.env.NEXT_PUBLIC_PRODUCT_API_BASE  || "http://localhost:8000/api/admin/products";
const USER_API     = process.env.NEXT_PUBLIC_USER_API_BASE     || "http://localhost:8000/api/admin/users";
const CATEGORY_API = process.env.NEXT_PUBLIC_CATEGORY_API_BASE || "http://localhost:8000/api/admin/category";
const BRAND_API    = process.env.NEXT_PUBLIC_BRAND_API_BASE    || "http://localhost:8000/api/admin/brand";

const LOW_STOCK_THRESHOLD = 10;

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function AdminPage() {
  const [counts, setCounts] = useState({
    products: null,
    customers: null,
    categories: null,
    brands: null,
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [productsError, setProductsError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    setProductsError(null);

    const headers = authHeaders();
    const [prodResult, userResult, catResult, brandResult] = await Promise.allSettled([
      axios.post(`${PRODUCT_API}/view`,  { page: 1, limit: 1000 }, { headers }),
      axios.post(`${USER_API}/view`,     { page: 1, limit: 1 },    { headers }),
      axios.post(`${CATEGORY_API}/view`, { page: 1, limit: 1 },    { headers }),
      axios.post(`${BRAND_API}/view`,    { page: 1, limit: 1 },    { headers }),
    ]);

    const extractTotal = (res) => {
      const pag = res.data?._paginate;
      if (typeof pag?.total_records === "number") return pag.total_records;
      const raw = res.data?._data ?? [];
      return Array.isArray(raw) ? raw.length : 0;
    };

    const nextCounts = {
      products:   prodResult.status  === "fulfilled" ? extractTotal(prodResult.value)  : null,
      customers:  userResult.status  === "fulfilled" ? extractTotal(userResult.value)  : null,
      categories: catResult.status   === "fulfilled" ? extractTotal(catResult.value)   : null,
      brands:     brandResult.status === "fulfilled" ? extractTotal(brandResult.value) : null,
    };
    setCounts(nextCounts);

    if (prodResult.status === "fulfilled") {
      const baseUrl = prodResult.value.data?._baseUrl ?? "";
      const rawProducts = prodResult.value.data?._data ?? [];
      const mapped = (Array.isArray(rawProducts) ? rawProducts : [])
        .map((p) => {
          const stockNum = p.stock !== undefined && p.stock !== null ? Number(p.stock) : 0;
          return {
            id: String(p._id ?? p.id ?? ""),
            name: p.name ?? "Unnamed Product",
            sku: p.sku ?? p.code ?? "",
            imageUrl: p.image ? (p.image.startsWith("http") ? p.image : baseUrl + p.image) : "",
            categoryName: typeof p.parent_category_id === "object" ? (p.parent_category_id?.name ?? "") : "",
            brandName: typeof p.brand_id === "object" ? (p.brand_id?.name ?? "") : "",
            actualPrice: p.actual_price ?? "",
            salePrice: p.sale_price ?? "",
            stock: Number.isNaN(stockNum) ? 0 : stockNum,
            status: p.status === true ? "Active" : "Inactive",
          };
        })
        .filter((p) => p.stock <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => a.stock - b.stock);

      setLowStockProducts(mapped);
    } else {
      setLowStockProducts([]);
      setProductsError(getApiError(prodResult.reason));
    }

    const firstFailed = [prodResult, userResult, catResult, brandResult].find((r) => r.status === "rejected");
    if (firstFailed) {
      setApiError(getApiError(firstFailed.reason));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const outOfStockCount = lowStockProducts.filter((p) => p.stock <= 0).length;

  return (
    <div className="space-y-5">
      {/* Error banner */}
      {apiError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3 text-xs text-danger flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faTriangleExclamation} className="shrink-0" />
            <span>Failed to load some dashboard data ({apiError})</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboard}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-red-500/25 text-danger font-medium hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
          >
            <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Row 1 — Real Backend KPI Cards */}
      <KpiCards counts={counts} loading={loading} />

      {/* Row 2 — Catalog Overview + Low-Stock Products Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <WelcomeCard
            totalProducts={counts.products}
            lowStockCount={lowStockProducts.length}
            outOfStockCount={outOfStockCount}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-2">
          <LowStockProducts
            products={lowStockProducts}
            loading={loading}
            error={productsError}
            onRetry={fetchDashboard}
            threshold={LOW_STOCK_THRESHOLD}
          />
        </div>
      </div>
    </div>
  );
}