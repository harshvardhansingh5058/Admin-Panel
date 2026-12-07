'use client'

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare, faEye, faPlus, faMagnifyingGlass,
  faToggleOn, faTrash, faImage, faSpinner,
  faFolder, faFolderOpen, faSitemap, faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "./shared/CatalogDeleteConfirm";
import CatalogPagination from "./shared/CatalogPagination";
import LargeImageUploader from "./shared/LargeImageUploader";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess, validateImageFile } from "@/lib/apiError";
import {
  subCategoriesData as initialSubCategories,
  subSubCategoriesData as initialSubSubCategories,
} from "./data/catalogData";

// Direct backend API — base URLs from env
const API_BASE = process.env.NEXT_PUBLIC_CATEGORY_API_BASE || "http://localhost:8000/api/admin/category";
const SUB_CAT_API_BASE = process.env.NEXT_PUBLIC_SUB_CATEGORY_API_BASE || "http://localhost:8000/api/admin/sub-category";
const SUB_SUB_CAT_API_BASE = process.env.NEXT_PUBLIC_SUB_SUB_CATEGORY_API_BASE || "http://localhost:8000/api/admin/sub-sub-category";
const STATUS_OPTIONS = ["Active", "Inactive"];

// ── Status Badge ───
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

// ── Thumbnail Image ───
function TableThumb({ src, alt }) {
  if (!src) {
    return (
      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center border border-gray-200 shrink-0">
        <FontAwesomeIcon icon={faImage} className="text-gray-300 text-xs" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt || "thumbnail"}
      className="w-10 h-10 rounded-lg object-cover border border-gray-200 bg-gray-50 shrink-0"
    />
  );
}

// ════════════
// 1. MAIN CATEGORY MODAL (API Connected)
// ════════════
function MainCategoryModal({ mode, item, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(
    item
      ? { ...item, image: null, imagePreview: item.imageUrl || item.imagePreview || "", description: item.description || "" }
      : { name: "", description: "", image: null, imagePreview: "", order: 0, status: "Active" }
  );
  const [errors, setErrors] = useState({});
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  // View mode: fetch fresh detail from API
  useEffect(() => {
    if (isView && item?.id) {
      const fetchDetail = async () => {
        try {
          setViewLoading(true);
          const res = await axios.post(`${API_BASE}/details/${item.id}`);
          const d = res.data._data;
          const baseUrl = res.data._baseUrl ?? "";
          setForm({
            id: d._id,
            name: d.name ?? "",
            description: d.description ?? "",
            slug: d.slug ?? "",
            imagePreview: d.image ? baseUrl + d.image : "",
            order: d.order ?? 0,
            status: d.status === true ? "Active" : "Inactive",
            image: null,
          });
        } catch (err) {
          console.error("[CategoryModal] Detail fetch failed:", err.message);
        } finally {
          setViewLoading(false);
        }
      };
      fetchDetail();
    }
  }, [isView, item?.id]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (value) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      e.target.value = "";
      setErrors(prev => ({ ...prev, image: check.error }));
      onInvalidImage?.(check.error);
      return;
    }
    setErrors(prev => ({ ...prev, image: "" }));
    setForm(prev => ({ ...prev, image: file, imagePreview: URL.createObjectURL(file) }));
  };

  const handleSave = () => {
    const e = {};
    if (!form.name?.trim()) e.name = "Category name is required";
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave(form);
  };

  const title = mode === "create" ? "Add Category" : mode === "edit" ? "Edit Category" : "View Category";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl md:max-w-3xl">
        <DialogHeader className="border-b border-gray-100 pb-3">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        {viewLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-indigo-600 text-3xl" />
            <p className="text-xs text-gray-400 font-medium">Loading category details...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-2">
            {/* Left Column (Image) */}
            <div className="md:col-span-5 flex flex-col">
              <LargeImageUploader
                label="Category Image"
                imagePreview={form.imagePreview}
                isView={isView}
                onFileChange={handleImageChange}
                onRemove={() => { setForm(prev => ({ ...prev, image: null, imagePreview: "" })); setErrors(prev => ({ ...prev, image: "" })); }}
                error={errors.image}
                className="h-full flex flex-col"
                heightClass="h-full min-h-[220px]"
              />
            </div>

            {/* Right Column (Details) */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-3.5">
              {/* Category Name */}
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                  Category Name {!isView && <span className="text-red-500">*</span>}
                </label>
                {isView ? (
                  <div className="text-sm font-semibold text-gray-800 bg-gray-50/80 px-3.5 py-2 rounded-xl border border-gray-100">
                    {form.name || "—"}
                  </div>
                ) : (
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Mens Shoes, Furniture"
                    className="h-9 text-xs"
                  />
                )}
                {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Description */}
              <div className="flex-1">
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Description</label>
                {isView ? (
                  <div className="text-xs text-gray-600 bg-gray-50/80 rounded-xl p-3 border border-gray-100 min-h-[70px] whitespace-pre-wrap leading-relaxed">
                    {form.description || "No description provided."}
                  </div>
                ) : (
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Brief category description…"
                    rows={3}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none leading-relaxed"
                  />
                )}
              </div>

              {/* Meta info row: Slug, Order, Status */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100 items-center">
                {isView && (
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-medium text-gray-500 mb-1 block">Slug</label>
                    <div className="text-xs text-gray-600 font-mono bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 truncate" title={form.slug}>
                      {form.slug || "—"}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Display Order</label>
                  {isView ? (
                    <div className="text-xs font-semibold text-gray-700 bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 font-mono">
                      {form.order ?? 0}
                    </div>
                  ) : (
                    <Input
                      type="number"
                      min="0"
                      value={form.order}
                      onChange={(e) => set("order", Number(e.target.value))}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Status</label>
                  {isView ? (
                    <div className="pt-0.5">
                      <StatusBadge status={form.status} />
                    </div>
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
            </div>
          </div>
        )}

        <DialogFooter className="mt-4 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && !viewLoading && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
              {mode === "create" ? "Create Category" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// 2. SUB CATEGORY MODAL (API Connected)
// ════════════════════════════════════════════════════════════════════════════════
function SubCategoryModal({ mode, item, categories, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(
    item
      ? { ...item, image: null, imagePreview: item.imageUrl || item.imagePreview || "", description: item.description || "" }
      : { parentId: "", name: "", description: "", image: null, imagePreview: "", order: 0, status: "Active" }
  );
  const [errors, setErrors] = useState({});
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      const mapped = { ...serverErrors };
      const parentErr = mapped.parent_category_id || mapped.parentCategoryId || mapped.category;
      if (parentErr && !mapped.parentId) mapped.parentId = parentErr;
      setErrors(prev => ({ ...prev, ...mapped }));
    }
  }, [serverErrors]);

  // View mode: fetch fresh detail from API
  useEffect(() => {
    if (isView && item?.id) {
      const fetchDetail = async () => {
        try {
          setViewLoading(true);
          const res = await axios.post(`${SUB_CAT_API_BASE}/details/${item.id}`);
          const d = res.data._data;
          const baseUrl = res.data._baseUrl ?? "";
          setForm({
            id: d._id,
            name: d.name ?? "",
            parentId: d.parent_category_id ?? "",
            description: d.description ?? "",
            slug: d.slug ?? "",
            imagePreview: d.image ? baseUrl + d.image : "",
            order: d.order ?? 0,
            status: d.status === true ? "Active" : "Inactive",
            image: null,
          });
        } catch (err) {
          console.error("[SubCategoryModal] Detail fetch failed:", err.message);
        } finally {
          setViewLoading(false);
        }
      };
      fetchDetail();
    }
  }, [isView, item?.id]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (value) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      e.target.value = "";
      setErrors(prev => ({ ...prev, image: check.error }));
      onInvalidImage?.(check.error);
      return;
    }
    setErrors(prev => ({ ...prev, image: "" }));
    setForm(prev => ({ ...prev, image: file, imagePreview: URL.createObjectURL(file) }));
  };

  const handleSave = () => {
    const e = {};
    if (!form.parentId) e.parentId = "Parent Category is required";
    if (!form.name?.trim()) e.name = "Sub Category name is required";
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave(form);
  };

  const title = mode === "create" ? "Add Sub Category" : mode === "edit" ? "Edit Sub Category" : "View Sub Category";
  const selectedParent = categories.find(c => c.id === form.parentId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl md:max-w-3xl">
        <DialogHeader className="border-b border-gray-100 pb-3">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        {viewLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-indigo-600 text-3xl" />
            <p className="text-xs text-gray-400 font-medium">Loading sub category details...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-2">
            {/* Left Column (Image) */}
            <div className="md:col-span-5 flex flex-col">
              <LargeImageUploader
                label="Sub Category Image"
                imagePreview={form.imagePreview}
                isView={isView}
                onFileChange={handleImageChange}
                onRemove={() => { setForm(prev => ({ ...prev, image: null, imagePreview: "" })); setErrors(prev => ({ ...prev, image: "" })); }}
                error={errors.image}
                className="h-full flex flex-col"
                heightClass="h-full min-h-[220px]"
              />
            </div>

            {/* Right Column (Details) */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-3.5">
              {/* Parent Category */}
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                  Parent Category {!isView && <span className="text-red-500">*</span>}
                </label>
                {isView ? (
                  <div className="h-9 px-3.5 rounded-xl bg-gray-50/80 border border-gray-100 text-xs flex items-center text-gray-700 font-medium">
                    📁 {selectedParent ? selectedParent.name : "—"}
                  </div>
                ) : (
                  <Select value={form.parentId} onValueChange={(v) => set("parentId", v)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select Parent Category..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(c => (
                        <SelectItem key={c.id} value={c.id} className="text-xs">
                          📁 {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {errors.parentId && <p className="text-[11px] text-red-500 mt-1">{errors.parentId}</p>}
              </div>

              {/* Sub Category Name */}
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                  Sub Category Name {!isView && <span className="text-red-500">*</span>}
                </label>
                {isView ? (
                  <div className="text-sm font-semibold text-gray-800 bg-gray-50/80 px-3.5 py-2 rounded-xl border border-gray-100">
                    {form.name || "—"}
                  </div>
                ) : (
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Living Room, Audio & Sound"
                    className="h-9 text-xs"
                  />
                )}
                {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Description */}
              <div className="flex-1">
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Description</label>
                {isView ? (
                  <div className="text-xs text-gray-600 bg-gray-50/80 rounded-xl p-3 border border-gray-100 min-h-[70px] whitespace-pre-wrap leading-relaxed">
                    {form.description || "No description provided."}
                  </div>
                ) : (
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Brief sub category description…"
                    rows={3}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none leading-relaxed"
                  />
                )}
              </div>

              {/* Meta info row: Slug, Order, Status */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100 items-center">
                {isView && (
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-medium text-gray-500 mb-1 block">Slug</label>
                    <div className="text-xs text-gray-600 font-mono bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 truncate" title={form.slug}>
                      {form.slug || "—"}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Display Order</label>
                  {isView ? (
                    <div className="text-xs font-semibold text-gray-700 bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 font-mono">
                      {form.order ?? 0}
                    </div>
                  ) : (
                    <Input
                      type="number"
                      min="0"
                      value={form.order}
                      onChange={(e) => set("order", Number(e.target.value))}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Status</label>
                  {isView ? (
                    <div className="pt-0.5">
                      <StatusBadge status={form.status} />
                    </div>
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
            </div>
          </div>
        )}

        <DialogFooter className="mt-4 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && !viewLoading && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
              {mode === "create" ? "Create Sub Category" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


// ════════════════════════════════════════════════════════════════════════════════
// 3. SUB SUB CATEGORY MODAL (API Connected)
// ════════════════════════════════════════════════════════════════════════════════
function SubSubCategoryModal({ mode, item, categories, subCategories, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [form, setForm] = useState(
    item
      ? { ...item, image: null, imagePreview: item.imageUrl || item.imagePreview || "", description: item.description || "" }
      : { grandParentId: "", parentId: "", name: "", description: "", image: null, imagePreview: "", order: 0, status: "Active" }
  );
  const [errors, setErrors] = useState({});
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      const mapped = { ...serverErrors };
      const grandErr = mapped.parent_category_id || mapped.category_id || mapped.category;
      const parentErr = mapped.parent_sub_category_id || mapped.sub_category_id || mapped.subCategory;
      if (grandErr && !mapped.grandParentId) mapped.grandParentId = grandErr;
      if (parentErr && !mapped.parentId) mapped.parentId = parentErr;
      setErrors(prev => ({ ...prev, ...mapped }));
    }
  }, [serverErrors]);

  // View mode: fetch fresh detail from API
  useEffect(() => {
    if (isView && item?.id) {
      const fetchDetail = async () => {
        try {
          setViewLoading(true);
          const res = await axios.post(`${SUB_SUB_CAT_API_BASE}/details/${item.id}`);
          const d = res.data._data;
          const baseUrl = res.data._baseUrl ?? "";

          const gId = String(
            (typeof d.parent_category_id === "object" ? d.parent_category_id?._id : d.parent_category_id) ||
            (typeof d.category_id === "object" ? d.category_id?._id : d.category_id) ||
            (typeof d.category === "object" ? d.category?._id : d.category) ||
            (typeof d.grandParentId === "object" ? d.grandParentId?._id : d.grandParentId) ||
            ""
          );

          const pId = String(
            (typeof d.parent_sub_category_id === "object" ? d.parent_sub_category_id?._id : d.parent_sub_category_id) ||
            (typeof d.sub_category_id === "object" ? d.sub_category_id?._id : d.sub_category_id) ||
            (typeof d.subCategory === "object" ? d.subCategory?._id : d.subCategory) ||
            (typeof d.parentId === "object" ? d.parentId?._id : d.parentId) ||
            ""
          );

          setForm({
            id: d._id,
            name: d.name ?? "",
            grandParentId: gId,
            parentId: pId,
            description: d.description ?? "",
            slug: d.slug ?? "",
            imagePreview: d.image ? baseUrl + d.image : "",
            order: d.order ?? 0,
            status: d.status === true ? "Active" : "Inactive",
            image: null,
          });
        } catch (err) {
          console.error("[SubSubCategoryModal] Detail fetch failed:", err.message);
        } finally {
          setViewLoading(false);
        }
      };
      fetchDetail();
    }
  }, [isView, item?.id]);

  const set = (field, value) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      // When Grandparent changes, reset child Parent SubCategory
      if (field === "grandParentId") {
        updated.parentId = "";
      }
      return updated;
    });
    if (value) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      e.target.value = "";
      setErrors(prev => ({ ...prev, image: check.error }));
      onInvalidImage?.(check.error);
      return;
    }
    setErrors(prev => ({ ...prev, image: "" }));
    setForm(prev => ({ ...prev, image: file, imagePreview: URL.createObjectURL(file) }));
  };

  const handleSave = () => {
    const e = {};
    if (!form.grandParentId) e.grandParentId = "Main Category is required";
    if (!form.parentId) e.parentId = "Sub Category is required";
    if (!form.name?.trim()) e.name = "Sub Sub Category name is required";
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave(form);
  };

  // Cascading filter: SubCategories matching selected Grandparent (Country -> State logic)
  const filteredSubCategories = subCategories.filter(sc => String(sc.parentId) === String(form.grandParentId));

  const selectedGrandparent = categories.find(c => String(c.id) === String(form.grandParentId));
  const selectedParent = subCategories.find(sc => String(sc.id) === String(form.parentId));

  const title = mode === "create" ? "Add Sub Sub Category" : mode === "edit" ? "Edit Sub Sub Category" : "View Sub Sub Category";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl md:max-w-3xl">
        <DialogHeader className="border-b border-gray-100 pb-3">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        {viewLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-indigo-600 text-3xl" />
            <p className="text-xs text-gray-400 font-medium">Loading sub-sub category details...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-2">
            {/* Left Column (Image) */}
            <div className="md:col-span-5 flex flex-col">
              <LargeImageUploader
                label="Sub Sub Category Image"
                imagePreview={form.imagePreview}
                isView={isView}
                onFileChange={handleImageChange}
                onRemove={() => { setForm(prev => ({ ...prev, image: null, imagePreview: "" })); setErrors(prev => ({ ...prev, image: "" })); }}
                error={errors.image}
                className="h-full flex flex-col"
                heightClass="h-full min-h-[220px]"
              />
            </div>

            {/* Right Column (Details) */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-3.5">
              {/* Breadcrumb preview in View Mode */}
              {isView && selectedGrandparent && selectedParent && (
                <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center gap-1.5 text-xs text-indigo-800 flex-wrap">
                  <span className="font-semibold">{selectedGrandparent.name}</span>
                  <FontAwesomeIcon icon={faChevronRight} className="text-[9px] text-indigo-400" />
                  <span className="font-medium">{selectedParent.name}</span>
                  <FontAwesomeIcon icon={faChevronRight} className="text-[9px] text-indigo-400" />
                  <span className="font-bold text-indigo-950">{form.name}</span>
                </div>
              )}

              {/* Cascading selectors in 2-column sub-grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Grandparent: Main Category */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    1. Main Category {!isView && <span className="text-red-500">*</span>}
                  </label>
                  {isView ? (
                    <div className="h-9 px-3 rounded-xl bg-gray-50/80 border border-gray-100 text-xs flex items-center text-gray-700 font-medium truncate">
                      📁 {selectedGrandparent ? selectedGrandparent.name : "—"}
                    </div>
                  ) : (
                    <Select value={form.grandParentId} onValueChange={(v) => set("grandParentId", v)}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="Select Category..." />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.id} className="text-xs">
                            📁 {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {errors.grandParentId && <p className="text-[11px] text-red-500 mt-1">{errors.grandParentId}</p>}
                </div>

                {/* Parent: Sub Category (Cascading) */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    2. Sub Category {!isView && <span className="text-red-500">*</span>}
                  </label>
                  {isView ? (
                    <div className="h-9 px-3 rounded-xl bg-gray-50/80 border border-gray-100 text-xs flex items-center text-gray-700 font-medium truncate">
                      📂 {selectedParent ? selectedParent.name : "—"}
                    </div>
                  ) : (
                    <Select
                      value={form.parentId}
                      onValueChange={(v) => set("parentId", v)}
                      disabled={!form.grandParentId}
                    >
                      <SelectTrigger className={`h-9 text-xs ${!form.grandParentId ? "opacity-60 cursor-not-allowed bg-gray-50" : ""}`}>
                        <SelectValue placeholder={form.grandParentId ? "Select Sub Category..." : "First select Category"} />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredSubCategories.length === 0 ? (
                          <div className="p-2 text-center text-xs text-gray-400">No sub categories in this category</div>
                        ) : (
                          filteredSubCategories.map(sc => (
                            <SelectItem key={sc.id} value={sc.id} className="text-xs">
                              📂 {sc.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  )}
                  {errors.parentId && <p className="text-[11px] text-red-500 mt-1">{errors.parentId}</p>}
                </div>
              </div>

              {/* Sub Sub Category Name */}
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                  3. Sub Sub Category Name {!isView && <span className="text-red-500">*</span>}
                </label>
                {isView ? (
                  <div className="text-sm font-semibold text-gray-800 bg-gray-50/80 px-3.5 py-2 rounded-xl border border-gray-100">
                    {form.name || "—"}
                  </div>
                ) : (
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Wireless Headphones, Sofas & Couches"
                    className="h-9 text-xs"
                  />
                )}
                {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Description */}
              <div className="flex-1">
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Description</label>
                {isView ? (
                  <div className="text-xs text-gray-600 bg-gray-50/80 rounded-xl p-3 border border-gray-100 min-h-[70px] whitespace-pre-wrap leading-relaxed">
                    {form.description || "No description provided."}
                  </div>
                ) : (
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Brief sub sub category description…"
                    rows={3}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none leading-relaxed"
                  />
                )}
              </div>

              {/* Meta info row: Slug, Order, Status */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100 items-center">
                {isView && (
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-medium text-gray-500 mb-1 block">Slug</label>
                    <div className="text-xs text-gray-600 font-mono bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 truncate" title={form.slug}>
                      {form.slug || "—"}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Display Order</label>
                  {isView ? (
                    <div className="text-xs font-semibold text-gray-700 bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100 font-mono">
                      {form.order ?? 0}
                    </div>
                  ) : (
                    <Input
                      type="number"
                      min="0"
                      value={form.order}
                      onChange={(e) => set("order", Number(e.target.value))}
                      placeholder="0"
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-medium text-gray-500 mb-1 block">Status</label>
                  {isView ? (
                    <div className="pt-0.5">
                      <StatusBadge status={form.status} />
                    </div>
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
            </div>
          </div>
        )}

        <DialogFooter className="mt-4 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && !viewLoading && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
              {mode === "create" ? "Create Sub Sub Category" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// MAIN CATEGORIES SECTION (Top Tabs for Category / Sub Category / Sub Sub Category)
// ════════════════════════════════════════════════════════════════════════════════
export default function CategoriesSection() {
  const [activeTab, setActiveTab] = useState("categories"); // 'categories' | 'subCategories' | 'subSubCategories'

  useEffect(() => {
    const saved = localStorage.getItem("categories_activeTab");
    if (saved) setActiveTab(saved);
  }, []);

  // Tab change hone par localStorage update karo
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    localStorage.setItem("categories_activeTab", tab);
  };

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subSubCategories, setSubSubCategories] = useState([]);

  // Full lists for dropdown selections
  const [allCategories, setAllCategories] = useState([]);
  const [allSubCategories, setAllSubCategories] = useState([]);

  // Pagination states for each category level
  const [categoryPage, setCategoryPage] = useState(1);
  const [categoryTotalPages, setCategoryTotalPages] = useState(1);
  const [categoryTotalRecords, setCategoryTotalRecords] = useState(0);

  const [subPage, setSubPage] = useState(1);
  const [subTotalPages, setSubTotalPages] = useState(1);
  const [subTotalRecords, setSubTotalRecords] = useState(0);

  const [subSubPage, setSubSubPage] = useState(1);
  const [subSubTotalPages, setSubSubTotalPages] = useState(1);
  const [subSubTotalRecords, setSubSubTotalRecords] = useState(0);

  const PAGE_LIMIT = 10;

  const [search, setSearch] = useState("");
  const [parentCategoryFilter, setParentCategoryFilter] = useState("ALL");
  const [subCategoryFilter, setSubCategoryFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [modal, setModal] = useState(null); // { type: 'main'|'sub'|'subSub', mode: 'create'|'edit'|'view', item? }
  const [modalErrors, setModalErrors] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch full category lists for dropdowns
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [catAll, subAll] = await Promise.all([
          axios.post(`${API_BASE}/view`),
          axios.post(`${SUB_CAT_API_BASE}/view`),
        ]);
        const catList = (catAll.data._data ?? catAll.data.data ?? []).map(c => ({ id: c._id ?? "", name: c.name ?? "" }));
        const subList = (subAll.data._data ?? subAll.data.data ?? []).map(s => ({
          id: s._id ?? "",
          name: s.name ?? "",
          parentId: String(
            (typeof s.parent_category_id === "object" ? s.parent_category_id?._id : s.parent_category_id) ||
            (typeof s.parentId === "object" ? s.parentId?._id : s.parentId) ||
            (typeof s.category === "object" ? s.category?._id : s.category) ||
            ""
          ),
        }));
        setAllCategories(catList);
        setAllSubCategories(subList);
      } catch (e) {
        console.error("[CategoriesSection] Dropdown lists fetch failed:", e.message);
      }
    };
    fetchDropdownData();
  }, [refreshTrigger]);

  // ── Fetch Categories, Sub Categories & Sub Sub Categories from API (POST /view) ───
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setApiError(null);

        // Fetch Main Categories
        const catRes = await axios.post(`${API_BASE}/view`, { page: categoryPage, limit: PAGE_LIMIT });
        const catBaseUrl = catRes.data._baseUrl ?? "";
        const rawCat = catRes.data._data ?? catRes.data.data ?? [];
        const cats = (Array.isArray(rawCat) ? rawCat : []).map((c) => ({
          id: c._id ?? "",
          name: c.name ?? "",
          description: c.description ?? "",
          slug: c.slug ?? "",
          imageUrl: c.image ? catBaseUrl + c.image : "",
          imagePreview: c.image ? catBaseUrl + c.image : "",
          status: c.status === true || c.status === "Active" ? "Active" : "Inactive",
          order: c.order ?? 0,
        }));
        setCategories(cats);
        const catPag = catRes.data._paginate;
        if (catPag) {
          setCategoryTotalPages(catPag.total_page ?? 1);
          setCategoryTotalRecords(catPag.total_records ?? cats.length);
        }

        // Fetch Sub Categories
        try {
          const subRes = await axios.post(`${SUB_CAT_API_BASE}/view`, { page: subPage, limit: PAGE_LIMIT });
          const subBaseUrl = subRes.data._baseUrl ?? "";
          const rawSub = subRes.data._data ?? subRes.data.data ?? [];
          const subCats = (Array.isArray(rawSub) ? rawSub : []).map((sc) => {
            const pId = String(
              (typeof sc.parent_category_id === "object" ? sc.parent_category_id?._id : sc.parent_category_id) ||
              (typeof sc.parentId === "object" ? sc.parentId?._id : sc.parentId) ||
              (typeof sc.category === "object" ? sc.category?._id : sc.category) ||
              ""
            );

            const pName =
              (typeof sc.parent_category_id === "object" ? sc.parent_category_id?.name : null) ||
              (typeof sc.parentId === "object" ? sc.parentId?.name : null) ||
              (typeof sc.category === "object" ? sc.category?.name : null) ||
              "";

            return {
              id: sc._id ?? "",
              name: sc.name ?? "",
              parentId: pId,
              parentCategoryName: pName,
              description: sc.description ?? "",
              slug: sc.slug ?? "",
              imageUrl: sc.image ? subBaseUrl + sc.image : "",
              imagePreview: sc.image ? subBaseUrl + sc.image : "",
              status: sc.status === true ? "Active" : "Inactive",
              order: sc.order ?? 0,
            };
          });
          setSubCategories(subCats);
          const subPag = subRes.data._paginate;
          if (subPag) {
            setSubTotalPages(subPag.total_page ?? 1);
            setSubTotalRecords(subPag.total_records ?? subCats.length);
          }
        } catch (subErr) {
          console.error("[CategoriesSection] SubCategories fetch failed:", subErr.message);
        }

        // Fetch Sub-Sub Categories
        try {
          const subSubRes = await axios.post(`${SUB_SUB_CAT_API_BASE}/view`, { page: subSubPage, limit: PAGE_LIMIT });
          const subSubBaseUrl = subSubRes.data._baseUrl ?? "";
          const rawSubSub = subSubRes.data._data ?? subSubRes.data.data ?? [];
          const subSubCats = (Array.isArray(rawSubSub) ? rawSubSub : []).map((ssc) => {
            const gId = String(
              (typeof ssc.parent_category_id === "object" ? ssc.parent_category_id?._id : ssc.parent_category_id) ||
              (typeof ssc.category_id === "object" ? ssc.category_id?._id : ssc.category_id) ||
              (typeof ssc.category === "object" ? ssc.category?._id : ssc.category) ||
              (typeof ssc.grandParentId === "object" ? ssc.grandParentId?._id : ssc.grandParentId) ||
              ""
            );

            const gName =
              (typeof ssc.parent_category_id === "object" ? ssc.parent_category_id?.name : null) ||
              (typeof ssc.category_id === "object" ? ssc.category_id?.name : null) ||
              (typeof ssc.category === "object" ? ssc.category?.name : null) ||
              "";

            const pId = String(
              (typeof ssc.parent_sub_category_id === "object" ? ssc.parent_sub_category_id?._id : ssc.parent_sub_category_id) ||
              (typeof ssc.sub_category_id === "object" ? ssc.sub_category_id?._id : ssc.sub_category_id) ||
              (typeof ssc.subCategory === "object" ? ssc.subCategory?._id : ssc.subCategory) ||
              (typeof ssc.parentId === "object" ? ssc.parentId?._id : ssc.parentId) ||
              ""
            );

            const pName =
              (typeof ssc.parent_sub_category_id === "object" ? ssc.parent_sub_category_id?.name : null) ||
              (typeof ssc.sub_category_id === "object" ? ssc.sub_category_id?.name : null) ||
              (typeof ssc.subCategory === "object" ? ssc.subCategory?.name : null) ||
              "";

            return {
              id: ssc._id ?? "",
              name: ssc.name ?? "",
              grandParentId: gId,
              grandParentName: gName,
              parentId: pId,
              parentName: pName,
              description: ssc.description ?? "",
              slug: ssc.slug ?? "",
              imageUrl: ssc.image ? subSubBaseUrl + ssc.image : "",
              imagePreview: ssc.image ? subSubBaseUrl + ssc.image : "",
              status: ssc.status === true ? "Active" : "Inactive",
              order: ssc.order ?? 0,
            };
          });
          setSubSubCategories(subSubCats);
          const subSubPag = subSubRes.data._paginate;
          if (subSubPag) {
            setSubSubTotalPages(subSubPag.total_page ?? 1);
            setSubSubTotalRecords(subSubPag.total_records ?? subSubCats.length);
          }
        } catch (subSubErr) {
          console.error("[CategoriesSection] SubSubCategories fetch failed:", subSubErr.message);
        }
      } catch (error) {
        const msg = getApiError(error);
        console.error("[CategoriesSection] Categories fetch failed:", msg);
        setApiError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [refreshTrigger, categoryPage, subPage, subSubPage]);

  // Tab count indicators
  const tabs = [
    { key: "categories", label: "Categories", icon: faFolder, count: categoryTotalRecords || categories.length },
    { key: "subCategories", label: "Sub Categories", icon: faFolderOpen, count: subTotalRecords || subCategories.length },
    { key: "subSubCategories", label: "Sub Sub Categories", icon: faSitemap, count: subSubTotalRecords || subSubCategories.length },
  ];

  // Reset search, filter, and selection on tab change
  const handleTabSwitch = (tabKey) => {
    handleTabChange(tabKey);
    setSearch("");
    setParentCategoryFilter("ALL");
    setSubCategoryFilter("ALL");
    setSelectedIds(new Set());
    setCategoryPage(1);
    setSubPage(1);
    setSubSubPage(1);
  };

  const handleParentCategoryFilterChange = (val) => {
    setParentCategoryFilter(val);
    setSubCategoryFilter("ALL");
  };

  // ── Helper Lookup Maps (use full list when available) ───
  const activeAllCats = allCategories.length > 0 ? allCategories : categories;
  const activeAllSubs = allSubCategories.length > 0 ? allSubCategories : subCategories;
  const categoryMap = Object.fromEntries(activeAllCats.map(c => [c.id, c.name]));
  const subCategoryMap = Object.fromEntries(activeAllSubs.map(sc => [sc.id, sc.name]));

  // Available sub-categories for toolbar filter in Sub-Sub-Categories tab
  const toolbarAvailableSubCategories = parentCategoryFilter === "ALL"
    ? activeAllSubs
    : activeAllSubs.filter(sc => String(sc.parentId) === String(parentCategoryFilter));

  // ── Filtered items per active tab (safe against null/undefined, trimmed search + parent category filter) ───
  const query = search.trim().toLowerCase();

  const filteredCategories = categories.filter(c => {
    if (!query) return true;
    const name = (c.name || "").toLowerCase();
    const desc = (c.description || "").toLowerCase();
    const slug = (c.slug || "").toLowerCase();
    const id = (c.id || "").toLowerCase();
    return name.includes(query) || desc.includes(query) || slug.includes(query) || id.includes(query);
  });

  const filteredSubCategories = subCategories.filter(sc => {
    if (parentCategoryFilter !== "ALL") {
      const filterId = String(parentCategoryFilter);
      const matchesId = String(sc.parentId) === filterId;
      const matchesName = sc.parentCategoryName && categoryMap[filterId] &&
        sc.parentCategoryName.toLowerCase() === categoryMap[filterId].toLowerCase();

      if (!matchesId && !matchesName) {
        return false;
      }
    }
    if (!query) return true;
    const name = (sc.name || "").toLowerCase();
    const id = (sc.id || "").toLowerCase();
    const parentName = (categoryMap[sc.parentId] || sc.parentCategoryName || "").toLowerCase();
    return name.includes(query) || id.includes(query) || parentName.includes(query);
  });

  const filteredSubSubCategories = subSubCategories.filter(ssc => {
    // 1. Parent Category (Grandparent) Filter
    if (parentCategoryFilter !== "ALL") {
      const filterId = String(parentCategoryFilter);
      const matchesGrandParentId = String(ssc.grandParentId) === filterId;
      const matchesGrandParentName = ssc.grandParentName && categoryMap[filterId] &&
        ssc.grandParentName.toLowerCase() === categoryMap[filterId].toLowerCase();

      if (!matchesGrandParentId && !matchesGrandParentName) {
        return false;
      }
    }

    // 2. Sub Category (Parent) Filter
    if (subCategoryFilter !== "ALL") {
      const subFilterId = String(subCategoryFilter);
      const matchesParentId = String(ssc.parentId) === subFilterId;
      const matchesParentName = ssc.parentName && subCategoryMap[subFilterId] &&
        ssc.parentName.toLowerCase() === subCategoryMap[subFilterId].toLowerCase();

      if (!matchesParentId && !matchesParentName) {
        return false;
      }
    }

    // 3. Search Query Filter
    if (!query) return true;
    const name = (ssc.name || "").toLowerCase();
    const id = (ssc.id || "").toLowerCase();
    const grandParentName = (categoryMap[ssc.grandParentId] || ssc.grandParentName || "").toLowerCase();
    const parentName = (subCategoryMap[ssc.parentId] || ssc.parentName || "").toLowerCase();
    return name.includes(query) || id.includes(query) || grandParentName.includes(query) || parentName.includes(query);
  });

  // Current active items list
  const currentFilteredList =
    activeTab === "categories" ? filteredCategories :
      activeTab === "subCategories" ? filteredSubCategories :
        filteredSubSubCategories;

  // ── Selection Logic ───
  const handleSelectRow = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    const allIds = currentFilteredList.map(i => i.id);
    const allSelected = allIds.length > 0 && allIds.every(id => selectedIds.has(id));
    setSelectedIds(allSelected ? new Set() : new Set(allIds));
  };

  // ── Toggle Status (Single / Bulk) ───
  const handleBulkChangeStatus = async () => {
    const endpoint = activeTab === "categories"
      ? API_BASE
      : activeTab === "subCategories"
      ? SUB_CAT_API_BASE
      : SUB_SUB_CAT_API_BASE;
    try {
      const res = await axios.put(`${endpoint}/changeStatus`, { ids: Array.from(selectedIds) });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setSelectedIds(new Set());
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  const handleRowChangeStatus = async (item) => {
    const endpoint = activeTab === "categories"
      ? API_BASE
      : activeTab === "subCategories"
      ? SUB_CAT_API_BASE
      : SUB_SUB_CAT_API_BASE;
    try {
      const res = await axios.put(`${endpoint}/changeStatus`, { ids: [item.id] });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, "Status updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  // ── Save Handlers ───
  const handleSaveMainCategory = async (form) => {
    setModalErrors({});
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description || "");
    fd.append("status", form.status === "Active");
    fd.append("order", form.order);
    if (form.image) fd.append("image", form.image);

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${API_BASE}/create`, fd, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.put(`${API_BASE}/update/${form.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "create" ? "Category created successfully" : "Category updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(error), "error");
    }
  };

  const handleSaveSubCategory = async (form) => {
    setModalErrors({});
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("parent_category_id", form.parentId);
    fd.append("parentId", form.parentId);
    fd.append("parentCategoryId", form.parentId);
    fd.append("category", form.parentId);
    fd.append("description", form.description || "");
    fd.append("status", form.status === "Active");
    fd.append("order", form.order);
    if (form.image) fd.append("image", form.image);

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${SUB_CAT_API_BASE}/create`, fd, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.put(`${SUB_CAT_API_BASE}/update/${form.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "create" ? "Sub category created successfully" : "Sub category updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(error), "error");
    }
  };

  const handleSaveSubSubCategory = async (form) => {
    setModalErrors({});
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("parent_category_id", form.grandParentId);
    fd.append("category_id", form.grandParentId);
    fd.append("parent_sub_category_id", form.parentId);
    fd.append("sub_category_id", form.parentId);
    fd.append("parentId", form.parentId);
    fd.append("grandParentId", form.grandParentId);
    if (form.description) fd.append("description", form.description);
    fd.append("status", form.status === "Active");
    fd.append("order", form.order);
    if (form.image) fd.append("image", form.image);

    try {
      const res = modal.mode === "create"
        ? await axios.post(`${SUB_SUB_CAT_API_BASE}/create`, fd, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.put(`${SUB_SUB_CAT_API_BASE}/update/${form.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res);
        if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
        else showToast(getApiError(res), "error");
        return;
      }
      showToast(getApiSuccess(res, modal.mode === "create" ? "Sub-sub category created successfully" : "Sub-sub category updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(error), "error");
    }
  };

  // ── Delete Confirm ───
  const confirmDelete = async () => {
    const deleteIds = pendingDelete.ids;
    const isBulk = deleteIds.length > 1;
    const endpoint = activeTab === "categories"
      ? API_BASE
      : activeTab === "subCategories"
      ? SUB_CAT_API_BASE
      : SUB_SUB_CAT_API_BASE;

    try {
      const res = await axios.delete(`${endpoint}/delete`, { data: { ids: deleteIds } });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setPendingDelete(null);
        if (isBulk) {
          setSelectedIds(new Set());
          setRefreshTrigger(prev => prev + 1);
        }
        return;
      }
      showToast(getApiSuccess(res, "Deleted successfully"), "success");
      setSelectedIds(new Set());
      setPendingDelete(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      showToast(getApiError(error), "error");
      setPendingDelete(null);
      if (isBulk) {
        setSelectedIds(new Set());
        setRefreshTrigger(prev => prev + 1);
      }
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* ── Sub-Tab Hierarchy Switcher ─── */}
      <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-2 flex-wrap">
        <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl border border-gray-200/60">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleTabSwitch(tab.key)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${isActive
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-200/50"
                  }`}
              >
                <FontAwesomeIcon icon={tab.icon} className={`text-xs ${isActive ? "text-indigo-600" : "text-gray-400"}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive ? "bg-indigo-50 text-indigo-600 font-bold" : "bg-gray-200 text-gray-600"
                    }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Context Hint */}
        <div className="text-[11px] text-gray-400 hidden sm:flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
          {activeTab === "categories" && "Main categories (Level 1 - API connected)"}
          {activeTab === "subCategories" && "Sub categories linked to Parent (Level 2)"}
          {activeTab === "subSubCategories" && "Nested sub-sub categories (Level 3 - Grandparent + Parent)"}
        </div>
      </div>

      {/* Error banner */}
      {apiError && activeTab === "categories" && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-600">
          Could not load categories from API — check your backend. ({apiError})
        </div>
      )}

      {/* ── Toolbar ─── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 flex-1 min-w-[280px] max-w-xl">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <Input
              placeholder={`Search in ${activeTab === "categories" ? "categories" : activeTab === "subCategories" ? "sub-categories" : "sub-sub-categories"}…`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCategoryPage(1);
                setSubPage(1);
                setSubSubPage(1);
              }}
              className="pl-8 h-8 text-xs bg-white"
            />
          </div>

          {/* Parent Category Filter Dropdown (Sub Categories Tab) */}
          {activeTab === "subCategories" && (
            <div className="w-52 shrink-0">
              <Select value={parentCategoryFilter} onValueChange={setParentCategoryFilter}>
                <SelectTrigger className="h-8 text-xs bg-white border-gray-200 shadow-xs focus:ring-1 focus:ring-indigo-500">
                  <span className="truncate text-xs font-medium text-gray-700">
                    {parentCategoryFilter === "ALL"
                      ? "📁 All Parent Categories"
                      : `📁 ${categoryMap[parentCategoryFilter] || parentCategoryFilter}`}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL" className="text-xs font-semibold text-gray-700">
                    📁 All Parent Categories
                  </SelectItem>
                  {activeAllCats.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id} className="text-xs">
                      📁 {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Parent & Sub Category Filters (Sub Sub Categories Tab) */}
          {activeTab === "subSubCategories" && (
            <>
              {/* 1. Main/Parent Category Filter */}
              <div className="w-48 shrink-0">
                <Select value={parentCategoryFilter} onValueChange={handleParentCategoryFilterChange}>
                  <SelectTrigger className="h-8 text-xs bg-white border-gray-200 shadow-xs focus:ring-1 focus:ring-indigo-500">
                    <span className="truncate text-xs font-medium text-gray-700">
                      {parentCategoryFilter === "ALL"
                        ? "📁 All Parent Categories"
                        : `📁 ${categoryMap[parentCategoryFilter] || parentCategoryFilter}`}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL" className="text-xs font-semibold text-gray-700">
                      📁 All Parent Categories
                    </SelectItem>
                    {activeAllCats.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id} className="text-xs">
                        📁 {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 2. Sub Category Filter (Cascading) */}
              <div className="w-48 shrink-0">
                <Select value={subCategoryFilter} onValueChange={setSubCategoryFilter}>
                  <SelectTrigger className="h-8 text-xs bg-white border-gray-200 shadow-xs focus:ring-1 focus:ring-indigo-500">
                    <span className="truncate text-xs font-medium text-gray-700">
                      {subCategoryFilter === "ALL"
                        ? "📂 All Sub Categories"
                        : `📂 ${subCategoryMap[subCategoryFilter] || subCategoryFilter}`}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL" className="text-xs font-semibold text-gray-700">
                      📂 All Sub Categories
                    </SelectItem>
                    {toolbarAvailableSubCategories.map((sc) => (
                      <SelectItem key={sc.id} value={sc.id} className="text-xs">
                        📂 {sc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Active Filter Clear Chip */}
          {(parentCategoryFilter !== "ALL" || subCategoryFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setParentCategoryFilter("ALL");
                setSubCategoryFilter("ALL");
              }}
              className="h-8 px-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition-colors inline-flex items-center gap-1.5 shrink-0 border border-indigo-100 cursor-pointer"
              title="Clear Category Filters"
            >
              <span>Filtered</span>
              <span className="text-indigo-400 font-bold hover:text-indigo-800 text-xs">✕</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 select-none">{selectedIds.size} selected</span>
          <button
            disabled={selectedIds.size === 0}
            onClick={handleBulkChangeStatus}
            className="h-8 px-3 rounded-md border border-gray-200 bg-white text-xs font-medium text-gray-600 hover:border-indigo-300 hover:text-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Status
          </button>
          <button
            disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected item(s)` })}
            className="h-8 px-3 rounded-md border border-red-200 bg-red-50 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Delete
          </button>
          <Button
            size="sm"
            onClick={() => setModal({
              type: activeTab === "categories" ? "main" : activeTab === "subCategories" ? "sub" : "subSub",
              mode: "create",
            })}
            className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5 shadow-xs"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            {activeTab === "categories" && "Add Category"}
            {activeTab === "subCategories" && "Add Sub Category"}
            {activeTab === "subSubCategories" && "Add Sub Sub Category"}
          </Button>
        </div>
      </div>

      {/* ── Table View ─── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-auto flex-1 min-h-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/60">
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={currentFilteredList.length > 0 && currentFilteredList.every(i => selectedIds.has(i.id))}
                  onChange={handleSelectAll}
                  className="w-3.5 h-3.5 rounded border-gray-300 accent-indigo-600 cursor-pointer"
                />
              </th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">S.No</th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">ID</th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">Preview</th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                {activeTab === "categories" ? "Category Name" : activeTab === "subCategories" ? "Sub Category Name" : "Sub Sub Category"}
              </th>

              {/* Hierarchy Columns */}
              {activeTab === "subCategories" && (
                <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                  Parent Category
                </th>
              )}

              {activeTab === "subSubCategories" && (
                <>
                  <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Parent Category
                  </th>
                  <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Main Category
                  </th>
                </>
              )}

              <th className="text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">Order</th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">Status</th>
              <th className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3 whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-12 text-xs text-gray-400 animate-pulse">
                  Loading {activeTab === "categories" ? "categories" : activeTab === "subCategories" ? "sub categories" : "sub-sub categories"}…
                </td>
              </tr>
            ) : currentFilteredList.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-12 text-sm text-gray-400">
                  {(parentCategoryFilter !== "ALL" || subCategoryFilter !== "ALL") ? (
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-xs text-gray-500 font-medium">No records found for the selected category filter.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setParentCategoryFilter("ALL");
                          setSubCategoryFilter("ALL");
                        }}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold underline underline-offset-2 cursor-pointer"
                      >
                        Show all items
                      </button>
                    </div>
                  ) : (
                    "No records found in this section."
                  )}
                </td>
              </tr>
            ) : (
              currentFilteredList.map((item, index) => {
                const subCatName = subCategoryMap[item.parentId] || "—";

                return (
                  <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(item.id)}
                        onChange={() => handleSelectRow(item.id)}
                        className="w-3.5 h-3.5 rounded border-gray-300 accent-indigo-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 text-center">{index + 1}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{item.id}</td>
                    <td className="px-4 py-3">
                      <TableThumb src={item.imageUrl || item.imagePreview} alt={item.name} />
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-gray-800">
                      {item.name}
                    </td>

                    {/* Sub Category: Parent Column */}
                    {activeTab === "subCategories" && (
                      <td className="px-4 py-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-50/70 border border-indigo-100 text-indigo-700 font-medium">
                          📁 {item.parentCategoryName || categoryMap[item.parentId] || "—"}
                        </span>
                      </td>
                    )}

                    {/* Sub Sub Category: Parent + Grandparent Columns */}
                    {activeTab === "subSubCategories" && (
                      <>
                        <td className="px-4 py-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-purple-50 border border-purple-100 text-purple-700 font-medium">
                            📂 {item.parentName || subCategoryMap[item.parentId] || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-medium">
                            📁 {item.grandParentName || categoryMap[item.grandParentId] || "—"}
                          </span>
                        </td>
                      </>
                    )}

                    <td className="px-4 py-3 text-xs text-gray-600 text-center font-mono">{item.order}</td>
                    <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setModal({
                            type: activeTab === "categories" ? "main" : activeTab === "subCategories" ? "sub" : "subSub",
                            mode: "view",
                            item,
                          })}
                          title="View"
                          className="w-7 h-7 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors"
                        >
                          <FontAwesomeIcon icon={faEye} className="text-xs" />
                        </button>
                        <button
                          onClick={() => setModal({
                            type: activeTab === "categories" ? "main" : activeTab === "subCategories" ? "sub" : "subSub",
                            mode: "edit",
                            item,
                          })}
                          title="Edit"
                          className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors"
                        >
                          <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                        </button>
                        <button
                          onClick={() => handleRowChangeStatus(item)}
                          title={item.status === "Active" ? "Set Inactive" : "Set Active"}
                          className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${item.status === "Active"
                              ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                            }`}
                        >
                          <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                        </button>
                        <button
                          onClick={() => setPendingDelete({ ids: [item.id], label: item.name })}
                          title="Delete"
                          className="w-7 h-7 rounded-md bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
                        >
                          <FontAwesomeIcon icon={faTrash} className="text-xs" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {activeTab === "categories" && (
        <CatalogPagination
          page={categoryPage}
          totalPages={categoryTotalPages}
          totalRecords={categoryTotalRecords}
          limit={PAGE_LIMIT}
          onPageChange={setCategoryPage}
        />
      )}
      {activeTab === "subCategories" && (
        <CatalogPagination
          page={subPage}
          totalPages={subTotalPages}
          totalRecords={subTotalRecords}
          limit={PAGE_LIMIT}
          onPageChange={setSubPage}
        />
      )}
      {activeTab === "subSubCategories" && (
        <CatalogPagination
          page={subSubPage}
          totalPages={subSubTotalPages}
          totalRecords={subSubTotalRecords}
          limit={PAGE_LIMIT}
          onPageChange={setSubSubPage}
        />
      )}

      {/* ── Modals for Main, Sub, and Sub Sub Categories ─── */}
      {modal?.type === "main" && (
        <MainCategoryModal
          mode={modal.mode}
          item={modal.item}
          serverErrors={modalErrors}
          onInvalidImage={(msg) => showToast(msg, "error")}
          onSave={handleSaveMainCategory}
          onClose={() => { setModal(null); setModalErrors({}); }}
        />
      )}

      {modal?.type === "sub" && (
        <SubCategoryModal
          mode={modal.mode}
          item={modal.item}
          categories={activeAllCats}
          serverErrors={modalErrors}
          onInvalidImage={(msg) => showToast(msg, "error")}
          onSave={handleSaveSubCategory}
          onClose={() => { setModal(null); setModalErrors({}); }}
        />
      )}

      {modal?.type === "subSub" && (
        <SubSubCategoryModal
          mode={modal.mode}
          item={modal.item}
          categories={activeAllCats}
          subCategories={activeAllSubs}
          serverErrors={modalErrors}
          onInvalidImage={(msg) => showToast(msg, "error")}
          onSave={handleSaveSubSubCategory}
          onClose={() => { setModal(null); setModalErrors({}); }}
        />
      )}

      {/* Delete Confirmation */}
      {pendingDelete && (
        <CatalogDeleteConfirm
          itemName={pendingDelete.label}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
