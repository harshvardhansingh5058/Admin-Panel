'use client'

import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faTrash, faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";

export default function DeleteConfirm({ target, onConfirm, onCancel, deleting = false }) {
  if (!target) return null;

  const isBulk = Boolean(target.bulk);
  const count = target.count || 1;
  const name = target.name || (isBulk ? `${count} selected accounts` : "this account");
  const typeLabel = target.tab === "admins" ? "Administrator" : "User / Customer";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-6 text-center space-y-4">
          {/* Warning Icon Badge */}
          <div className="w-12 h-12 rounded-full bg-red-500/15 text-danger mx-auto flex items-center justify-center text-lg">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </div>

          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Delete {isBulk ? `${count} ${typeLabel}s` : typeLabel}
            </h3>
            <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-text-primary">"{name}"</span>? This action cannot be undone.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="px-4 py-2 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-surface-muted transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {deleting ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xs" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faTrash} className="text-xs" />
                  <span>Delete</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
