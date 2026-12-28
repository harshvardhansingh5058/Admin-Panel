'use client'
import { resolveImageUrl } from '@/lib/imageUrl';

import { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare, faTrash, faEye, faPlus, faMagnifyingGlass,
  faImage, faCloudArrowUp, faArrowRotateRight, faTrashCan,
  faTag, faLayerGroup, faDollarSign, faAlignLeft, faSlidersH,
  faChevronRight, faBoxOpen, faSpinner, faToggleOn,
  faStar, faFire, faBolt, faPercent,
} from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CatalogDeleteConfirm from "./shared/CatalogDeleteConfirm";
import CatalogPagination from "./shared/CatalogPagination";
import AdminToast from "../shared/AdminToast";
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess, validateImageFile, IMAGE_VALIDATION_ERROR } from "@/lib/apiError";

// ─── API Base ─────────────────────────────────────────────────────────────────
const API_BASE = process.env.NEXT_PUBLIC_PRODUCT_API_BASE || "http://localhost:8000/api/admin/products";

// ─── Constants ────────────────────────────────────────────────────────────────
const TABS = [
  { id: "basic", label: "Basic Info", icon: faTag },
  { id: "categories", label: "Categories", icon: faLayerGroup },
  { id: "pricing", label: "Pricing & Stock", icon: faDollarSign },
  { id: "descriptions", label: "Descriptions", icon: faAlignLeft },
  { id: "settings", label: "Settings", icon: faSlidersH },
];

const emptyForm = {
  name: "", image: null, imagePreview: "", images: [], imagePreviews: [],
  parent_category_id: "", parent_category_name: "",
  sub_category_id: "", sub_category_name: "",
  sub_sub_category_id: "", sub_sub_category_name: "",
  brand_id: "", brand_name: "",
  colour_ids: [],
  material_id: "", material_name: "",
  actual_price: "", sale_price: "", code: "", dimension: "",
  estimated_delivery_days: "", short_description: "", long_description: "",
  description: "", slug: "", sku: "", stock: 0, sizes: [],
  is_featured: false, is_new_arrivals: false, is_on_sale: false, is_best_selling: false,
  status: "Active", order: 0,
};

// ─── Small UI primitives ──────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const isActive = status === "Active";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${isActive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25" : "bg-surface-muted text-text-muted border-border"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-text-muted"}`} />
      {status}
    </span>
  );
}

function FlagBadge({ icon, label, active }) {
  return active ? (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-primary border border-emerald-500/20">
      <FontAwesomeIcon icon={icon} className="text-[9px]" />{label}
    </span>
  ) : null;
}

function ProductThumb({ src, name }) {
  if (!src) return (
    <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center border border-border">
      <FontAwesomeIcon icon={faImage} className="text-text-muted text-sm" />
    </div>
  );
  return <img src={src} alt={name} className="w-10 h-10 rounded-lg object-cover border border-border bg-surface-muted" />;
}

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none ${checked ? "bg-primary" : "bg-surface-muted border border-border"} ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? "translate-x-[18px]" : "translate-x-[2px]"}`} />
    </button>
  );
}

// ─── Main Image Uploader ──────────────────────────────────────────────────────
function MainImageUploader({ label, preview, isView, error, onChange, onRemove, heightClass = "h-40 min-h-[150px] max-h-[170px]" }) {
  const ref = useRef(null);
  return (
    <div className="flex flex-col">
      {label && (
        <label className="text-xs font-semibold text-text-secondary mb-1.5 block tracking-tight">{label}</label>
      )}
      <div className={`w-full ${heightClass} rounded-2xl border-2 transition-all duration-200 overflow-hidden flex flex-col items-center justify-center ${isView
          ? "border-border bg-surface-muted/60"
          : preview
            ? "border-border bg-surface-muted/40"
            : "border-dashed border-emerald-500/35 bg-emerald-500/5 hover:border-primary hover:bg-emerald-500/10 cursor-pointer"
        }`}>
        {preview ? (
          <div className="relative group w-full h-full flex items-center justify-center p-2 bg-surface-muted/70">
            <img src={preview} alt="Product" className="max-h-[145px] w-auto max-w-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-105 drop-shadow-sm" />
            {!isView && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 rounded-2xl p-4">
                <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1.5 bg-surface text-text-primary text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-surface-muted shadow-md transition-transform active:scale-95 cursor-pointer border border-border">
                  <FontAwesomeIcon icon={faArrowRotateRight} className="text-[10px] text-text-secondary" /> Change
                </button>
                <button type="button" onClick={onRemove} className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-red-700 shadow-md transition-transform active:scale-95 cursor-pointer">
                  <FontAwesomeIcon icon={faTrashCan} className="text-[10px]" /> Remove
                </button>
              </div>
            )}
          </div>
        ) : (
          <div onClick={() => !isView && ref.current?.click()} className={`w-full h-full flex flex-col items-center justify-center gap-1.5 p-3 text-center ${!isView ? "cursor-pointer" : ""}`}>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-primary flex items-center justify-center text-base shadow-sm transition-transform duration-200">
              <FontAwesomeIcon icon={isView ? faImage : faCloudArrowUp} />
            </div>
            <div>
              <p className="text-xs font-semibold text-text-primary">{!isView ? "Click to upload image" : "No image uploaded"}</p>
              {!isView && <p className="text-[10px] text-text-muted mt-0.5 font-normal">PNG, JPG, WEBP up to 5MB</p>}
            </div>
          </div>
        )}
      </div>
      {!isView && <input ref={ref} type="file" accept="image/*" className="hidden" onChange={onChange} />}
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// ─── Sortable Image Item ──────────────────────────────────────────────────────
function SortableImage({ id, src, index, isView, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : "auto",
    touchAction: "none",
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group w-[66px] h-[66px] shrink-0 rounded-xl overflow-hidden border bg-surface-muted shadow-sm select-none ${
        isDragging ? "ring-2 ring-primary border-primary scale-105" : "border-border"
      }`}
    >
      {/* Drag handle overlay */}
      {!isView && (
        <div
          {...attributes}
          {...listeners}
          className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        />
      )}
      <img src={src} alt={`img-${index}`} className="w-full h-full object-cover pointer-events-none" />
      {/* Order badge */}
      <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-black/60 text-white text-[9px] font-bold flex items-center justify-center pointer-events-none">
        {index + 1}
      </span>
      {/* Remove button — shows on hover, above drag handler */}
      {!isView && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onRemove(index); }}
          className="absolute top-1 right-1 z-20 w-5 h-5 rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all shadow-md hover:bg-red-700 hover:scale-110"
          title="Remove"
        >
          <FontAwesomeIcon icon={faTrashCan} className="text-[8px]" />
        </button>
      )}
    </div>
  );
}

// ─── Multi Image Uploader (Drag-to-Reorder) ───────────────────────────────────
function MultiImageUploader({ previews, isView, error, onChange, onRemove, onReorder }) {
  const ref = useRef(null);
  // Stable IDs for dnd-kit — index-based but stable during a session
  const [ids, setIds] = useState(() => previews.map((_, i) => `img-${i}-${Date.now()}${i}`));

  // Sync ids when previews length changes (new image added or removed)
  useEffect(() => {
    setIds(prev => {
      if (prev.length === previews.length) return prev;
      if (previews.length > prev.length) {
        // Images added — append new ids
        const extra = previews.slice(prev.length).map((_, i) => `img-${prev.length + i}-${Date.now()}${i}`);
        return [...prev, ...extra];
      }
      // Images removed — trim to match
      return prev.slice(0, previews.length);
    });
  }, [previews.length]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback(({ active, over }) => {
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(active.id);
    const newIndex = ids.indexOf(over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    setIds(prev => arrayMove(prev, oldIndex, newIndex));
    onReorder(oldIndex, newIndex);
  }, [ids, onReorder]);

  const handleChange = (e) => {
    const files = Array.from(e.target.files);
    onChange(files);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-text-secondary tracking-tight">Additional Images</label>
        {!isView && previews.length > 1 && (
          <span className="text-[10px] text-text-muted flex items-center gap-1">
            <span>⠿</span> Drag to reorder
          </span>
        )}
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={ids} strategy={rectSortingStrategy}>
          <div className="max-h-[148px] overflow-y-auto pr-1 flex flex-wrap gap-2 [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-text-muted">
            {previews.map((src, i) => (
              <SortableImage
                key={ids[i] ?? i}
                id={ids[i] ?? `fallback-${i}`}
                src={src}
                index={i}
                isView={isView}
                onRemove={onRemove}
              />
            ))}
            {!isView && (
              <button
                type="button"
                onClick={() => ref.current?.click()}
                className="w-[66px] h-[66px] shrink-0 rounded-xl border-2 border-dashed border-border hover:border-primary text-text-muted hover:text-primary flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer bg-surface-muted/40"
              >
                <FontAwesomeIcon icon={faPlus} className="text-xs" />
                <span className="text-[9px]">Add</span>
              </button>
            )}
          </div>
        </SortableContext>
      </DndContext>
      {!isView && <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={handleChange} />}
      {error && <p className="text-[11px] text-danger mt-1">{error}</p>}
    </div>
  );
}

// ─── Product Modal ────────────────────────────────────────────────────────────
function ProductModal({ mode, item, serverErrors, onInvalidImage, onSave, onClose }) {
  const isView = mode === "view";
  const [activeTab, setActiveTab] = useState("basic");
  const [form, setForm] = useState(() => {
    if (!item) return { ...emptyForm };
    return {
      ...emptyForm,
      ...item,
      colour_ids: Array.isArray(item.colour_ids)
        ? item.colour_ids.map(c => (typeof c === "object" ? String(c.id ?? c._id ?? "") : String(c)))
        : [],
      stock: item.stock !== undefined && item.stock !== null ? Number(item.stock) : 0,
      sku: item.sku ?? "",
      sizes: Array.isArray(item.sizes) ? item.sizes : [],
    };
  });
  const [errors, setErrors] = useState({});
  // For edit mode: initialize directly from item.imagePreviews (no useEffect delay)
  const [imagePreviews, setImagePreviews] = useState(
    () => (mode === "edit" && Array.isArray(item?.imagePreviews)) ? item.imagePreviews : []
  );
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...serverErrors }));
      if (serverErrors.name || serverErrors.code || serverErrors.brand_id || serverErrors.material_id || serverErrors.colour_ids) {
        setActiveTab("basic");
      } else if (serverErrors.parent_category_id || serverErrors.sub_category_id || serverErrors.sub_sub_category_id) {
        setActiveTab("categories");
      } else if (serverErrors.actual_price || serverErrors.sale_price || serverErrors.stock || serverErrors.sku) {
        setActiveTab("pricing");
      } else if (serverErrors.short_description || serverErrors.description || serverErrors.long_description) {
        setActiveTab("descriptions");
      }
    }
  }, [serverErrors]);

  // Dropdown options fetched from API
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subSubCategories, setSubSubCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [colours, setColours] = useState([]);

  // Fetch all dropdown data
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [catRes, subCatRes, subSubCatRes, brandRes, matRes, colRes] = await Promise.all([
          axios.post(`${API_BASE}/viewParentCategory`),
          axios.post(`${API_BASE}/viewSubCategory`),
          axios.post(`${API_BASE}/viewSubSubCategory`),
          axios.post(`${API_BASE}/viewBrand`),
          axios.post(`${API_BASE}/viewMaterial`),
          axios.post(`${API_BASE}/viewColour`),
        ]);
        setCategories((catRes.data._data ?? catRes.data.data ?? []).map(c => ({
          id: String(c._id ?? c.id ?? ""),
          name: c.name ?? c.title ?? c.category_name ?? c.parent_category_name ?? "",
        })));
        // Sub-categories: backend may store parent ref under many different field names
        setSubCategories((subCatRes.data._data ?? subCatRes.data.data ?? []).map(c => ({
          id: String(c._id ?? c.id ?? ""),
          name: c.name ?? c.title ?? c.sub_category_name ?? "",
          parentId: String(
            c.parent_category_id?._id ?? c.parent_category_id ??
            c.category_id?._id ?? c.category_id ??
            c.parentCategory?._id ?? c.parentCategory ??
            c.parentId ?? ""
          ),
        })));
        // Sub-sub-categories: backend may store sub-parent ref under many different field names
        setSubSubCategories((subSubCatRes.data._data ?? subSubCatRes.data.data ?? []).map(c => ({
          id: String(c._id ?? c.id ?? ""),
          name: c.name ?? c.title ?? c.sub_sub_category_name ?? "",
          parentId: String(
            c.parent_sub_category_id?._id ?? c.parent_sub_category_id ??
            c.sub_category_id?._id ?? c.sub_category_id ??
            c.subCategory?._id ?? c.subCategory ??
            c.parentId ?? ""
          ),
        })));
        setBrands((brandRes.data._data ?? brandRes.data.data ?? []).map(b => ({ id: String(b._id ?? b.id ?? ""), name: b.name ?? b.title ?? "" })));
        setMaterials((matRes.data._data ?? matRes.data.data ?? []).map(m => ({ id: String(m._id ?? m.id ?? ""), name: m.title ?? m.name ?? "" })));
        setColours((colRes.data._data ?? colRes.data.data ?? []).map(c => ({ id: String(c._id ?? c.id ?? ""), name: c.name ?? "", hex: c.code ?? c.hex ?? "#000000" })));
      } catch (err) {
        console.error("[ProductModal] Dropdown fetch failed:", err.message);
      }
    };
    fetchDropdowns();
  }, []);

  // View/Edit mode: fetch fresh details from API
  useEffect(() => {
    if ((isView || mode === "edit") && item?.id) {
      const fetchDetail = async () => {
        try {
          if (isView) setViewLoading(true);
          const res = await axios.post(`${API_BASE}/details/${item.id}`);
          const d = res.data._data ?? res.data.data ?? res.data;
          const baseUrl = res.data._baseUrl ?? "";
          if (d) {
            setForm(prev => ({
              ...prev,
              id: d._id ?? d.id ?? item.id,
              name: d.name ?? prev.name,
              slug: d.slug ?? prev.slug,
              code: d.code ?? prev.code,
              dimension: d.dimension ?? prev.dimension,
              estimated_delivery_days: d.estimated_delivery_days ?? prev.estimated_delivery_days,
              short_description: d.short_description ?? prev.short_description,
              description: d.description ?? prev.description,
              long_description: d.long_description ?? prev.long_description,
              actual_price: d.actual_price ?? prev.actual_price,
              sale_price: d.sale_price ?? prev.sale_price,
              order: d.order ?? prev.order,
              sku: d.sku ?? d.product_sku ?? prev.sku ?? "",
              stock: d.stock !== undefined && d.stock !== null ? Number(d.stock) : (d.quantity !== undefined && d.quantity !== null ? Number(d.quantity) : (prev.stock ?? 0)),
              sizes: Array.isArray(d.sizes) ? d.sizes : prev.sizes,
              parent_category_id: String(d.parent_category_id?._id ?? d.parent_category_id ?? prev.parent_category_id),
              parent_category_name: typeof d.parent_category_id === "object" ? (d.parent_category_id?.name ?? d.parent_category_id?.title ?? "") : (d.parent_category_name ?? prev.parent_category_name),
              sub_category_id: String(d.sub_category_id?._id ?? d.sub_category_id ?? prev.sub_category_id),
              sub_category_name: typeof d.sub_category_id === "object" ? (d.sub_category_id?.name ?? d.sub_category_id?.title ?? "") : (d.sub_category_name ?? prev.sub_category_name),
              sub_sub_category_id: String(d.sub_sub_category_id?._id ?? d.sub_sub_category_id ?? prev.sub_sub_category_id),
              sub_sub_category_name: typeof d.sub_sub_category_id === "object" ? (d.sub_sub_category_id?.name ?? d.sub_sub_category_id?.title ?? "") : (d.sub_sub_category_name ?? prev.sub_sub_category_name),
              brand_id: String(d.brand_id?._id ?? d.brand_id ?? prev.brand_id),
              brand_name: typeof d.brand_id === "object" ? (d.brand_id?.name ?? d.brand_id?.title ?? "") : (d.brand_name ?? prev.brand_name),
              colour_ids: (() => {
                if (Array.isArray(d.colour_ids) && d.colour_ids.length > 0)
                  return d.colour_ids.map(c => String(c._id ?? c.id ?? c));
                if (d.colour_id)
                  return [String(d.colour_id?._id ?? d.colour_id)];
                return prev.colour_ids;
              })(),
              material_id: String(d.material_id?._id ?? d.material_id ?? prev.material_id),
              material_name: typeof d.material_id === "object" ? (d.material_id?.name ?? d.material_id?.title ?? "") : (d.material_name ?? prev.material_name),
              is_featured: d.is_featured ?? prev.is_featured,
              is_new_arrivals: d.is_new_arrivals ?? prev.is_new_arrivals,
              is_on_sale: d.is_on_sale ?? prev.is_on_sale,
              is_best_selling: d.is_best_selling ?? prev.is_best_selling,
              status: d.status === true ? "Active" : d.status === false ? "Inactive" : (d.status ?? prev.status),
              imagePreview: d.image ? (baseUrl ? resolveImageUrl(baseUrl, d.image) : d.image) : prev.imagePreview,
            }));
            if (Array.isArray(d.images) && d.images.length > 0) {
              setImagePreviews(d.images.map(img => baseUrl ? resolveImageUrl(baseUrl, img) : img));
            }
          }
        } catch (err) {
          console.error("[ProductModal] Detail fetch failed:", err.message);
        } finally {
          if (isView) setViewLoading(false);
        }
      };
      fetchDetail();
    } else if (mode === "edit" && item) {
      if (item.imagePreviews?.length) setImagePreviews(item.imagePreviews);
    }
  }, [isView, mode, item?.id]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  // Cascading category logic
  const filteredSubs = subCategories.filter(s => s.parentId === form.parent_category_id);
  const filteredSubSubs = subSubCategories.filter(s => s.parentId === form.sub_category_id);
  const handleParentCat = (v) => {
    const selected = categories.find(c => c.id === v);
    setForm(prev => ({
      ...prev,
      parent_category_id: v,
      parent_category_name: selected?.name ?? "",
      sub_category_id: "",
      sub_category_name: "",
      sub_sub_category_id: "",
      sub_sub_category_name: "",
    }));
  };
  const handleSubCat = (v) => {
    const selected = subCategories.find(s => s.id === v);
    setForm(prev => ({
      ...prev,
      sub_category_id: v,
      sub_category_name: selected?.name ?? "",
      sub_sub_category_id: "",
      sub_sub_category_name: "",
    }));
  };

  // Track blob URL -> File mappings for reordering
  const fileMapRef = useRef(new Map());

  // Image handlers
  const handleMainImage = (e) => {
    const file = e.target.files[0];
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

  const handleAddExtras = (files) => {
    const validFiles = [];
    let hasInvalid = false;
    files.forEach(f => {
      const check = validateImageFile(f);
      if (check.valid) validFiles.push(f);
      else hasInvalid = true;
    });
    if (hasInvalid) {
      setErrors(prev => ({ ...prev, images: IMAGE_VALIDATION_ERROR }));
      onInvalidImage?.(IMAGE_VALIDATION_ERROR);
    } else {
      setErrors(prev => ({ ...prev, images: "" }));
    }
    if (validFiles.length === 0) return;
    const newPreviews = validFiles.map(f => {
      const url = URL.createObjectURL(f);
      fileMapRef.current.set(url, f);
      return url;
    });
    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const handleRemoveExtra = (i) => {
    const targetUrl = imagePreviews[i];
    if (targetUrl && fileMapRef.current.has(targetUrl)) {
      fileMapRef.current.delete(targetUrl);
    }
    setImagePreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleReorderExtras = (oldIndex, newIndex) => {
    setImagePreviews(prev => arrayMove(prev, oldIndex, newIndex));
  };

  // Auto-slug
  useEffect(() => {
    if (!isView && form.name) {
      const slug = form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      setForm(prev => ({ ...prev, slug }));
    }
  }, [form.name]);

  // Validation
  const validate = () => {
    const e = {};
    if (!form.name?.trim()) e.name = "Product name is required";
    if (!form.parent_category_id) e.parent_category_id = "Parent category is required";
    if (!form.sub_category_id) e.sub_category_id = "Sub category is required";
    if (!form.sub_sub_category_id) e.sub_sub_category_id = "Sub-sub category is required";
    if (form.actual_price === "" || form.actual_price === undefined) e.actual_price = "Actual price is required";
    if (!form.colour_ids || form.colour_ids.length === 0) e.colour_ids = "At least one colour is required";
    if (form.stock === "" || form.stock === undefined || isNaN(Number(form.stock)) || Number(form.stock) < 0) e.stock = "Stock must be a number ≥ 0";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      if (e.name || e.colour_ids) setActiveTab("basic");
      else if (e.parent_category_id || e.sub_category_id || e.sub_sub_category_id) setActiveTab("categories");
      else if (e.actual_price || e.stock) setActiveTab("pricing");
      return;
    }
    // Existing server URLs vs new Files in current reordered sequence
    const existingImages = imagePreviews.filter(p => !p.startsWith("blob:"));
    const newFiles = imagePreviews
      .filter(p => p.startsWith("blob:") && fileMapRef.current.has(p))
      .map(p => fileMapRef.current.get(p));

    onSave({ ...form, images: newFiles, imagePreviews, existingImages });
  };

  const title = mode === "create" ? "Add Product" : mode === "edit" ? "Edit Product" : "View Product";
  const lookup = (arr, id, fallback = "") => {
    if (!id && !fallback) return "—";
    const found = arr.find(x => x.id === id);
    if (found?.name) return found.name;
    if (fallback) return fallback;
    return "—";
  };

  // Tab error dot helper
  const tabHasError = (tabId) => {
    if (tabId === "basic") return !!(errors.name || errors.colour_ids);
    if (tabId === "categories") return !!(errors.parent_category_id || errors.sub_category_id || errors.sub_sub_category_id);
    if (tabId === "pricing") return !!(errors.actual_price || errors.stock);
    return false;
  };

  // ── Sizes tag-input helpers ───────────────────────────────────────────────────
  const [sizeInput, setSizeInput] = useState("");
  const handleSizeKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const val = sizeInput.trim();
      if (val && !form.sizes.includes(val)) {
        set("sizes", [...form.sizes, val]);
      }
      setSizeInput("");
    }
  };
  const removeSize = (s) => set("sizes", form.sizes.filter(x => x !== s));

  // ── Colour multi-select helpers ───────────────────────────────────────────────
  const toggleColour = (id) => {
    const next = form.colour_ids.includes(id)
      ? form.colour_ids.filter(x => x !== id)
      : [...form.colour_ids, id];
    set("colour_ids", next);
  };

  // ── Tab Content ───────────────────────────────────────────────────────────────
  const renderTab = () => {
    switch (activeTab) {

      // ── BASIC INFO ────────────────────────────────────────────────────────────
      case "basic":
        return (
          <div className="space-y-3.5">
            {/* Product Name */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                Product Name {!isView && <span className="text-danger">*</span>}
              </label>
              {isView ? (
                <div className="text-sm font-semibold text-text-primary bg-surface-muted px-3.5 py-2 rounded-xl border border-border">{form.name || "—"}</div>
              ) : (
                <Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Elara Sofa" className="h-9 text-xs" />
              )}
              {errors.name && <p className="text-[11px] text-danger mt-1">{errors.name}</p>}
            </div>

            {/* Slug — view/edit */}
            {isView && (
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Slug</label>
                <div className="text-xs text-text-secondary font-mono bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.slug || "—"}</div>
              </div>
            )}

            {/* Code */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Product Code / SKU</label>
              {isView ? (
                <div className="text-xs text-text-secondary font-mono bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.code || "—"}</div>
              ) : (
                <Input value={form.code} onChange={e => set("code", e.target.value)} placeholder="e.g. ELR-SF-001" className="h-9 text-xs font-mono" />
              )}
              {errors.code && <p className="text-[11px] text-danger mt-1">{errors.code}</p>}
            </div>

            {/* Brand */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Brand</label>
              {isView ? (
                <div className="text-xs text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{lookup(brands, form.brand_id)}</div>
              ) : (
                <Select value={form.brand_id} onValueChange={v => set("brand_id", v)}>
                  <SelectTrigger className="h-9 text-xs w-full">
                    <span className="truncate">
                      {form.brand_id
                        ? (lookup(brands, form.brand_id) !== "—" ? lookup(brands, form.brand_id) : (brands.length === 0 ? "Loading..." : "Select brand"))
                        : <span className="text-text-muted">Select brand</span>}
                    </span>
                  </SelectTrigger>
                  <SelectContent>{brands.map(b => <SelectItem key={b.id} value={b.id} className="text-xs">{b.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
            </div>

            {/* Colours multi-select */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                Colours {!isView && <span className="text-danger">*</span>}
              </label>
              {isView ? (
                <div className="flex flex-wrap gap-1.5 bg-surface-muted px-3 py-2 rounded-xl border border-border min-h-[34px]">
                  {(form.colour_ids ?? []).length === 0 ? (
                    <span className="text-xs text-text-muted">—</span>
                  ) : (
                    (form.colour_ids ?? []).map(id => {
                      const c = colours.find(x => x.id === id);
                      return c ? (
                        <span key={id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface border border-border text-text-secondary">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-border dark:border-white/25" style={{ backgroundColor: c.hex }} />
                          {c.name}
                        </span>
                      ) : null;
                    })
                  )}
                </div>
              ) : (
                <div>
                  {/* Selected colour chips */}
                  {form.colour_ids.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {form.colour_ids.map(id => {
                        const c = colours.find(x => x.id === id);
                        return c ? (
                          <span key={id} className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/25 text-primary">
                            <span className="w-3 h-3 rounded-full shrink-0 border border-border dark:border-white/25" style={{ backgroundColor: c.hex }} />
                            {c.name}
                            <button type="button" onClick={() => toggleColour(id)} className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 flex items-center justify-center transition-colors ml-0.5 cursor-pointer text-primary font-bold text-[9px]">×</button>
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                  {/* Dropdown list */}
                  <div className="border border-input rounded-xl overflow-hidden bg-input-bg">
                    <div className="max-h-[120px] overflow-y-auto [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full">
                      {colours.length === 0 ? (
                        <p className="text-[11px] text-text-muted px-3 py-2">Loading colours…</p>
                      ) : (
                        colours.map(c => {
                          const selected = form.colour_ids.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => toggleColour(c.id)}
                              className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                                selected ? "bg-emerald-500/15 text-primary font-semibold" : "text-text-secondary hover:bg-surface-muted"
                              }`}
                            >
                              <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-border dark:border-white/25" style={{ backgroundColor: c.hex }} />
                              <span className="flex-1 truncate">{c.name}</span>
                              {selected && <span className="text-primary text-[10px] font-bold">✓</span>}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                  {errors.colour_ids && <p className="text-[11px] text-danger mt-1">{errors.colour_ids}</p>}
                </div>
              )}
            </div>

            {/* Sizes tag input */}
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Sizes <span className="text-text-muted font-normal">(optional)</span></label>
              {isView ? (
                <div className="flex flex-wrap gap-1.5 bg-surface-muted px-3 py-2 rounded-xl border border-border min-h-[34px]">
                  {(form.sizes ?? []).length === 0
                    ? <span className="text-xs text-text-muted">—</span>
                    : (form.sizes ?? []).map(s => (
                        <span key={s} className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-surface text-text-secondary border border-border">{s}</span>
                      ))
                  }
                </div>
              ) : (
                <div>
                  {form.sizes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {form.sizes.map(s => (
                        <span key={s} className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full text-[11px] font-semibold bg-surface-muted border border-border text-text-secondary">
                          {s}
                          <button type="button" onClick={() => removeSize(s)} className="w-3.5 h-3.5 rounded-full bg-border hover:bg-text-muted/30 flex items-center justify-center transition-colors ml-0.5 cursor-pointer text-text-primary font-bold text-[9px]">×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <Input
                    value={sizeInput}
                    onChange={e => setSizeInput(e.target.value)}
                    onKeyDown={handleSizeKeyDown}
                    placeholder="Type a size and press Enter (e.g. S, M, L)"
                    className="h-9 text-xs"
                  />
                </div>
              )}
            </div>

            {/* Material */}
            <div className="grid grid-cols-1 gap-3">
              <div className="min-w-0">
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Material</label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{lookup(materials, form.material_id)}</div>
                ) : (
                  <Select value={form.material_id} onValueChange={v => set("material_id", v)}>
                    <SelectTrigger className="h-9 text-xs w-full">
                      <span className="truncate">
                        {form.material_id
                          ? (lookup(materials, form.material_id) !== "—" ? lookup(materials, form.material_id) : (materials.length === 0 ? "Loading..." : "Select material"))
                          : <span className="text-text-muted">Select material</span>}
                      </span>
                    </SelectTrigger>
                    <SelectContent>{materials.map(m => <SelectItem key={m.id} value={m.id} className="text-xs">{m.name}</SelectItem>)}</SelectContent>
                  </Select>
                )}
              </div>
            </div>

            {/* Dimension + Delivery */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Dimension</label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.dimension || "—"}</div>
                ) : (
                  <Input value={form.dimension} onChange={e => set("dimension", e.target.value)} placeholder="e.g. 220cm x 90cm" className="h-9 text-xs" />
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Estimated Delivery (days)</label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.estimated_delivery_days ? `${form.estimated_delivery_days} days` : "—"}</div>
                ) : (
                  <Input value={form.estimated_delivery_days} onChange={e => set("estimated_delivery_days", e.target.value)} placeholder="e.g. 5-7" className="h-9 text-xs" />
                )}
              </div>
            </div>
          </div>
        );

      // ── CATEGORIES ────────────────────────────────────────────────────────────
      case "categories":
        return (
          <div className="space-y-3.5">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-xs text-primary font-medium">
              <FontAwesomeIcon icon={faLayerGroup} className="mr-1.5" />
              Select the 3-level category hierarchy for this product.
            </div>

            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                Parent Category {!isView && <span className="text-danger">*</span>}
              </label>
              {isView ? (
                <div className="text-xs text-text-secondary font-semibold bg-surface-muted px-3.5 py-2 rounded-xl border border-border">
                  {lookup(categories, form.parent_category_id, form.parent_category_name)}
                </div>
              ) : (
                <Select value={form.parent_category_id} onValueChange={handleParentCat}>
                  <SelectTrigger className="h-9 text-xs w-full">
                    <span className="truncate">
                      {form.parent_category_id
                        ? (lookup(categories, form.parent_category_id, form.parent_category_name) !== "—"
                            ? lookup(categories, form.parent_category_id, form.parent_category_name)
                            : (categories.length === 0 ? "Loading..." : "Select parent category"))
                        : <span className="text-text-muted">Select parent category</span>}
                    </span>
                  </SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              {errors.parent_category_id && <p className="text-[11px] text-danger mt-1">{errors.parent_category_id}</p>}
            </div>

            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                Sub Category {!isView && <span className="text-danger">*</span>}
              </label>
              {isView ? (
                <div className="text-xs text-text-secondary bg-surface-muted px-3.5 py-2 rounded-xl border border-border">
                  {lookup(subCategories, form.sub_category_id, form.sub_category_name)}
                </div>
              ) : (
                <Select value={form.sub_category_id} onValueChange={handleSubCat} disabled={!form.parent_category_id}>
                  <SelectTrigger className="h-9 text-xs w-full">
                    <span className="truncate">
                      {form.sub_category_id
                        ? (lookup(subCategories, form.sub_category_id, form.sub_category_name) !== "—"
                            ? lookup(subCategories, form.sub_category_id, form.sub_category_name)
                            : (subCategories.length === 0 ? "Loading..." : "Select sub category"))
                        : <span className="text-text-muted">{form.parent_category_id ? "Select sub category" : "Select parent first"}</span>}
                    </span>
                  </SelectTrigger>
                  <SelectContent>{filteredSubs.map(s => <SelectItem key={s.id} value={s.id} className="text-xs">{s.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              {errors.sub_category_id && <p className="text-[11px] text-danger mt-1">{errors.sub_category_id}</p>}
            </div>

            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                Sub-Sub Category {!isView && <span className="text-danger">*</span>}
              </label>
              {isView ? (
                <div className="text-xs text-text-secondary bg-surface-muted px-3.5 py-2 rounded-xl border border-border">
                  {lookup(subSubCategories, form.sub_sub_category_id, form.sub_sub_category_name)}
                </div>
              ) : (
                <Select
                  value={form.sub_sub_category_id}
                  onValueChange={v => {
                    const selected = subSubCategories.find(s => s.id === v);
                    setForm(prev => ({ ...prev, sub_sub_category_id: v, sub_sub_category_name: selected?.name ?? "" }));
                  }}
                  disabled={!form.sub_category_id}
                >
                  <SelectTrigger className="h-9 text-xs w-full">
                    <span className="truncate">
                      {form.sub_sub_category_id
                        ? (lookup(subSubCategories, form.sub_sub_category_id, form.sub_sub_category_name) !== "—"
                            ? lookup(subSubCategories, form.sub_sub_category_id, form.sub_sub_category_name)
                            : (subSubCategories.length === 0 ? "Loading..." : "Select sub-sub category"))
                        : <span className="text-text-muted">{form.sub_category_id ? "Select sub-sub category" : "Select sub first"}</span>}
                    </span>
                  </SelectTrigger>
                  <SelectContent>{filteredSubSubs.map(s => <SelectItem key={s.id} value={s.id} className="text-xs">{s.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              {errors.sub_sub_category_id && <p className="text-[11px] text-danger mt-1">{errors.sub_sub_category_id}</p>}
            </div>

            {/* Breadcrumb */}
            {(form.parent_category_id || form.sub_category_id || form.sub_sub_category_id) && (
              <div className="rounded-xl bg-surface-muted border border-border px-3.5 py-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-text-muted">Path:</span>
                {form.parent_category_id && (
                  <span className="text-[11px] font-semibold text-text-secondary">
                    {lookup(categories, form.parent_category_id, form.parent_category_name)}
                  </span>
                )}
                {form.sub_category_id && (
                  <>
                    <FontAwesomeIcon icon={faChevronRight} className="text-[9px] text-text-muted" />
                    <span className="text-[11px] font-semibold text-text-secondary">
                      {lookup(subCategories, form.sub_category_id, form.sub_category_name)}
                    </span>
                  </>
                )}
                {form.sub_sub_category_id && (
                  <>
                    <FontAwesomeIcon icon={faChevronRight} className="text-[9px] text-text-muted" />
                    <span className="text-[11px] font-semibold text-primary">
                      {lookup(subSubCategories, form.sub_sub_category_id, form.sub_sub_category_name)}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        );

      // ── PRICING ───────────────────────────────────────────────────────────────
      case "pricing":
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                  Actual Price (₹) {!isView && <span className="text-danger">*</span>}
                </label>
                {isView ? (
                  <div className="text-sm font-bold text-text-primary bg-surface-muted px-3.5 py-2 rounded-xl border border-border">₹{form.actual_price}</div>
                ) : (
                  <Input type="number" min={0} value={form.actual_price} onChange={e => set("actual_price", e.target.value)} placeholder="0" className="h-9 text-xs" />
                )}
                {errors.actual_price && <p className="text-[11px] text-danger mt-1">{errors.actual_price}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Sale Price (₹)</label>
                {isView ? (
                  <div className="text-sm font-bold text-primary bg-surface-muted px-3.5 py-2 rounded-xl border border-border">{Number(form.sale_price) > 0 ? `₹${form.sale_price}` : "—"}</div>
                ) : (
                  <Input type="number" min={0} value={form.sale_price} onChange={e => set("sale_price", e.target.value)} placeholder="0" className="h-9 text-xs" />
                )}
                {errors.sale_price && <p className="text-[11px] text-danger mt-1">{errors.sale_price}</p>}
              </div>
            </div>

            {Number(form.actual_price) > 0 && Number(form.sale_price) > 0 && Number(form.sale_price) < Number(form.actual_price) && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-primary flex items-center justify-center">
                  <FontAwesomeIcon icon={faPercent} className="text-xs" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{Math.round(((form.actual_price - form.sale_price) / form.actual_price) * 100)}% OFF</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">Customer saves ₹{Number(form.actual_price) - Number(form.sale_price)}</p>
                </div>
              </div>
            )}

            {/* Stock + SKU */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border">
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">
                  Stock {!isView && <span className="text-danger">*</span>}
                </label>
                {isView ? (
                  <div className={`text-xs font-semibold bg-surface-muted px-3 py-1.5 rounded-xl border border-border ${
                    Number(form.stock) === 0 ? "text-danger" : "text-text-primary"
                  }`}>{form.stock ?? 0}</div>
                ) : (
                  <Input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={e => set("stock", e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="0"
                    className="h-9 text-xs"
                  />
                )}
                {errors.stock && <p className="text-[11px] text-danger mt-1">{errors.stock}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">SKU</label>
                {isView ? (
                  <div className="text-xs text-text-secondary font-mono bg-surface-muted px-3 py-1.5 rounded-xl border border-border">{form.sku || "—"}</div>
                ) : (
                  <Input
                    value={form.sku}
                    onChange={e => set("sku", e.target.value)}
                    placeholder="e.g. SKU-001"
                    className="h-9 text-xs font-mono"
                  />
                )}
                {errors.sku && <p className="text-[11px] text-danger mt-1">{errors.sku}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-text-muted mb-1 block">Display Order</label>
                {isView ? (
                  <div className="text-xs font-semibold text-text-secondary bg-surface-muted px-2.5 py-1.5 rounded-lg border border-border font-mono">{form.order ?? 0}</div>
                ) : (
                  <Input type="number" min={0} value={form.order} onChange={e => set("order", Number(e.target.value))} placeholder="0" className="h-8 text-xs" />
                )}
              </div>
            </div>
          </div>
        );

      // ── DESCRIPTIONS ─────────────────────────────────────────────────────────
      case "descriptions":
        return (
          <div className="space-y-3.5">
            {[
              { field: "short_description", label: "Short Description", rows: 2, placeholder: "Brief summary (2-3 lines)" },
              { field: "description", label: "Description", rows: 3, placeholder: "Standard product description" },
              { field: "long_description", label: "Long Description", rows: 5, placeholder: "Detailed info, features, care instructions…" },
            ].map(({ field, label, rows, placeholder }) => (
              <div key={field}>
                <label className="text-xs font-semibold text-text-secondary mb-1.5 block">{label}</label>
                {isView ? (
                  <div className="text-xs text-text-secondary bg-surface-muted rounded-xl p-3 border border-border min-h-[50px] whitespace-pre-wrap leading-relaxed">
                    {form[field] || <span className="text-text-muted italic">No content provided.</span>}
                  </div>
                ) : (
                  <textarea
                    rows={rows}
                    value={form[field]}
                    onChange={e => set(field, e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-xl border border-input bg-input-bg text-text-primary px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none leading-relaxed"
                  />
                )}
              </div>
            ))}
          </div>
        );

      // ── SETTINGS ──────────────────────────────────────────────────────────────
      case "settings":
        return (
          <div className="space-y-3.5">
            <div>
              <label className="text-[11px] font-medium text-text-muted mb-1 block">Status</label>
              {isView ? (
                <div className="pt-0.5"><StatusBadge status={form.status} /></div>
              ) : (
                <Select value={form.status} onValueChange={v => set("status", v)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Active", "Inactive"].map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="px-4 py-2.5 border-b border-border bg-surface-muted">
                <p className="text-xs font-semibold text-text-secondary">Product Flags</p>
                <p className="text-[11px] text-text-muted mt-0.5">Control visibility in storefront sections</p>
              </div>
              {[
                { field: "is_featured", label: "Featured", icon: faStar, desc: "Show in Featured section" },
                { field: "is_new_arrivals", label: "New Arrivals", icon: faBolt, desc: "Show in New Arrivals section" },
                { field: "is_on_sale", label: "On Sale", icon: faPercent, desc: "Show in Sale / Offers section" },
                { field: "is_best_selling", label: "Best Selling", icon: faFire, desc: "Show in Best Sellers section" },
              ].map(({ field, label, icon, desc }) => (
                <div key={field} className="flex items-center justify-between px-4 py-3 border-b border-border last:border-0 hover:bg-surface-muted/60 transition-colors bg-surface">
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${form[field] ? "bg-emerald-500/15 text-primary" : "bg-surface-muted text-text-muted"}`}>
                      <FontAwesomeIcon icon={icon} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{label}</p>
                      <p className="text-[11px] text-text-muted">{desc}</p>
                    </div>
                  </div>
                  <Toggle checked={!!form[field]} onChange={v => set(field, v)} disabled={isView} />
                </div>
              ))}
            </div>
          </div>
        );

      default: return null;
    }
  };

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl md:max-w-3xl">
        {/* ── Header ── */}
        <DialogHeader className="border-b border-border pb-3">
          <DialogTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
            {title}
          </DialogTitle>
        </DialogHeader>

        {viewLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin text-primary text-3xl" />
            <p className="text-xs text-text-muted font-medium">Loading product details...</p>
          </div>
        ) : (
          /* ── Body: Left image + Right tabs+fields ── */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-2">

            {/* Left Column — Image */}
            <div className="md:col-span-5 flex flex-col gap-3 min-h-0">
              <MainImageUploader
                label="Product Image"
                preview={form.imagePreview}
                isView={isView}
                error={errors.image}
                onChange={handleMainImage}
                onRemove={() => { setForm(prev => ({ ...prev, image: null, imagePreview: "" })); setErrors(prev => ({ ...prev, image: "" })); }}
                heightClass="h-40 min-h-[150px] max-h-[165px]"
              />
              <MultiImageUploader
                previews={imagePreviews}
                isView={isView}
                error={errors.images}
                onChange={handleAddExtras}
                onRemove={handleRemoveExtra}
                onReorder={handleReorderExtras}
              />
            </div>

            {/* Right Column — Tabs + Fields */}
            <div className="md:col-span-7 flex flex-col min-h-0 min-w-0 overflow-hidden">
              {/* Compact tab bar (horizontally scrollable when tabs overflow) */}
              <div className="flex items-center gap-0.5 border-b border-border mb-3 shrink-0 overflow-x-auto [&::-webkit-scrollbar]:h-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-text-muted">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-t-lg text-[11px] font-semibold border-b-2 -mb-[1px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTab === tab.id
                        ? "text-primary border-primary bg-emerald-500/10"
                        : "text-text-muted border-transparent hover:text-text-primary hover:bg-surface-muted"
                      }`}
                  >
                    <FontAwesomeIcon icon={tab.icon} className="text-[9px]" />
                    {tab.label}
                    {tabHasError(tab.id) && <span className="w-1.5 h-1.5 rounded-full bg-red-400 ml-0.5 shrink-0" />}
                  </button>
                ))}
              </div>

              {/* Scrollable tab content */}
              <div className="flex-1 overflow-y-auto max-h-[340px] pr-0.5 min-w-0 [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-text-muted">
                <div className="min-w-0 w-full">
                  {renderTab()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <DialogFooter className="mt-4 pt-3 border-t border-border">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            {isView ? "Close" : "Cancel"}
          </Button>
          {!isView && !viewLoading && (
            <Button size="sm" onClick={handleSave} className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground shadow-sm">
              {mode === "create" ? "Create Product" : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────
export default function ProductsSection() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [modalErrors, setModalErrors] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const PAGE_LIMIT = 10;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch products list from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setApiError(null);
        const body = { page, limit: PAGE_LIMIT };
        if (debouncedSearch.trim()) body.name = debouncedSearch.trim();
        const res = await axios.post(`${API_BASE}/view`, body);

        const baseUrl = res.data._baseUrl ?? res.data.baseUrl ?? "";

        // Resolve array from any response shape:
        // { _data: [...] }, { data: [...] }, { _data: { docs:[...] } }, array at root, single object
        const raw = res.data._data ?? res.data.data ?? res.data;
        let list;
        if (Array.isArray(raw)) {
          list = raw;
        } else if (raw && typeof raw === "object") {
          list = raw.docs ?? raw.products ?? raw.items ?? raw.list ?? raw.data ?? [];
          // If still empty and raw itself looks like a product, wrap it
          if (list.length === 0 && (raw._id || raw.name)) {
            list = [raw];
          }
        } else {
          list = [];
        }

        const products = list.map(p => ({
          id: String(p._id ?? p.id ?? ""),
          name: p.name ?? "",
          slug: p.slug ?? "",
          code: p.code ?? "",
          imagePreview: p.image ? resolveImageUrl(baseUrl, p.image) : "",
          imagePreviews: Array.isArray(p.images) ? p.images.map(img => resolveImageUrl(baseUrl, img)) : [],
          parent_category_id: String(p.parent_category_id?._id ?? p.parent_category_id ?? ""),
          parent_category_name: typeof p.parent_category_id === "object" ? (p.parent_category_id?.name ?? p.parent_category_id?.title ?? "") : (p.parent_category_name ?? ""),
          sub_category_id: String(p.sub_category_id?._id ?? p.sub_category_id ?? ""),
          sub_category_name: typeof p.sub_category_id === "object" ? (p.sub_category_id?.name ?? p.sub_category_id?.title ?? "") : (p.sub_category_name ?? ""),
          sub_sub_category_id: String(p.sub_sub_category_id?._id ?? p.sub_sub_category_id ?? ""),
          sub_sub_category_name: typeof p.sub_sub_category_id === "object" ? (p.sub_sub_category_id?.name ?? p.sub_sub_category_id?.title ?? "") : (p.sub_sub_category_name ?? ""),
          brand_id: String(p.brand_id?._id ?? p.brand_id ?? ""),
          brand_name: typeof p.brand_id === "object" ? (p.brand_id?.name ?? p.brand_id?.title ?? "") : (p.brand_name ?? ""),
          // colour_ids: populated array of objects { _id, name, code } or legacy single colour_id
          colour_ids: (() => {
            if (Array.isArray(p.colour_ids) && p.colour_ids.length > 0)
              return p.colour_ids.map(c => (typeof c === "object" ? { id: String(c._id ?? ""), name: c.name ?? "", hex: c.code ?? c.hex ?? "#000" } : { id: String(c), name: "", hex: "#000" }));
            if (p.colour_id)
              return [{ id: String(p.colour_id?._id ?? p.colour_id ?? ""), name: (typeof p.colour_id === "object" ? (p.colour_id?.name ?? "") : (p.colour_name ?? "")), hex: (typeof p.colour_id === "object" ? (p.colour_id?.code ?? p.colour_id?.hex ?? "#000") : "#000") }];
            return [];
          })(),
          sku: p.sku ?? p.product_sku ?? "",
          stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : (p.quantity !== undefined && p.quantity !== null ? Number(p.quantity) : 0),
          sizes: Array.isArray(p.sizes) ? p.sizes : [],
          material_id: String(p.material_id?._id ?? p.material_id ?? ""),
          material_name: typeof p.material_id === "object" ? (p.material_id?.name ?? p.material_id?.title ?? "") : (p.material_name ?? ""),
          actual_price: p.actual_price ?? p.price ?? p.mrp ?? "",
          sale_price: p.sale_price ?? p.discounted_price ?? "",
          dimension: p.dimension ?? "",
          estimated_delivery_days: p.estimated_delivery_days ?? "",
          short_description: p.short_description ?? "",
          description: p.description ?? "",
          long_description: p.long_description ?? "",
          order: p.order ?? 0,
          is_featured: p.is_featured ?? false,
          is_new_arrivals: p.is_new_arrivals ?? false,
          is_on_sale: p.is_on_sale ?? false,
          is_best_selling: p.is_best_selling ?? false,
          status: p.status === true ? "Active" : p.status === false ? "Inactive" : (p.status ?? "Active"),
          createdAt: p.createdAt
            ? new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : (p.updated_at ? new Date(p.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""),
        }));
        setItems(products);
        const pag = res.data._paginate;
        if (pag) {
          setTotalPages(pag.total_page ?? 1);
          setTotalRecords(pag.total_records ?? products.length);
        }
      } catch (error) {
        const msg = getApiError(error);
        console.error("[ProductsSection] Fetch failed:", msg);
        setApiError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [refreshTrigger, page, debouncedSearch]);

  const filtered = items;

  // Build FormData for create/update (supports multipart)
  const buildFormData = (form) => {
    const fd = new FormData();
    fd.append("name", form.name ?? "");
    fd.append("slug", form.slug ?? "");
    fd.append("code", form.code ?? "");
    fd.append("dimension", form.dimension ?? "");
    fd.append("estimated_delivery_days", form.estimated_delivery_days ?? "");
    fd.append("short_description", form.short_description ?? "");
    fd.append("description", form.description ?? "");
    fd.append("long_description", form.long_description ?? "");
    fd.append("actual_price", form.actual_price ?? "");
    fd.append("sale_price", form.sale_price ?? "");
    fd.append("order", form.order ?? 0);
    // Only append ObjectId fields when they have a real value —
    // empty string causes "Cast to ObjectId failed" on the backend
    if (form.parent_category_id) fd.append("parent_category_id", form.parent_category_id);
    if (form.sub_category_id) fd.append("sub_category_id", form.sub_category_id);
    if (form.sub_sub_category_id) fd.append("sub_sub_category_id", form.sub_sub_category_id);
    if (form.brand_id) fd.append("brand_id", form.brand_id);
    if (form.material_id) fd.append("material_id", form.material_id);
    // colour_ids: append each id separately; send empty string if cleared so backend can process
    if (Array.isArray(form.colour_ids) && form.colour_ids.length > 0) {
      form.colour_ids.forEach(id => fd.append("colour_ids", id));
    } else {
      fd.append("colour_ids", "");
    }
    // sizes: append each separately; send empty string if cleared
    if (Array.isArray(form.sizes) && form.sizes.length > 0) {
      form.sizes.forEach(s => fd.append("sizes", s));
    } else {
      fd.append("sizes", "");
    }
    fd.append("sku", form.sku ?? "");
    fd.append("stock", form.stock !== "" && form.stock !== undefined ? form.stock : 0);
    fd.append("is_featured", form.is_featured ? "true" : "false");
    fd.append("is_new_arrivals", form.is_new_arrivals ? "true" : "false");
    fd.append("is_on_sale", form.is_on_sale ? "true" : "false");
    fd.append("is_best_selling", form.is_best_selling ? "true" : "false");
    fd.append("status", form.status === "Active" ? "true" : "false");
    if (form.image) fd.append("image", form.image);
    // New File uploads
    if (Array.isArray(form.images)) {
      form.images.forEach(img => fd.append("images", img));
    }
    // Existing images — extract just the filename from the full URL
    // DB stores only filenames e.g. "shoe1.jpg", not full URLs
    if (Array.isArray(form.existingImages)) {
      form.existingImages.forEach(url => {
        const filename = url.split("/").pop();
        if (filename) fd.append("existing_images", filename);
      });
    }
    return fd;
  };

  const handleSave = async (form) => {
    setModalErrors({});
    const fd = buildFormData(form);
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

      showToast(getApiSuccess(res, modal.mode === "create" ? "Product created successfully" : "Product updated successfully"), "success");
      setRefreshTrigger(prev => prev + 1);
      setModal(null);
    } catch (error) {
      const fieldErrs = getFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) setModalErrors(fieldErrs);
      else showToast(getApiError(error), "error");
    }
  };

  const confirmDelete = async () => {
    const isBulk = pendingDelete.ids.length > 1;
    try {
      const res = await axios.delete(`${API_BASE}/delete`, { data: { ids: pendingDelete.ids } });
      if (!isApiSuccess(res)) {
        showToast(getApiError(res), "error");
        setPendingDelete(null);
        if (isBulk) {
          setSelectedIds(new Set());
          setRefreshTrigger(prev => prev + 1);
        }
        return;
      }
      showToast(getApiSuccess(res, "Product deleted successfully"), "success");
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

  const handleBulkChangeStatus = async () => {
    try {
      const res = await axios.put(`${API_BASE}/changeStatus`, { ids: Array.from(selectedIds) });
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
    try {
      const res = await axios.put(`${API_BASE}/changeStatus`, { ids: [item.id] });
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

  const handleSelectRow = (id) => {
    setSelectedIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  };

  const handleSelectAll = () => {
    const allIds = filtered.map(i => i.id);
    setSelectedIds(allIds.every(id => selectedIds.has(id)) ? new Set() : new Set(allIds));
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
          <Input
            placeholder="Search products…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8 h-8 text-xs"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted select-none">{selectedIds.size} selected</span>
          <button
            disabled={selectedIds.size === 0}
            onClick={handleBulkChangeStatus}
            className="h-8 px-3 rounded-md border border-border bg-surface text-xs font-medium text-text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Status
          </button>
          <button
            disabled={selectedIds.size === 0}
            onClick={() => setPendingDelete({ ids: Array.from(selectedIds), label: `${selectedIds.size} selected product(s)` })}
            className="h-8 px-3 rounded-md border border-red-500/25 bg-red-500/10 text-xs font-medium text-danger hover:bg-red-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Delete
          </button>
          <Button size="sm" onClick={() => setModal({ mode: "create" })} className="text-xs bg-primary hover:bg-emerald-700 text-primary-foreground gap-1.5">
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" /> Add Product
          </Button>
        </div>
      </div>

      {/* API error banner */}
      {apiError && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-danger">
          ⚠ Could not load from API — check your backend. ({apiError})
        </div>
      )}

      {/* Table */}
      <div className="bg-surface rounded-xl border border-border shadow-sm overflow-auto flex-1 min-h-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-table-header">
              <th className="w-10 px-4 py-3">
                <input type="checkbox" checked={filtered.length > 0 && filtered.every(i => selectedIds.has(i.id))} onChange={handleSelectAll} className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer" />
              </th>
              {["S.No", "Image", "Product", "Category", "Colours", "Stock", "Price", "Flags", "Status", "Actions"].map(h => (
                <th key={h} className="text-left text-[11px] font-semibold text-text-muted uppercase tracking-wide px-4 py-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={11} className="text-center py-14 text-xs text-text-muted animate-pulse">
                  Loading products…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-14">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-surface-muted flex items-center justify-center text-text-muted">
                      <FontAwesomeIcon icon={faBoxOpen} className="text-lg" />
                    </div>
                    <p className="text-sm text-text-muted">No products found</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((item, index) => (
                <tr key={item.id} className="hover:bg-surface-muted/60 transition-colors">
                  <td className="w-10 px-4 py-3">
                    <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => handleSelectRow(item.id)} className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer" />
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted text-center">{index + 1}</td>
                  <td className="px-4 py-3"><ProductThumb src={item.imagePreview} name={item.name} /></td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-text-primary whitespace-nowrap">{item.name}</p>
                    {item.code && <p className="text-[11px] text-text-muted font-mono mt-0.5">{item.code}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">
                    {item.parent_category_name || (item.parent_category_id ? "Category" : "—")}
                    {item.sub_category_name && <span className="text-text-muted text-[10px]"> / {item.sub_category_name}</span>}
                  </td>
                  {/* Colours swatches */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-0.5">
                      {(item.colour_ids ?? []).length === 0 ? (
                        <span className="text-[11px] text-text-muted">—</span>
                      ) : (
                        (item.colour_ids ?? []).slice(0, 5).map((c, ci) => (
                          <span
                            key={ci}
                            title={c.name || c.id}
                            className="w-4 h-4 rounded-full border border-white dark:border-white/30 shadow-sm shrink-0 -ml-1 first:ml-0"
                            style={{ backgroundColor: c.hex || "#ccc" }}
                          />
                        ))
                      )}
                      {(item.colour_ids ?? []).length > 5 && (
                        <span className="text-[10px] text-text-muted ml-1">+{item.colour_ids.length - 5}</span>
                      )}
                    </div>
                  </td>
                  {/* Stock */}
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold ${Number(item.stock) === 0 ? "text-danger" : "text-text-primary"}`}>
                      {item.stock ?? 0}
                    </span>
                    {item.sku && <p className="text-[10px] text-text-muted font-mono mt-0.5">{item.sku}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {Number(item.sale_price) > 0 ? (
                      <div>
                        <span className="text-xs font-bold text-primary block">₹{item.sale_price}</span>
                        <span className="text-[11px] text-text-muted line-through">₹{item.actual_price}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-text-primary">₹{item.actual_price}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <FlagBadge icon={faStar} label="Featured" active={item.is_featured} />
                      <FlagBadge icon={faBolt} label="New" active={item.is_new_arrivals} />
                      <FlagBadge icon={faPercent} label="Sale" active={item.is_on_sale} />
                      <FlagBadge icon={faFire} label="Hot" active={item.is_best_selling} />
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setModal({ mode: "view", item })} title="View" className="w-7 h-7 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-500/20 transition-colors">
                        <FontAwesomeIcon icon={faEye} className="text-xs" />
                      </button>
                      <button onClick={() => setModal({ mode: "edit", item })} title="Edit" className="w-7 h-7 rounded-md bg-emerald-500/10 text-primary flex items-center justify-center hover:bg-emerald-500/20 transition-colors">
                        <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                      </button>
                      <button
                        onClick={() => handleRowChangeStatus(item)}
                        title={item.status === "Active" ? "Set Inactive" : "Set Active"}
                        className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${item.status === "Active" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20" : "bg-surface-muted text-text-muted hover:bg-border"}`}
                      >
                        <FontAwesomeIcon icon={faToggleOn} className="text-xs" />
                      </button>
                      <button onClick={() => setPendingDelete({ ids: [item.id], label: item.name })} title="Delete" className="w-7 h-7 rounded-md bg-red-500/10 text-danger flex items-center justify-center hover:bg-red-500/20 transition-colors">
                        <FontAwesomeIcon icon={faTrash} className="text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <ProductModal
          mode={modal.mode}
          item={modal.item}
          serverErrors={modalErrors}
          onInvalidImage={(msg) => showToast(msg, "error")}
          onSave={handleSave}
          onClose={() => { setModal(null); setModalErrors({}); }}
        />
      )}
      {pendingDelete && <CatalogDeleteConfirm itemName={pendingDelete.label} onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />}
      <AdminToast toast={toast} onClose={() => setToast(null)} />

      {/* Pagination */}
      <CatalogPagination
        page={page}
        totalPages={totalPages}
        totalRecords={totalRecords}
        limit={PAGE_LIMIT}
        onPageChange={setPage}
      />
    </div>
  );
}
