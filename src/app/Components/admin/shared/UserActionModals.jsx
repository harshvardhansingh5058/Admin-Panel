'use client'

import React, { useState } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBan,
  faCheck,
  faEnvelope,
  faPaperPlane,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import { getApiError, getApiSuccess } from "@/lib/apiError";

const USERS_API =
  process.env.NEXT_PUBLIC_USER_API_BASE ||
  "http://localhost:8000/api/admin/users";

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getUserBlockStatus(user) {
  if (!user || typeof user !== "object") {
    return { isBlocked: false, isPermanent: false, until: null, reason: "" };
  }

  const reason = typeof user.blockReason === "string" ? user.blockReason.trim() : "";

  if (user.isPermanentlyBlocked) {
    return { isBlocked: true, isPermanent: true, until: null, reason };
  }

  if (user.blockedUntil) {
    const untilDate = new Date(user.blockedUntil);
    if (!Number.isNaN(untilDate.getTime()) && untilDate.getTime() > Date.now()) {
      return { isBlocked: true, isPermanent: false, until: untilDate, reason };
    }
  }

  return { isBlocked: false, isPermanent: false, until: null, reason: "" };
}

export function UserBlockBadge({ user }) {
  const block = getUserBlockStatus(user);
  if (!block.isBlocked) return null;

  return (
    <span
      title={block.reason ? `Reason: ${block.reason}` : undefined}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30"
    >
      <FontAwesomeIcon icon={faBan} className="text-[9px]" />
      <span>
        {block.isPermanent
          ? "Blocked (Permanent)"
          : `Blocked until ${block.until.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}`}
      </span>
    </span>
  );
}

export function BlockUserModal({ user, onClose, onSuccess, onError }) {
  const [duration, setDuration] = useState("24h");
  const [reason, setReason] = useState("");
  const [confirmStep, setConfirmStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  if (!user) return null;
  const userId = String(user._id || user.id || "");

  const handleNext = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setValidationError("Please enter a block reason.");
      return;
    }
    setValidationError("");
    setConfirmStep(true);
  };

  const handleConfirmBlock = async () => {
    try {
      setSubmitting(true);
      const res = await axios.put(
        `${USERS_API}/${encodeURIComponent(userId)}/block`,
        { duration, reason: reason.trim() },
        { headers: authHeaders() }
      );
      onSuccess?.(
        res.data?._data,
        getApiSuccess(res, "User blocked successfully")
      );
      onClose?.();
    } catch (err) {
      onError?.(getApiError(err, "Unable to block user"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !submitting && onClose?.()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-border rounded-xl p-5 space-y-4 shadow-xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <FontAwesomeIcon icon={faBan} className="text-danger" />
            <span>{confirmStep ? "Confirm Block User" : "Block User"}</span>
          </h3>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {!confirmStep ? (
          <form onSubmit={handleNext} className="space-y-3.5">
            <p className="text-text-secondary">
              Blocking{" "}
              <strong className="text-text-primary">
                {user.name || user.email}
              </strong>
              . They will be logged out and unable to access their account.
            </p>

            <div className="space-y-1.5">
              <label className="block font-medium text-text-secondary">
                Duration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "24h", label: "24 Hours" },
                  { value: "7d", label: "7 Days" },
                  { value: "permanent", label: "Permanent" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDuration(opt.value)}
                    className={`h-9 rounded-lg border font-medium transition-colors cursor-pointer ${
                      duration === opt.value
                        ? "border-danger bg-red-500/10 text-danger"
                        : "border-border bg-input-bg text-text-primary hover:border-text-muted"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-text-secondary">
                Reason <span className="text-danger">*</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (validationError) setValidationError("");
                }}
                placeholder="Explain why this user is being blocked..."
                className="w-full p-2.5 rounded-lg border border-border bg-input-bg text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
              />
              {validationError && (
                <p className="text-[11px] text-danger">{validationError}</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-3.5 rounded-lg border border-border bg-surface font-medium text-text-primary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
              >
                Continue
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-text-secondary leading-relaxed">
              Are you sure you want to block{" "}
              <strong className="text-text-primary">
                {user.name || user.email}
              </strong>{" "}
              for{" "}
              <strong className="text-text-primary">
                {duration === "permanent"
                  ? "Permanent"
                  : duration === "7d"
                  ? "7 Days"
                  : "24 Hours"}
              </strong>
              ?
            </p>
            <p className="rounded-lg bg-surface-muted p-2.5 border border-border text-text-primary">
              Reason: {reason.trim()}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmStep(false)}
                className="h-9 px-3.5 rounded-lg border border-border bg-surface font-medium text-text-primary cursor-pointer disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBlock}
                className="h-9 px-4 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
                <span>{submitting ? "Blocking..." : "Confirm Block"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function UnblockUserModal({ user, onClose, onSuccess, onError }) {
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;
  const userId = String(user._id || user.id || "");

  const handleUnblock = async () => {
    try {
      setSubmitting(true);
      const res = await axios.put(
        `${USERS_API}/${encodeURIComponent(userId)}/unblock`,
        {},
        { headers: authHeaders() }
      );
      onSuccess?.(
        res.data?._data,
        getApiSuccess(res, "User unblocked successfully")
      );
      onClose?.();
    } catch (err) {
      onError?.(getApiError(err, "Unable to unblock user"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !submitting && onClose?.()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-surface border border-border rounded-xl p-5 space-y-4 shadow-xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <FontAwesomeIcon icon={faCheck} className="text-primary" />
            <span>Confirm Unblock</span>
          </h3>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <p className="text-text-secondary leading-relaxed">
          Unblock{" "}
          <strong className="text-text-primary">
            {user.name || user.email}
          </strong>
          ? They will immediately regain access to their account.
        </p>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg border border-border bg-surface font-medium text-text-primary cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleUnblock}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {submitting && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
            <span>{submitting ? "Unblocking..." : "Confirm Unblock"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmailUserModal({ user, onClose, onSuccess, onError }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  if (!user) return null;
  const userId = String(user._id || user.id || "");

  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setValidationError("Both subject and message are required.");
      return;
    }

    try {
      setValidationError("");
      setSubmitting(true);
      const res = await axios.post(
        `${USERS_API}/${encodeURIComponent(userId)}/email`,
        { subject: subject.trim(), message: message.trim() },
        { headers: authHeaders() }
      );
      onSuccess?.(getApiSuccess(res, "Email sent successfully"));
      onClose?.();
    } catch (err) {
      onError?.(getApiError(err, "Unable to send email right now"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !submitting && onClose?.()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-border rounded-xl p-5 space-y-4 shadow-xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <FontAwesomeIcon icon={faEnvelope} className="text-primary" />
            <span>Send Email to {user.name || "Customer"}</span>
          </h3>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-3.5">
          {user.email && (
            <p className="text-text-muted">
              To: <strong className="text-text-primary">{user.email}</strong>
            </p>
          )}

          <div className="space-y-1">
            <label className="block font-medium text-text-secondary">
              Subject <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (validationError) setValidationError("");
              }}
              placeholder="Enter email subject..."
              className="w-full h-9 px-3 rounded-lg border border-border bg-input-bg text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-text-secondary">
              Message <span className="text-danger">*</span>
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (validationError) setValidationError("");
              }}
              placeholder="Write your message..."
              className="w-full p-2.5 rounded-lg border border-border bg-input-bg text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
            />
          </div>

          {validationError && (
            <p className="text-[11px] text-danger">{validationError}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="h-9 px-3.5 rounded-lg border border-border bg-surface font-medium text-text-primary cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <FontAwesomeIcon
                icon={submitting ? faSpinner : faPaperPlane}
                className={submitting ? "animate-spin" : ""}
              />
              <span>{submitting ? "Sending..." : "Send Email"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
