'use client'

import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserShield,
  faUser,
  faXmark,
  faFloppyDisk,
  faPlus,
  faEnvelope,
  faPhone,
  faBuilding,
  faShieldHalved,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

const ADMIN_ROLES = ["Super Admin", "Admin", "Manager", "Editor"];
const ADMIN_DEPARTMENTS = [
  "Executive Management",
  "Operations",
  "Catalog & Products",
  "Customer Support",
  "Content & CMS",
  "Finance & Accounts",
  "Security & IT",
  "Marketing & Growth",
];
const ADMIN_PERMISSIONS = ["Full Access", "Read & Write", "Moderate Only"];
const CUSTOMER_TYPES = ["Verified Customer", "VIP Member", "Regular User", "Wholesale Client"];
const STATUSES = ["Active", "Inactive", "Suspended"];

export default function EditUserModal({ isOpen, mode = "edit", tab = "admins", account, onSave, onClose }) {
  if (!isOpen) return null;

  const isAdminTab = tab === "admins";

  const [form, setForm] = useState({
    id: account?.id || (isAdminTab ? `ADM-${Date.now().toString().slice(-4)}` : `USR-${Date.now().toString().slice(-4)}`),
    name: account?.name || "",
    email: account?.email || "",
    phone: account?.phone || "",
    role: account?.role || (isAdminTab ? "Admin" : "Regular User"),
    department: account?.department || (isAdminTab ? "Operations" : ""),
    permissions: account?.permissions || (isAdminTab ? "Read & Write" : ""),
    customerType: account?.customerType || (!isAdminTab ? "Verified Customer" : ""),
    totalOrders: account?.totalOrders ?? 0,
    totalSpent: account?.totalSpent || "$0",
    status: account?.status || "Active",
    verified: account?.verified ?? true,
    lastLogin: account?.lastLogin || "Just now",
    joinDate: account?.joinDate || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (account) {
      setForm({ ...account });
      setErrors({});
    }
  }, [account]);

  const handleChange = (field, val) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full Name is required";
    if (!form.email.trim()) {
      errs.email = "Email Address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    if (form.phone && form.phone.trim().length > 0 && form.phone.trim().length < 6) {
      errs.phone = "Please enter a valid phone number";
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSave(form);
  };

  const title = mode === "add"
    ? isAdminTab ? "Add New Administrator" : "Add New User / Customer"
    : isAdminTab ? "Edit Administrator Details" : "Edit User / Customer Details";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${isAdminTab ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}`}>
              <FontAwesomeIcon icon={isAdminTab ? faUserShield : faUser} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
              <p className="text-[11px] text-gray-400">
                {mode === "edit" ? `ID: ${form.id}` : "Fill out the required information"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md hover:bg-gray-100 text-gray-400 flex items-center justify-center cursor-pointer transition"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Avatar & ID badge when in edit mode */}
          {mode === "edit" && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
              <div className={`w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center ${isAdminTab ? "bg-indigo-600 text-white" : "bg-emerald-600 text-white"}`}>
                {form.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="text-xs">
                <p className="font-semibold text-gray-800">{form.name || "Untitled Account"}</p>
                <p className="text-gray-400 text-[11px]">{form.email || "No email"}</p>
              </div>
              <div className="ml-auto text-right">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-500">
                  {form.id}
                </span>
              </div>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full border rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 ${
                errors.name ? "border-red-400 focus:ring-red-400 bg-red-50/20" : "border-gray-200 focus:ring-emerald-500"
              }`}
            />
            {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 text-gray-400 text-xs" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`w-full border rounded-lg pl-8 pr-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 ${
                    errors.email ? "border-red-400 focus:ring-red-400 bg-red-50/20" : "border-gray-200 focus:ring-emerald-500"
                  }`}
                />
              </div>
              {errors.email && <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Phone Number</label>
              <div className="relative flex items-center">
                <FontAwesomeIcon icon={faPhone} className="absolute left-3 text-gray-400 text-xs" />
                <input
                  type="text"
                  placeholder="+1 555 0100"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Admin Specific Fields */}
          {isAdminTab ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Admin Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => handleChange("role", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {ADMIN_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Department *</label>
                  <select
                    value={form.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {ADMIN_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Access Permissions</label>
                  <select
                    value={form.permissions}
                    onChange={(e) => handleChange("permissions", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {ADMIN_PERMISSIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            /* User / Customer Specific Fields */
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Customer Tier / Type *</label>
                  <select
                    value={form.customerType}
                    onChange={(e) => handleChange("customerType", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {CUSTOMER_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Account Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.verified}
                    onChange={(e) => handleChange("verified", e.target.checked)}
                    className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="flex items-center gap-1 font-medium">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500 text-xs" />
                    Verified Customer Account
                  </span>
                </label>
              </div>
            </>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm shadow-emerald-200 transition flex items-center gap-1.5 cursor-pointer"
            >
              <FontAwesomeIcon icon={mode === "add" ? faPlus : faFloppyDisk} className="text-xs" />
              <span>{mode === "add" ? "Create Account" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
