'use client'
import { resolveImageUrl } from '@/lib/imageUrl';

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare, faEye, faPlus, faMagnifyingGlass,
  faToggleOn, faTrash, faStar, faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "../product-catalogs/shared/CatalogDeleteConfirm";
import CatalogPagination from "../product-catalogs/shared/CatalogPagination";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess, validateImageFile } from "@/lib/apiError";

// API base
const API_BASE = process.env.NEXT_PUBLIC_TESTIMONIAL_API_BASE || "http://localhost:8000/api/admin/testimonial";
const STATUS_OPTIONS = ["Active", "Inactive"];
const RATING_OPTIONS = ["1", "2", "3", "4", "5"];
const emptyForm = { name: "", designation: "", image: null, imagePreview: "", rating: "5", review: "", status: "Active", order: 0 };

// ── Status badge ───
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

// ── Star rating display (numeric → stars) ───
function StarRating({ rating }) {
  const n = parseInt(rating) || 0;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <FontAwesomeIcon
          key={i}
          icon={faStar}
          className={`text-[11px] ${i <= n ? "text-amber-400" : "text-border"}`}
        />
      ))}
    </div>
  );
}

// ── Image thumbnail ───
function ImageThumb({ src, name }) {
  if (src) {
    return <img src={src} alt={name} className="w-8 h-8 rounded-full object-cover border border-border" />;
  }
  return (
    <div className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-xs font-semibold text-primary border border-emerald-500/25">
      {name?.charAt(0)?.toUpperCase() || "?"}
    </div>
  );
}

// ── Modal (Create / Edit / View) ───
function TestimonialModal({ mode, item, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(
    item ? { ...item, image: null, imagePreview: item.imageUrl || "", rating: String(item.rating) } : { ...emptyForm }
  );
  const [errors, setErrors] = useState({});
  const [viewLoading, setViewLoading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      const mapped = { ...serverErrors };
      if (mapped.message && !mapped.review) mapped.review = mapped.message;
      setErrors(prev => ({ ...prev, ...mapped }));
    }
  }, [serverErrors]);

  // view mode: fetch fresh detail from API
  useEffect(() => {
    if (isView && item?.id) {
      const fetchDetail = async () => {
        try {
          setViewLoading(true);
          const res = await axios.post(`${API_BASE}/details/${item.id}`);
          const d = res.data._data;
          const baseUrl = res.data._baseUrl ?? "";
          setForm({
            id: d._id,
            name: d.name ?? "",
            designation: d.designation ?? "",
            imagePreview: d.image ? resolveImageUrl(baseUrl, d.image) : "",
            rating: String(d.rating ?? 5),
            review: d.message ?? "",
            status: d.status === true ? "Active" : "Inactive",
            order: d.order ?? 0,
            image: null,
          });
        } catch (err) {
          console.error("[TestimonialModal] Detail fetch failed:", err.message);
        } finally {
          setViewLoading(false);
        }
      };
      fetchDetail();
    }
  }, [isView, item?.id]);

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
    setErrors(prev => ({ ...prev, image: "" }));
    setForm(prev => ({ ...prev, image: file, imagePreview: URL.createObjectURL(file) }));
  };

  const handleSave = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.review.trim()) next.review = "Review is required";
    if (Object.keys(next).length) { setErrors(next); return; }
    onSave(form);
  };

  const title = mode === "create" ? "Add Testimonial" : mode === "edit" ? "Edit Testimonial" : "View Testimonial";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="border-b border-border pb-3">
          <DialogTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        {viewLoading ? (
          <div className="flex items-center justify-center py-10">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-xl" />
          </div>
        ) : (
          <div className="flex gap-5 py-2">
            {/* ── Left: Photo + Customer Info ── */}
            <div className="w-48 shrink-0 flex flex-col gap-3">
              {/* Circular photo uploader */}
              <div className="flex flex-col items-center gap-2">
                <label className="text-xs font-semibold text-text-secondary self-start">Customer Photo</label>
                <div
                  className={`relative group w-28 h-28 rounded-full overflow-hidden border-2 flex items-center justify-center self-center ${isView ? "border-border bg-surface-muted" : form.imagePreview ? "border-border bg-surface-muted" : "border-dashed border-emerald-500/35 bg-emerald-500/5 cursor-pointer hover:border-primary"}`}
                  onClick={() => !isView && !form.imagePreview && fileRef.current?.click()}
                >
                  {form.imagePreview ? (
                    <>
                      <img src={form.imagePreview} alt="Customer" className="w-full h-full object-cover" />
                      {!isView && (
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-1 flex-col">
                          <button type="button" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }} className="text-white text-[10px] font-medium bg-white/20 px-2 py-1 rounded-md hover:bg-white/30">Change</button>
                          <button onClick={(e) => { e.stopPropagation(); setForm(prev => ({ ...prev, image: null, imagePreview: "" })); }} className="text-white text-[10px] font-medium bg-red-500/70 px-2 py-1 rounded-md hover:bg-red-500">Remove</button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1 text-center p-2">
                      <span className="text-2xl text-text-muted font-light">?</span>
                      {!isView && <span className="text-[9px] text-text-muted">Upload photo</span>}
                    </div>
                  )}
                </div>
                {!isView && <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />}
                {errors.image && <p className="text-[11px] text-danger text-center">{errors.image}</p>}
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Name <span className="text-danger">*</span></label>
                {isView ? (
                  <div className="text-sm font-semibold text-text-primary bg-surface-muted px-3 py-2 rounded-xl border border-border">{form.name || "—"}</div>
                ) : (
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Priya Sharma" className="h-9 text-xs" />
                )}
                {errors.name && <p className="text-[11px] text-danger mt-1">{errors.name}</p>}
              </div>

              {/* Designation */}
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Designation</label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted px-3 py-2 rounded-xl border border-border">{form.designation || "—"}</div>
                ) : (
                  <Input value={form.designation} onChange={(e) => set("designation", e.target.value)} placeholder="e.g. Interior Designer" className="h-9 text-xs" />
                )}
                {errors.designation && <p className="text-[11px] text-danger mt-1">{errors.designation}</p>}
              </div>
            </div>

            {/* ── Right: Review + Rating + Settings ── */}
            <div className="flex-1 space-y-3.5 min-w-0">
              {/* Review Text */}
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Review Text <span className="text-danger">*</span></label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted rounded-xl p-3 border border-border leading-relaxed min-h-[90px]">{form.review || "—"}</div>
                ) : (
                  <textarea
                    value={form.review}
                    onChange={(e) => set("review", e.target.value)}
                    placeholder="Customer's review message…"
                    rows={4}
                    className="w-full rounded-xl border border-input bg-input-bg text-text-primary px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                  />
                )}
                {errors.review && <p className="text-[11px] text-danger mt-1">{errors.review}</p>}
              </div>

              {/* Rating */}
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Rating</label>
                {isView ? (
                  <StarRating rating={form.rating} />
                ) : (
                  <Select value={String(form.rating)} onValueChange={(v) => set("rating", v)}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {RATING_OPTIONS.map(r => (
                        <SelectItem key={r} value={r} className="text-xs">{"⭐".repeat(parseInt(r))} ({r})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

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
        )}

        <DialogFooter className="mt-2 pt-3 border-t border-border">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">{isView ? "Close" : "Cancel"}</Button>
          {!isView && !viewLoading && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground">
              {mode === "create" ? "Create" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Section ───
export default function TestimonialsSection() {
  const [items, setItems]                 = useState([]);
  const [search, setSearch]               = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [modal, setModal]                 = useState(null);
  const [modalErrors, setModalErrors]     = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);
  const [selectedIds, setSelectedIds]     = useState(new Set());
  const [loading, setLoading]             = useState(true);
  const [apiError, setApiError]           = useState(null);
  const [toast, setToast]                 = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [page, setPage]                   = useState(1);
  const [totalPages, setTotalPages]       = useState(1);
  const [totalRecords, setTotalRecords]   = useState(0);
  const PAGE_LIMIT = 10;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // ── POST /view — fetch list ───
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setApiError(null);

        const body = { page, limit: PAGE_LIMIT };
        if (debouncedSearch.trim()) body.name = debouncedSearch.trim();
        const res = await axios.post(`${API_BASE}/view`, body);
        const baseUrl = res.data._baseUrl ?? "";
        const data = (res.data._data ?? []).map((d) => ({
          id: d._id ?? "",
          name: d.name ?? "",
          designation: d.designation ?? "",
          imageUrl: d.image ? resolveImageUrl(baseUrl, d.image) : "",
          rating: d.rating ?? 5,
          review: d.message ?? "",
          status: d.status === true ? "Active" : "Inactive",
          order: d.order ?? 0,
        }));

        setItems(data);
        const pag = res.data._paginate;
        if (pag) {
          setTotalPages(pag.total_page ?? 1);
          setTotalRecords(pag.total_records ?? data.length);
        }
      } catch (error) {
        const msg = getApiError(error);
        console.error("[TestimonialsSection] Fetch failed:", msg);
        setApiError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [refreshTrigger, page, debouncedSearch]);

  const filtered = items;

  // ── POST /create  |  PUT /update/:id ───
  const handleSave = async (form) => {
    setModalErrors({});
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("designation", form.designation);
    fd.append("rating", form.rating);
    fd.append("message", form.review);
    fd.append("status", form.status === "Active");
    fd.append("order", form.order);
    if (form.image) fd.append("image", form.image);

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${API_BASE}/create`, fd, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.put(`${API_BASE}/update/${form.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }

      showToast(getApiSuccess(res, modal.mode === "create" ? "Testimonial created successfully" : "Testimonial updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(error), "error");
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    const allIds = filtered.map(i => i.id);
    const allSelected = allIds.every(id => selectedIds.has(id));
    setSelectedIds(allSelected ? new Set() : new Set(allIds));
  };

  // ── PUT /changeStatus (bulk) ───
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

  // ── PUT /changeStatus (single row) ───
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

  // ── DELETE /delete ───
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
      showToast(getApiSuccess(res, "Testimonial deleted successfully"), "success");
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
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
          <Input
            placeholder="Search testimonials…"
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
            className="h-8 px-3 rounded-md border border-border bg-surface text-xs font-medium text-text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Status
          </button>
          <button
            disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
            className="h-8 px-3 rounded-md border border-red-500/25 bg-red-500/10 text-xs font-medium text-danger hover:bg-red-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Delete
          </button>
          <Button size="sm" onClick={() => setModal({ mode: "create" })} className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground gap-1.5">
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            Add Testimonial
          </Button>
        </div>
      </div>

      {/* Error banner */}
      {apiError && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-danger">
          Could not load from API — check your backend. ({apiError})
        </div>
      )}

      {/* Table */}
      <div className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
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
              {["S.No", "ID", "Image", "Name", "Designation", "Rating", "Order", "Status", "Actions"].map(h => (
                <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-10 text-xs text-text-muted animate-pulse">
                  Loading testimonials…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-10 text-sm text-text-muted">No testimonials found.</td>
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
                  <td className="px-4 py-3"><ImageThumb src={item.imageUrl} name={item.name} /></td>
                  <td className="px-4 py-3 text-xs font-medium text-text-primary">{item.name}</td>
                  <td className="px-4 py-3 text-xs text-text-secondary">{item.designation}</td>
                  <td className="px-4 py-3"><StarRating rating={item.rating} /></td>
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
                        className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                          item.status === "Active"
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
        <TestimonialModal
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
