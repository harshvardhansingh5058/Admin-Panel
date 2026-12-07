'use client'

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFloppyDisk,
  faPenToSquare,
  faPlus,
  faTrash,
  faSpinner,
  faCheck,
  faXmark,
  faLock,
  faLockOpen,
  faGlobe,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { getToken } from "@/lib/adminApi";
import { getApiError, getApiSuccess, isApiSuccess } from "@/lib/apiError";

const CONFIG_API = process.env.NEXT_PUBLIC_CONFIGURATION_API_BASE || "http://localhost:8000/api/admin/configuration";

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Validates whether a string is a proper web URL starting with http:// or https://
 */
export function validateUrl(url) {
  if (!url || typeof url !== "string") return { valid: false, error: "URL is required" };
  const trimmed = url.trim();
  if (!trimmed) return { valid: false, error: "URL cannot be empty" };

  if (!/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      error: "URL must start with https:// or http://",
      suggestedFix: `https://${trimmed}`,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, error: "Protocol must be http:// or https://" };
    }
    const host = parsed.hostname;
    if (!host || !host.includes(".") || host.startsWith(".") || host.endsWith(".") || host.length < 4) {
      return { valid: false, error: "Please enter a valid domain (e.g. example.com)" };
    }
    return { valid: true, error: "" };
  } catch {
    return { valid: false, error: "Please enter a valid URL (e.g. https://example.com)" };
  }
}

const DEFAULT_LINKS = [
  { id: "facebook", label: "Facebook Link", key: "facebook", url: "https://facebook.com", placeholder: "https://facebook.com", isDefault: true },
  { id: "instagram", label: "Instagram Link", key: "instagram", url: "https://instagram.com", placeholder: "https://instagram.com", isDefault: true },
  { id: "twitter", label: "Twitter Link", key: "twitter", url: "https://twitter.com", placeholder: "https://twitter.com", isDefault: true },
  { id: "linkedin", label: "Linkedin Link", key: "linkedin", url: "", placeholder: "https://linkedin.com/in/...", isDefault: true },
  { id: "youtube", label: "YouTube Link", key: "youtube", url: "https://youtube.com", placeholder: "https://youtube.com", isDefault: true },
  { id: "telegram", label: "Telegram Link", key: "telegram", url: "https://telegram.com", placeholder: "https://t.me/...", isDefault: true },
];

const POPULAR_PLATFORMS = [
  "WhatsApp",
  "Discord",
  "TikTok",
  "Pinterest",
  "Reddit",
  "Snapchat",
  "GitHub",
  "Threads",
  "Medium",
];

export default function SocialLinksSection() {
  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [savedLinks, setSavedLinks] = useState(DEFAULT_LINKS);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // New Link modal/popover state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlatformName, setNewPlatformName] = useState("");
  const [newPlatformUrl, setNewPlatformUrl] = useState("");
  const [modalError, setModalError] = useState("");

  // Load configuration from API with local storage backup
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${CONFIG_API}/social-links`, { headers: authHeaders() });
        const data = res.data?._data ?? res.data?.data;
        if (data) {
          parseAndSetLinks(data);
          return;
        }
      } catch (err) {
        if (err?.response) {
          setFeedback({ type: "error", message: getApiError(err) });
        }
        // Fallback to localStorage
        const saved = localStorage.getItem("admin_social_links_config_v2");
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setLinks(parsed);
              setSavedLinks(parsed);
              return;
            }
          } catch (parseErr) {
            console.warn("[SocialLinksSection] Failed to parse saved links:", parseErr);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    const parseAndSetLinks = (data) => {
      if (Array.isArray(data.links)) {
        setLinks(data.links);
        setSavedLinks(data.links);
        return;
      }

      // Convert key-value object to structured array
      const standardKeys = ["facebook", "instagram", "twitter", "linkedin", "youtube", "telegram"];
      const updated = DEFAULT_LINKS.map((d) => ({
        ...d,
        url: data[d.key] ?? d.url,
      }));

      // Find any extra/custom links
      Object.keys(data).forEach((key) => {
        if (!standardKeys.includes(key) && typeof data[key] === "string") {
          const capitalized = key.charAt(0).toUpperCase() + key.slice(1);
          updated.push({
            id: `custom-${key}`,
            label: `${capitalized} Link`,
            key: key,
            url: data[key],
            placeholder: `https://${key}.com`,
            isDefault: false,
          });
        }
      });

      setLinks(updated);
      setSavedLinks(updated);
      localStorage.setItem("admin_social_links_config_v2", JSON.stringify(updated));
    };

    fetchConfig();
  }, []);

  const handleUrlChange = (id, newUrl) => {
    setLinks((prev) => prev.map((item) => (item.id === id ? { ...item, url: newUrl } : item)));
  };

  const handleRemoveLink = (id) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddCustomLink = (e) => {
    e.preventDefault();
    setModalError("");

    if (!newPlatformName.trim()) {
      setModalError("Please enter a platform name.");
      return;
    }

    if (!newPlatformUrl.trim()) {
      setModalError("Please enter a platform URL.");
      return;
    }

    const trimmedUrl = newPlatformUrl.trim();
    const check = validateUrl(trimmedUrl);
    if (!check.valid) {
      setModalError(check.error);
      return;
    }

    const key = newPlatformName.trim().toLowerCase().replace(/\s+/g, "_");
    const label = `${newPlatformName.trim()} Link`;

    const newLink = {
      id: `custom-${Date.now()}`,
      label,
      key,
      url: trimmedUrl,
      placeholder: `https://${key}.com`,
      isDefault: false,
    };

    setLinks((prev) => [...prev, newLink]);
    setNewPlatformName("");
    setNewPlatformUrl("");
    setModalError("");
    setShowAddModal(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setLinks(savedLinks);
    setIsEditing(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!isEditing) return;

    // Frontend validation: check all filled URLs
    for (const item of links) {
      if (item.url && item.url.trim()) {
        const check = validateUrl(item.url);
        if (!check.valid) {
          setFeedback({
            type: "error",
            message: `Invalid URL in "${item.label}": ${check.error}. Example: https://${item.key || "example"}.com`,
          });
          return;
        }
      }
    }

    setSaving(true);
    setFeedback(null);

    // Build payload: both key-value pairs and structured array for backend flexibility
    const payload = {
      links: links,
    };
    links.forEach((item) => {
      payload[item.key] = item.url;
    });

    try {
      const res = await axios.post(`${CONFIG_API}/social-links`, payload, { headers: authHeaders() });
      if (!isApiSuccess(res)) {
        setFeedback({ type: "error", message: getApiError(res) });
        return;
      }
      setSavedLinks(links);
      localStorage.setItem("admin_social_links_config_v2", JSON.stringify(links));
      setIsEditing(false);
      setFeedback({ type: "success", message: getApiSuccess(res, "Configuration updated successfully!") });
    } catch (err) {
      setFeedback({ type: "error", message: getApiError(err) });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb & Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Configuration</h1>
        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
          <span className="text-emerald-600 font-medium">Dashboard</span>
          <span className="text-gray-400">/</span>
          <span className="text-gray-500">Configuration</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sm:p-8">
        {/* Card Header with Right Corner Action Button */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100 flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-gray-800">Social Links Configuration</h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                isEditing
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-gray-100 text-gray-500 border-gray-200"
              }`}
            >
              <FontAwesomeIcon icon={isEditing ? faLockOpen : faLock} className="text-[10px]" />
              {isEditing ? "Editing Mode" : "Read-only"}
            </span>
          </div>

          {/* Right Corner Button Area */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 border border-emerald-200 transition cursor-pointer shadow-sm"
            >
              <FontAwesomeIcon icon={faPlus} className="text-xs text-emerald-600" />
              <span>Add Social Link</span>
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm shadow-emerald-200 transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                <span>Edit Configuration</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={saving}
                className="border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-6 px-4 py-3 rounded-lg text-xs flex items-center justify-between transition-all ${
              feedback.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faCheck} className="text-sm" />
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600">
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Responsive grid of links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {links.map((item) => {
              const isUrlFilled = Boolean(item.url && item.url.trim());
              const validation = isUrlFilled ? validateUrl(item.url) : { valid: true, error: "" };
              const hasError = isEditing && isUrlFilled && !validation.valid;

              return (
                <div key={item.id} className="relative group">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                      <span>{item.label}</span>
                      {!item.isDefault && (
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.2 rounded font-normal">
                          Custom
                        </span>
                      )}
                    </label>

                    {/* Delete button (only when in edit mode) */}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLink(item.id)}
                        title={`Remove ${item.label}`}
                        className="text-gray-400 hover:text-red-500 transition text-xs p-1 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    )}
                  </div>

                  <div className="relative flex flex-col">
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        disabled={!isEditing}
                        placeholder={item.placeholder || "https://..."}
                        value={item.url}
                        onChange={(e) => handleUrlChange(item.id, e.target.value)}
                        className={`w-full border rounded-lg px-3.5 py-2.5 text-xs transition ${
                          !isEditing
                            ? "bg-[#f8fafc] text-gray-500 border-gray-200 cursor-not-allowed select-none"
                            : hasError
                            ? "bg-red-50/20 text-red-900 border-red-300 focus:outline-none focus:ring-2 focus:ring-red-400"
                            : "bg-white text-gray-800 border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        }`}
                      />
                    </div>

                    {/* Inline URL Validation Warning / Auto-fix helper */}
                    {hasError && (
                      <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-red-600">
                        <span className="flex items-center gap-1">
                          <FontAwesomeIcon icon={faCircleExclamation} className="text-[10px]" />
                          <span>{validation.error}</span>
                        </span>
                        {validation.suggestedFix && (
                          <button
                            type="button"
                            onClick={() => handleUrlChange(item.id, validation.suggestedFix)}
                            className="text-emerald-700 hover:text-emerald-800 font-semibold underline text-[10px] cursor-pointer whitespace-nowrap"
                          >
                            Add https://
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Action Area */}
          <div className="pt-5 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
            <div>
              <button
                type="submit"
                disabled={!isEditing || saving}
                className={`text-xs font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 transition select-none ${
                  !isEditing
                    ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200 cursor-pointer"
                }`}
                title={!isEditing ? "Click 'Edit Configuration' button at top right to enable editing" : "Save configuration"}
              >
                <FontAwesomeIcon icon={saving ? faSpinner : faFloppyDisk} className={saving ? "animate-spin" : ""} />
                <span>{saving ? "Updating..." : "Update Configuration"}</span>
              </button>
            </div>

            <p className="text-[11px] text-gray-400">
              {!isEditing ? (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-gray-300 mr-1.5"></span>
                  Inputs are locked. Click <span className="font-medium text-gray-600">"Edit Configuration"</span> at top right to edit and save.
                </>
              ) : (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  <span className="text-emerald-700 font-medium">Editing enabled:</span> Click <span className="font-semibold text-emerald-800">"Update Configuration"</span> to save your changes.
                </>
              )}
            </p>
          </div>
        </form>
      </div>

      {/* Add Custom Social Link Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faGlobe} className="text-emerald-600 text-sm" />
                <h2 className="text-sm font-semibold text-gray-800">Add New Social Link</h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-md hover:bg-gray-100 text-gray-400 flex items-center justify-center cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <form onSubmit={handleAddCustomLink} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Platform Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WhatsApp, Discord, TikTok"
                  value={newPlatformName}
                  onChange={(e) => {
                    setNewPlatformName(e.target.value);
                    if (modalError) setModalError("");
                  }}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />

                {/* Quick suggestions */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <span className="text-[10px] text-gray-400">Quick:</span>
                  {POPULAR_PLATFORMS.slice(0, 5).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setNewPlatformName(p);
                        if (modalError) setModalError("");
                        if (!newPlatformUrl) {
                          setNewPlatformUrl(`https://${p.toLowerCase()}.com`);
                        }
                      }}
                      className="text-[10px] bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-600 px-2 py-0.5 rounded transition cursor-pointer"
                    >
                      +{p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Platform URL *</label>
                <input
                  type="text"
                  required
                  placeholder="https://..."
                  value={newPlatformUrl}
                  onChange={(e) => {
                    setNewPlatformUrl(e.target.value);
                    if (modalError) setModalError("");
                  }}
                  className={`w-full border rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 ${
                    modalError ? "border-red-400 focus:ring-red-400 bg-red-50/20" : "border-gray-200 focus:ring-emerald-500"
                  }`}
                />
                {modalError && (
                  <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-red-600">
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon icon={faCircleExclamation} className="text-[10px]" />
                      <span>{modalError}</span>
                    </span>
                    {!/^https?:\/\//i.test(newPlatformUrl.trim()) && newPlatformUrl.trim().includes(".") && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewPlatformUrl(`https://${newPlatformUrl.trim()}`);
                          setModalError("");
                        }}
                        className="text-emerald-700 hover:text-emerald-800 font-semibold underline text-[10px] cursor-pointer whitespace-nowrap"
                      >
                        Add https://
                      </button>
                    )}
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-1">Must be a valid web URL starting with https:// or http://</p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <FontAwesomeIcon icon={faPlus} className="text-xs" />
                  <span>Add Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
