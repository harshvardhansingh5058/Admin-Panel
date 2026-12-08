'use client'

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders, faCreditCard } from "@fortawesome/free-solid-svg-icons";
import SocialLinksSection from "./SocialLinksSection";
import PaymentGatewaysSection from "./PaymentGatewaysSection";

const TABS = [
  {
    key: "configurations",
    label: "Configurations",
    icon: faSliders,
    component: SocialLinksSection,
  },
  {
    key: "payment-gateways",
    label: "Payment Gateways",
    icon: faCreditCard,
    component: PaymentGatewaysSection,
    hidden: true,
  },
];

const VISIBLE_TABS = TABS.filter((t) => !t.hidden);

function ConfigurationContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState("configurations");

  useEffect(() => {
    if (tabParam && VISIBLE_TABS.some((t) => t.key === tabParam)) {
      setActiveTab(tabParam);
    } else {
      const saved = localStorage.getItem("admin_configuration_active_tab");
      if (saved && VISIBLE_TABS.some((t) => t.key === saved)) {
        setActiveTab(saved);
      }
    }
  }, [tabParam]);

  const handleTabChange = (key) => {
    setActiveTab(key);
    localStorage.setItem("admin_configuration_active_tab", key);
  };

  const ActiveComponent = VISIBLE_TABS.find((t) => t.key === activeTab)?.component || SocialLinksSection;

  return (
    <div className="space-y-6">
      {/* Top Tab Bar for direct toggle */}
      <div className="bg-surface rounded-xl border border-border shadow-sm p-2 flex items-center gap-1.5 w-fit">
        {VISIBLE_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              }`}
            >
              <FontAwesomeIcon icon={tab.icon} className="text-[11px]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Render Active Section */}
      <div>
        <ActiveComponent />
      </div>
    </div>
  );
}

export default function ConfigurationPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-text-muted">Loading Configuration...</div>}>
      <ConfigurationContent />
    </Suspense>
  );
}
