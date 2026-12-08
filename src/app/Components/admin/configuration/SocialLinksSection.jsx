'use client'

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faPenToSquare,
  faTrash,
  faPlus,
  faXmark,
  faSpinner,
  faToggleOn,
  faGlobe,
  faTriangleExclamation,
  faArrowRotateRight,
  faArrowUpRightFromSquare,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import AdminToast from "../shared/AdminToast";
import CatalogPagination from "../product-catalogs/shared/CatalogPagination";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";

const CONFIG_API = process.env.NEXT_PUBLIC_CONFIGURATION_API_BASE || "http://localhost:8000/api/admin/configuration";
const PER_PAGE = 10;

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Validates whether a string is a proper web URL starting with http:// or https://
 */
export function validateUrl(url) {
  if (!url || typeof url !== "string") return { valid: false, error: "URL is required" };
  const trimmed = url.trim();
  if (!trimmed) return { valid: false, error: "URL cannot be empty" };

  if (!/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      error: "URL must start with https:// or http://",
      suggestedFix: `https://${trimmed}`,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, error: "Protocol must be http:// or https://" };
    }
    const host = parsed.hostname;
    if (!host || !host.includes(".") || host.startsWith(".") || host.endsWith(".") || host.length < 4) {
      return { valid: false, error: "Please enter a valid domain (e.g. example.com)" };
    }
    return { valid: true, error: "" };
  } catch {
    return { valid: false, error: "Please enter a valid URL (e.g. https://example.com)" };
  }
}

const POPULAR_PLATFORMS = ["Facebook", "Instagram", "Twitter", "LinkedIn", "YouTube", "Telegram", "WhatsApp"];

const statusCls = {
  Active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  Inactive: "bg-surface-muted text-text-muted border-border",
};
const statusDot = {
  Active: "bg-emerald-500",
  Inactive: "bg-text-muted",
};

const emptyForm = { platform: "", link: "", order: 0, status: "Active" };

export default function SocialLinksSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);
  const [refresh, setRefresh] = useState(0);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState(""); // "" | "Active" | "Inactive"
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Selection
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modals
  const [modal, setModal] = useState(null); // { mode: 'add'|'edit', data }
  const [modalErrors, setModalErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null); // { id, platform, bulk }
  const [deleting, setDeleting] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch social links from POST /social-links/view
  const fetchLinks = useCallback(async () => {
    try {
      setLoading(true);
      setApiError(null);

      const body = { page, limit: PER_PAGE };
      if (search.trim()) body.platform = search.trim();
      if (statusF !== "") body.status = statusF === "Active";

      const res = await axios.post(`${CONFIG_API}/social-links/view`, body, { headers: authHeaders() });
      const raw = res.data?._data ?? [];
      const pag = res.data?._paginate;

      const rows = (Array.isArray(raw) ? raw : []).map((r) => ({
        id: r._id ?? r.id ?? "",
        platform: r.platform ?? "",
        link: r.link ?? "",
        order: typeof r.order === "number" ? r.order : Number(r.order) || 0,
        status: r.status === true || r.status === "true" || r.status === "Active" ? "Active" : "Inactive",
      }));

      setItems(rows);
      setTotalPages(Math.max(1, pag?.total_page ?? 1));
      setTotalRecords(pag?.total_records ?? rows.length);
    } catch (err) {
      setApiError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusF, refresh]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  // Selection handlers
  const allPageSelected = items.length > 0 && items.every((r) => selectedIds.has(r.id));
  const handleSelectRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    const ids = items.map((r) => r.id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  };

  // Modal open handlers
  const openAdd = () => {
    setModalErrors({});
    setModal({ mode: "add", data: { ...emptyForm } });
  };

  const openEdit = async (row) => {
    setModalErrors({});
    try {
      const res = await axios.post(`${CONFIG_API}/social-links/details/${row.id}`, {}, { headers: authHeaders() });
      const d = isApiSuccess(res) && res.data?._data ? res.data._data : row;
      setModal({
        mode: "edit",
        data: {
          id: d._id ?? d.id ?? row.id,
          platform: d.platform ?? row.platform,
          link: d.link ?? row.link,
          order: typeof d.order === "number" ? d.order : Number(d.order) || 0,
          status: d.status === true || d.status === "true" || d.status === "Active" ? "Active" : "Inactive",
        },
      });
    } catch {
      setModal({ mode: "edit", data: { ...row } });
    }
  };

  const setField = (key, value) => {
    setModal((m) => ({ ...m, data: { ...m.data, [key]: value } }));
    if (modalErrors[key]) setModalErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Create / Update
  const handleSave = async (e) => {
    e.preventDefault();
    const d = modal.data;
    const nextErrors = {};

    if (!d.platform.trim()) {
      nextErrors.platform = "Platform name is required";
    }
    if (d.link && d.link.trim()) {
      const check = validateUrl(d.link.trim());
      if (!check.valid) nextErrors.link = check.error;
    }

    if (Object.keys(nextErrors).length > 0) {
      setModalErrors(nextErrors);
      return;
    }

    setModalErrors({});
    setSaving(true);
    try {
      const payload = {
        platform: d.platform.trim(),
        link: d.link.trim(),
        order: Number(d.order) || 0,
        status: d.status === "Active",
      };

      const res = modal.mode === "add"
        ? await axios.post(`${CONFIG_API}/social-links/create`, payload, { headers: authHeaders() })
        : await axios.put(`${CONFIG_API}/social-links/update/${d.id}`, payload, { headers: authHeaders() });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }

      showToast(
        getApiSuccess(res, modal.mode === "add" ? "Social link created successfully" : "Social link updated successfully"),
        "success"
      );
      setModal(null);
      setRefresh((n) => n + 1);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  // Toggle status (single)
  const toggleStatus = async (row) => {
    try {
      const res = await axios.put(`${CONFIG_API}/social-links/changeStatus`, { ids: [row.id] }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, "Status updated"), "success");
      setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
    }
  };

  // Toggle status (bulk)
  const handleBulkChangeStatus = async () => {
    const ids = Array.from(selectedIds);
    try {
      const res = await axios.put(`${CONFIG_API}/social-links/changeStatus`, { ids }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, `Updated status for ${ids.length} link(s)`), "success");
      setSelectedIds(new Set());
      setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
    }
  };

  // Delete (single & bulk)
  const confirmDelete = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    const ids = isBulk ? Array.from(selectedIds) : [delTarget.id];
    try {
      const res = await axios.delete(`${CONFIG_API}/social-links/delete`, {
        data: { ids },
        headers: authHeaders(),
      });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setDelTarget(null);
        if (isBulk) {
          setSelectedIds(new Set());
          setRefresh((n) => n + 1);
        }
        return;
      }
      showToast(getApiSuccess(res, isBulk ? `Deleted ${ids.length} link(s)` : "Social link deleted"), "success");
      if (isBulk) setSelectedIds(new Set());
      setDelTarget(null);
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        setRefresh((n) => n + 1);
      }
    } catch (err) {
      showToast(getApiError(err), "error");
      setDelTarget(null);
      if (isBulk) {
        setSelectedIds(new Set());
        setRefresh((n) => n + 1);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Breadcrumb */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Social Links Configuration</h1>
        <div className="text-xs text-text-muted mt-1 flex items-center gap-1.5">
          <span className="text-primary font-medium">Dashboard</span>
          <span className="text-text-muted">/</span>
          <span className="text-text-muted">Configuration</span>
          <span className="text-text-muted">/</span>
          <span className="text-text-muted">Social Links</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-surface rounded-xl border border-border shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-border flex-wrap">
          {/* Search by platform */}
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
            <input
              type="text"
              placeholder="Search platform…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full border border-border bg-input-bg rounded-lg pl-8 pr-3 h-8 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            {[
              { label: "All", value: "" },
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setStatusF(s.value);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                  statusF === s.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-surface text-text-secondary border-border hover:border-primary/50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Bulk Actions + Add */}
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-medium whitespace-nowrap ${selectedIds.size === 0 ? "text-text-muted/60" : "text-text-secondary"}`}>
              {selectedIds.size} selected
            </span>
            <button
              type="button"
              onClick={handleBulkChangeStatus}
              disabled={selectedIds.size === 0}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-border text-text-secondary bg-surface hover:border-primary/50 hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Change Status
            </button>
            <button
              type="button"
              onClick={() => setDelTarget({ id: null, platform: `${selectedIds.size} social link(s)`, bulk: true })}
              disabled={selectedIds.size === 0}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-red-500/30 text-danger bg-surface hover:bg-red-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="bg-primary hover:bg-emerald-700 text-primary-foreground text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
              <span>Add Social Link</span>
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-2xl" />
            <p className="text-xs text-text-muted">Loading social links…</p>
          </div>
        ) : apiError ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500/10 text-danger flex items-center justify-center">
              <FontAwesomeIcon icon={faTriangleExclamation} />
            </div>
            <p className="text-xs text-danger font-medium">{apiError}</p>
            <button
              type="button"
              onClick={() => setRefresh((n) => n + 1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-primary text-xs font-medium hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" /> Retry
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-header">
                    <th className="px-4 py-3 w-8">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={handleSelectAll}
                        className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600"
                      />
                    </th>
                    {["S.No", "Platform", "Link", "Order", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-14">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-surface-muted text-text-muted flex items-center justify-center">
                            <FontAwesomeIcon icon={faGlobe} className="text-lg" />
                          </div>
                          <p className="text-xs text-text-muted">No social links found.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    items.map((row, idx) => (
                      <tr key={row.id} className={`hover:bg-surface-muted/70 transition-colors ${selectedIds.has(row.id) ? "bg-emerald-500/10" : ""}`}>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(row.id)}
                            onChange={() => handleSelectRow(row.id)}
                            className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600"
                          />
                        </td>
                        <td className="px-4 py-3 text-xs text-text-muted">
                          {(page - 1) * PER_PAGE + idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-primary flex items-center justify-center shrink-0">
                              <FontAwesomeIcon icon={faGlobe} className="text-xs" />
                            </div>
                            <span className="text-xs font-semibold text-text-primary">{row.platform}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          {row.link ? (
                            <a
                              href={row.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline truncate max-w-full"
                              title={row.link}
                            >
                              <span className="truncate">{row.link}</span>
                              <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[10px] shrink-0" />
                            </a>
                          ) : (
                            <span className="text-xs text-text-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-text-secondary font-mono">{row.order}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[row.status]}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleStatus(row)}
                              title="Change Status"
                              className="w-7 h-7 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-amber-500/25 transition-colors cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              title="Edit"
                              className="w-7 h-7 rounded-md bg-emerald-500/15 text-primary flex items-center justify-center hover:bg-emerald-500/25 transition-colors cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDelTarget(row)}
                              title="Delete"
                              className="w-7 h-7 rounded-md bg-red-500/15 text-danger flex items-center justify-center hover:bg-red-500/25 transition-colors cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faTrash} className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <CatalogPagination
              page={page}
              totalPages={totalPages}
              totalRecords={totalRecords}
              limit={PER_PAGE}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faGlobe} className="text-primary text-sm" />
                <h2 className="text-sm font-semibold text-text-primary">
                  {modal.mode === "add" ? "Add Social Link" : "Edit Social Link"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => { setModal(null); setModalErrors({}); }}
                className="w-7 h-7 rounded-md hover:bg-surface-muted text-text-muted flex items-center justify-center cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Platform Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Facebook, Instagram, WhatsApp"
                  value={modal.data.platform}
                  onChange={(e) => setField("platform", e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-xs text-text-primary bg-input-bg placeholder:text-text-muted focus:outline-none focus:ring-2 ${
                    modalErrors.platform ? "border-danger focus:ring-danger/25" : "border-border focus:ring-primary/30"
                  }`}
                />
                {modalErrors.platform && (
                  <p className="text-[11px] text-danger mt-1">{modalErrors.platform}</p>
                )}

                {modal.mode === "add" && (
                  <div className="flex items-center gap-1.5 flex-wrap mt-2">
                    <span className="text-[10px] text-text-muted">Quick:</span>
                    {POPULAR_PLATFORMS.slice(0, 5).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setField("platform", p);
                          if (!modal.data.link) {
                            setField("link", `https://${p.toLowerCase()}.com`);
                          }
                        }}
                        className="text-[10px] bg-surface-muted hover:bg-emerald-500/15 hover:text-primary text-text-secondary border border-border px-2 py-0.5 rounded transition cursor-pointer"
                      >
                        +{p}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Link URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={modal.data.link}
                  onChange={(e) => setField("link", e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-xs text-text-primary bg-input-bg placeholder:text-text-muted focus:outline-none focus:ring-2 ${
                    modalErrors.link ? "border-danger focus:ring-danger/25 bg-red-500/5" : "border-border focus:ring-primary/30"
                  }`}
                />
                {modalErrors.link && (
                  <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-danger">
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon icon={faCircleExclamation} className="text-[10px]" />
                      <span>{modalErrors.link}</span>
                    </span>
                    {modal.data.link.trim() && !/^https?:\/\//i.test(modal.data.link.trim()) && modal.data.link.trim().includes(".") && (
                      <button
                        type="button"
                        onClick={() => setField("link", `https://${modal.data.link.trim()}`)}
                        className="text-primary hover:underline font-semibold underline text-[10px] cursor-pointer whitespace-nowrap"
                      >
                        Add https://
                      </button>
                    )}
                  </div>
                )}
                <p className="text-[10px] text-text-muted mt-1">Must be a complete HTTP or HTTPS URL (optional)</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Display Order</label>
                  <input
                    type="number"
                    value={modal.data.order}
                    onChange={(e) => setField("order", e.target.value === "" ? 0 : Number(e.target.value))}
                    className={`w-full border rounded-lg px-3 py-2 text-xs text-text-primary bg-input-bg focus:outline-none focus:ring-2 ${
                      modalErrors.order ? "border-danger focus:ring-danger/25" : "border-border focus:ring-primary/30"
                    }`}
                  />
                  {modalErrors.order && <p className="text-[11px] text-danger mt-1">{modalErrors.order}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Status</label>
                  <select
                    value={modal.data.status}
                    onChange={(e) => setField("status", e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-input-bg"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => { setModal(null); setModalErrors({}); }}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-surface-muted transition cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-emerald-700 text-primary-foreground text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xs" />}
                  {modal.mode === "add" ? "Create Link" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {delTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="w-11 h-11 rounded-full bg-red-500/15 text-danger flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faTrash} />
            </div>
            <h3 className="text-sm font-semibold text-text-primary text-center mb-1">Delete Social Link?</h3>
            <p className="text-xs text-text-muted text-center mb-6">
              <strong className="text-text-primary">{delTarget.platform}</strong> will be removed.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDelTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-surface-muted transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {deleting && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
