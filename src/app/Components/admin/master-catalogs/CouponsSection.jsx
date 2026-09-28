'use client'

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare, faEye, faPlus, faMagnifyingGlass,
  faToggleOn, faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "../product-catalogs/shared/CatalogDeleteConfirm";
import { couponsData as initial } from "./data/masterCatalogData";

const STATUS_OPTIONS = ["Active", "Inactive"];
const DISCOUNT_TYPES = ["Percentage", "Flat"];
const emptyForm = { code: "", discountType: "Percentage", discountValue: "", minOrder: "0", expiryDate: "", status: "Active" };

// ── Status badge ───
function StatusBadge({ status }) {
  const cls = status === "Active"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-gray-100 text-gray-500 border-gray-200";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "Active" ? "bg-emerald-500" : "bg-gray-400"}`} />
      {status}
    </span>
  );
}

// ── Discount type badge ───
function DiscountBadge({ type, value }) {
  const isPercent = type === "Percentage";
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
      isPercent ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-700"
    }`}>
      {isPercent ? `${value}%` : `₹${value}`}
    </span>
  );
}

// ── Modal ───
function CouponModal({ mode, item, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(item ? { ...item } : { ...emptyForm });
  const [errors, setErrors] = useState([]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (value) setErrors(prev => prev.filter(f => f !== field));
  };

  const handleSave = () => {
    const blank = [];
    if (!form.code.trim()) blank.push("code");
    if (!form.discountValue.trim()) blank.push("discountValue");
    if (!form.expiryDate.trim()) blank.push("expiryDate");
    if (blank.length) { setErrors(blank); return; }
    onSave(form);
  };

  const title = mode === "create" ? "Add Coupon" : mode === "edit" ? "Edit Coupon" : "View Coupon";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-gray-800">{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {/* Coupon Code */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Coupon Code</label>
            <Input
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              placeholder="e.g. SAVE20"
              disabled={isView}
              className="h-8 text-xs font-mono tracking-widest uppercase"
            />
            {errors.includes("code") && <p className="text-[11px] text-red-500 mt-1">Coupon code is required</p>}
          </div>

          {/* Discount Type */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Discount Type</label>
            {isView ? (
              <span className="text-xs text-gray-700 font-medium">{form.discountType}</span>
            ) : (
              <Select value={form.discountType} onValueChange={(v) => set("discountType", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DISCOUNT_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Discount Value */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Discount Value {form.discountType === "Percentage" ? "(%)" : "(₹ Flat)"}
            </label>
            <Input
              type="number"
              min="0"
              value={form.discountValue}
              onChange={(e) => set("discountValue", e.target.value)}
              placeholder={form.discountType === "Percentage" ? "e.g. 20" : "e.g. 150"}
              disabled={isView}
              className="h-8 text-xs"
            />
            {errors.includes("discountValue") && <p className="text-[11px] text-red-500 mt-1">Discount value is required</p>}
          </div>

          {/* Min Order */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Min Order Amount (₹)</label>
            <Input
              type="number"
              min="0"
              value={form.minOrder}
              onChange={(e) => set("minOrder", e.target.value)}
              placeholder="0 = no minimum"
              disabled={isView}
              className="h-8 text-xs"
            />
          </div>

          {/* Expiry Date */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Expiry Date</label>
            <Input
              type="date"
              value={form.expiryDate}
              onChange={(e) => set("expiryDate", e.target.value)}
              disabled={isView}
              className="h-8 text-xs"
            />
            {errors.includes("expiryDate") && <p className="text-[11px] text-red-500 mt-1">Expiry date is required</p>}
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Status</label>
            {isView ? (
              <StatusBadge status={form.status} />
            ) : (
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
              {mode === "create" ? "Create" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Section ───
export default function CouponsSection() {
  const [items, setItems] = useState(initial);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const filtered = items.filter(i =>
    i.code.toLowerCase().includes(search.toLowerCase()) ||
    i.discountType.toLowerCase().includes(search.toLowerCase()) ||
    i.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (form) => {
    if (modal.mode === "create") {
      const newItem = {
        ...form,
        id: `CPN-${String(items.length + 1).padStart(3, "0")}`,
        createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      };
      setItems(prev => [newItem, ...prev]);
    } else {
      setItems(prev => prev.map(i => i.id === form.id ? form : i));
    }
    setModal(null);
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

  const handleBulkChangeStatus = () => {
    setItems(prev => prev.map(i =>
      selectedIds.has(i.id) ? { ...i, status: i.status === "Active" ? "Inactive" : "Active" } : i
    ));
    setSelectedIds(new Set());
  };

  const handleRowChangeStatus = (item) => {
    setItems(prev => prev.map(i =>
      i.id === item.id ? { ...i, status: i.status === "Active" ? "Inactive" : "Active" } : i
    ));
  };

  const confirmDelete = () => {
    setItems(prev => prev.filter(i => !pendingDelete.ids.includes(i.id)));
    setSelectedIds(new Set());
    setPendingDelete(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          <Input placeholder="Search coupons…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-8 text-xs" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 select-none">{selectedIds.size} selected</span>
          <button disabled={selectedIds.size === 0} onClick={handleBulkChangeStatus}
            className="h-8 px-3 rounded-md border border-gray-200 bg-white text-xs font-medium text-gray-600 hover:border-indigo-300 hover:text-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Change Status
          </button>
          <button disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
            className="h-8 px-3 rounded-md border border-red-200 bg-red-50 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Delete
          </button>
          <Button size="sm" onClick={() => setModal({ mode: "create" })} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5">
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            Add Coupon
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/60">
              <th className="w-10 px-4 py-3">
                <input type="checkbox"
                  checked={filtered.length > 0 && filtered.every(i => selectedIds.has(i.id))}
                  onChange={handleSelectAll}
                  className="w-3.5 h-3.5 rounded border-gray-300 accent-indigo-600 cursor-pointer" />
              </th>
              {["S.No", "ID", "Code", "Type", "Discount", "Min Order", "Expiry", "Status", "Created", "Actions"].map(h => (
                <th key={h} className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={11} className="text-center py-10 text-sm text-gray-400">No coupons found.</td></tr>
            ) : (
              filtered.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="w-10 px-4 py-3">
                    <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => handleSelectRow(item.id)}
                      className="w-3.5 h-3.5 rounded border-gray-300 accent-indigo-600 cursor-pointer" />
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-400">{item.id}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono font-bold tracking-widest text-gray-800 bg-gray-100 px-2 py-0.5 rounded-md">
                      {item.code}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{item.discountType}</td>
                  <td className="px-4 py-3"><DiscountBadge type={item.discountType} value={item.discountValue} /></td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {parseInt(item.minOrder) > 0 ? `₹${item.minOrder}` : <span className="text-gray-400 italic">No min</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{item.expiryDate}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{item.createdAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setModal({ mode: "view", item })} title="View"
                        className="w-7 h-7 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors">
                        <FontAwesomeIcon icon={faEye} className="text-xs" />
                      </button>
                      <button onClick={() => setModal({ mode: "edit", item })} title="Edit"
                        className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors">
                        <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                      </button>
                      <button onClick={() => handleRowChangeStatus(item)} title={item.status === "Active" ? "Set Inactive" : "Set Active"}
                        className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${item.status === "Active" ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}>
                        <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                      </button>
                      <button onClick={() => setPendingDelete({ ids: [item.id], label: item.code })} title="Delete"
                        className="w-7 h-7 rounded-md bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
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

      {modal && <CouponModal mode={modal.mode} item={modal.item} onSave={handleSave} onClose={() => setModal(null)} />}
      {pendingDelete && <CatalogDeleteConfirm itemName={pendingDelete.label} onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />}
    </div>
  );
}
