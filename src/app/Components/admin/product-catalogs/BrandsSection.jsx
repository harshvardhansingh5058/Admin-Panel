'use client'
import { resolveImageUrl } from '@/lib/imageUrl';

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faEye, faPlus, faMagnifyingGlass, faToggleOn, faTrash, faImage } from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "./shared/CatalogDeleteConfirm";
import CatalogPagination from "./shared/CatalogPagination";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess, validateImageFile } from "@/lib/apiError";

// Direct backend API — base URL from env
const API_BASE = process.env.NEXT_PUBLIC_BRAND_API_BASE || "http://localhost:8000/api/admin/brand";
const STATUS_OPTIONS = ["Active", "Inactive"];
const emptyForm = { name: "", image: null, imagePreview: "", status: "Active", order: 0 };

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

// ── Brand logo thumbnail ───
function BrandImage({ src, name }) {
  if (!src) {
    return (
      <div className="w-8 h-8 rounded-md bg-surface-muted flex items-center justify-center border border-border">
        <FontAwesomeIcon icon={faImage} className="text-text-muted text-xs" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      className="w-8 h-8 rounded-md object-contain border border-border bg-surface-muted"
    />
  );
}

// ── Create / Edit / View modal ───
function BrandModal({ mode, item, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(item ? { ...item, image: null, imagePreview: item.imageUrl || "" } : { ...emptyForm });
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (value !== "" && value !== null && value !== undefined) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      e.target.value = "";
      setErrors(prev => ({ ...prev, image: check.error }));
      onInvalidImage?.(check.error);
      return;
    }
    const preview = URL.createObjectURL(file);
    setForm(prev => ({ ...prev, image: file, imagePreview: preview }));
    setErrors(prev => ({ ...prev, image: "" }));
  };

  const handleSave = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Brand name is required";
    if (Object.keys(next).length) { setErrors(next); return; }
    onSave(form);
  };

  const title = mode === "create" ? "Add Brand" : mode === "edit" ? "Edit Brand" : "View Brand";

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
          {/* ── Left: Image Upload Panel ── */}
          <div className="w-44 shrink-0 flex flex-col gap-2">
            <label className="text-xs font-semibold text-text-secondary block">Brand Image</label>
            <div className={`flex-1 min-h-[180px] rounded-2xl border-2 overflow-hidden flex flex-col items-center justify-center ${isView ? "border-border bg-surface-muted/60" : form.imagePreview ? "border-border bg-surface-muted/40" : "border-dashed border-emerald-500/35 bg-emerald-500/5 hover:border-primary cursor-pointer"}`}>
              {form.imagePreview ? (
                <div className="relative group w-full h-full min-h-[180px] flex items-center justify-center p-2 bg-surface-muted/70">
                  <img src={form.imagePreview} alt="Brand" className="max-h-[160px] w-auto max-w-full object-contain rounded-xl" />
                  {!isView && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2 flex-col rounded-2xl">
                      <button type="button" onClick={() => fileRef.current?.click()} className="bg-surface text-xs text-text-primary px-3 py-1.5 rounded-lg font-medium hover:bg-surface-muted border border-border">Change</button>
                      <button onClick={() => setForm(prev => ({ ...prev, image: null, imagePreview: "" }))} className="bg-red-600 text-xs text-white px-3 py-1.5 rounded-lg font-medium hover:bg-red-700">Remove</button>
                    </div>
                  )}
                </div>
              ) : (
                <div onClick={() => !isView && fileRef.current?.click()} className={`w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-2 p-4 text-center ${!isView ? "cursor-pointer" : ""}`}>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-primary flex items-center justify-center text-base"><FontAwesomeIcon icon={faImage} /></div>
                  {!isView && <p className="text-[11px] text-text-muted">Click to upload</p>}
                  {isView && <p className="text-[11px] text-text-muted">No image</p>}
                </div>
              )}
            </div>
            {!isView && <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />}
            {errors.image && <p className="text-[11px] text-red-500">{errors.image}</p>}
          </div>

          {/* ── Right: Form Fields ── */}
          <div className="flex-1 space-y-3.5 min-w-0">
            {/* Brand Name */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Brand Name <span className="text-danger">*</span></label>
              {isView ? (
                <div className="text-sm font-semibold text-text-primary bg-surface-muted px-3 py-2 rounded-xl border border-border">{form.name || "—"}</div>
              ) : (
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Luxora" className="h-9 text-xs" />
              )}
              {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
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
                {errors.order && <p className="text-[11px] text-red-500 mt-1">{errors.order}</p>}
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
export default function BrandsSection() {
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
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const PAGE_LIMIT = 10;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch brands list from API
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setLoading(true);
        setApiError(null);

        const body = { page, limit: PAGE_LIMIT };
        if (debouncedSearch.trim()) body.name = debouncedSearch.trim();
        const res = await axios.post(`${API_BASE}/view`, body);

        const baseUrl = res.data._baseUrl ?? "";
        const rawData = res.data._data ?? res.data.data ?? [];
        const brands = (Array.isArray(rawData) ? rawData : []).map((b) => ({
          id: b._id ?? "",
          name: b.name ?? "",
          slug: b.slug ?? "",
          imageUrl: b.image ? resolveImageUrl(baseUrl, b.image) : "",
          status: b.status === true ? "Active" : "Inactive",
          order: b.order ?? 0,
        }));

        setItems(brands);
        const pag = res.data._paginate;
        if (pag) {
          setTotalPages(pag.total_page ?? 1);
          setTotalRecords(pag.total_records ?? brands.length);
        }
      } catch (error) {
        const msg = getApiError(error);
        console.error("[BrandsSection] Fetch failed:", msg);
        setApiError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, [refreshTrigger, page, debouncedSearch]);

  const filtered = items;

  const handleSave = async (form) => {
    const isStatusActive = form.status === "Active";
    setModalErrors({});

    // Use FormData to support file upload
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("status", isStatusActive);
    fd.append("order", form.order);
    if (form.image) fd.append("image", form.image);

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${API_BASE}/create`, fd, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.put(`${API_BASE}/update/${form.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) {
          setModalErrors(fieldErrs);
        } else {
          showToast(getApiError(res), "error");
        }
        return;
      }

      showToast(getApiSuccess(res, modal.mode === "create" ? "Brand created successfully" : "Brand updated successfully"), "success");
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
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  };

  const handleSelectAll = () => {
    const allIds = filtered.map(i => i.id);
    const allSelected = allIds.every(id => selectedIds.has(id));
    setSelectedIds(allSelected ? new Set() : new Set(allIds));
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

  // Unified delete — single or bulk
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
      showToast(getApiSuccess(res, "Brand deleted successfully"), "success");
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
        <div className="relative flex-1 max-w-xs">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs"
          />
          <Input
            placeholder="Search brands…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8 h-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted select-none">{selectedIds.size} selected</span>

          <button
            disabled={selectedIds.size === 0}
            onClick={handleBulkChangeStatus}
            className="h-8 px-3 rounded-md border border-border bg-surface text-xs font-medium text-text-secondary
              hover:border-primary hover:text-primary transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Status
          </button>

          <button
            disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
            className="h-8 px-3 rounded-md border border-red-500/25 bg-red-500/10 text-xs font-medium text-danger
              hover:bg-red-100 transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Delete
          </button>

          <Button
            size="sm"
            onClick={() => setModal({ mode: "create" })}
            className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground gap-1.5"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            Add Brand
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
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && filtered.every(i => selectedIds.has(i.id))}
                  onChange={handleSelectAll}
                  className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer"
                />
              </th>
              {["S.No", "ID", "Image", "Brand", "Slug", "Order", "Status", "Actions"].map(h => (
                <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-xs text-text-muted animate-pulse">
                  Loading brands…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-sm text-text-muted">
                  No brands found.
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
                  <td className="px-4 py-3"><BrandImage src={item.imageUrl} name={item.name} /></td>
                  <td className="px-4 py-3 text-xs font-medium text-text-primary">{item.name}</td>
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
        <BrandModal
          mode={modal.mode}
          item={modal.item}
          serverErrors={modalErrors}
          onInvalidImage={(msg) => showToast(msg, "error")}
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
