'use client'

import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLayerGroup, faTag, faPalette, faCube, faBoxOpen,
} from "@fortawesome/free-solid-svg-icons";
import CategoriesSection from "./CategoriesSection";
import BrandsSection from "./BrandsSection";
import ColorsSection from "./ColorsSection";
import MaterialsSection from "./MaterialsSection";
import ProductsSection from "./ProductsSection";

const TABS = [
  { key: "categories", label: "Categories", icon: faLayerGroup, component: CategoriesSection },
  { key: "brands", label: "Brands", icon: faTag, component: BrandsSection },
  { key: "colors", label: "Colors", icon: faPalette, component: ColorsSection },
  { key: "materials", label: "Materials", icon: faCube, component: MaterialsSection },
  { key: "products", label: "Products", icon: faBoxOpen, component: ProductsSection },
];

export default function ProductCatalogsPage() {
  const [activeTab, setActiveTab] = useState("categories");

  useEffect(() => {
    const saved = localStorage.getItem("product_catalogs_activeTab");
    if (saved) setActiveTab(saved);
  }, []);

  const handleTabChange = (key) => {
    setActiveTab(key);
    localStorage.setItem("product_catalogs_activeTab", key);
  };

  const ActiveSection = TABS.find(t => t.key === activeTab)?.component;

  return (
    <div className="-m-6 h-[calc(100vh-4rem)] flex flex-col">
      {/* Page Header */}
      <div className="px-6 pt-6 pb-4 shrink-0">
        <h1 className="text-lg font-semibold text-text-primary">Product Catalogs</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Manage categories, brands, colors, materials and products
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 border-b border-border px-6 shrink-0">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors -mb-px ${activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-text-muted hover:text-text-primary hover:border-border"
              }`}
          >
            <FontAwesomeIcon icon={tab.icon} className="text-[11px]" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Section — only table inside this scrolls */}
      <div className="flex-1 overflow-hidden min-h-0 p-6">
        {ActiveSection && <ActiveSection />}
      </div>
    </div>
  );
}
