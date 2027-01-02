'use client'

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBagShopping,
  faMagnifyingGlass,
  faEye,
  faChevronLeft,
  faChevronRight,
  faSpinner,
  faTriangleExclamation,
  faArrowRotateRight,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import { getApiError } from "@/lib/apiError";
import { resolveImageUrl } from "@/lib/imageUrl";

const ORDERS_API =
  process.env.NEXT_PUBLIC_ORDERS_API_BASE ||
  (process.env.NEXT_PUBLIC_USER_API_BASE
    ? process.env.NEXT_PUBLIC_USER_API_BASE.replace(/\/users\/?$/, "/orders")
    : "http://localhost:8000/api/admin/orders");

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const ORDER_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
  "exchange_requested",
  "exchanged",
];

const PAYMENT_STATUS_OPTIONS = ["pending", "paid", "refunded"];

export const ORDER_STATUS_BADGE = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25",
  processing: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25",
  confirmed: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25",
  shipped: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/25",
  delivered: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25",
  return_requested: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/25",
  returned: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/25",
  exchange_requested: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/25",
  exchanged: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/25",
};

export const PAYMENT_STATUS_BADGE = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25",
  paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  refunded: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/25",
  failed: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25",
};

export function formatStatusLabel(status) {
  if (!status) return "—";
  return String(status)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatInr(amount) {
  const num = Number(amount) || 0;
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num)}`;
}

export default function OrdersListPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paymentMethodTab, setPaymentMethodTab] = useState(""); // "" | "cod" | "online"
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setApiError(null);

      const params = { page, limit: perPage };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (paymentMethodTab) params.paymentMethod = paymentMethodTab;
      if (orderStatusFilter) params.status = orderStatusFilter;
      if (paymentStatusFilter) params.paymentStatus = paymentStatusFilter;
      if (dateFilter) params.date = dateFilter;

      const res = await axios.get(ORDERS_API, {
        params,
        headers: authHeaders(),
      });

      const list = Array.isArray(res.data?._data) ? res.data._data : [];
      const pag = res.data?._paginate;
      const total = typeof pag?.total_records === "number" ? pag.total_records : list.length;
      const pages = Math.max(1, pag?.total_page ?? Math.ceil(total / perPage));

      setOrders(list);
      setTotalRecords(total);
      setTotalPages(pages);
    } catch (err) {
      setApiError(getApiError(err, "Unable to load orders right now."));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, debouncedSearch, paymentMethodTab, orderStatusFilter, paymentStatusFilter, dateFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const startItem = totalRecords === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, totalRecords);

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setOrderStatusFilter("");
    setPaymentStatusFilter("");
    setDateFilter("");
    setPage(1);
  };

  const hasFilters = Boolean(
    search || orderStatusFilter || paymentStatusFilter || dateFilter
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-text-primary flex items-center gap-2.5">
            <FontAwesomeIcon icon={faBagShopping} className="text-primary" />
            <span>Orders</span>
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Manage customer orders, delivery statuses, and COD payments
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <FontAwesomeIcon
            icon={faArrowRotateRight}
            className={loading ? "animate-spin" : ""}
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Payment Method Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2">
        {[
          { value: "", label: "All" },
          { value: "cod", label: "COD" },
          { value: "online", label: "Online" },
        ].map((tab) => {
          const active = paymentMethodTab === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setPaymentMethodTab(tab.value);
                setPage(1);
              }}
              className={`h-8 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface border border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters Bar */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-text-muted"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, name, email, phone..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-border bg-input-bg text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={orderStatusFilter}
            onChange={(e) => {
              setOrderStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by order status"
            className="h-9 px-3 rounded-lg border border-border bg-input-bg text-xs text-text-primary focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="">All Order Statuses</option>
            {ORDER_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {formatStatusLabel(st)}
              </option>
            ))}
          </select>

          <select
            value={paymentStatusFilter}
            onChange={(e) => {
              setPaymentStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by payment status"
            className="h-9 px-3 rounded-lg border border-border bg-input-bg text-xs text-text-primary focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="">All Payment Statuses</option>
            {PAYMENT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {formatStatusLabel(st)}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by date"
              className="flex-1 h-9 px-3 rounded-lg border border-border bg-input-bg text-xs text-text-primary focus:outline-none focus:border-primary"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Clear filters"
                className="h-9 px-2.5 rounded-lg border border-border bg-surface text-xs text-text-muted hover:text-text-primary cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-text-muted">
                    <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                    Loading orders...
                  </td>
                </tr>
              ) : apiError ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2.5">
                      <FontAwesomeIcon
                        icon={faTriangleExclamation}
                        className="text-xl text-danger"
                      />
                      <p className="text-sm text-text-primary font-medium">{apiError}</p>
                      <button
                        type="button"
                        onClick={fetchOrders}
                        className="h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-text-muted">
                    {paymentMethodTab === "online"
                      ? "No online orders yet."
                      : "No orders found."}
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const id = order.orderId || order._id;
                  const custName =
                    order.billingAddress?.fullName ||
                    order.user?.name ||
                    "Guest";
                  const custPhone =
                    order.billingAddress?.phone || order.user?.phone || "—";
                  const custEmail =
                    order.billingAddress?.email || order.user?.email || "—";
                  const firstItem = order.items?.[0];
                  const extraItems = Math.max(0, (order.items?.length || 0) - 1);
                  const firstImg = resolveImageUrl("", firstItem?.image);

                  return (
                    <tr
                      key={order._id || id}
                      className="hover:bg-surface-hover/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-text-primary whitespace-nowrap">
                        {id}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary whitespace-nowrap">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="py-3.5 px-4 min-w-[180px]">
                        <p className="font-medium text-text-primary">{custName}</p>
                        <p className="text-[11px] text-text-muted">{custPhone}</p>
                        <p className="text-[11px] text-text-muted truncate max-w-[200px]">
                          {custEmail}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[210px]">
                        {firstItem ? (
                          <div className="flex items-center gap-2.5">
                            {firstImg ? (
                              <img
                                src={firstImg}
                                alt={firstItem.name}
                                className="w-10 h-10 rounded-md object-cover border border-border shrink-0 bg-surface-muted"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-md border border-border bg-surface-muted flex items-center justify-center text-text-muted shrink-0">
                                <FontAwesomeIcon icon={faBagShopping} />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-medium text-text-primary truncate max-w-[170px]">
                                {firstItem.name}
                              </p>
                              <p className="text-[11px] text-text-muted">
                                Qty: {firstItem.quantity}
                                {extraItems > 0 ? ` (+${extraItems} more)` : ""}
                              </p>
                            </div>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-text-primary whitespace-nowrap">
                        {formatInr(order.total)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${
                            PAYMENT_STATUS_BADGE[order.paymentStatus] ||
                            "bg-surface-muted text-text-secondary border-border"
                          }`}
                        >
                          {formatStatusLabel(order.paymentStatus)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${
                            ORDER_STATUS_BADGE[order.orderStatus] ||
                            "bg-surface-muted text-text-secondary border-border"
                          }`}
                        >
                          {formatStatusLabel(order.orderStatus)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin-panel/orders/${encodeURIComponent(id)}`}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-surface text-xs font-medium text-text-primary hover:border-primary hover:text-primary transition-colors"
                        >
                          <FontAwesomeIcon icon={faEye} className="text-[11px]" />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-border bg-surface-muted/30 text-xs text-text-muted">
          <div className="flex items-center gap-3">
            <span>
              Showing {startItem}–{endItem} of {totalRecords} orders
            </span>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Orders per page"
              className="h-8 px-2 rounded-md border border-border bg-input-bg text-xs text-text-primary"
            >
              {[10, 15, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 rounded-md border border-border bg-surface text-text-primary hover:bg-surface-hover disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <span className="px-2 font-medium text-text-primary">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 rounded-md border border-border bg-surface text-text-primary hover:bg-surface-hover disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
