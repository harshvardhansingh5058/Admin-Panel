'use client'

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass, faPenToSquare, faTrash, faPlus,
  faChevronLeft, faChevronRight, faXmark, faGlobe, faMapMarkedAlt, faCity,
  faSpinner, faTriangleExclamation, faArrowRotateRight, faToggleOn,
} from "@fortawesome/free-solid-svg-icons";
import { Input } from "@/components/ui/input";
import { getToken } from "@/lib/adminApi";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess } from "@/lib/apiError";

// ── API Base URLs ──────────────────────────────────────────────────────────────
const COUNTRY_API = process.env.NEXT_PUBLIC_COUNTRY_API_BASE || "http://localhost:8000/api/admin/countries";
const STATE_API   = process.env.NEXT_PUBLIC_STATE_API_BASE   || "http://localhost:8000/api/admin/states";
const CITY_API    = process.env.NEXT_PUBLIC_CITY_API_BASE    || "http://localhost:8000/api/admin/cities";

// ── Helpers ───────────────────────────────────────────────────────────────────
function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function normaliseStatus(raw) {
  if (raw === true  || raw === "true"  || raw === "Active")   return "Active";
  if (raw === false || raw === "false" || raw === "Inactive") return "Inactive";
  return raw ?? "Active";
}

const PER_PAGE = 8;
const TABS = [
  { key: "country", label: "Countries", icon: faGlobe },
  { key: "state",   label: "States",    icon: faMapMarkedAlt },
  { key: "city",    label: "Cities",    icon: faCity },
];

const statusCls = {
  Active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  Inactive: "bg-surface-muted text-text-muted border-border",
};
const statusDot = { Active: "bg-emerald-500", Inactive: "bg-text-muted" };

// ── Shared UI primitives ───────────────────────────────────────────────────────
function Pagination({ page, totalPages, setPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border">
      <p className="text-xs text-text-muted">Page {page} of {totalPages}</p>
      <div className="flex items-center gap-1">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
          className="w-7 h-7 rounded-md border border-border flex items-center justify-center text-text-muted hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
          <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
          <button key={pg} onClick={() => setPage(pg)}
            className={`w-7 h-7 rounded-md text-xs font-medium border transition-colors cursor-pointer ${page === pg ? "bg-primary text-primary-foreground border-primary" : "border-border text-text-secondary hover:bg-surface-muted"}`}>
            {pg}
          </button>
        ))}
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
          className="w-7 h-7 rounded-md border border-border flex items-center justify-center text-text-muted hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
          <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-secondary mb-1.5">{label}</label>
      <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
        className={`w-full border rounded-lg px-3 py-2 text-xs text-text-primary bg-input-bg placeholder:text-text-muted focus:outline-none focus:ring-2 transition ${error ? "border-danger focus:ring-danger/25" : "border-border focus:ring-primary/30"}`} />
      {error && <p className="text-[11px] text-danger mt-1">{error}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-secondary mb-1.5">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full border border-border bg-input-bg rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Modal({ title, onClose, onSave, saveLabel, saving, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-md hover:bg-surface-muted text-text-muted flex items-center justify-center cursor-pointer">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="p-6 space-y-4">{children}</div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
          <button onClick={onClose} disabled={saving} className="px-4 py-2 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-surface-muted transition-colors disabled:opacity-50 cursor-pointer">Cancel</button>
          <button onClick={onSave} disabled={saving}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-emerald-700 text-primary-foreground text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 flex items-center gap-2 cursor-pointer">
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="w-11 h-11 rounded-full bg-red-500/15 text-danger flex items-center justify-center mx-auto mb-4">
          <FontAwesomeIcon icon={faTrash} />
        </div>
        <h3 className="text-sm font-semibold text-text-primary text-center mb-1">Delete?</h3>
        <p className="text-xs text-text-muted text-center mb-6">
          <strong className="text-text-primary">{name}</strong> will be permanently removed. This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={deleting} className="flex-1 px-4 py-2 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-surface-muted transition-colors disabled:opacity-50 cursor-pointer">Cancel</button>
          <button onClick={onConfirm} disabled={deleting}
            className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer">
            {deleting && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-2xl" />
      <p className="text-xs text-text-muted">Loading…</p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-10 h-10 rounded-full bg-red-500/10 text-danger flex items-center justify-center">
        <FontAwesomeIcon icon={faTriangleExclamation} />
      </div>
      <p className="text-xs text-danger font-medium">{message}</p>
      <button onClick={onRetry}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-primary text-xs font-medium hover:bg-emerald-500/20 transition-colors cursor-pointer">
        <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" /> Retry
      </button>
    </div>
  );
}

// ── Bulk action bar (shown when rows are selected) ─────────────────────────────
function BulkBar({ count, onChangeStatus, onDelete, onAdd, showChangeStatus = true }) {
  const disabled = count === 0;
  return (
    <div className="ml-auto flex items-center gap-2 flex-wrap">
      <span className={`text-xs font-medium whitespace-nowrap transition-colors ${disabled ? "text-text-muted/60" : "text-text-secondary"}`}>
        {count} selected
      </span>
      {showChangeStatus && (
        <button onClick={!disabled ? onChangeStatus : undefined} disabled={disabled}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
            ${disabled
              ? "border-border text-text-muted/50 bg-surface cursor-not-allowed"
              : "border-border text-text-secondary bg-surface hover:border-primary/50 hover:text-primary cursor-pointer"
            }`}>
          Change Status
        </button>
      )}
      <button onClick={!disabled ? onDelete : undefined} disabled={disabled}
        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
          ${disabled
            ? "border-border text-text-muted/50 bg-surface cursor-not-allowed"
            : "border-red-500/30 text-danger bg-surface hover:bg-red-500/10 cursor-pointer"
          }`}>
        Delete
      </button>
      <button onClick={onAdd}
        className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer">
        <FontAwesomeIcon icon={faPlus} className="text-xs" />
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// COUNTRIES TAB
// ═══════════════════════════════════════════════════════════════════
function CountriesTab({ showToast }) {
  const [items, setItems]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [apiError, setApiError]     = useState(null);
  const [refresh, setRefresh]       = useState(0);
  const [search, setSearch]         = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusF, setStatusF]       = useState("All");
  const [page, setPage]             = useState(1);
  const [modal, setModal]           = useState(null);
  const [modalErrors, setModalErrors] = useState({});
  const [saving, setSaving]         = useState(false);
  const [delTarget, setDelTarget]   = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true); setApiError(null);
      const body = { limit: 10000 };
      const q = debouncedSearch.trim();
      if (q) { body.name = q; body.code = q; }
      const res = await axios.post(`${COUNTRY_API}/view`, body, { headers: authHeaders() });
      const raw = res.data._data;
      setItems(
        (Array.isArray(raw) ? raw : []).map((c) => ({
          id:     c._id ?? c.id ?? "",
          name:   c.name ?? "",
          code:   c.code ?? c.countryCode ?? "",
          status: normaliseStatus(c.status),
        }))
      );
    } catch (err) { setApiError(getApiError(err)); }
    finally { setLoading(false); }
  }, [refresh, debouncedSearch]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = items.filter((r) => statusF === "All" || r.status === statusF);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageRows   = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id));

  const handleSelectRow = (id) => setSelectedIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const handleSelectAll = () => {
    const ids = pageRows.map((r) => r.id);
    setSelectedIds((prev) => { const n = new Set(prev); allPageSelected ? ids.forEach((id) => n.delete(id)) : ids.forEach((id) => n.add(id)); return n; });
  };

  const openAdd  = () => { setModalErrors({}); setModal({ mode: "add",  data: { name: "", code: "", status: "Active" } }); };
  const openEdit = async (row) => {
    setModalErrors({});
    try {
      const res = await axios.post(`${COUNTRY_API}/details/${row.id}`, {}, { headers: authHeaders() });
      const d = res.data._data ?? res.data.data ?? res.data ?? row;
      setModal({ mode: "edit", data: { id: d._id ?? d.id ?? row.id, name: d.name ?? row.name, code: d.code ?? d.countryCode ?? row.code, status: normaliseStatus(d.status ?? row.status) } });
    } catch { setModal({ mode: "edit", data: { ...row } }); }
  };
  const setF = (k, v) => {
    setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));
    if (modalErrors[k]) setModalErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const save = async () => {
    if (!modal.data.name.trim()) {
      setModalErrors({ name: "Country name is required" });
      return;
    }
    setModalErrors({});
    setSaving(true);
    try {
      const payload = { name: modal.data.name.trim(), code: modal.data.code.trim().toUpperCase(), status: modal.data.status === "Active" };
      const res = modal.mode === "add"
        ? await axios.post(`${COUNTRY_API}/create`, payload, { headers: authHeaders() })
        : await axios.put(`${COUNTRY_API}/update/${modal.data.id}`, payload, { headers: authHeaders() });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "add" ? "Country added successfully" : "Country updated successfully"), "success");
      setModal(null); setRefresh((n) => n + 1);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(err), "error");
    }
    finally { setSaving(false); }
  };

  const toggleStatus = async (row) => {
    try {
      const res = await axios.put(`${COUNTRY_API}/changeStatus`, { ids: [row.id] }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setRefresh((n) => n + 1);
    }
    catch (err) { showToast(getApiError(err), "error"); }
  };

  const handleBulkChangeStatus = async () => {
    try {
      const res = await axios.put(`${COUNTRY_API}/changeStatus`, { ids: Array.from(selectedIds) }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setSelectedIds(new Set()); setRefresh((n) => n + 1);
    }
    catch (err) { showToast(getApiError(err), "error"); }
  };

  const handleBulkDelete = () => setDelTarget({ id: null, name: `${selectedIds.size} countries`, bulk: true });

  const confirmDel = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    try {
      const ids = isBulk ? Array.from(selectedIds) : [delTarget.id];
      const res = await axios.delete(`${COUNTRY_API}/delete`, { data: { ids }, headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setDelTarget(null);
        if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
        return;
      }
      showToast(getApiSuccess(res, "Deleted successfully"), "success");
      setDelTarget(null); if (isBulk) setSelectedIds(new Set()); setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
      setDelTarget(null);
      if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
    }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface rounded-xl border border-border shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-border">
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
            <Input placeholder="Search country or code…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-8 h-8 text-xs" />
          </div>
          <div className="flex items-center gap-1.5">
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} onClick={() => { setStatusF(s); setPage(1); }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${statusF === s ? "bg-primary text-primary-foreground border-primary" : "bg-surface text-text-secondary border-border hover:border-primary/50"}`}>{s}</button>
            ))}
          </div>
          <BulkBar count={selectedIds.size} onChangeStatus={handleBulkChangeStatus} onDelete={handleBulkDelete} onAdd={openAdd} />
        </div>

        {loading ? <LoadingState /> : apiError ? <ErrorState message={apiError} onRetry={() => setRefresh((n) => n + 1)} /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-header">
                    <th className="px-4 py-3 w-8">
                      <input type="checkbox" checked={allPageSelected} onChange={handleSelectAll}
                        className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                    </th>
                    {["Country Name", "Code", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-10 text-xs text-text-muted">No countries found.</td></tr>
                  ) : pageRows.map((row) => (
                    <tr key={row.id} className={`hover:bg-surface-muted/70 transition-colors ${selectedIds.has(row.id) ? "bg-emerald-500/10" : ""}`}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selectedIds.has(row.id)} onChange={() => handleSelectRow(row.id)}
                          className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-primary flex items-center justify-center shrink-0">
                            <FontAwesomeIcon icon={faGlobe} className="text-xs" />
                          </div>
                          <span className="text-xs font-medium text-text-primary">{row.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs font-mono font-semibold text-text-primary bg-surface-muted border border-border px-2 py-0.5 rounded">{row.code || "—"}</span></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[row.status]}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />{row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleStatus(row)} title="Change Status"
                            className="w-7 h-7 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-amber-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                          </button>
                          <button onClick={() => openEdit(row)} title="Edit"
                            className="w-7 h-7 rounded-md bg-emerald-500/15 text-primary flex items-center justify-center hover:bg-emerald-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                          </button>
                          <button onClick={() => setDelTarget(row)} title="Delete"
                            className="w-7 h-7 rounded-md bg-red-500/15 text-danger flex items-center justify-center hover:bg-red-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faTrash} className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add Country" : "Edit Country"} onClose={() => { setModal(null); setModalErrors({}); }} onSave={save} saveLabel={modal.mode === "add" ? "Add Country" : "Save Changes"} saving={saving}>
          <Field label="Country Name *" value={modal.data.name} onChange={(v) => setF("name", v)} placeholder="e.g. India" error={modalErrors.name} />
          <Field label="Country Code" value={modal.data.code} onChange={(v) => setF("code", v.toUpperCase())} placeholder="e.g. IN" error={modalErrors.code} />
          <SelectField label="Status" value={modal.data.status} onChange={(v) => setF("status", v)} options={["Active", "Inactive"]} />
        </Modal>
      )}
      {delTarget && <DeleteConfirm name={delTarget.name} onConfirm={confirmDel} onCancel={() => setDelTarget(null)} deleting={deleting} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// STATES TAB
// ═══════════════════════════════════════════════════════════════════
function StatesTab({ showToast }) {
  const [countries, setCountries]     = useState([]);
  const [items, setItems]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [apiError, setApiError]       = useState(null);
  const [refresh, setRefresh]         = useState(0);
  const [search, setSearch]           = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [countryF, setCountryF]       = useState("All");
  const [statusF, setStatusF]         = useState("All");
  const [page, setPage]               = useState(1);
  const [modal, setModal]             = useState(null);
  const [modalErrors, setModalErrors] = useState({});
  const [saving, setSaving]           = useState(false);
  const [delTarget, setDelTarget]     = useState(null);
  const [deleting, setDeleting]       = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCountries = useCallback(async () => {
    try {
      const cRes = await axios.post(`${COUNTRY_API}/view`, { limit: 10000 }, { headers: authHeaders() });
      const rawC = cRes.data._data ?? cRes.data.data ?? cRes.data ?? [];
      setCountries((Array.isArray(rawC) ? rawC : []).map((c) => ({ id: c._id ?? c.id ?? "", name: c.name ?? "" })));
    } catch {}
  }, [refresh]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true); setApiError(null);
      const body = { limit: 100 };
      if (debouncedSearch.trim()) body.name = debouncedSearch.trim();
      const sRes = await axios.post(`${STATE_API}/view`, body, { headers: authHeaders() });
      const rawS = sRes.data._data ?? sRes.data.data ?? sRes.data ?? [];
      setItems((Array.isArray(rawS) ? rawS : []).map((s) => ({
        id:        s._id ?? s.id ?? "",
        name:      s.name ?? "",
        code:      s.code ?? s.stateCode ?? "",
        countryId: s.country_id ?? s.countryId ?? s.country?._id ?? "",
        status:    normaliseStatus(s.status),
      })));
    } catch (err) { setApiError(getApiError(err)); }
    finally { setLoading(false); }
  }, [refresh, debouncedSearch]);

  useEffect(() => { fetchCountries(); }, [fetchCountries]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const countryMap = Object.fromEntries(countries.map((c) => [c.id, c.name]));
  const filtered = items.filter((r) =>
    (countryF === "All" || r.countryId === countryF)
    && (statusF === "All" || r.status === statusF)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageRows   = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id));

  const handleSelectRow = (id) => setSelectedIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const handleSelectAll = () => {
    const ids = pageRows.map((r) => r.id);
    setSelectedIds((prev) => { const n = new Set(prev); allPageSelected ? ids.forEach((id) => n.delete(id)) : ids.forEach((id) => n.add(id)); return n; });
  };

  const openAdd  = () => { setModalErrors({}); setModal({ mode: "add", data: { name: "", code: "", countryId: countries[0]?.id ?? "", status: "Active" } }); };
  const openEdit = async (row) => {
    setModalErrors({});
    try {
      const res = await axios.post(`${STATE_API}/details/${row.id}`, {}, { headers: authHeaders() });
      const d = res.data._data ?? res.data.data ?? res.data ?? row;
      setModal({ mode: "edit", data: { id: d._id ?? d.id ?? row.id, name: d.name ?? row.name, code: d.code ?? d.stateCode ?? row.code, countryId: d.country_id ?? d.countryId ?? d.country?._id ?? row.countryId, status: normaliseStatus(d.status ?? row.status) } });
    } catch { setModal({ mode: "edit", data: { ...row } }); }
  };
  const setF = (k, v) => {
    setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));
    if (modalErrors[k]) setModalErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const save = async () => {
    const nextErrs = {};
    if (!modal.data.countryId) nextErrs.countryId = "Country is required";
    if (!modal.data.name.trim()) nextErrs.name = "State name is required";
    if (Object.keys(nextErrs).length) { setModalErrors(nextErrs); return; }
    setModalErrors({});
    setSaving(true);
    try {
      const payload = { name: modal.data.name.trim(), code: modal.data.code.trim().toUpperCase(), country_id: modal.data.countryId, status: modal.data.status === "Active" };
      const res = modal.mode === "add"
        ? await axios.post(`${STATE_API}/create`, payload, { headers: authHeaders() })
        : await axios.put(`${STATE_API}/update/${modal.data.id}`, payload, { headers: authHeaders() });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (fieldErrs.country_id && !fieldErrs.countryId) fieldErrs.countryId = fieldErrs.country_id;
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "add" ? "State added successfully" : "State updated successfully"), "success");
      setModal(null); setRefresh((n) => n + 1);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (fieldErrs.country_id && !fieldErrs.countryId) fieldErrs.countryId = fieldErrs.country_id;
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(err), "error");
    }
    finally { setSaving(false); }
  };

  const toggleStatus = async (row) => {
    try {
      const res = await axios.put(`${STATE_API}/changeStatus`, { ids: [row.id] }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setRefresh((n) => n + 1);
    }
    catch (err) { showToast(getApiError(err), "error"); }
  };

  const handleBulkChangeStatus = async () => {
    try {
      const res = await axios.put(`${STATE_API}/changeStatus`, { ids: Array.from(selectedIds) }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setSelectedIds(new Set()); setRefresh((n) => n + 1);
    }
    catch (err) { showToast(getApiError(err), "error"); }
  };

  const handleBulkDelete = () => setDelTarget({ id: null, name: `${selectedIds.size} states`, bulk: true });

  const confirmDel = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    try {
      const ids = isBulk ? Array.from(selectedIds) : [delTarget.id];
      const res = await axios.delete(`${STATE_API}/delete`, { data: { ids }, headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setDelTarget(null);
        if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
        return;
      }
      showToast(getApiSuccess(res, "Deleted successfully"), "success");
      setDelTarget(null); if (isBulk) setSelectedIds(new Set()); setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
      setDelTarget(null);
      if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
    }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface rounded-xl border border-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-border flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
            <Input placeholder="Search state or code…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-8 h-8 text-xs" />
          </div>
          <select value={countryF} onChange={(e) => { setCountryF(e.target.value); setPage(1); }}
            className="border border-border bg-input-bg rounded-lg px-2 py-1 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary h-8">
            <option value="All">All Countries</option>
            {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex items-center gap-1.5">
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} onClick={() => { setStatusF(s); setPage(1); }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${statusF === s ? "bg-primary text-primary-foreground border-primary" : "bg-surface text-text-secondary border-border hover:border-primary/50"}`}>{s}</button>
            ))}
          </div>
          <BulkBar count={selectedIds.size} onChangeStatus={handleBulkChangeStatus} onDelete={handleBulkDelete} onAdd={openAdd} />
        </div>

        {loading ? <LoadingState /> : apiError ? <ErrorState message={apiError} onRetry={() => setRefresh((n) => n + 1)} /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-header">
                    <th className="px-4 py-3 w-8">
                      <input type="checkbox" checked={allPageSelected} onChange={handleSelectAll}
                        className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                    </th>
                    {["State Name", "Code", "Country", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-xs text-text-muted">No states found.</td></tr>
                  ) : pageRows.map((row) => (
                    <tr key={row.id} className={`hover:bg-surface-muted/70 transition-colors ${selectedIds.has(row.id) ? "bg-emerald-500/10" : ""}`}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selectedIds.has(row.id)} onChange={() => handleSelectRow(row.id)}
                          className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-primary flex items-center justify-center shrink-0">
                            <FontAwesomeIcon icon={faMapMarkedAlt} className="text-xs" />
                          </div>
                          <span className="text-xs font-medium text-text-primary">{row.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs font-mono font-semibold text-text-primary bg-surface-muted border border-border px-2 py-0.5 rounded">{row.code || "—"}</span></td>
                      <td className="px-4 py-3 text-xs text-text-secondary">{countryMap[row.countryId] ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[row.status]}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />{row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleStatus(row)} title="Change Status"
                            className="w-7 h-7 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-amber-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                          </button>
                          <button onClick={() => openEdit(row)} title="Edit"
                            className="w-7 h-7 rounded-md bg-emerald-500/15 text-primary flex items-center justify-center hover:bg-emerald-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                          </button>
                          <button onClick={() => setDelTarget(row)} title="Delete"
                            className="w-7 h-7 rounded-md bg-red-500/15 text-danger flex items-center justify-center hover:bg-red-500/25 transition-colors cursor-pointer">
                            <FontAwesomeIcon icon={faTrash} className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add State" : "Edit State"} onClose={() => { setModal(null); setModalErrors({}); }} onSave={save} saveLabel={modal.mode === "add" ? "Add State" : "Save Changes"} saving={saving}>
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Country *</label>
            <select value={modal.data.countryId} onChange={(e) => setF("countryId", e.target.value)}
              className={`w-full border bg-input-bg rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 ${modalErrors.countryId ? "border-danger focus:ring-danger/25" : "border-border focus:ring-primary/30"}`}>
              <option value="">— Select Country —</option>
              {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {modalErrors.countryId && <p className="text-[11px] text-danger mt-1">{modalErrors.countryId}</p>}
          </div>
          <Field label="State Name *" value={modal.data.name} onChange={(v) => setF("name", v)} placeholder="e.g. Maharashtra" error={modalErrors.name} />
          <Field label="State Code" value={modal.data.code} onChange={(v) => setF("code", v.toUpperCase())} placeholder="e.g. MH" error={modalErrors.code} />
          <SelectField label="Status" value={modal.data.status} onChange={(v) => setF("status", v)} options={["Active", "Inactive"]} />
        </Modal>
      )}
      {delTarget && <DeleteConfirm name={delTarget.name} onConfirm={confirmDel} onCancel={() => setDelTarget(null)} deleting={deleting} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CITIES TAB
// ═══════════════════════════════════════════════════════════════════
function CitiesTab({ showToast }) {
  const [countries, setCountries]       = useState([]);
  const [states, setStates]             = useState([]);
  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [apiError, setApiError]         = useState(null);
  const [refresh, setRefresh]           = useState(0);
  const [search, setSearch]             = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [countryF, setCountryF]         = useState("All");
  const [stateF, setStateF]             = useState("All");
  const [statusF, setStatusF]           = useState("All");
  const [page, setPage]                 = useState(1);
  const [modal, setModal]               = useState(null);
  const [modalErrors, setModalErrors]   = useState({});
  const [modalCountry, setModalCountry] = useState("All");
  const [saving, setSaving]             = useState(false);
  const [delTarget, setDelTarget]       = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [selectedIds, setSelectedIds]   = useState(new Set());

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchLookups = useCallback(async () => {
    try {
      const [stRes, ctryRes] = await Promise.all([
        axios.post(`${STATE_API}/view`,   { limit: 100 },   { headers: authHeaders() }),
        axios.post(`${COUNTRY_API}/view`, { limit: 10000 }, { headers: authHeaders() }),
      ]);
      const rawSt   = stRes.data._data   ?? stRes.data.data   ?? stRes.data   ?? [];
      const rawCtry = ctryRes.data._data ?? ctryRes.data.data ?? ctryRes.data ?? [];
      setCountries((Array.isArray(rawCtry) ? rawCtry : []).map((c) => ({ id: c._id ?? c.id ?? "", name: c.name ?? "" })));
      setStates((Array.isArray(rawSt) ? rawSt : []).map((s) => ({ id: s._id ?? s.id ?? "", name: s.name ?? "", countryId: s.country_id ?? s.countryId ?? s.country?._id ?? "" })));
    } catch {}
  }, [refresh]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true); setApiError(null);
      const q = debouncedSearch.trim();
      const body = { limit: 100 };
      if (q && !/^\d+$/.test(q)) body.name = q;
      const ctyRes = await axios.post(`${CITY_API}/view`, body, { headers: authHeaders() });
      const rawCty = ctyRes.data._data ?? ctyRes.data.data ?? ctyRes.data ?? [];
      setItems((Array.isArray(rawCty) ? rawCty : []).map((c) => ({ id: c._id ?? c.id ?? "", name: c.name ?? "", pincode: c.pincode ?? c.zip ?? "", stateId: c.state_id ?? c.stateId ?? c.state?._id ?? "", status: normaliseStatus(c.status) })));
    } catch (err) { setApiError(getApiError(err)); }
    finally { setLoading(false); }
  }, [refresh, debouncedSearch]);

  useEffect(() => { fetchLookups(); }, [fetchLookups]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const stateMap   = Object.fromEntries(states.map((s) => [s.id, s]));
  const countryMap = Object.fromEntries(countries.map((c) => [c.id, c.name]));
  const availableStates = countryF === "All" ? states : states.filter((s) => s.countryId === countryF);
  const modalStates     = modalCountry === "All" ? [] : states.filter((s) => s.countryId === modalCountry);

  const filtered = items.filter((r) => {
    const q  = search.trim().toLowerCase();
    const st = stateMap[r.stateId];
    const matchesPincode = !q || !/^\d+$/.test(q) || (r.pincode && r.pincode.toLowerCase().includes(q));
    return matchesPincode
      && (countryF === "All" || st?.countryId === countryF)
      && (stateF   === "All" || r.stateId     === stateF)
      && (statusF  === "All" || r.status      === statusF);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageRows   = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id));

  const handleSelectRow = (id) => setSelectedIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const handleSelectAll = () => {
    const ids = pageRows.map((r) => r.id);
    setSelectedIds((prev) => { const n = new Set(prev); allPageSelected ? ids.forEach((id) => n.delete(id)) : ids.forEach((id) => n.add(id)); return n; });
  };

  const openAdd = () => { setModalErrors({}); setModalCountry("All"); setModal({ mode: "add", data: { name: "", pincode: "", stateId: states[0]?.id ?? "", status: "Active" } }); };
  const openEdit = async (row) => {
    setModalErrors({});
    const st = stateMap[row.stateId]; setModalCountry(st?.countryId ?? "All");
    try {
      const res = await axios.post(`${CITY_API}/details/${row.id}`, {}, { headers: authHeaders() });
      const d = res.data._data ?? res.data.data ?? res.data ?? row;
      setModal({ mode: "edit", data: { id: d._id ?? d.id ?? row.id, name: d.name ?? row.name, pincode: d.pincode ?? d.zip ?? row.pincode, stateId: d.state_id ?? d.stateId ?? d.state?._id ?? row.stateId, status: normaliseStatus(d.status ?? row.status) } });
    } catch { setModal({ mode: "edit", data: { ...row } }); }
  };
  const setF = (k, v) => {
    setModal((m) => ({ ...m, data: { ...m.data, [k]: v } }));
    if (modalErrors[k]) setModalErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const save = async () => {
    const nextErrs = {};
    if (!modal.data.stateId) nextErrs.stateId = "State is required";
    if (!modal.data.name.trim()) nextErrs.name = "City name is required";
    if (Object.keys(nextErrs).length) { setModalErrors(nextErrs); return; }
    setModalErrors({});
    setSaving(true);
    try {
      const payload = { name: modal.data.name.trim(), pincode: modal.data.pincode.trim(), state_id: modal.data.stateId, status: modal.data.status === "Active" };
      const res = modal.mode === "add"
        ? await axios.post(`${CITY_API}/create`, payload, { headers: authHeaders() })
        : await axios.put(`${CITY_API}/update/${modal.data.id}`, payload, { headers: authHeaders() });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (fieldErrs.state_id && !fieldErrs.stateId) fieldErrs.stateId = fieldErrs.state_id;
        if (fieldErrs.zip && !fieldErrs.pincode) fieldErrs.pincode = fieldErrs.zip;
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "add" ? "City added successfully" : "City updated successfully"), "success");
      setModal(null); setRefresh((n) => n + 1);
    } catch (err) {
      const fieldErrs = getFieldErrors(err);
      if (fieldErrs.state_id && !fieldErrs.stateId) fieldErrs.stateId = fieldErrs.state_id;
      if (fieldErrs.zip && !fieldErrs.pincode) fieldErrs.pincode = fieldErrs.zip;
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(err), "error");
    }
    finally { setSaving(false); }
  };

  // Cities now have /changeStatus — matches state & country pattern
  const toggleStatus = async (row) => {
    try {
      const res = await axios.put(`${CITY_API}/changeStatus`, { ids: [row.id] }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setRefresh((n) => n + 1);
    }
    catch (err) { showToast(getApiError(err), "error"); }
  };

  // Bulk status toggle via /changeStatus
  const handleBulkChangeStatus = async () => {
    try {
      const res = await axios.put(`${CITY_API}/changeStatus`, { ids: Array.from(selectedIds) }, { headers: authHeaders() });
      if (!isApiSuccess(res)) { showToast(getApiError(res), "error"); return; }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setSelectedIds(new Set()); setRefresh((n) => n + 1);
    } catch (err) { showToast(getApiError(err), "error"); }
  };

  const handleBulkDelete = () => setDelTarget({ id: null, name: `${selectedIds.size} cities`, bulk: true });

  const confirmDel = async () => {
    setDeleting(true);
    const isBulk = Boolean(delTarget.bulk);
    try {
      const ids = isBulk ? Array.from(selectedIds) : [delTarget.id];
      const res = await axios.delete(`${CITY_API}/delete`, { data: { ids }, headers: authHeaders() });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setDelTarget(null);
        if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
        return;
      }
      showToast(getApiSuccess(res, "Deleted successfully"), "success");
      setDelTarget(null); if (isBulk) setSelectedIds(new Set()); setRefresh((n) => n + 1);
    } catch (err) {
      showToast(getApiError(err), "error");
      setDelTarget(null);
      if (isBulk) { setSelectedIds(new Set()); setRefresh((n) => n + 1); }
    }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface rounded-xl border border-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-border flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
            <Input placeholder="Search city or pincode…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-8 h-8 text-xs" />
          </div>
          <select value={countryF} onChange={(e) => { setCountryF(e.target.value); setStateF("All"); setPage(1); }}
            className="border border-border bg-input-bg rounded-lg px-2 py-1 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary h-8">
            <option value="All">All Countries</option>
            {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={stateF} onChange={(e) => { setStateF(e.target.value); setPage(1); }}
            className="border border-border bg-input-bg rounded-lg px-2 py-1 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary h-8">
            <option value="All">All States</option>
            {availableStates.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="flex items-center gap-1.5">
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} onClick={() => { setStatusF(s); setPage(1); }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${statusF === s ? "bg-primary text-primary-foreground border-primary" : "bg-surface text-text-secondary border-border hover:border-primary/50"}`}>{s}</button>
            ))}
          </div>
          <BulkBar count={selectedIds.size} onChangeStatus={handleBulkChangeStatus} onDelete={handleBulkDelete} onAdd={openAdd} />
        </div>

        {loading ? <LoadingState /> : apiError ? <ErrorState message={apiError} onRetry={() => setRefresh((n) => n + 1)} /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-header">
                    <th className="px-4 py-3 w-8">
                      <input type="checkbox" checked={allPageSelected} onChange={handleSelectAll}
                        className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                    </th>
                    {["City Name", "Pincode", "State", "Country", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-10 text-xs text-text-muted">No cities found.</td></tr>
                  ) : pageRows.map((row) => {
                    const st = stateMap[row.stateId];
                    return (
                      <tr key={row.id} className={`hover:bg-surface-muted/70 transition-colors ${selectedIds.has(row.id) ? "bg-emerald-500/10" : ""}`}>
                        <td className="px-4 py-3">
                          <input type="checkbox" checked={selectedIds.has(row.id)} onChange={() => handleSelectRow(row.id)}
                            className="w-3.5 h-3.5 rounded border-border text-primary cursor-pointer accent-emerald-600" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                              <FontAwesomeIcon icon={faCity} className="text-xs" />
                            </div>
                            <span className="text-xs font-medium text-text-primary">{row.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3"><span className="text-xs font-mono text-text-muted">{row.pincode || "—"}</span></td>
                        <td className="px-4 py-3 text-xs text-text-secondary">{st?.name ?? "—"}</td>
                        <td className="px-4 py-3 text-xs text-text-secondary">{st ? (countryMap[st.countryId] ?? "—") : "—"}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[row.status]}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />{row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => toggleStatus(row)} title="Change Status"
                              className="w-7 h-7 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-amber-500/25 transition-colors cursor-pointer">
                              <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                            </button>
                            <button onClick={() => openEdit(row)} title="Edit"
                              className="w-7 h-7 rounded-md bg-emerald-500/15 text-primary flex items-center justify-center hover:bg-emerald-500/25 transition-colors cursor-pointer">
                              <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                            </button>
                            <button onClick={() => setDelTarget(row)} title="Delete"
                              className="w-7 h-7 rounded-md bg-red-500/15 text-danger flex items-center justify-center hover:bg-red-500/25 transition-colors cursor-pointer">
                              <FontAwesomeIcon icon={faTrash} className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add City" : "Edit City"} onClose={() => { setModal(null); setModalErrors({}); }} onSave={save} saveLabel={modal.mode === "add" ? "Add City" : "Save Changes"} saving={saving}>
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Country</label>
            <select value={modalCountry} onChange={(e) => { setModalCountry(e.target.value); setF("stateId", ""); }}
              className="w-full border border-border bg-input-bg rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="All">— Select Country —</option>
              {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1.5">State *</label>
            <select value={modal.data.stateId} onChange={(e) => setF("stateId", e.target.value)}
              className={`w-full border bg-input-bg rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 ${modalErrors.stateId ? "border-danger focus:ring-danger/25" : "border-border focus:ring-primary/30"}`}>
              <option value="">— Select State —</option>
              {modalStates.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {modalErrors.stateId && <p className="text-[11px] text-danger mt-1">{modalErrors.stateId}</p>}
          </div>
          <Field label="City Name *" value={modal.data.name} onChange={(v) => setF("name", v)} placeholder="e.g. Mumbai" error={modalErrors.name} />
          <Field label="Pincode / ZIP" value={modal.data.pincode} onChange={(v) => setF("pincode", v)} placeholder="e.g. 400001" error={modalErrors.pincode} />
          <SelectField label="Status" value={modal.data.status} onChange={(v) => setF("status", v)} options={["Active", "Inactive"]} />
        </Modal>
      )}
      {delTarget && <DeleteConfirm name={delTarget.name} onConfirm={confirmDel} onCancel={() => setDelTarget(null)} deleting={deleting} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ROOT PAGE
// ═══════════════════════════════════════════════════════════════════
export default function LocationPage() {
  const [activeTab, setActiveTab] = useState("country");
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Location Master</h1>
          <p className="text-xs text-text-muted mt-0.5">Manage countries, states, and cities used across the platform</p>
        </div>
      </div>
      <div className="flex items-center gap-1 bg-surface-muted border border-border p-1 rounded-xl w-fit">
        {TABS.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === tab.key ? "bg-surface text-primary shadow-sm" : "text-text-muted hover:text-text-primary"}`}>
            <FontAwesomeIcon icon={tab.icon} className="text-[11px]" />
            {tab.label}
          </button>
        ))}
      </div>
      {activeTab === "country" && <CountriesTab showToast={showToast} />}
      {activeTab === "state"   && <StatesTab showToast={showToast} />}
      {activeTab === "city"    && <CitiesTab showToast={showToast} />}
      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
