'use client'

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserShield,
  faUsers,
  faUserCheck,
  faUserXmark,
  faShieldHalved,
  faCheck,
  faXmark,
  faBagShopping,
} from "@fortawesome/free-solid-svg-icons";
import { initialAdminsData, initialCustomersData } from "../data/usersData";
import UsersTable from "./UsersTable";
import EditUserModal from "./EditUserModal";
import DeleteConfirm from "./DeleteConfirm";

export default function UserManagementPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Tab: 'admins' | 'users'
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam === "users" ? "users" : "admins");

  // Accounts state with localStorage persistence
  const [admins, setAdmins] = useState(initialAdminsData);
  const [customers, setCustomers] = useState(initialCustomersData);

  // Filters & Pagination for Admins
  const [adminSearch, setAdminSearch] = useState("");
  const [adminRoleFilter, setAdminRoleFilter] = useState("All");
  const [adminStatusFilter, setAdminStatusFilter] = useState("All");
  const [adminPage, setAdminPage] = useState(1);
  const [adminPerPage, setAdminPerPage] = useState(10);
  const [adminSelectedIds, setAdminSelectedIds] = useState(new Set());

  // Filters & Pagination for Users / Customers
  const [userSearch, setUserSearch] = useState("");
  const [userTierFilter, setUserTierFilter] = useState("All");
  const [userStatusFilter, setUserStatusFilter] = useState("All");
  const [userPage, setUserPage] = useState(1);
  const [userPerPage, setUserPerPage] = useState(10);
  const [userSelectedIds, setUserSelectedIds] = useState(new Set());

  // Modal states
  const [modalState, setModalState] = useState({ isOpen: false, mode: "add", tab: "admins", account: null });
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name, bulk, count, tab }
  const [feedback, setFeedback] = useState(null);

  // Sync tab from URL
  useEffect(() => {
    if (tabParam === "users" || tabParam === "admins") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedAdmins = localStorage.getItem("admin_users_management_admins_v2");
      if (savedAdmins) {
        setAdmins(JSON.parse(savedAdmins));
      } else {
        localStorage.setItem("admin_users_management_admins_v2", JSON.stringify(initialAdminsData));
      }

      const savedCustomers = localStorage.getItem("admin_users_management_users_v2");
      if (savedCustomers) {
        setCustomers(JSON.parse(savedCustomers));
      } else {
        localStorage.setItem("admin_users_management_users_v2", JSON.stringify(initialCustomersData));
      }
    } catch {}
  }, []);

  // Save changes helper
  const saveAdminsToStorage = (updated) => {
    setAdmins(updated);
    try {
      localStorage.setItem("admin_users_management_admins_v2", JSON.stringify(updated));
    } catch {}
  };

  const saveCustomersToStorage = (updated) => {
    setCustomers(updated);
    try {
      localStorage.setItem("admin_users_management_users_v2", JSON.stringify(updated));
    } catch {}
  };

  const showToast = (message) => {
    setFeedback({ type: "success", message });
    setTimeout(() => setFeedback(null), 3500);
  };

  // Tab switch
  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    router.replace(`/admin-panel/user-management?tab=${tabKey}`);
  };

  // ── Admins Filtering & Slicing ───────────────────────────────────────────
  const filteredAdmins = admins.filter((a) => {
    const q = adminSearch.toLowerCase();
    const matchSearch =
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      (a.phone && a.phone.toLowerCase().includes(q));
    const matchRole = adminRoleFilter === "All" || a.role === adminRoleFilter;
    const matchStatus = adminStatusFilter === "All" || a.status === adminStatusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const paginatedAdmins = filteredAdmins.slice(
    (adminPage - 1) * adminPerPage,
    adminPage * adminPerPage
  );

  // ── Customers Filtering & Slicing ────────────────────────────────────────
  const filteredCustomers = customers.filter((c) => {
    const q = userSearch.toLowerCase();
    const matchSearch =
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      (c.phone && c.phone.toLowerCase().includes(q));
    const matchTier = userTierFilter === "All" || c.customerType === userTierFilter;
    const matchStatus = userStatusFilter === "All" || c.status === userStatusFilter;
    return matchSearch && matchTier && matchStatus;
  });

  const paginatedCustomers = filteredCustomers.slice(
    (userPage - 1) * userPerPage,
    userPage * userPerPage
  );

  // ── Metric Stats ─────────────────────────────────────────────────────────
  const adminStats = {
    total: admins.length,
    active: admins.filter((a) => a.status === "Active").length,
    superOrManagers: admins.filter((a) => a.role === "Super Admin" || a.role === "Manager").length,
    inactive: admins.filter((a) => a.status !== "Active").length,
  };

  const customerStats = {
    total: customers.length,
    active: customers.filter((c) => c.status === "Active").length,
    verified: customers.filter((c) => c.verified).length,
    suspendedOrInactive: customers.filter((c) => c.status !== "Active").length,
  };

  // ── Action Handlers ──────────────────────────────────────────────────────
  const handleToggleStatus = (account) => {
    const newStatus = account.status === "Active" ? "Inactive" : "Active";
    if (activeTab === "admins") {
      const updated = admins.map((a) => (a.id === account.id ? { ...a, status: newStatus } : a));
      saveAdminsToStorage(updated);
      showToast(`Status updated for ${account.name} (${newStatus})`);
    } else {
      const updated = customers.map((c) => (c.id === account.id ? { ...c, status: newStatus } : c));
      saveCustomersToStorage(updated);
      showToast(`Status updated for ${account.name} (${newStatus})`);
    }
  };

  const handleBulkChangeStatus = () => {
    if (activeTab === "admins") {
      const ids = adminSelectedIds;
      const updated = admins.map((a) =>
        ids.has(a.id) ? { ...a, status: a.status === "Active" ? "Inactive" : "Active" } : a
      );
      saveAdminsToStorage(updated);
      showToast(`Updated status for ${ids.size} administrator(s)`);
      setAdminSelectedIds(new Set());
    } else {
      const ids = userSelectedIds;
      const updated = customers.map((c) =>
        ids.has(c.id) ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" } : c
      );
      saveCustomersToStorage(updated);
      showToast(`Updated status for ${ids.size} user(s)`);
      setUserSelectedIds(new Set());
    }
  };

  const handleSaveModal = (formData) => {
    if (activeTab === "admins") {
      if (modalState.mode === "add") {
        const newAcc = { ...formData, id: `ADM-${Date.now().toString().slice(-4)}` };
        const updated = [newAcc, ...admins];
        saveAdminsToStorage(updated);
        showToast(`Administrator "${newAcc.name}" created successfully`);
      } else {
        const updated = admins.map((a) => (a.id === formData.id ? formData : a));
        saveAdminsToStorage(updated);
        showToast(`Administrator "${formData.name}" updated successfully`);
      }
    } else {
      if (modalState.mode === "add") {
        const newAcc = { ...formData, id: `USR-${Date.now().toString().slice(-4)}` };
        const updated = [newAcc, ...customers];
        saveCustomersToStorage(updated);
        showToast(`User "${newAcc.name}" created successfully`);
      } else {
        const updated = customers.map((c) => (c.id === formData.id ? formData : c));
        saveCustomersToStorage(updated);
        showToast(`User "${formData.name}" updated successfully`);
      }
    }
    setModalState({ isOpen: false, mode: "add", tab: activeTab, account: null });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.tab === "admins") {
      if (deleteTarget.bulk) {
        const ids = adminSelectedIds;
        const updated = admins.filter((a) => !ids.has(a.id));
        saveAdminsToStorage(updated);
        setAdminSelectedIds(new Set());
        showToast(`Deleted ${ids.size} administrator(s)`);
      } else {
        const updated = admins.filter((a) => a.id !== deleteTarget.id);
        saveAdminsToStorage(updated);
        showToast(`Deleted administrator "${deleteTarget.name}"`);
      }
    } else {
      if (deleteTarget.bulk) {
        const ids = userSelectedIds;
        const updated = customers.filter((c) => !ids.has(c.id));
        saveCustomersToStorage(updated);
        setUserSelectedIds(new Set());
        showToast(`Deleted ${ids.size} user(s)`);
      } else {
        const updated = customers.filter((c) => c.id !== deleteTarget.id);
        saveCustomersToStorage(updated);
        showToast(`Deleted user "${deleteTarget.name}"`);
      }
    }
    setDeleteTarget(null);
  };

  // Selection toggles
  const handleToggleSelectAll = () => {
    if (activeTab === "admins") {
      const allSelected = paginatedAdmins.length > 0 && paginatedAdmins.every((a) => adminSelectedIds.has(a.id));
      const next = new Set(adminSelectedIds);
      if (allSelected) {
        paginatedAdmins.forEach((a) => next.delete(a.id));
      } else {
        paginatedAdmins.forEach((a) => next.add(a.id));
      }
      setAdminSelectedIds(next);
    } else {
      const allSelected = paginatedCustomers.length > 0 && paginatedCustomers.every((c) => userSelectedIds.has(c.id));
      const next = new Set(userSelectedIds);
      if (allSelected) {
        paginatedCustomers.forEach((c) => next.delete(c.id));
      } else {
        paginatedCustomers.forEach((c) => next.add(c.id));
      }
      setUserSelectedIds(next);
    }
  };

  const handleToggleSelectRow = (id) => {
    if (activeTab === "admins") {
      const next = new Set(adminSelectedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setAdminSelectedIds(next);
    } else {
      const next = new Set(userSelectedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setUserSelectedIds(next);
    }
  };

  const isAdminsTab = activeTab === "admins";

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb & Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Users Management</h1>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
            <span className="text-emerald-600 font-medium">Dashboard</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-500">Users Management</span>
          </div>
        </div>

        {/* ── Top Tab Switcher: Admins vs Users ── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-1.5 flex items-center gap-1.5 w-fit">
          <button
            type="button"
            onClick={() => handleTabChange("admins")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isAdminsTab
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-100/60"
            }`}
          >
            <FontAwesomeIcon icon={faUserShield} className="text-xs" />
            <span>Administrators & Staff</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                isAdminsTab ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {admins.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("users")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              !isAdminsTab
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-100/60"
            }`}
          >
            <FontAwesomeIcon icon={faUsers} className="text-xs" />
            <span>Users & Customers</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                !isAdminsTab ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {customers.length}
            </span>
          </button>
        </div>
      </div>

      {/* ── Feedback Notification Toast ── */}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-xs flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faCheck} className="text-sm" />
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {/* ── 4 KPI Stats Metric Cards for the Active View ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdminsTab ? (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUserShield} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Total Staff</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{adminStats.total}</p>
                <p className="text-[10px] text-indigo-600 mt-0.5">Assigned roles</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUserCheck} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Active Staff</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{adminStats.active}</p>
                <p className="text-[10px] text-emerald-600 mt-0.5">Authorized logins</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faShieldHalved} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Super & Managers</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{adminStats.superOrManagers}</p>
                <p className="text-[10px] text-purple-600 mt-0.5">Elevated privileges</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-gray-50 text-gray-500 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUserXmark} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Inactive Staff</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{adminStats.inactive}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Deactivated access</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUsers} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Total Users</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{customerStats.total}</p>
                <p className="text-[10px] text-emerald-600 mt-0.5">Registered customers</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUserCheck} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Active Users</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{customerStats.active}</p>
                <p className="text-[10px] text-emerald-600 mt-0.5">Ready to order</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faBagShopping} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Verified Accounts</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{customerStats.verified}</p>
                <p className="text-[10px] text-amber-600 mt-0.5">Verified profile</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-red-50 text-red-500 flex items-center justify-center text-lg shrink-0">
                <FontAwesomeIcon icon={faUserXmark} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Suspended / Inactive</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{customerStats.suspendedOrInactive}</p>
                <p className="text-[10px] text-red-500 mt-0.5">Restricted users</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Table Section ── */}
      {isAdminsTab ? (
        <UsersTable
          tab="admins"
          accounts={paginatedAdmins}
          totalCount={filteredAdmins.length}
          search={adminSearch}
          roleOrTierFilter={adminRoleFilter}
          statusFilter={adminStatusFilter}
          perPage={adminPerPage}
          page={adminPage}
          selectedIds={adminSelectedIds}
          onSearchChange={(v) => { setAdminSearch(v); setAdminPage(1); }}
          onRoleOrTierChange={(v) => { setAdminRoleFilter(v); setAdminPage(1); }}
          onStatusChange={(v) => { setAdminStatusFilter(v); setAdminPage(1); }}
          onPerPageChange={(v) => { setAdminPerPage(v); setAdminPage(1); }}
          onPageChange={setAdminPage}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectRow={handleToggleSelectRow}
          onToggleStatus={handleToggleStatus}
          onBulkChangeStatus={handleBulkChangeStatus}
          onBulkDelete={() => setDeleteTarget({ bulk: true, count: adminSelectedIds.size, tab: "admins" })}
          onAddNew={() => setModalState({ isOpen: true, mode: "add", tab: "admins", account: null })}
          onEdit={(acc) => setModalState({ isOpen: true, mode: "edit", tab: "admins", account: acc })}
          onDelete={(acc) => setDeleteTarget({ id: acc.id, name: acc.name, bulk: false, tab: "admins" })}
        />
      ) : (
        <UsersTable
          tab="users"
          accounts={paginatedCustomers}
          totalCount={filteredCustomers.length}
          search={userSearch}
          roleOrTierFilter={userTierFilter}
          statusFilter={userStatusFilter}
          perPage={userPerPage}
          page={userPage}
          selectedIds={userSelectedIds}
          onSearchChange={(v) => { setUserSearch(v); setUserPage(1); }}
          onRoleOrTierChange={(v) => { setUserTierFilter(v); setUserPage(1); }}
          onStatusChange={(v) => { setUserStatusFilter(v); setUserPage(1); }}
          onPerPageChange={(v) => { setUserPerPage(v); setUserPage(1); }}
          onPageChange={setUserPage}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectRow={handleToggleSelectRow}
          onToggleStatus={handleToggleStatus}
          onBulkChangeStatus={handleBulkChangeStatus}
          onBulkDelete={() => setDeleteTarget({ bulk: true, count: userSelectedIds.size, tab: "users" })}
          onAddNew={() => setModalState({ isOpen: true, mode: "add", tab: "users", account: null })}
          onEdit={(acc) => setModalState({ isOpen: true, mode: "edit", tab: "users", account: acc })}
          onDelete={(acc) => setDeleteTarget({ id: acc.id, name: acc.name, bulk: false, tab: "users" })}
        />
      )}

      {/* ── Add / Edit Modal ── */}
      <EditUserModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        tab={modalState.tab}
        account={modalState.account}
        onSave={handleSaveModal}
        onClose={() => setModalState({ isOpen: false, mode: "add", tab: activeTab, account: null })}
      />

      {/* ── Delete Confirmation Modal ── */}
      <DeleteConfirm
        target={deleteTarget}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
