'use client'

import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faUserCheck,
  faUserXmark,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import { getApiError, getApiSuccess, isApiSuccess } from "@/lib/apiError";
import { resolveImageUrl } from "@/lib/imageUrl";
import AdminToast from "../shared/AdminToast";
import {
  BlockUserModal,
  EmailUserModal,
  UnblockUserModal,
} from "../shared/UserActionModals";
import UsersTable from "./UsersTable";

const USERS_API = process.env.NEXT_PUBLIC_USER_API_BASE || "http://localhost:8000/api/admin/users";

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function UserManagementPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [refresh, setRefresh] = useState(0);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Selection & Action states
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [togglingIds, setTogglingIds] = useState(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const [blockTarget, setBlockTarget] = useState(null);
  const [unblockTarget, setUnblockTarget] = useState(null);
  const [emailTarget, setEmailTarget] = useState(null);

  // Toast state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Debounce search input to avoid excessive requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch customers from POST /api/admin/users/view
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setApiError(null);

      const body = { page, limit: perPage };
      if (debouncedSearch.trim()) {
        body.search = debouncedSearch.trim();
      }
      if (statusFilter === "Active") {
        body.status = true;
      } else if (statusFilter === "Inactive") {
        body.status = false;
      }

      const res = await axios.post(`${USERS_API}/view`, body, { headers: authHeaders() });
      const raw = res.data?._data ?? [];
      const baseUrl = res.data?._baseUrl ?? "";
      const pag = res.data?._paginate;

      const rows = (Array.isArray(raw) ? raw : []).map((u) => {
        const isActive = u.status === true || u.status === "true" || u.status === "Active";
        const addresses = Array.isArray(u.address) ? u.address : [];
        const firstAddr = addresses.length > 0 ? addresses[0] : null;
        const location = firstAddr
          ? [firstAddr.city, firstAddr.state].filter(Boolean).join(", ") || firstAddr.line1 || "Saved address"
          : "No address";

        return {
          id: String(u._id ?? u.id ?? ""),
          name: u.name ?? "Unnamed User",
          email: u.email ?? "",
          phone: u.phone ?? "",
          avatar: resolveImageUrl(baseUrl, u.avatar ?? ""),
          role: u.role ?? "user",
          location,
          addressCount: addresses.length,
          status: isActive ? "Active" : "Inactive",
          blockedUntil: u.blockedUntil ?? null,
          isPermanentlyBlocked: Boolean(u.isPermanentlyBlocked),
          blockReason: u.blockReason ?? "",
          joinDate: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "—",
        };
      });

      const total = typeof pag?.total_records === "number" ? pag.total_records : rows.length;
      const pages = Math.max(1, pag?.total_page ?? Math.ceil(total / perPage));

      setCustomers(rows);
      setTotalRecords(total);
      setTotalPages(pages);
      setSelectedIds(new Set());
    } catch (err) {
      setApiError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, perPage, debouncedSearch, statusFilter, refresh]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Metric Stats
  const customerStats = {
    total: totalRecords,
    active: customers.filter((c) => c.status === "Active").length,
    withPhone: customers.filter((c) => Boolean(c.phone)).length,
    inactive: customers.filter((c) => c.status !== "Active").length,
  };

  // Single status toggle -> PUT /api/admin/users/changeStatus
  const handleToggleStatus = async (account) => {
    if (!account?.id) return;
    setTogglingIds((prev) => new Set(prev).add(account.id));
    try {
      const res = await axios.put(
        `${USERS_API}/changeStatus`,
        { ids: [account.id] },
        { headers: authHeaders() }
      );
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, `Status updated for ${account.name}`), "success");
      setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(account.id);
        return next;
      });
    }
  };

  // Bulk status toggle -> PUT /api/admin/users/changeStatus
  const handleBulkChangeStatus = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkUpdating(true);
    try {
      const res = await axios.put(
        `${USERS_API}/changeStatus`,
        { ids },
        { headers: authHeaders() }
      );
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, `Updated status for ${ids.length} customer(s)`), "success");
      setSelectedIds(new Set());
      setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
    } finally {
      setBulkUpdating(false);
    }
  };

  // Selection toggles
  const handleToggleSelectAll = () => {
    const allSelected = customers.length > 0 && customers.every((c) => selectedIds.has(c.id));
    const next = new Set(selectedIds);
    if (allSelected) {
      customers.forEach((c) => next.delete(c.id));
    } else {
      customers.forEach((c) => next.add(c.id));
    }
    setSelectedIds(next);
  };

  const handleToggleSelectRow = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb & Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Customers Management</h1>
          <div className="text-xs text-text-muted mt-1 flex items-center gap-1.5">
            <span className="text-primary font-medium">Dashboard</span>
            <span className="text-text-muted">/</span>
            <span className="text-text-muted">Users Management</span>
            <span className="text-text-muted">/</span>
            <span className="text-text-muted">Customers</span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border shadow-sm px-4 py-2 flex items-center gap-2 w-fit">
          <FontAwesomeIcon icon={faUsers} className="text-xs text-primary" />
          <span className="text-xs font-semibold text-text-primary">Customers</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
            {totalRecords}
          </span>
        </div>
      </div>

      {/* ── 4 KPI Stats Metric Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface rounded-xl border border-border p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center text-lg shrink-0">
            <FontAwesomeIcon icon={faUsers} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wide">Total Customers</p>
            <p className="text-xl font-bold text-text-primary mt-0.5">{customerStats.total}</p>
            <p className="text-[10px] text-primary mt-0.5">Matching filter</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center text-lg shrink-0">
            <FontAwesomeIcon icon={faUserCheck} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wide">Active (Page)</p>
            <p className="text-xl font-bold text-text-primary mt-0.5">{customerStats.active}</p>
            <p className="text-[10px] text-primary mt-0.5">Ready to order</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center text-lg shrink-0">
            <FontAwesomeIcon icon={faPhone} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wide">With Phone (Page)</p>
            <p className="text-xl font-bold text-text-primary mt-0.5">{customerStats.withPhone}</p>
            <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">Contact number added</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-red-500/10 text-danger flex items-center justify-center text-lg shrink-0">
            <FontAwesomeIcon icon={faUserXmark} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-text-muted uppercase tracking-wide">Inactive (Page)</p>
            <p className="text-xl font-bold text-text-primary mt-0.5">{customerStats.inactive}</p>
            <p className="text-[10px] text-danger mt-0.5">Restricted access</p>
          </div>
        </div>
      </div>

      {/* ── Customers Table Section ── */}
      <UsersTable
        tab="users"
        accounts={customers}
        totalCount={totalRecords}
        totalPages={totalPages}
        search={search}
        statusFilter={statusFilter}
        perPage={perPage}
        page={page}
        selectedIds={selectedIds}
        loading={loading}
        error={apiError}
        onRetry={() => setRefresh((n) => n + 1)}
        togglingIds={togglingIds}
        bulkUpdating={bulkUpdating}
        hideAdd
        hideEditDelete
        hideTierFilter
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        onStatusChange={(v) => { setStatusFilter(v); setPage(1); }}
        onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
        onPageChange={setPage}
        onToggleSelectAll={handleToggleSelectAll}
        onToggleSelectRow={handleToggleSelectRow}
        onToggleStatus={handleToggleStatus}
        onBulkChangeStatus={handleBulkChangeStatus}
        onBlockUser={(acc) => setBlockTarget(acc)}
        onUnblockUser={(acc) => setUnblockTarget(acc)}
        onEmailUser={(acc) => setEmailTarget(acc)}
      />

      {/* ── Block / Unblock / Email Modals ── */}
      {blockTarget && (
        <BlockUserModal
          user={blockTarget}
          onClose={() => setBlockTarget(null)}
          onSuccess={(_, msg) => {
            showToast(msg, "success");
            setRefresh((n) => n + 1);
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
      {unblockTarget && (
        <UnblockUserModal
          user={unblockTarget}
          onClose={() => setUnblockTarget(null)}
          onSuccess={(_, msg) => {
            showToast(msg, "success");
            setRefresh((n) => n + 1);
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
      {emailTarget && (
        <EmailUserModal
          user={emailTarget}
          onClose={() => setEmailTarget(null)}
          onSuccess={(msg) => showToast(msg, "success")}
          onError={(msg) => showToast(msg, "error")}
        />
      )}

      {/* ── Toast Notification ── */}
      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
