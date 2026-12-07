'use client'

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faToggleOn,
  faPenToSquare,
  faTrash,
  faPlus,
  faMagnifyingGlass,
  faXmark,
  faSpinner,
  faCheck,
  faSort,
  faSortUp,
  faSortDown,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";

const GATEWAY_API = process.env.NEXT_PUBLIC_PAYMENT_GATEWAY_API_BASE || "http://localhost:8000/api/admin/payment-gateway";

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const statusCls = {
  Active:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  Inactive: "bg-gray-100 text-gray-500 border-gray-200",
};
const statusDot = {
  Active:   "bg-emerald-500",
  Inactive: "bg-gray-400",
};

const DEFAULT_GATEWAYS = [
  {
    id: "gw-1",
    name: "Rozorpay",
    keyId: "123456",
    keySecret: "1234567890",
    keyPoin: "1234",
    status: "Active",
  },
  {
    id: "gw-2",
    name: "Stripe",
    keyId: "pk_test_51Mz...",
    keySecret: "sk_test_51Mz...",
    keyPoin: "whsec_...",
    status: "Inactive",
  },
  {
    id: "gw-3",
    name: "Paypal",
    keyId: "client_id_paypal_987",
    keySecret: "secret_paypal_xyz",
    keyPoin: "webhook_paypal_1",
    status: "Inactive",
  },
];

export default function PaymentGatewaysSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  // Selection
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modals
  const [modal, setModal] = useState(null); // { mode: 'edit'|'add', data }
  const [modalErrors, setModalErrors] = useState({});
  const [delTarget, setDelTarget] = useState(null); // { id, name, bulk }
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (message, type = "success") => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Load gateways
  useEffect(() => {
    const fetchGateways = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${GATEWAY_API}/view`, { headers: authHeaders() });
        const data = res.data?._data ?? res.data?.data;
        if (Array.isArray(data) && data.length > 0) {
          setItems(
            data.map((d) => ({
              id: d._id ?? d.id,
              name: d.name ?? "",
              keyId: d.keyId ?? d.key_id ?? "",
              keySecret: d.keySecret ?? d.key_secret ?? "",
              keyPoin: d.keyPoin ?? d.key_poin ?? d.webhookSecret ?? "",
              status: d.status === true || d.status === "Active" ? "Active" : "Inactive",
            }))
          );
        } else {
          loadLocalOrDefault();
        }
      } catch (err) {
        if (err?.response) {
          showFeedback(getApiError(err), "error");
        }
        loadLocalOrDefault();
      } finally {
        setLoading(false);
      }
    };

    const loadLocalOrDefault = () => {
      const saved = localStorage.getItem("admin_payment_gateways");
      if (saved) {
        try {
          setItems(JSON.parse(saved));
          return;
        } catch (parseErr) {
          console.warn("[PaymentGateways] Failed to parse saved gateways:", parseErr);
        }
      }
      setItems(DEFAULT_GATEWAYS);
      localStorage.setItem("admin_payment_gateways", JSON.stringify(DEFAULT_GATEWAYS));
    };

    fetchGateways();
  }, []);

  const saveGatewaysToStorage = (updated) => {
    setItems(updated);
    localStorage.setItem("admin_payment_gateways", JSON.stringify(updated));
  };

  // Sort & Filter
  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.keyId.toLowerCase().includes(q) ||
      item.keySecret.toLowerCase().includes(q) ||
      item.keyPoin.toLowerCase().includes(q)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const valA = (a[sortField] || "").toString().toLowerCase();
    const valB = (b[sortField] || "").toString().toLowerCase();
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const pageRows = sorted.slice((page - 1) * perPage, page * perPage);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Selection
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id));
  const handleSelectRow = (id) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const handleSelectAll = () => {
    const ids = pageRows.map((r) => r.id);
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (allPageSelected) {
        ids.forEach((id) => n.delete(id));
      } else {
        ids.forEach((id) => n.add(id));
      }
      return n;
    });
  };

  // Toggle Status (Project standard: faToggleOn icon)
  const toggleStatus = async (item) => {
    const newStatus = item.status === "Active" ? "Inactive" : "Active";
    try {
      const res = await axios.put(`${GATEWAY_API}/changeStatus`, { ids: [item.id], status: newStatus }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showFeedback(getApiError(res), "error");
        return;
      }
      const updated = items.map((r) => (r.id === item.id ? { ...r, status: newStatus } : r));
      saveGatewaysToStorage(updated);
      showFeedback(getApiSuccess(res, `Status changed for ${item.name}`), "success");
    } catch (err) {
      showFeedback(getApiError(err), "error");
    }
  };

  // Bulk Status Change
  const handleBulkChangeStatus = async () => {
    const ids = Array.from(selectedIds);
    try {
      const res = await axios.put(`${GATEWAY_API}/changeStatus`, { ids }, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showFeedback(getApiError(res), "error");
        return;
      }
      const updated = items.map((r) =>
        selectedIds.has(r.id) ? { ...r, status: r.status === "Active" ? "Inactive" : "Active" } : r
      );
      saveGatewaysToStorage(updated);
      showFeedback(getApiSuccess(res, `Updated status for ${ids.length} gateway(s)`), "success");
      setSelectedIds(new Set());
    } catch (err) {
      showFeedback(getApiError(err), "error");
    }
  };

  // Delete
  const confirmDelete = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    const ids = isBulk ? Array.from(selectedIds) : [delTarget.id];
    try {
      const res = await axios.delete(`${GATEWAY_API}/delete`, { data: { ids }, headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showFeedback(getApiError(res), "error");
        setDelTarget(null);
        return;
      }
      const updated = isBulk
        ? items.filter((r) => !selectedIds.has(r.id))
        : items.filter((r) => r.id !== delTarget.id);
      if (isBulk) setSelectedIds(new Set());
      saveGatewaysToStorage(updated);
      showFeedback(getApiSuccess(res, "Gateway deleted successfully!"), "success");
      setDelTarget(null);
    } catch (err) {
      showFeedback(getApiError(err), "error");
      setDelTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Save Modal (Add / Edit)
  const handleSaveModal = async (e) => {
    e.preventDefault();
    const d = modal.data;
    if (!d.name.trim()) {
      setModalErrors({ name: "Gateway name is required" });
      return;
    }

    setModalErrors({});
    setSaving(true);
    try {
      if (modal.mode === "add") {
        const newItem = {
          id: `gw-${Date.now()}`,
          name: d.name.trim(),
          keyId: d.keyId.trim(),
          keySecret: d.keySecret.trim(),
          keyPoin: d.keyPoin.trim(),
          status: d.status,
        };
        const res = await axios.post(`${GATEWAY_API}/create`, newItem, { headers: authHeaders() });
        if (!isApiSuccess(res)) {
          const fieldErrs = getFieldErrors(res);
          if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
          else showFeedback(getApiError(res), "error");
          return;
        }
        saveGatewaysToStorage([...items, newItem]);
        showFeedback(getApiSuccess(res, "Gateway added successfully!"), "success");
      } else {
        const res = await axios.put(`${GATEWAY_API}/update/${d.id}`, d, { headers: authHeaders() });
        if (!isApiSuccess(res)) {
          const fieldErrs = getFieldErrors(res);
          if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
          else showFeedback(getApiError(res), "error");
          return;
        }
        saveGatewaysToStorage(items.map((r) => (r.id === d.id ? { ...d } : r)));
        showFeedback(getApiSuccess(res, "Gateway updated successfully!"), "success");
      }
      setModal(null);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showFeedback(getApiError(err), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb & Header matching Screenshot 2 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Payment Gateway Listing</h1>
        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
          <span className="text-emerald-600 font-medium">Dashboard</span>
          <span className="text-gray-400">/</span>
          <span className="text-gray-500">Payment Gateway Listing</span>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-2.5 rounded-lg text-xs flex items-center justify-between transition-all border ${
          feedback.type === "error"
            ? "bg-red-50 border-red-200 text-red-700"
            : "bg-emerald-50 border-emerald-200 text-emerald-700"
        }`}>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faCheck} className="text-sm" />
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
        {/* Controls row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 flex-wrap">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Show entries */}
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <span>Show</span>
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="border border-gray-200 rounded px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>entries</span>
            </div>

            {/* Search with project's faMagnifyingGlass icon */}
            <div className="relative flex items-center">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search gateway..."
                className="pl-8 pr-3 py-1 text-xs border border-gray-200 rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 w-44 sm:w-56 bg-white"
              />
            </div>
          </div>

          {/* Bulk actions & Add button (project standard) */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-medium whitespace-nowrap transition-colors ${
                selectedIds.size === 0 ? "text-gray-300" : "text-gray-500"
              }`}
            >
              {selectedIds.size} selected
            </span>

            {/* Bulk Change Status button */}
            <button
              onClick={selectedIds.size > 0 ? handleBulkChangeStatus : undefined}
              disabled={selectedIds.size === 0}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedIds.size === 0
                  ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed"
                  : "border-gray-200 text-gray-600 bg-white hover:border-indigo-300 hover:text-indigo-600 cursor-pointer"
              }`}
            >
              Change Status
            </button>

            {/* Bulk Delete button */}
            <button
              onClick={
                selectedIds.size > 0
                  ? () => setDelTarget({ id: null, name: `${selectedIds.size} gateways`, bulk: true })
                  : undefined
              }
              disabled={selectedIds.size === 0}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedIds.size === 0
                  ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed"
                  : "border-red-200 text-red-500 bg-white hover:bg-red-50 cursor-pointer"
              }`}
            >
              Delete
            </button>

            {/* Project standard Add Gateway button */}
            <button
              onClick={() => {
                setModal({
                  mode: "add",
                  data: { name: "", keyId: "", keySecret: "", keyPoin: "", status: "Active" },
                });
              }}
              className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-200 transition"
              title="Add Gateway"
            >
              <FontAwesomeIcon icon={faPlus} className="text-xs" />
            </button>
          </div>
        </div>

        {/* Table matching Green Theme Header */}
        <div className="overflow-x-auto border border-gray-100 rounded-lg">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-emerald-600 text-white select-none">
                <th className="py-3 px-4 text-left w-12 font-medium text-xs">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-600 cursor-pointer accent-white"
                    />
                    <FontAwesomeIcon icon={faSort} className="text-[10px] opacity-75" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("name")}
                  className="py-3 px-4 text-left font-semibold text-xs tracking-wider cursor-pointer hover:bg-emerald-700/60 transition"
                >
                  <div className="flex items-center justify-between">
                    <span>Name</span>
                    <FontAwesomeIcon
                      icon={sortField === "name" ? (sortOrder === "asc" ? faSortUp : faSortDown) : faSort}
                      className="text-[10px] opacity-75 ml-1"
                    />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("keyId")}
                  className="py-3 px-4 text-left font-semibold text-xs tracking-wider cursor-pointer hover:bg-emerald-700/60 transition"
                >
                  <div className="flex items-center justify-between">
                    <span>Details</span>
                    <FontAwesomeIcon
                      icon={sortField === "keyId" ? (sortOrder === "asc" ? faSortUp : faSortDown) : faSort}
                      className="text-[10px] opacity-75 ml-1"
                    />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("status")}
                  className="py-3 px-4 text-left font-semibold text-xs tracking-wider cursor-pointer hover:bg-emerald-700/60 transition w-32"
                >
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <FontAwesomeIcon
                      icon={sortField === "status" ? (sortOrder === "asc" ? faSortUp : faSortDown) : faSort}
                      className="text-[10px] opacity-75 ml-1"
                    />
                  </div>
                </th>
                <th className="py-3 px-4 text-left font-semibold text-xs tracking-wider w-28">
                  <div className="flex items-center justify-between">
                    <span>Action</span>
                    <FontAwesomeIcon icon={faSort} className="text-[10px] opacity-75" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-xs text-gray-400">
                    No payment gateways found.
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.id} className="hover:bg-emerald-50/20 transition-colors">
                    <td className="py-4 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(row.id)}
                        onChange={() => handleSelectRow(row.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 cursor-pointer accent-emerald-600"
                      />
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-gray-800">
                      {row.name}
                    </td>
                    <td className="py-4 px-4 text-xs font-mono text-gray-600">
                      <div className="space-y-0.5 leading-relaxed">
                        <div>
                          <span className="font-semibold text-gray-700">KEY_ID:</span> {row.keyId || "—"}
                        </div>
                        <div>
                          <span className="font-semibold text-gray-700">KEY_SECRET:</span> {row.keySecret || "—"}
                        </div>
                        <div>
                          <span className="font-semibold text-gray-700">KEY_POIN:</span> {row.keyPoin || "—"}
                        </div>
                      </div>
                    </td>

                    {/* Project standard Status pill badge */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          statusCls[row.status]
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />
                        {row.status}
                      </span>
                    </td>

                    {/* Project standard Action Buttons: Change Status (faToggleOn), Edit (faPenToSquare), Delete (faTrash) */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {/* Change Status Icon */}
                        <button
                          onClick={() => toggleStatus(row)}
                          title="Change Status"
                          className="w-7 h-7 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition-colors"
                        >
                          <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                        </button>

                        {/* Edit Icon */}
                        <button
                          onClick={() => {
                            setModal({
                              mode: "edit",
                              data: { ...row },
                            });
                          }}
                          title="Edit"
                          className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors"
                        >
                          <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                        </button>

                        {/* Delete Icon */}
                        <button
                          onClick={() => setDelTarget(row)}
                          title="Delete"
                          className="w-7 h-7 rounded-md bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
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

        {/* Footer info & pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <div>
            Showing {sorted.length === 0 ? 0 : (page - 1) * perPage + 1} to{" "}
            {Math.min(page * perPage, sorted.length)} of {sorted.length} entries
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 border border-gray-200 rounded text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
              <span>Previous</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                onClick={() => setPage(pg)}
                className={`w-7 h-7 rounded text-xs font-semibold flex items-center justify-center transition ${
                  page === pg ? "bg-emerald-600 text-white" : "border border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {pg}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 border border-gray-200 rounded text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              <span>Next</span>
              <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit / Add Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-800">
                {modal.mode === "add" ? "Add Payment Gateway" : "Edit Payment Gateway"}
              </h2>
              <button
                onClick={() => setModal(null)}
                className="w-7 h-7 rounded-md hover:bg-gray-100 text-gray-400 flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Gateway Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rozorpay"
                  value={modal.data.name}
                  onChange={(e) => { setModal({ ...modal, data: { ...modal.data, name: e.target.value } }); if (modalErrors.name) setModalErrors(p => ({ ...p, name: "" })); }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {modalErrors.name && <p className="text-[11px] text-red-500 mt-1">{modalErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">KEY_ID</label>
                <input
                  type="text"
                  placeholder="e.g. 123456"
                  value={modal.data.keyId}
                  onChange={(e) => { setModal({ ...modal, data: { ...modal.data, keyId: e.target.value } }); if (modalErrors.keyId) setModalErrors(p => ({ ...p, keyId: "" })); }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {modalErrors.keyId && <p className="text-[11px] text-red-500 mt-1">{modalErrors.keyId}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">KEY_SECRET</label>
                <input
                  type="text"
                  placeholder="e.g. 1234567890"
                  value={modal.data.keySecret}
                  onChange={(e) => { setModal({ ...modal, data: { ...modal.data, keySecret: e.target.value } }); if (modalErrors.keySecret) setModalErrors(p => ({ ...p, keySecret: "" })); }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {modalErrors.keySecret && <p className="text-[11px] text-red-500 mt-1">{modalErrors.keySecret}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">KEY_POIN (Webhook / Secret)</label>
                <input
                  type="text"
                  placeholder="e.g. 1234"
                  value={modal.data.keyPoin}
                  onChange={(e) => { setModal({ ...modal, data: { ...modal.data, keyPoin: e.target.value } }); if (modalErrors.keyPoin) setModalErrors(p => ({ ...p, keyPoin: "" })); }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {modalErrors.keyPoin && <p className="text-[11px] text-red-500 mt-1">{modalErrors.keyPoin}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Status</label>
                <select
                  value={modal.data.status}
                  onChange={(e) => setModal({ ...modal, data: { ...modal.data, status: e.target.value } })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xs" />}
                  {modal.mode === "add" ? "Create Gateway" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Project standard) */}
      {delTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faTrash} />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Delete Gateway?</h3>
            <p className="text-xs text-gray-500 text-center mb-6">
              <strong>{delTarget.name}</strong> will be removed. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDelTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {deleting && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <AdminToast toast={feedback} onClose={() => setFeedback(null)} />
    </div>
  );
}
