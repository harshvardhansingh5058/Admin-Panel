'use client'

import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage, faCloudArrowUp, faArrowRotateRight, faTrashCan } from "@fortawesome/free-solid-svg-icons";

export default function LargeImageUploader({
  label,
  imagePreview,
  isView,
  onFileChange,
  onRemove,
  error,
  className = "",
  heightClass = "min-h-[220px]"
}) {
  const fileRef = useRef(null);

  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label className="text-xs font-semibold text-text-secondary mb-1.5 block tracking-tight">
          {label}
        </label>
      )}

      <div
        className={`w-full flex-1 ${heightClass} rounded-2xl border-2 transition-all duration-200 overflow-hidden flex flex-col items-center justify-center ${
          isView
            ? "border-border bg-surface-muted shadow-xs"
            : imagePreview
            ? "border-border bg-surface-muted"
            : "border-dashed border-emerald-500/35 bg-emerald-500/5 hover:border-primary hover:bg-emerald-500/10 cursor-pointer"
        }`}
      >
        {imagePreview ? (
          <div className="relative group w-full h-full min-h-[200px] flex items-center justify-center p-2.5 bg-surface-muted">
            <img
              src={imagePreview}
              alt={label || "Preview"}
              className="max-h-[220px] w-auto max-w-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-102 drop-shadow-xs"
            />
            {!isView && (
              <div className="absolute inset-0 bg-overlay backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 rounded-2xl p-4">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 bg-surface text-text-primary text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-surface-muted shadow-md transition-transform active:scale-95 cursor-pointer border border-border"
                >
                  <FontAwesomeIcon icon={faArrowRotateRight} className="text-[11px] text-text-secondary" />
                  Change
                </button>
                <button
                  type="button"
                  onClick={onRemove}
                  className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-red-700 shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faTrashCan} className="text-[11px]" />
                  Remove
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            onClick={() => !isView && fileRef.current?.click()}
            className={`w-full h-full min-h-[200px] flex flex-col items-center justify-center gap-2.5 p-4 text-center ${
              !isView ? "cursor-pointer" : ""
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-primary flex items-center justify-center text-lg shadow-xs transition-transform duration-200 group-hover:scale-110">
              <FontAwesomeIcon icon={isView ? faImage : faCloudArrowUp} />
            </div>
            <div>
              <p className="text-xs font-semibold text-text-primary">
                {!isView ? "Click to upload image" : "No image uploaded"}
              </p>
              {!isView && (
                <p className="text-[11px] text-text-muted mt-0.5 font-normal">
                  PNG, JPG, WEBP up to 5MB
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {!isView && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />
      )}
      {error && <p className="text-[11px] text-danger mt-1">{error}</p>}
    </div>
  );
}
