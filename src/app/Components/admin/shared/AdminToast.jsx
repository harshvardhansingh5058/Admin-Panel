'use client'

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faCircleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";

/**
 * Shared floating toast notification for admin actions.
 * Renders green for success and red for errors, visible above dialogs.
 */
export default function AdminToast({ toast, onClose }) {
  if (!toast?.msg && !toast?.message) return null;

  const text = toast.msg || toast.message;
  const isSuccess = toast.type !== "error";

  return (
    <div
      role="alert"
      className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-xs font-medium max-w-md border animate-in slide-in-from-bottom-4 duration-300 ${
        isSuccess
          ? "bg-emerald-600 text-white border-emerald-500"
          : "bg-red-600 text-white border-red-500"
      }`}
    >
      <FontAwesomeIcon
        icon={isSuccess ? faCheck : faCircleExclamation}
        className="text-sm shrink-0"
      />
      <span className="leading-snug">{text}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="ml-1 opacity-80 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      )}
    </div>
  );
}

