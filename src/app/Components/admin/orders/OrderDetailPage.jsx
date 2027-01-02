'use client'

import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBagShopping,
  faBan,
  faCheck,
  faClock,
  faEnvelope,
  faLocationDot,
  faRotateLeft,
  faSpinner,
  faTriangleExclamation,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import { getApiError, getApiSuccess } from "@/lib/apiError";
import { resolveImageUrl } from "@/lib/imageUrl";
import AdminToast from "../shared/AdminToast";
import {
  BlockUserModal,
  EmailUserModal,
  UnblockUserModal,
  UserBlockBadge,
  getUserBlockStatus,
} from "../shared/UserActionModals";
import {
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  formatInr,
  formatStatusLabel,
} from "./OrdersListPage";

const ORDERS_API =
  process.env.NEXT_PUBLIC_ORDERS_API_BASE ||
  (process.env.NEXT_PUBLIC_USER_API_BASE
    ? process.env.NEXT_PUBLIC_USER_API_BASE.replace(/\/users\/?$/, "/orders")
    : "http://localhost:8000/api/admin/orders");

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const ALLOWED_NEXT_STATUSES = {
  pending: ["confirmed", "cancelled"],
  processing: ["confirmed", "shipped", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: ["return_requested", "exchange_requested"],
  return_requested: ["returned"],
  exchange_requested: ["exchanged"],
  returned: [],
  exchanged: [],
  cancelled: [],
};

export default function OrderDetailPage({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [note, setNote] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'status' | 'refund', nextStatus: string }
  const [updating, setUpdating] = useState(false);

  const [blockOpen, setBlockOpen] = useState(false);
  const [unblockOpen, setUnblockOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(
        `${ORDERS_API}/${encodeURIComponent(orderId)}`,
        { headers: authHeaders() }
      );
      const data = res.data?._data;
      setOrder(data || null);
      const allowed = ALLOWED_NEXT_STATUSES[data?.orderStatus] || [];
      setSelectedStatus(allowed[0] || "");
    } catch (err) {
      setError(getApiError(err, "Unable to load order details."));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const executeUpdate = async () => {
    if (!confirmAction || !order) return;
    try {
      setUpdating(true);
      const id = order.orderId || order._id;
      const body =
        confirmAction.type === "refund"
          ? { paymentStatus: "refunded", note: note.trim() }
          : { orderStatus: confirmAction.nextStatus, note: note.trim() };

      const res = await axios.put(
        `${ORDERS_API}/${encodeURIComponent(id)}/status`,
        body,
        { headers: authHeaders() }
      );

      const updated = res.data?._data;
      if (updated) {
        setOrder(updated);
        const allowed = ALLOWED_NEXT_STATUSES[updated.orderStatus] || [];
        setSelectedStatus(allowed[0] || "");
      }
      setNote("");
      setConfirmAction(null);
      showToast(getApiSuccess(res, "Order updated successfully"), "success");
    } catch (err) {
      showToast(getApiError(err, "Failed to update order status"), "error");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-text-muted">
        <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
        Loading order details...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-surface border border-border rounded-xl p-10 text-center space-y-3">
        <FontAwesomeIcon
          icon={faTriangleExclamation}
          className="text-2xl text-danger"
        />
        <p className="text-sm font-medium text-text-primary">
          {error || "Order not found."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/admin-panel/orders"
            className="h-9 px-4 inline-flex items-center gap-2 rounded-lg border border-border bg-surface text-xs font-medium text-text-primary"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Orders</span>
          </Link>
          <button
            type="button"
            onClick={fetchOrder}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const allowedNext = ALLOWED_NEXT_STATUSES[order.orderStatus] || [];
  const canRefund =
    order.paymentStatus === "paid" &&
    ["returned", "cancelled"].includes(order.orderStatus);

  const history = Array.isArray(order.statusHistory)
    ? [...order.statusHistory].reverse()
    : [];

  return (
    <div className="space-y-5">
      <AdminToast toast={toast} onClose={() => setToast(null)} />

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin-panel/orders"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border bg-surface text-text-primary hover:border-primary transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-text-primary">
              Order {order.orderId || order._id}
            </h1>
            <p className="text-xs text-text-muted">
              Placed on{" "}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString("en-IN")
                : "—"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${
              ORDER_STATUS_BADGE[order.orderStatus] ||
              "bg-surface-muted text-text-secondary border-border"
            }`}
          >
            Order: {formatStatusLabel(order.orderStatus)}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${
              PAYMENT_STATUS_BADGE[order.paymentStatus] ||
              "bg-surface-muted text-text-secondary border-border"
            }`}
          >
            Payment: {formatStatusLabel(order.paymentStatus)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns: Products + Addresses */}
        <div className="lg:col-span-2 space-y-5">
          {/* Products Table */}
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
              <FontAwesomeIcon icon={faBagShopping} className="text-primary text-sm" />
              <h2 className="text-sm font-semibold text-text-primary">
                Ordered Products ({order.items?.length || 0})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/50 text-[11px] uppercase tracking-wider text-text-muted">
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Price</th>
                    <th className="py-2.5 px-4">Qty</th>
                    <th className="py-2.5 px-4 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {order.items?.map((item, idx) => {
                    const prodObj =
                      item.product && typeof item.product === "object"
                        ? item.product
                        : null;
                    const prodId = prodObj?._id || item.product || "—";
                    const imgSrc = resolveImageUrl("", item.image || prodObj?.image);

                    return (
                      <tr key={`${prodId}-${idx}`}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={item.name}
                                className="w-12 h-12 rounded-lg object-cover border border-border shrink-0 bg-surface-muted"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg border border-border bg-surface-muted flex items-center justify-center text-text-muted shrink-0">
                                <FontAwesomeIcon icon={faBagShopping} />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-text-primary">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-text-muted">
                                ID: {String(prodId)}
                              </p>
                              {(item.colour || item.size) && (
                                <p className="text-[11px] text-text-secondary mt-0.5">
                                  {[
                                    item.colour ? `Colour: ${item.colour}` : "",
                                    item.size ? `Size: ${item.size}` : "",
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-text-secondary whitespace-nowrap">
                          {formatInr(item.price)}
                        </td>
                        <td className="py-3 px-4 text-text-primary font-medium">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-text-primary whitespace-nowrap">
                          {formatInr((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 border-t border-border bg-surface-muted/30 space-y-1.5 text-xs">
              <div className="flex justify-between text-text-secondary">
                <span>Payment Method</span>
                <span className="font-medium text-text-primary uppercase">
                  {order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span className="font-medium text-text-primary">
                  {formatInr(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Shipping Charge</span>
                <span className="font-medium text-text-primary">
                  {(order.shippingCharge ?? 0) === 0
                    ? "Free"
                    : formatInr(order.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold text-text-primary">
                <span>Total</span>
                <span>{formatInr(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Billing & Shipping Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { title: "Billing Address", addr: order.billingAddress },
              { title: "Shipping Address", addr: order.shippingAddress },
            ].map(({ title, addr }) => (
              <div
                key={title}
                className="bg-surface border border-border rounded-xl p-5 space-y-2 text-xs"
              >
                <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 border-b border-border pb-2">
                  <FontAwesomeIcon icon={faLocationDot} className="text-primary" />
                  <span>{title}</span>
                </h3>
                <p className="font-semibold text-text-primary">{addr?.fullName || "—"}</p>
                <p className="text-text-secondary">{addr?.address || "—"}</p>
                <p className="text-text-secondary">
                  {[addr?.city, addr?.state, addr?.pincode].filter(Boolean).join(", ")}
                </p>
                <p className="text-text-secondary">{addr?.country || "—"}</p>
                <p className="text-text-muted pt-1">Phone: {addr?.phone || "—"}</p>
                <p className="text-text-muted">Email: {addr?.email || "—"}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Customer, Update Status, History */}
        <div className="space-y-5">
          {/* Customer Info */}
          <div className="bg-surface border border-border rounded-xl p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <FontAwesomeIcon icon={faUser} className="text-primary" />
                <span>Customer Details</span>
              </h2>
              <UserBlockBadge user={order.user} />
            </div>
            <div>
              <span className="text-text-muted block">User ID</span>
              <span className="font-mono text-[11px] text-text-primary break-all">
                {String(order.user?._id || order.user || "—")}
              </span>
            </div>
            <div>
              <span className="text-text-muted block">Name</span>
              <span className="font-medium text-text-primary">
                {order.user?.name || order.billingAddress?.fullName || "—"}
              </span>
            </div>
            <div>
              <span className="text-text-muted block">Email</span>
              <span className="text-text-primary">
                {order.user?.email || order.billingAddress?.email || "—"}
              </span>
            </div>
            <div>
              <span className="text-text-muted block">Phone</span>
              <span className="text-text-primary">
                {order.user?.phone || order.billingAddress?.phone || "—"}
              </span>
            </div>

            {order.user && typeof order.user === "object" && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                {getUserBlockStatus(order.user).isBlocked ? (
                  <button
                    type="button"
                    onClick={() => setUnblockOpen(true)}
                    className="flex-1 h-8 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-primary font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faCheck} className="text-[11px]" />
                    <span>Unblock</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBlockOpen(true)}
                    className="flex-1 h-8 px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-danger font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faBan} className="text-[11px]" />
                    <span>Block</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEmailOpen(true)}
                  className="flex-1 h-8 px-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="text-[11px]" />
                  <span>Send Email</span>
                </button>
              </div>
            )}
          </div>

          {/* Update Order Status */}
          <div className="bg-surface border border-border rounded-xl p-5 space-y-3.5 text-xs">
            <h2 className="text-sm font-semibold text-text-primary border-b border-border pb-2">
              Update Order Status
            </h2>

            {allowedNext.length > 0 ? (
              <>
                <div className="space-y-1">
                  <label className="block font-medium text-text-secondary">
                    Next Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-border bg-input-bg text-xs text-text-primary focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {allowedNext.map((st) => (
                      <option key={st} value={st}>
                        {formatStatusLabel(st)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-medium text-text-secondary">
                    Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add tracking or status note..."
                    className="w-full p-2.5 rounded-lg border border-border bg-input-bg text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  type="button"
                  disabled={!selectedStatus || updating}
                  onClick={() =>
                    setConfirmAction({ type: "status", nextStatus: selectedStatus })
                  }
                  className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                >
                  Update Status
                </button>
              </>
            ) : (
              <p className="text-text-muted">
                No further order status transitions available for{" "}
                <strong className="text-text-primary">
                  {formatStatusLabel(order.orderStatus)}
                </strong>
                .
              </p>
            )}

            {canRefund && (
              <div className="pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() =>
                    setConfirmAction({ type: "refund", nextStatus: "refunded" })
                  }
                  className="w-full h-9 rounded-lg border border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 text-xs font-semibold hover:bg-purple-500/20 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faRotateLeft} />
                  <span>Mark as Refunded</span>
                </button>
              </div>
            )}
          </div>

          {/* Status History Timeline */}
          <div className="bg-surface border border-border rounded-xl p-5 space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 border-b border-border pb-2">
              <FontAwesomeIcon icon={faClock} className="text-primary" />
              <span>Status History</span>
            </h2>

            {history.length === 0 ? (
              <p className="text-text-muted">No status history recorded yet.</p>
            ) : (
              <ol className="relative border-l border-border ml-2 space-y-4 pl-4">
                {history.map((entry, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-surface" />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-text-primary">
                        {formatStatusLabel(entry.orderStatus)}
                      </span>
                      {entry.paymentStatus && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-text-secondary border border-border">
                          Payment: {formatStatusLabel(entry.paymentStatus)}
                        </span>
                      )}
                    </div>
                    {entry.note && (
                      <p className="text-text-secondary mt-0.5">{entry.note}</p>
                    )}
                    <p className="text-[11px] text-text-muted mt-0.5">
                      {entry.changedAt
                        ? new Date(entry.changedAt).toLocaleString("en-IN")
                        : "—"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Popup */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !updating && setConfirmAction(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface border border-border rounded-xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">
                Confirm Update
              </h3>
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmAction(null)}
                className="text-text-muted hover:text-text-primary cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              {confirmAction.type === "refund" ? (
                <>
                  Mark payment for order{" "}
                  <strong className="text-text-primary">{order.orderId}</strong> as{" "}
                  <strong className="text-text-primary">Refunded</strong>?
                </>
              ) : (
                <>
                  Change order{" "}
                  <strong className="text-text-primary">{order.orderId}</strong>{" "}
                  status from{" "}
                  <strong className="text-text-primary">
                    {formatStatusLabel(order.orderStatus)}
                  </strong>{" "}
                  to{" "}
                  <strong className="text-text-primary">
                    {formatStatusLabel(confirmAction.nextStatus)}
                  </strong>
                  ?
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmAction(null)}
                className="h-9 px-3.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-hover cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={executeUpdate}
                className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {updating && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
                <span>{updating ? "Updating..." : "Confirm"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {blockOpen && order.user && (
        <BlockUserModal
          user={order.user}
          onClose={() => setBlockOpen(false)}
          onSuccess={(updatedUser, msg) => {
            if (updatedUser) {
              setOrder((prev) => (prev ? { ...prev, user: updatedUser } : prev));
            }
            showToast(msg, "success");
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
      {unblockOpen && order.user && (
        <UnblockUserModal
          user={order.user}
          onClose={() => setUnblockOpen(false)}
          onSuccess={(updatedUser, msg) => {
            if (updatedUser) {
              setOrder((prev) => (prev ? { ...prev, user: updatedUser } : prev));
            }
            showToast(msg, "success");
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
      {emailOpen && order.user && (
        <EmailUserModal
          user={order.user}
          onClose={() => setEmailOpen(false)}
          onSuccess={(msg) => showToast(msg, "success")}
          onError={(msg) => showToast(msg, "error")}
        />
      )}
    </div>
  );
}
