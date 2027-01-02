'use client'
import { useState, useEffect, Suspense } from "react";
import {
  faHouse,
  faUsers,
  faBagShopping,
  faLocationDot,
  faLayerGroup,
  faBoxOpen,
  faClipboardQuestion,
  faSliders,
  faComments,
  faFileLines,
  faChevronDown,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const links = [
  { label: "Dashboard", href: "/admin-panel", icon: faHouse },
  { label: "Orders", href: "/admin-panel/orders", icon: faBagShopping },
  {
    label: "Users Management",
    href: "/admin-panel/user-management",
    icon: faUsers,
    hasSubmenu: true,
    children: [
      { label: "Administrators", href: "/admin-panel/user-management?tab=admins", tabKey: "admins", hidden: true },
      { label: "Users / Customers", href: "/admin-panel/user-management?tab=users", tabKey: "users" },
    ],
  },
  { label: "Locations", href: "/admin-panel/location", icon: faLocationDot, hasArrow: true },
  { label: "Master Catalogs", href: "/admin-panel/master-catalogs", icon: faLayerGroup, hasArrow: true },
  { label: "Product Catalogs", href: "/admin-panel/product-catalogs", icon: faBoxOpen, hasArrow: true },
  { label: "Enquiries", href: "/admin-panel/enquirys", icon: faClipboardQuestion, hasArrow: true, hidden: true },
  {
    label: "Configuration",
    href: "/admin-panel/configuration",
    icon: faSliders,
    hasSubmenu: true,
    children: [
      { label: "Payment Gateways", href: "/admin-panel/configuration?tab=payment-gateways", tabKey: "payment-gateways", hidden: true },
      { label: "Configurations", href: "/admin-panel/configuration?tab=configurations", tabKey: "configurations" },
    ],
  },
  { label: "FAQs", href: "/admin-panel/faqs", icon: faComments },
  { label: "CMS Pages", href: "/admin-panel/cms-page", icon: faFileLines, hidden: true },
];

function SidebarContent({ collapsed }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams ? searchParams.get("tab") : null;

  // Auto-expand Configuration & Users Management if active
  const isConfigActive = pathname.startsWith("/admin-panel/configuration");
  const isUsersActive = pathname.startsWith("/admin-panel/user-management");

  const [openMenus, setOpenMenus] = useState({
    "Configuration": isConfigActive,
    "Users Management": isUsersActive,
  });

  useEffect(() => {
    if (isConfigActive) setOpenMenus((prev) => ({ ...prev, "Configuration": true }));
    if (isUsersActive) setOpenMenus((prev) => ({ ...prev, "Users Management": true }));
  }, [isConfigActive, isUsersActive]);

  const toggleSubmenu = (label) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <aside
      className={`bg-sidebar-bg text-sidebar-text border-r border-white/10 sticky top-0 h-screen overflow-y-auto py-4 shrink-0 transition-all duration-300 select-none ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {links.filter((link) => !link.hidden).map((link) => {
        const isActive =
          link.href === "/admin-panel"
            ? pathname === "/admin-panel"
            : pathname.startsWith(link.href);

        const visibleChildren = link.hasSubmenu
          ? (link.children ?? []).filter((sub) => !sub.hidden)
          : [];

        if (link.hasSubmenu && visibleChildren.length === 0) {
          return null;
        }

        if (link.hasSubmenu && visibleChildren.length >= 2) {
          const isOpen = openMenus[link.label];
          return (
            <div key={link.label}>
              <div
                onClick={() => toggleSubmenu(link.label)}
                className={`flex items-center justify-between px-5 py-3 text-sm border-l-4 cursor-pointer transition-colors ${
                  collapsed ? "justify-center px-0" : ""
                } ${
                  isActive
                    ? "bg-white/10 border-emerald-500 text-white"
                    : "border-transparent hover:bg-white/5"
                }`}
                title={collapsed ? link.label : ""}
              >
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={link.icon} className="w-4 shrink-0" />
                  {!collapsed && <span>{link.label}</span>}
                </div>
                {!collapsed && (
                  <FontAwesomeIcon
                    icon={isOpen ? faChevronDown : faChevronRight}
                    className="text-[10px] text-gray-400"
                  />
                )}
              </div>

              {/* Sub-menu items */}
              {!collapsed && isOpen && (
                <div className="bg-black/20 py-1.5 space-y-0.5">
                  {visibleChildren.map((sub) => {
                    const isSubActive =
                      isActive &&
                      (currentTab === sub.tabKey ||
                        (!currentTab &&
                          (sub.tabKey === "configurations" || sub.tabKey === "users")));

                    return (
                      <Link href={sub.href} key={sub.label}>
                        <div
                          className={`pl-12 pr-4 py-2 text-xs transition-colors flex items-center gap-2 ${
                            isSubActive
                              ? "text-emerald-400 font-semibold bg-white/5"
                              : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                          }`}
                        >
                          <span>{sub.label}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        const directHref =
          link.hasSubmenu && visibleChildren.length === 1
            ? visibleChildren[0].href
            : link.href;

        return (
          <Link href={directHref} key={link.label}>
            <div
              className={`flex items-center justify-between px-5 py-3 text-sm border-l-4 transition-colors ${
                collapsed ? "justify-center px-0" : ""
              } ${
                isActive
                  ? "bg-white/10 border-emerald-500 text-white"
                  : "border-transparent hover:bg-white/5"
              }`}
              title={collapsed ? link.label : ""}
            >
              <div className="flex items-center gap-3">
                <FontAwesomeIcon icon={link.icon} className="w-4 shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </div>
              {!collapsed && link.hasArrow && (
                <FontAwesomeIcon icon={faChevronRight} className="text-[10px] text-gray-500" />
              )}
            </div>
          </Link>
        );
      })}
    </aside>
  );
}

export default function AdminSidebar(props) {
  return (
    <Suspense fallback={<aside className="bg-sidebar-bg text-sidebar-text w-64 h-screen" />}>
      <SidebarContent {...props} />
    </Suspense>
  );
}