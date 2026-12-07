'use client'

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass, faPenToSquare, faTrash, faPlus,
  faChevronLeft, faChevronRight, faXmark, faChevronDown, faChevronUp,
  faSpinner, faTriangleExclamation, faArrowRotateRight, faToggleOn,
  faCircleQuestion,
} from "@fortawesome/free-solid-svg-icons";
import { Input } from "@/components/ui/input";
import { getToken } from "@/lib/adminApi";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";

// ── API Base ───────────────────────────────────────────────────────────────────
const FAQ_API = process.env.NEXT_PUBLIC_FAQ_API_BASE || "http://localhost:8000/api/admin/faq";

// ── Fixed Category Options (no separate API call) ─────────────────────────────
const FAQ_CATEGORIES = [
  "General",
  "Products",
  "Orders",
  "Payments",
  "Shipping",
  "Returns & Refunds",
  "Account",
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const PER_PAGE = 15;

const statusCls = {
  Active:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  Inactive: "bg-gray-100 text-gray-500 border-gray-200",
};
const statusDot = {
  Active:   "bg-emerald-500",
  Inactive: "bg-gray-400",
};

// Category badge colors
const CAT_PALETTE = [
  "bg-indigo-50 text-indigo-700 border-indigo-200",
  "bg-amber-50 text-amber-700 border-amber-200",
  "bg-emerald-50 text-emerald-700 border-emerald-200",
  "bg-blue-50 text-blue-700 border-blue-200",
  "bg-purple-50 text-purple-700 border-purple-200",
  "bg-rose-50 text-rose-700 border-rose-200",
  "bg-teal-50 text-teal-700 border-teal-200",
  "bg-orange-50 text-orange-700 border-orange-200",
];
const catColorCache = {};
let catColorIdx = 0;
function catColor(cat) {
  if (!cat) return "bg-gray-100 text-gray-600 border-gray-200";
  if (!catColorCache[cat]) {
    catColorCache[cat] = CAT_PALETTE[catColorIdx % CAT_PALETTE.length];
    catColorIdx++;
  }
  return catColorCache[cat];
}

// ── Shared UI Primitives ───────────────────────────────────────────────────────
function Pagination({ page, totalPages, setPage }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
      <p className="text-xs text-gray-400">Page {page} of {totalPages}</p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
        </button>
        {pages.map((pg) => (
          <button
            key={pg}
            onClick={() => setPage(pg)}
            className={`w-7 h-7 rounded-md text-xs font-medium border transition-colors ${
              page === pg
                ? "bg-indigo-600 text-white border-indigo-600"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {pg}
          </button>
        ))}
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
        </button>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <FontAwesomeIcon icon={faSpinner} className="animate-spin text-indigo-500 text-2xl" />
      <p className="text-xs text-gray-400">Loading FAQs…</p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-10 h-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center">
        <FontAwesomeIcon icon={faTriangleExclamation} />
      </div>
      <p className="text-xs text-red-500 font-medium">{message}</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-medium hover:bg-indigo-100 transition-colors"
      >
        <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" /> Retry
      </button>
    </div>
  );
}

function Modal({ title, onClose, onSave, saveLabel, saving, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-md hover:bg-gray-100 text-gray-400 flex items-center justify-center">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="p-6 space-y-4">{children}</div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-200 transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {saving && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
            {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirm({ name, onConfirm, onCancel, deleting }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
          <FontAwesomeIcon icon={faTrash} />
        </div>
        <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Delete FAQ?</h3>
        <p className="text-xs text-gray-500 text-center mb-6">
          <strong>{name}</strong> will be removed.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {deleting && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function BulkBar({ count, onChangeStatus, onDelete, onAdd }) {
  const disabled = count === 0;
  return (
    <div className="ml-auto flex items-center gap-2 flex-wrap">
      <span className={`text-xs font-medium whitespace-nowrap transition-colors ${disabled ? "text-gray-300" : "text-gray-500"}`}>
        {count} selected
      </span>
      <button
        onClick={!disabled ? onChangeStatus : undefined}
        disabled={disabled}
        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
          disabled
            ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed"
            : "border-gray-200 text-gray-600 bg-white hover:border-indigo-300 hover:text-indigo-600 cursor-pointer"
        }`}
      >
        Change Status
      </button>
      <button
        onClick={!disabled ? onDelete : undefined}
        disabled={disabled}
        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
          disabled
            ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed"
            : "border-red-200 text-red-500 bg-white hover:bg-red-50 cursor-pointer"
        }`}
      >
        Delete
      </button>
      <button
        onClick={onAdd}
        className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-200 transition-colors"
      >
        <FontAwesomeIcon icon={faPlus} className="text-xs" />
      </button>
    </div>
  );
}

// ── Form fields ───────────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder, type = "text", required = false, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}{required && " *"}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? 0 : Number(e.target.value)) : e.target.value)}
        className={`w-full border rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 transition ${error ? "border-red-400 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-400"}`}
      />
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder, required = false, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}{required && " *"}</label>
      <textarea
        rows={5}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full border rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 transition resize-y ${error ? "border-red-400 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-400"}`}
      />
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function FaqsPage() {
  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [apiError, setApiError]         = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [refresh, setRefresh]           = useState(0);

  // Filters & Pagination
  const [search, setSearch]             = useState("");
  const [catF, setCatF]                 = useState("");
  const [statusF, setStatusF]           = useState(""); // "" | "Active" | "Inactive"
  const [page, setPage]                 = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Expanded answer previews in table
  const [expanded, setExpanded]         = useState(null);

  // Modal (Create / Edit)
  const [modal, setModal]               = useState(null);
  const [modalErrors, setModalErrors]   = useState({});
  const [saving, setSaving]             = useState(false);

  // Delete
  const [delTarget, setDelTarget]       = useState(null);
  const [deleting, setDeleting]         = useState(false);

  // Selection
  const [selectedIds, setSelectedIds]   = useState(new Set());

  // Distinct categories collected from data for autocomplete & filter
  const [categories, setCategories]     = useState([]);

  // Auto-dismiss action toast/alert
  useEffect(() => {
    if (!actionFeedback) return;
    const timer = setTimeout(() => setActionFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [actionFeedback]);

  // Fetch FAQs from API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setApiError(null);

      const body = {
        page,
        limit: PER_PAGE,
      };

      if (search.trim()) {
        body.question = search.trim();
      }
      if (catF) {
        body.category = catF;
      }
      if (statusF !== "") {
        body.status = statusF === "Active";
      }

      const res = await axios.post(`${FAQ_API}/view`, body, { headers: authHeaders() });

      const raw = res.data?._data ?? res.data?.data ?? [];
      const pag = res.data?._paginate;

      const rows = (Array.isArray(raw) ? raw : []).map((r) => ({
        _id: r._id ?? r.id ?? "",
        question: r.question ?? "",
        answer: r.answer ?? "",
        category: r.category ?? "",
        order: typeof r.order === "number" ? r.order : 0,
        status: r.status === true || r.status === "true" || r.status === "Active" ? "Active" : "Inactive",
      }));

      setItems(rows);
      setTotalPages(pag?.total_page ?? Math.max(1, Math.ceil((pag?.total_records ?? rows.length) / PER_PAGE)));
      setTotalRecords(pag?.total_records ?? rows.length);

      // Collect categories
      setCategories((prev) => {
        const set = new Set([...prev, ...rows.map((r) => r.category).filter(Boolean)]);
        return Array.from(set).sort();
      });
    } catch (err) {
      setApiError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, catF, statusF, refresh]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Bulk row selection
  const allPageSelected = items.length > 0 && items.every((r) => selectedIds.has(r._id));
  const handleSelectRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    const ids = items.map((r) => r._id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        ids.forEach((id) => next.delete(id));
      } else {
        ids.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  // Add / Edit Modal Handlers
  const openAdd = () => {
    setModalErrors({});
    setModal({
      mode: "add",
      data: {
        question: "",
        answer: "",
        category: FAQ_CATEGORIES[0],
        order: 0,
        status: "Active",
      },
    });
  };

  const openEdit = async (row) => {
    setModalErrors({});
    try {
      const res = await axios.post(`${FAQ_API}/details/${row._id}`, {}, { headers: authHeaders() });
      const d = res.data?._data ?? res.data?.data ?? row;
      setModal({
        mode: "edit",
        data: {
          _id: d._id ?? row._id,
          question: d.question ?? row.question,
          answer: d.answer ?? row.answer,
          category: d.category ?? row.category,
          order: typeof d.order === "number" ? d.order : row.order,
          status: (d.status === true || d.status === "true" || d.status === "Active") ? "Active" : "Inactive",
        },
      });
    } catch {
      // Fallback to row data if details endpoint fails
      setModal({
        mode: "edit",
        data: { ...row },
      });
    }
  };

  const setF = (k, v) => {
    setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));
    if (modalErrors[k]) setModalErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const save = async () => {
    const d = modal.data;
    const nextErrs = {};
    if (!d.question.trim()) nextErrs.question = "Question is required";
    if (!d.answer.trim()) nextErrs.answer = "Answer is required";
    if (!d.category.trim()) nextErrs.category = "Category is required";
    if (Object.keys(nextErrs).length) {
      setModalErrors(nextErrs);
      return;
    }

    setModalErrors({});
    setSaving(true);
    try {
      const payload = {
        question: d.question.trim(),
        answer: d.answer.trim(),
        category: d.category.trim(),
        order: Number(d.order) || 0,
        status: d.status === "Active",
      };

      const res = modal.mode === "add"
        ? await axios.post(`${FAQ_API}/create`, payload, { headers: authHeaders() })
        : await axios.put(`${FAQ_API}/update/${d._id}`, payload, { headers: authHeaders() });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else setActionFeedback({ type: "error", message: getApiError(res) });
        return;
      }

      setActionFeedback({
        type: "success",
        message: getApiSuccess(res, modal.mode === "add" ? "FAQ created successfully" : "FAQ updated successfully"),
      });
      setModal(null);
      setRefresh((n) => n + 1);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else setActionFeedback({ type: "error", message: getApiError(err) });
    } finally {
      setSaving(false);
    }
  };

  // Toggle single status
  const toggleStatus = async (row) => {
    try {
      const res = await axios.put(`${FAQ_API}/changeStatus`, { ids: [row._id] }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        setActionFeedback({ type: "error", message: getApiError(res) });
        return;
      }
      setActionFeedback({ type: "success", message: getApiSuccess(res, "Status changed") });
      setRefresh((n) => n + 1);
    } catch (err) {
      setActionFeedback({ type: "error", message: getApiError(err) });
    }
  };

  // Bulk status change (Array mein ek sath bhejna)
  const handleBulkChangeStatus = async () => {
    try {
      const ids = Array.from(selectedIds);
      const res = await axios.put(`${FAQ_API}/changeStatus`, { ids }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        setActionFeedback({ type: "error", message: getApiError(res) });
        return;
      }
      setActionFeedback({ type: "success", message: getApiSuccess(res, `Updated status for ${ids.length} FAQ(s)`) });
      setSelectedIds(new Set());
      setRefresh((n) => n + 1);
    } catch (err) {
      setActionFeedback({ type: "error", message: getApiError(err) });
    }
  };

  // Delete (Single aur Bulk dono me ids Array format me)
  const confirmDel = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    try {
      const ids = isBulk ? Array.from(selectedIds) : [delTarget._id];
      const res = await axios.delete(`${FAQ_API}/delete`, {
        data: { ids },
        headers: authHeaders(),
      });
      if (!isApiSuccess(res)) {
        setActionFeedback({ type: "error", message: getApiError(res) });
        setDelTarget(null);
        if (isBulk) {
          setSelectedIds(new Set());
          setRefresh((n) => n + 1);
        }
        return;
      }
      setActionFeedback({ type: "success", message: getApiSuccess(res, isBulk ? `Deleted ${ids.length} FAQ(s)` : "FAQ deleted") });
      if (isBulk) setSelectedIds(new Set());
      setDelTarget(null);
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        setRefresh((n) => n + 1);
      }
    } catch (err) {
      setActionFeedback({ type: "error", message: getApiError(err) });
      setDelTarget(null);
      if (isBulk) {
        setSelectedIds(new Set());
        setRefresh((n) => n + 1);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkDelete = () => {
    setDelTarget({ _id: null, question: `${selectedIds.size} FAQs`, bulk: true });
  };

  // Quick counts
  const activeCount = items.filter((r) => r.status === "Active").length;
  const inactiveCount = items.filter((r) => r.status === "Inactive").length;

  return (
    <div className="space-y-5">
      {/* ── Success/Error Feedback banner ── */}
      {actionFeedback && (
        <div className={`px-4 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all border ${
          actionFeedback.type === "error"
            ? "bg-red-50 border-red-200 text-red-700"
            : "bg-emerald-50 border-emerald-200 text-emerald-700"
        }`}>
          <span>{actionFeedback.message}</span>
          <button
            onClick={() => setActionFeedback(null)}
            className={actionFeedback.type === "error" ? "text-red-500 hover:text-red-700" : "text-emerald-500 hover:text-emerald-700"}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-800">FAQs</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {totalRecords} total {totalRecords === 1 ? "record" : "records"} · Sorted by display order
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm shadow-indigo-200 transition-colors"
        >
          <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
          Add FAQ
        </button>
      </div>

      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Records", count: totalRecords,          color: "text-gray-800",   bg: "bg-white",      border: "border-gray-100" },
          { label: "Active (Page)", count: activeCount,           color: "text-emerald-600",bg: "bg-emerald-50", border: "border-emerald-100" },
          { label: "Inactive (Page)", count: inactiveCount,       color: "text-gray-500",   bg: "bg-gray-50",    border: "border-gray-100" },
          { label: "Categories",    count: FAQ_CATEGORIES.length, color: "text-indigo-600", bg: "bg-indigo-50",  border: "border-indigo-100" },
        ].map((k) => (
          <div key={k.label} className={`${k.bg} border ${k.border} rounded-xl px-4 py-3`}>
            <p className={`text-2xl font-bold ${k.color}`}>{k.count}</p>
            <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* ── Table Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-gray-100 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <Input
              placeholder="Search question…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8 h-8 text-xs"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={catF}
            onChange={(e) => {
              setCatF(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-400 h-8"
          >
            <option value="">All Categories</option>
            {FAQ_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            {[
              { label: "All", value: "" },
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => {
                  setStatusF(s.value);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                  statusF === s.value
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Bulk actions */}
          <BulkBar
            count={selectedIds.size}
            onChangeStatus={handleBulkChangeStatus}
            onDelete={handleBulkDelete}
            onAdd={openAdd}
          />
        </div>

        {/* Content */}
        {loading ? (
          <LoadingState />
        ) : apiError ? (
          <ErrorState message={apiError} onRetry={() => setRefresh((n) => n + 1)} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    <th className="px-4 py-3 w-8">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={handleSelectAll}
                        className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 cursor-pointer accent-indigo-600"
                      />
                    </th>
                    {["Category", "Question", "Order", "Status", "Actions"].map((h) => (
                      <th
                        key={h}
                        className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-14">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-50 text-gray-300 flex items-center justify-center">
                            <FontAwesomeIcon icon={faCircleQuestion} className="text-lg" />
                          </div>
                          <p className="text-xs text-gray-400">No FAQs found.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    items.map((row) => (
                      <React.Fragment key={row._id}>
                        <tr className={`hover:bg-gray-50/60 transition-colors ${selectedIds.has(row._id) ? "bg-indigo-50/40" : ""}`}>
                          {/* Checkbox */}
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(row._id)}
                              onChange={() => handleSelectRow(row._id)}
                              className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 cursor-pointer accent-indigo-600"
                            />
                          </td>

                          {/* Category */}
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${catColor(row.category)}`}>
                              {row.category || "—"}
                            </span>
                          </td>

                          {/* Question */}
                          <td className="px-4 py-3 max-w-[340px]">
                            <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-relaxed">{row.question}</p>
                          </td>

                          {/* Order */}
                          <td className="px-4 py-3 text-xs text-gray-500 text-center font-mono">
                            {row.order}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[row.status]}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />
                              {row.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {/* Preview answer */}
                              <button
                                onClick={() => setExpanded(expanded === row._id ? null : row._id)}
                                title="Preview Answer"
                                className="w-7 h-7 rounded-md bg-gray-50 text-gray-500 flex items-center justify-center hover:bg-gray-100 transition-colors"
                              >
                                <FontAwesomeIcon icon={expanded === row._id ? faChevronUp : faChevronDown} className="text-xs" />
                              </button>

                              {/* Toggle Status */}
                              <button
                                onClick={() => toggleStatus(row)}
                                title="Change Status"
                                className="w-7 h-7 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition-colors"
                              >
                                <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => openEdit(row)}
                                title="Edit FAQ"
                                className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors"
                              >
                                <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => setDelTarget(row)}
                                title="Delete FAQ"
                                className="w-7 h-7 rounded-md bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
                              >
                                <FontAwesomeIcon icon={faTrash} className="text-xs" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Collapsible Answer */}
                        {expanded === row._id && (
                          <tr className="bg-indigo-50/40">
                            <td />
                            <td colSpan={5} className="px-4 pb-4 pt-2">
                              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Answer</p>
                              <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">{row.answer}</p>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <Modal
          title={modal.mode === "add" ? "Add FAQ" : "Edit FAQ"}
          onClose={() => { setModal(null); setModalErrors({}); }}
          onSave={save}
          saveLabel={modal.mode === "add" ? "Create FAQ" : "Save Changes"}
          saving={saving}
        >
          <Field
            label="Question"
            required
            placeholder="e.g. How do I track my order?"
            value={modal.data.question}
            onChange={(v) => setF("question", v)}
            error={modalErrors.question}
          />
          <TextAreaField
            label="Answer"
            required
            placeholder="Provide the complete response to this question…"
            value={modal.data.answer}
            onChange={(v) => setF("answer", v)}
            error={modalErrors.answer}
          />
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category *</label>
              <select
                value={modal.data.category}
                onChange={(e) => setF("category", e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 ${modalErrors.category ? "border-red-400 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-400"}`}
              >
                {!FAQ_CATEGORIES.includes(modal.data.category) && modal.data.category && (
                  <option value={modal.data.category}>{modal.data.category}</option>
                )}
                {FAQ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {modalErrors.category && <p className="text-[11px] text-red-500 mt-1">{modalErrors.category}</p>}
            </div>
            <div>
              <Field
                label="Display Order"
                type="number"
                placeholder="0"
                value={modal.data.order}
                onChange={(v) => setF("order", v)}
                error={modalErrors.order}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Status</label>
            <select
              value={modal.data.status}
              onChange={(e) => setF("status", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </Modal>
      )}

      {/* ── Delete Modal ── */}
      {delTarget && (
        <DeleteConfirm
          name={delTarget.bulk ? delTarget.question : (delTarget.question?.slice(0, 60) + (delTarget.question?.length > 60 ? "…" : ""))}
          onConfirm={confirmDel}
          onCancel={() => setDelTarget(null)}
          deleting={deleting}
        />
      )}
      <AdminToast toast={actionFeedback} onClose={() => setActionFeedback(null)} />
    </div>
  );
}
