'use client'

import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSlidersH,
  faQuoteLeft,
  faCircleCheck,
  faTicket,
} from "@fortawesome/free-solid-svg-icons";
import SlidersSection from "./SlidersSection";
import TestimonialsSection from "./TestimonialsSection";
import WhyChooseUsSection from "./WhyChooseUsSection";
import CouponsSection from "./CouponsSection";

const TABS = [
  { key: "sliders",       label: "Sliders",        icon: faSlidersH,    component: SlidersSection },
  { key: "testimonials",  label: "Testimonials",   icon: faQuoteLeft,   component: TestimonialsSection },
  { key: "why-choose-us", label: "Why Choose Us",  icon: faCircleCheck, component: WhyChooseUsSection },
  { key: "coupons",       label: "Coupons",        icon: faTicket,      component: CouponsSection, hidden: true },
];

const VISIBLE_TABS = TABS.filter((t) => !t.hidden);

export default function MasterCatalogsPage() {
  const [activeTab, setActiveTab] = useState("sliders");

  useEffect(() => {
    const saved = localStorage.getItem("master_catalogs_activeTab");
    if (saved && VISIBLE_TABS.some((t) => t.key === saved)) setActiveTab(saved);
  }, []);

  const handleTabChange = (key) => {
    setActiveTab(key);
    localStorage.setItem("master_catalogs_activeTab", key);
  };

  const ActiveSection = VISIBLE_TABS.find((t) => t.key === activeTab)?.component;

  return (
    <div className="-m-6 h-[calc(100vh-4rem)] flex flex-col">
      {/* Page Header */}
      <div className="px-6 pt-6 pb-4 shrink-0">
        <h1 className="text-lg font-semibold text-text-primary">Master Catalogs</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Manage sliders, testimonials and why-choose-us features
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 border-b border-border px-6 shrink-0">
        {VISIBLE_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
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
