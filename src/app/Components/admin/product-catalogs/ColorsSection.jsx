'use client'

import { useEffect, useState } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faEye, faPlus, faMagnifyingGlass, faTrash, faToggleOn } from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "./shared/CatalogDeleteConfirm";
import CatalogPagination from "./shared/CatalogPagination";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";

// Direct backend API — base URL from env (NEXT_PUBLIC_ so Next.js exposes it client-side)
const API_BASE = process.env.NEXT_PUBLIC_COLOUR_API_BASE || "http://localhost:8000/api/admin/colour";
const STATUS_OPTIONS = ["Active", "Inactive"];
const emptyForm = { name: "", hex: "#000000", status: "Active", order: 0 };

// ── Status pill badge ───
function StatusBadge({ status }) {
  const cls = status === "Active"
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
    : "bg-surface-muted text-text-muted border-border";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "Active" ? "bg-emerald-500" : "bg-text-muted"}`} />
      {status}
    </span>
  );
}

// ── Colour swatch ───
function ColorSwatch({ hex, name }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 h-5 rounded-full border border-border dark:border-white/25 shrink-0" style={{ backgroundColor: hex }} />
      <span className="text-xs font-medium text-text-primary">{name}</span>
    </div>
  );
}

// ── Create / Edit / View modal ───
function ColorModal({ mode, item, serverErrors, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(item ? { ...item } : { ...emptyForm });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      const mapped = { ...serverErrors };
      if (mapped.code && !mapped.hex) mapped.hex = mapped.code;
      setErrors((prev) => ({ ...prev, ...mapped }));
    }
  }, [serverErrors]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (typeof value === "string" && !value.trim() && (field === "name" || field === "hex")) {
      setErrors(prev => ({ ...prev, [field]: field === "name" ? "Color name is required" : "Colour code is required" }));
    } else {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSave = () => {
    const next = {};
    if (!form.name?.trim()) next.name = "Color name is required";
    if (!form.hex?.trim()) next.hex = "Colour code is required";
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    onSave(form);
  };

  const title = mode === "create" ? "Add Color" : mode === "edit" ? "Edit Color" : "View Color";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="border-b border-border pb-3">
          <DialogTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-5 py-2">
          {/* ── Left: Live Color Preview ── */}
          <div className="w-40 shrink-0 flex flex-col items-center justify-center rounded-2xl border border-border p-5 gap-3 min-h-[200px] bg-surface-muted/60">
            <div
              className="w-20 h-20 rounded-2xl border border-border dark:border-white/25 shadow-md transition-all duration-200"
              style={{ backgroundColor: form.hex }}
            />
            <div className="text-center">
              <p className="text-sm font-semibold text-text-primary break-all">{form.name || <span className="text-text-muted/60">Color Name</span>}</p>
              <p className="text-xs font-mono text-text-muted mt-0.5">{form.hex}</p>
            </div>
            <StatusBadge status={form.status} />
          </div>

          {/* ── Right: Form Fields ── */}
          <div className="flex-1 space-y-3.5 min-w-0">
            {/* Color Name */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Color Name <span className="text-danger">*</span></label>
              {isView ? (
                <div className="text-sm font-semibold text-text-primary bg-surface-muted px-3 py-2 rounded-xl border border-border">{form.name || "—"}</div>
              ) : (
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Midnight Blue" className="h-9 text-xs" />
              )}
              {errors.name && <p className="text-[11px] text-danger mt-1">{errors.name}</p>}
            </div>

            {/* Colour Code */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Colour Code <span className="text-danger">*</span></label>
              {isView ? (
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full border border-border dark:border-white/25 shrink-0" style={{ backgroundColor: form.hex }} />
                  <div className="text-xs font-mono text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border flex-1">{form.hex}</div>
                </div>
              ) : (
                <div className="flex gap-2 items-center">
                  <input type="color" value={form.hex} onChange={(e) => set("hex", e.target.value)} className="w-9 h-9 rounded-lg cursor-pointer border border-border bg-input-bg p-0.5" />
                  <Input value={form.hex} onChange={(e) => set("hex", e.target.value)} placeholder="#000000" className="h-9 text-xs font-mono flex-1" />
                </div>
              )}
              {errors.hex && <p className="text-[11px] text-danger mt-1">{errors.hex}</p>}
            </div>

            {/* Slug — view only */}
            {isView && form.slug && (
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Slug</label>
                <div className="text-xs font-mono text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.slug}</div>
              </div>
            )}

            {/* Status + Order */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Status</label>
                {isView ? (
                  <div className="pt-0.5"><StatusBadge status={form.status} /></div>
                ) : (
                  <Select value={form.status} onValueChange={(v) => set("status", v)}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUS_OPTIONS.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent>
                  </Select>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Display Order</label>
                {isView ? (
                  <div className="text-xs font-semibold text-text-secondary bg-surface-muted px-3 py-2 rounded-xl border border-border font-mono">{form.order ?? 0}</div>
                ) : (
                  <Input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} placeholder="0" className="h-9 text-xs" />
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-2 pt-3 border-t border-border">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">{isView ? "Close" : "Cancel"}</Button>
          {!isView && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground">
              {mode === "create" ? "Create" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main section ───
export default function ColorsSection() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [modalErrors, setModalErrors] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null); // { ids: [], label: string }
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const PAGE_LIMIT = 10;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Trigger state to refetch data from API
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch colours list from API on mount and when refreshTrigger updates
  useEffect(() => {
    const fetchColours = async () => {
      try {
        setLoading(true);
        setApiError(null);

        const body = { page, limit: PAGE_LIMIT };
        if (debouncedSearch.trim()) body.name = debouncedSearch.trim();
        const res = await axios.post(`${API_BASE}/view`, body);

        // backend return structure contains '_data'
        const rawData = res.data._data ?? res.data.data ?? [];
        const colours = (Array.isArray(rawData) ? rawData : []).map((c) => ({
          id: c._id ?? "",
          name: c.name ?? "",
          slug: c.slug ?? "",
          hex: c.code ?? "#000000",
          status: c.status === true ? "Active" : "Inactive",
          order: c.order ?? 0,
        }));

        setItems(colours);
        const pag = res.data._paginate;
        if (pag) {
          setTotalPages(pag.total_page ?? 1);
          setTotalRecords(pag.total_records ?? colours.length);
        }
      } catch (error) {
        const msg = getApiError(error);
        console.error("[ColorsSection] Fetch failed:", msg);
        setApiError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchColours();
  }, [refreshTrigger, page, debouncedSearch]);

  const filtered = items;

  const handleSave = async (form) => {
    const isStatusActive = form.status === "Active";
    setModalErrors({});
    const payload = {
      name: form.name,
      code: form.hex,
      status: isStatusActive,
      order: Number(form.order),
    };

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${API_BASE}/create`, payload)
        : await axios.put(`${API_BASE}/update/${form.id}`, payload);

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) {
          setModalErrors(fieldErrs);
        } else {
          showToast(getApiError(res), "error");
        }
        return;
      }

      showToast(getApiSuccess(res, modal.mode === "create" ? "Colour created successfully" : "Colour updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) {
        setModalErrors(fieldErrs);
      } else {
        showToast(getApiError(error), "error");
      }
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    const allIds = filtered.map(i => i.id);
    const allSelected = allIds.every(id => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allIds));
    }
  };

  const handleBulkChangeStatus = async () => {
    try {
      const res = await axios.put(`${API_BASE}/changeStatus`, { ids: Array.from(selectedIds) });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setSelectedIds(new Set());
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  // Single-row: toggle status
  const handleRowChangeStatus = async (item) => {
    try {
      const res = await axios.put(`${API_BASE}/changeStatus`, { ids: [item.id] });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  // Unified delete — works for single row or bulk selection
  const confirmDelete = async () => {
    const isBulk = pendingDelete.ids.length > 1;
    try {
      const res = await axios.delete(`${API_BASE}/delete`, { data: { ids: pendingDelete.ids } });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setPendingDelete(null);
        if (isBulk) {
          setSelectedIds(new Set());
          setRefreshTrigger(prev => prev + 1);
        }
        return;
      }
      showToast(getApiSuccess(res, "Colour deleted successfully"), "success");
      setSelectedIds(new Set());
      setPendingDelete(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
      setPendingDelete(null);
      if (isBulk) {
        setSelectedIds(new Set());
        setRefreshTrigger(prev => prev + 1);
      }
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs"
          />
          <Input
            placeholder="Search colors…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8 h-8 text-xs"
          />
        </div>

        {/* Right-side actions */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted select-none">{selectedIds.size} selected</span>

          {/* Change Status */}
          <button
            disabled={selectedIds.size === 0}
            onClick={handleBulkChangeStatus}
            className="h-8 px-3 rounded-md border border-border bg-surface text-xs font-medium text-text-secondary
              hover:border-primary hover:text-primary transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Status
          </button>

          {/* Delete */}
          <button
            disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
            className="h-8 px-3 rounded-md border border-red-500/25 bg-red-500/10 text-xs font-medium text-danger
              hover:bg-red-100 transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Delete
          </button>

          {/* Add Color */}
          <Button
            size="sm"
            onClick={() => setModal({ mode: "create" })}
            className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground gap-1.5"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            Add Color
          </Button>
        </div>
      </div>

      {/* API error banner */}
      {apiError && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-danger">
          ⚠ Could not load from API — check your backend. ({apiError})
        </div>
      )}

      {/* Table Card */}
      <div className="bg-surface rounded-xl border border-border shadow-sm flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="overflow-auto flex-1 min-h-0">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-table-header">
              {/* Select-all checkbox */}
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && filtered.every(i => selectedIds.has(i.id))}
                  onChange={handleSelectAll}
                  className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer"
                />
              </th>
              {["S.No", "ID", "Name", "Color", "Colour Code", "Slug", "Order", "Status", "Actions"].map(h => (
                <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-10 text-xs text-text-muted animate-pulse">
                  Loading colors…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-10 text-sm text-text-muted">
                  No colors found.
                </td>
              </tr>
            ) : (
              filtered.map((item, index) => (
                <tr key={item.id} className="hover:bg-surface-muted/60 transition-colors">
                  <td className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(item.id)}
                      onChange={() => handleSelectRow(item.id)}
                      className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-xs font-mono text-text-muted">{item.id}</td>
                  <td className="px-4 py-3 text-xs font-medium text-text-primary">{item.name || "—"}</td>
                  <td className="px-4 py-3"><ColorSwatch hex={item.hex} /></td>
                  <td className="px-4 py-3 text-xs font-mono text-text-secondary">{item.hex}</td>
                  <td className="px-4 py-3 text-xs text-text-muted font-mono">{item.slug}</td>
                  <td className="px-4 py-3 text-xs text-text-secondary text-center">{item.order}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setModal({ mode: "view", item })}
                        title="View"
                        className="w-7 h-7 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-500/20 transition-colors"
                      >
                        <FontAwesomeIcon icon={faEye} className="text-xs" />
                      </button>
                      <button
                        onClick={() => setModal({ mode: "edit", item })}
                        title="Edit"
                        className="w-7 h-7 rounded-md bg-emerald-500/10 text-primary flex items-center justify-center hover:bg-emerald-500/20 transition-colors"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                      </button>
                      <button
                        onClick={() => handleRowChangeStatus(item)}
                        title={item.status === "Active" ? "Set Inactive" : "Set Active"}
                        className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${item.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                            : "bg-surface-muted text-text-muted hover:bg-border"
                          }`}
                      >
                        <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                      </button>
                      <button
                        onClick={() => setPendingDelete({ ids: [item.id], label: item.name })}
                        title="Delete"
                        className="w-7 h-7 rounded-md bg-red-500/10 text-danger flex items-center justify-center hover:bg-red-500/20 transition-colors"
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

      {/* Pagination */}
      <CatalogPagination
        page={page}
        totalPages={totalPages}
        totalRecords={totalRecords}
        limit={PAGE_LIMIT}
        onPageChange={setPage}
      />
    </div>

      {modal && (
        <ColorModal
          mode={modal.mode}
          item={modal.item}
          serverErrors={modalErrors}
          onSave={handleSave}
          onClose={() => { setModal(null); setModalErrors({}); }}
        />
      )}

      {pendingDelete && (
        <CatalogDeleteConfirm
          itemName={pendingDelete.label}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}