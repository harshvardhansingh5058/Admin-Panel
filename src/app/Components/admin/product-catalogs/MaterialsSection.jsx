  'use client'

  import { useEffect, useState } from "react";
  import axios from "axios";
  import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
  import { faPenToSquare, faEye, faPlus, faMagnifyingGlass, faToggleOn, faTrash } from "@fortawesome/free-solid-svg-icons";
  // import { materialsData as fallbackData } from "./data/catalogData";
  import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
  import { Input } from "@/components/ui/input";
  import { Button } from "@/components/ui/button";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import CatalogDeleteConfirm from "./shared/CatalogDeleteConfirm";
  import CatalogPagination from "./shared/CatalogPagination";
  import AdminToast from "../shared/AdminToast";
  import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";


  // Direct backend API — base URL from env (NEXT_PUBLIC_ so Next.js exposes it client-side)
  const API_BASE = process.env.NEXT_PUBLIC_MATERIAL_API_BASE || "http://localhost:8000/api/admin/material";
  const STATUS_OPTIONS = ["Active", "Inactive"];
  const emptyForm = { name: "", status: "Active", order: 0 };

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

  // ── Create / Edit / View modal ───
  function MaterialModal({ mode, item, serverErrors, onSave, onClose }) {
    const isView = mode === "view";
    const [form, setForm] = useState(item ? { ...item } : { ...emptyForm });
    const [errors, setErrors] = useState({});

    useEffect(() => {
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        const mapped = { ...serverErrors };
        if (mapped.title && !mapped.name) mapped.name = mapped.title;
        setErrors(prev => ({ ...prev, ...mapped }));
      }
    }, [serverErrors]);

    const set = (field, value) => {
      setForm(prev => ({ ...prev, [field]: value }));
      setErrors(prev => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
      const e = {};
      if (!form.name.trim()) e.name = "Material name is required";
      return e;
    };

    const handleSave = () => {
      const e = validate();
      if (Object.keys(e).length) { setErrors(e); return; }
      onSave(form);
    };

    const title = mode === "create" ? "Add Material"
      : mode === "edit" ? "Edit Material"
        : "View Material";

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
            {/* ── Left: Visual Preview Card ── */}
            <div className="w-40 shrink-0 flex flex-col items-center justify-center rounded-2xl bg-surface-muted/70 border border-border p-5 gap-3 min-h-[180px]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-primary flex items-center justify-center text-xl shadow-sm select-none">
                🪵
              </div>
              <p className="text-sm font-semibold text-text-primary text-center break-all">{form.name || <span className="text-text-muted/60">Material Name</span>}</p>
              <StatusBadge status={form.status} />
              {form.order !== undefined && (
                <p className="text-[11px] text-text-muted">Order: {form.order}</p>
              )}
            </div>

            {/* ── Right: Form Fields ── */}
            <div className="flex-1 space-y-3.5 min-w-0">
              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Material Name <span className="text-danger">*</span></label>
                {isView ? (
                  <div className="text-sm font-semibold text-text-primary bg-surface-muted px-3 py-2 rounded-xl border border-border">{form.name || "—"}</div>
                ) : (
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Premium Oak" className="h-9 text-xs" />
                )}
                {errors.name && <p className="text-[11px] text-danger mt-1">{errors.name}</p>}
              </div>

              {/* Slug — view only */}
              {isView && form.slug && (
                <div>
                  <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Slug</label>
                  <div className="text-xs text-text-secondary font-mono bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.slug}</div>
                </div>
              )}

              {/* Status + Order side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Status</label>
                  {isView ? (
                    <div className="pt-0.5"><StatusBadge status={form.status} /></div>
                  ) : (
                    <Select value={form.status} onValueChange={(v) => set("status", v)}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                      </SelectContent>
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
  export default function MaterialsSection() {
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

    // Fetch materials list from API on mount and when refreshTrigger updates
    useEffect(() => {
      const fetchMaterials = async () => {
        try {
          setLoading(true);
          setApiError(null);

          const body = { page, limit: PAGE_LIMIT };
          if (debouncedSearch.trim()) body.title = debouncedSearch.trim();
          const res = await axios.post(`${API_BASE}/view`, body);

          // backend return structure contains '_data'
          const rawData = res.data._data ?? res.data.data ?? res.data;
          const materials = (Array.isArray(rawData) ? rawData : []).map((m) => ({
            id: m.id ?? m._id ?? "",
            name: m.title ?? "",
            slug: m.slug ?? "",
            status: m.status === true ? "Active" : m.status === false ? "Inactive" : (m.status ?? "Active"),
            order: m.order ?? 0,
          }));

          setItems(materials);
          const pag = res.data._paginate;
          if (pag) {
            setTotalPages(pag.total_page ?? 1);
            setTotalRecords(pag.total_records ?? materials.length);
          }
        } catch (error) {
          const msg = getApiError(error);
          console.error("[MaterialsSection] Fetch failed:", msg);
          setApiError(msg);
        } finally {
          setLoading(false);
        }
      };

      fetchMaterials();
    }, [refreshTrigger, page, debouncedSearch]);

    const filtered = items;

    const handleSave = async (form) => {
      const isStatusActive = form.status === "Active";
      setModalErrors({});
      const payload = { title: form.name, status: isStatusActive, order: Number(form.order) };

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

        showToast(getApiSuccess(res, modal.mode === "create" ? "Material created successfully" : "Material updated successfully"), "success");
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
        // Deselect all
        setSelectedIds(new Set());
      } else {
        // Select all visible rows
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
        showToast(getApiSuccess(res, "Material deleted successfully"), "success");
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
              placeholder="Search materials…"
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
            {/* TODO: replace 0 with selectedIds.size (your selection state) */}
            <span className="text-xs text-text-muted select-none">{selectedIds.size} selected</span>

            {/* Change Status — TODO: replace disabled={true} with disabled={selectedIds.size === 0} */}
            <button
              disabled={selectedIds.size === 0}
              onClick={() => { handleBulkChangeStatus() }}
              className="h-8 px-3 rounded-md border border-border bg-surface text-xs font-medium text-text-secondary
                hover:border-primary hover:text-primary transition-colors
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Change Status
            </button>

            {/* Delete — TODO: replace disabled={true} with disabled={selectedIds.size === 0} */}
            <button
              disabled={selectedIds.size === 0}
              onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
              className="h-8 px-3 rounded-md border border-red-500/25 bg-red-500/10 text-xs font-medium text-danger
                hover:bg-red-100 transition-colors
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Delete
            </button>

            {/* Add Material */}
            <Button
              size="sm"
              onClick={() => setModal({ mode: "create" })}
              className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground gap-1.5"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
              Add Material
            </Button>
          </div>
        </div>

        {/* API error banner */}
        {apiError && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-danger">
            ⚠ Could not load from API — showing local data. ({apiError})
          </div>
        )}

        {/* Table Card */}
        <div className="bg-surface rounded-xl border border-border shadow-sm flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="overflow-auto flex-1 min-h-0">
            <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-table-header">
                {/* ── Select-all checkbox — TODO: wire checked/onChange to your selectAll state/handler ── */}
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && filtered.every(i => selectedIds.has(i.id))}
                    onChange={handleSelectAll}
                    className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer"
                  />
                </th>
                {["S.No", "ID", "Material", "Slug", "Order", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-xs text-text-muted animate-pulse">
                    Loading materials…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-sm text-text-muted">
                    No materials found.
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
          <MaterialModal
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
