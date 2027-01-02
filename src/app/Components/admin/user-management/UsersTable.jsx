'use client'

import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBan,
  faCheck,
  faEnvelope,
  faPenToSquare,
  faTrash,
  faMagnifyingGlass,
  faPlus,
  faToggleOn,
  faToggleOff,
  faChevronLeft,
  faChevronRight,
  faShieldHalved,
  faCircleCheck,
  faClock,
  faLocationDot,
  faBagShopping,
  faUserShield,
  faUser,
  faSpinner,
  faTriangleExclamation,
  faArrowRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import { UserBlockBadge, getUserBlockStatus } from "../shared/UserActionModals";

// ── Badges styling ─────────────────────────────────────────────────────────────
const roleBadgeStyles = {
  "Super Admin": "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25",
  "Admin": "bg-emerald-500/10 text-primary border-emerald-500/25",
  "Manager": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25",
  "Editor": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
};

const customerTierBadgeStyles = {
  "VIP Member": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
  "Verified Customer": "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  "Regular User": "bg-surface-muted text-text-secondary border-border",
  "Wholesale Client": "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/25",
};

const statusBadgeStyles = {
  "Active": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  "Inactive": "bg-surface-muted text-text-muted border-border",
  "Suspended": "bg-red-500/10 text-danger border-red-500/25",
};

export default function UsersTable({
  tab = "users",
  accounts,
  totalCount,
  totalPages: totalPagesProp,
  search,
  roleOrTierFilter,
  statusFilter,
  perPage,
  page,
  selectedIds,
  loading = false,
  error = null,
  onRetry,
  togglingIds,
  bulkUpdating = false,
  hideAdd = false,
  hideEditDelete = false,
  hideTierFilter = false,
  onSearchChange,
  onRoleOrTierChange,
  onStatusChange,
  onPerPageChange,
  onPageChange,
  onToggleSelectAll,
  onToggleSelectRow,
  onToggleStatus,
  onBulkChangeStatus,
  onBulkDelete,
  onAddNew,
  onEdit,
  onDelete,
  onBlockUser,
  onUnblockUser,
  onEmailUser,
}) {
  const isAdminTab = tab === "admins";
  const showUserActions = Boolean(onBlockUser || onUnblockUser || onEmailUser);
  const showActionCol = !hideEditDelete || showUserActions;
  const totalPages = Math.max(1, totalPagesProp ?? Math.ceil(totalCount / perPage));
  const startItem = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, totalCount);

  const allSelected = accounts.length > 0 && accounts.every((a) => selectedIds.has(a.id));
  const selectedCount = selectedIds.size;
  const colSpan = showActionCol ? 8 : 7;

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (page <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (page >= totalPages - 3) {
      return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, "...", page - 1, page, page + 1, "...", totalPages];
  };

  return (
    <div className="bg-surface rounded-xl border border-border shadow-sm p-5 sm:p-6 space-y-4">
      {/* ── Toolbar: Search, Filters, Bulk Actions, and Add Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap">
        {/* Left side filters */}
        <div className="flex items-center gap-3 flex-wrap flex-1">
          {/* Entries per page */}
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <span>Show</span>
            <select
              value={perPage}
              onChange={(e) => onPerPageChange(Number(e.target.value))}
              className="border border-border rounded px-2 py-1 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary bg-input-bg"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          {/* Search box */}
          <div className="relative flex items-center min-w-[200px] flex-1 max-w-xs">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs"
            />
            <input
              type="text"
              placeholder={isAdminTab ? "Search admins by name, email, ID..." : "Search customers by name, email, phone..."}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-border bg-input-bg rounded-lg text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
            />
          </div>

          {/* Role or Tier Filter */}
          {!hideTierFilter && (
            <select
              value={roleOrTierFilter}
              onChange={(e) => onRoleOrTierChange(e.target.value)}
              className="border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-input-bg cursor-pointer"
            >
              <option value="All">{isAdminTab ? "All Roles" : "All Customer Tiers"}</option>
              {isAdminTab ? (
                <>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Editor">Editor</option>
                </>
              ) : (
                <>
                  <option value="VIP Member">VIP Member</option>
                  <option value="Verified Customer">Verified Customer</option>
                  <option value="Regular User">Regular User</option>
                  <option value="Wholesale Client">Wholesale Client</option>
                </>
              )}
            </select>
          )}

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-input-bg cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            {!isAdminTab && !hideTierFilter && <option value="Suspended">Suspended</option>}
          </select>
        </div>

        {/* Right side: Bulk actions & Add Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {selectedCount > 0 && (
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-1 text-xs">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">{selectedCount} selected</span>
              <button
                type="button"
                disabled={bulkUpdating}
                onClick={onBulkChangeStatus}
                className="text-xs bg-surface hover:bg-emerald-500/15 text-primary border border-emerald-500/30 px-2 py-0.5 rounded font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                {bulkUpdating && <FontAwesomeIcon icon={faSpinner} className="animate-spin text-[10px]" />}
                <span>Change Status</span>
              </button>
              {!hideEditDelete && (
                <button
                  type="button"
                  onClick={onBulkDelete}
                  className="text-xs bg-surface hover:bg-red-500/10 text-danger border border-red-500/25 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                >
                  Delete
                </button>
              )}
            </div>
          )}

          {!hideAdd && (
            <button
              type="button"
              onClick={onAddNew}
              className="bg-primary hover:bg-emerald-700 text-primary-foreground text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="text-xs" />
              <span>{isAdminTab ? "Add Administrator" : "Add New User"}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Table / Loading / Error States ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 border border-border rounded-lg">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-2xl" />
          <p className="text-xs text-text-muted">Loading customers…</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 border border-border rounded-lg">
          <div className="w-10 h-10 rounded-full bg-red-500/10 text-danger flex items-center justify-center">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </div>
          <p className="text-xs text-danger font-medium">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-primary text-xs font-medium hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px]" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-xs text-left">
            {/* Green Table Header */}
            <thead className="bg-emerald-600 dark:bg-emerald-700 text-white text-[11px] uppercase tracking-wider font-semibold select-none">
              <tr>
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onToggleSelectAll}
                    className="rounded border-emerald-400 text-emerald-600 focus:ring-emerald-400 w-3.5 h-3.5 cursor-pointer accent-emerald-500"
                  />
                </th>
                <th className="py-3 px-4">{isAdminTab ? "Administrator" : "Customer / User"}</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">{isAdminTab ? "Role & Department" : hideTierFilter ? "Role" : "Customer Tier"}</th>
                <th className="py-3 px-4">{isAdminTab ? "Permissions" : hideTierFilter ? "Address" : "Orders & Activity"}</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">{isAdminTab ? "Last Active" : "Joined Date"}</th>
                {showActionCol && <th className="py-3 px-4 text-center">Action</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60 bg-surface">
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={colSpan} className="py-12 text-center text-text-muted text-xs">
                    <div className="flex flex-col items-center gap-2">
                      <FontAwesomeIcon icon={isAdminTab ? faUserShield : faUser} className="text-2xl text-text-muted" />
                      <p className="font-medium text-text-secondary">No {isAdminTab ? "administrators" : "customers"} found</p>
                      <p className="text-[11px] text-text-muted">Try adjusting your search query or active filter settings.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                accounts.map((account) => {
                  const isSelected = selectedIds.has(account.id);
                  const isToggling = togglingIds ? togglingIds.has(account.id) : false;
                  return (
                    <tr
                      key={account.id}
                      className={`hover:bg-emerald-500/5 transition-colors ${isSelected ? "bg-emerald-500/10" : ""}`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelectRow(account.id)}
                          className="rounded border-border text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer accent-emerald-600"
                        />
                      </td>

                      {/* Account Avatar + Name + ID */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="relative w-8 h-8 rounded-full overflow-hidden font-bold text-xs flex items-center justify-center shrink-0 bg-emerald-500/15 text-primary border border-border"
                          >
                            <span>{account.name?.[0]?.toUpperCase() || "U"}</span>
                            {account.avatar && (
                              <img
                                src={account.avatar}
                                alt={account.name || "User avatar"}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-text-primary flex items-center gap-1.5">
                              <span>{account.name}</span>
                              {!isAdminTab && account.verified && (
                                <FontAwesomeIcon
                                  icon={faCircleCheck}
                                  className="text-success text-[11px]"
                                  title="Verified Account"
                                />
                              )}
                            </div>
                            <span className="text-[10px] font-mono text-text-muted">{account.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <p className="text-text-primary font-medium">{account.email}</p>
                          <p className="text-[11px] text-text-muted">{account.phone || "No phone provided"}</p>
                        </div>
                      </td>

                      {/* Role / Tier */}
                      <td className="py-3.5 px-4">
                        {isAdminTab ? (
                          <div className="space-y-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                roleBadgeStyles[account.role] || "bg-surface-muted text-text-secondary border-border"
                              }`}
                            >
                              {account.role}
                            </span>
                            <p className="text-[11px] text-text-muted">{account.department || "General"}</p>
                          </div>
                        ) : hideTierFilter ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 capitalize">
                            {account.role || "user"}
                          </span>
                        ) : (
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              customerTierBadgeStyles[account.customerType] || "bg-surface-muted text-text-secondary border-border"
                            }`}
                          >
                            {account.customerType || "Regular User"}
                          </span>
                        )}
                      </td>

                      {/* Permissions OR Address / Orders */}
                      <td className="py-3.5 px-4">
                        {isAdminTab ? (
                          <div className="flex items-center gap-1.5 text-text-secondary">
                            <FontAwesomeIcon icon={faShieldHalved} className="text-[11px] text-primary" />
                            <span>{account.permissions || "Read Only"}</span>
                          </div>
                        ) : hideTierFilter ? (
                          <div className="space-y-0.5">
                            <p className="text-text-primary font-medium flex items-center gap-1">
                              <FontAwesomeIcon icon={faLocationDot} className="text-[10px] text-primary" />
                              <span>{account.location || "No address"}</span>
                            </p>
                            {account.addressCount > 0 && (
                              <p className="text-[11px] text-text-muted">
                                {account.addressCount} saved address{account.addressCount > 1 ? "es" : ""}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <p className="text-text-primary font-medium flex items-center gap-1">
                              <FontAwesomeIcon icon={faBagShopping} className="text-[10px] text-primary" />
                              <span>{account.totalOrders ?? 0} Orders</span>
                            </p>
                            <p className="text-[11px] text-text-muted">Total: {account.totalSpent || "$0"}</p>
                          </div>
                        )}
                      </td>

                      {/* Status with Toggle Button */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              statusBadgeStyles[account.status] || "bg-surface-muted text-text-muted border-border"
                            }`}
                          >
                            {account.status}
                          </span>
                          <UserBlockBadge user={account} />
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => onToggleStatus(account)}
                            title={`Toggle status to ${account.status === "Active" ? "Inactive" : "Active"}`}
                            className="text-xs transition hover:scale-110 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isToggling ? (
                              <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-sm" />
                            ) : (
                              <FontAwesomeIcon
                                icon={account.status === "Active" ? faToggleOn : faToggleOff}
                                className={`text-base ${account.status === "Active" ? "text-primary" : "text-text-muted"}`}
                              />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Joined Date / Last Active */}
                      <td className="py-3.5 px-4 text-text-muted text-[11px]">
                        <div className="flex items-center gap-1">
                          <FontAwesomeIcon icon={faClock} className="text-[10px] text-text-muted" />
                          <span>{isAdminTab ? account.lastLogin || account.joinDate : account.joinDate}</span>
                        </div>
                      </td>

                      {/* Action buttons */}
                      {showActionCol && (
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {showUserActions && (() => {
                              const block = getUserBlockStatus(account);
                              return (
                                <>
                                  {block.isBlocked ? (
                                    onUnblockUser && (
                                      <button
                                        type="button"
                                        onClick={() => onUnblockUser(account)}
                                        title="Unblock User"
                                        className="h-7 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-primary text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                                      >
                                        <FontAwesomeIcon icon={faCheck} className="text-[10px]" />
                                        <span>Unblock</span>
                                      </button>
                                    )
                                  ) : (
                                    onBlockUser && (
                                      <button
                                        type="button"
                                        onClick={() => onBlockUser(account)}
                                        title="Block User"
                                        className="h-7 px-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-danger text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                                      >
                                        <FontAwesomeIcon icon={faBan} className="text-[10px]" />
                                        <span>Block</span>
                                      </button>
                                    )
                                  )}
                                  {onEmailUser && (
                                    <button
                                      type="button"
                                      onClick={() => onEmailUser(account)}
                                      title="Send Email"
                                      className="h-7 px-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                                    >
                                      <FontAwesomeIcon icon={faEnvelope} className="text-[10px]" />
                                      <span>Send Email</span>
                                    </button>
                                  )}
                                </>
                              );
                            })()}
                            {!hideEditDelete && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onEdit(account)}
                                  title="Edit Account"
                                  className="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-primary flex items-center justify-center transition cursor-pointer"
                                >
                                  <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(account)}
                                  title="Delete Account"
                                  className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-danger flex items-center justify-center transition cursor-pointer"
                                >
                                  <FontAwesomeIcon icon={faTrash} className="text-xs" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Pagination ── */}
      {!loading && !error && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-text-muted pt-2 flex-wrap">
          <div>
            Showing {startItem} to {endItem} of {totalCount} entries
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-2.5 py-1 rounded border border-border hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
              <span>Previous</span>
            </button>

            {getPageNumbers().map((p, idx) =>
              p === "..." ? (
                <span key={`dots-${idx}`} className="w-7 h-7 flex items-center justify-center text-xs text-text-muted font-mono">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`w-7 h-7 rounded text-xs font-medium transition cursor-pointer ${
                    p === page
                      ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                      : "border border-border hover:bg-surface-muted text-text-secondary"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-2.5 py-1 rounded border border-border hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
