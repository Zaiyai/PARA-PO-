"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TfrbSeal } from "@/components/admin/AdminContext";

// Items shown in the left sidebar (and matching routes). Because the sidebar
// is mounted on every admin view, this list lives here so all views share it.
export const SIDE_NAV_ITEMS = [
  { href: "/admin", label: "Reports Queue", icon: "assignment" },
  { href: "/admin/toda", label: "TODA Registry", icon: "local_taxi" },
  { href: "/admin/fare-matrix", label: "Fare Matrix", icon: "payments" },
  { href: "/admin/analytics", label: "Analytics", icon: "analytics" },
  { href: "/admin/settings", label: "System Settings", icon: "settings" },
];

type AdminSidebarProps = {
  /** Opens the POSO Quick Dispatch modal (owned by the parent shell). */
  onQuickDispatch: () => void;
};

export function AdminSidebar({ onQuickDispatch }: AdminSidebarProps) {
  const pathname = usePathname();

  const isRouteActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="hidden md:flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 w-64 px-4 py-6 bg-surface-container-lowest border-r border-outline-variant shadow-sm shrink-0">
      <div className="space-y-6">
        {/* Header Seal & Title */}
        <div className="flex items-center gap-3 px-2">
          <TfrbSeal />
          <div className="min-w-0">
            <h2 className="text-headline-sm font-headline-sm text-primary truncate">
              PARA PO! Admin
            </h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant truncate">
              TFRB &amp; POSO Dispatch
            </p>
          </div>
        </div>

        {/* Sidebar Navigation Tabs */}
        <nav aria-label="Sidebar Navigation" className="space-y-1.5">
          {SIDE_NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex items-center gap-3 py-2.5 pr-3 rounded-lg text-primary font-bold border-l-4 border-primary pl-3 bg-surface-container-low transition-all duration-200 active:scale-95"
                    : "flex items-center gap-3 py-2.5 px-3 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 active:scale-95"
                }
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={
                    active ? { fontVariationSettings: "'FILL' 1" } : undefined
                  }
                >
                  {item.icon}
                </span>
                <span className="font-body-sm text-body-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Dispatch Hotline Status */}
      <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
            POSO Hotline
          </span>
          <span className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary">
            <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse" />
            ONLINE
          </span>
        </div>
        <p className="font-body-sm text-body-sm font-semibold text-on-surface">
          (02) 8555-7676
        </p>
        <button
          type="button"
          onClick={onQuickDispatch}
          className="w-full py-2 px-3 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-semibold hover:bg-primary transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            campaign
          </span>
          Quick Dispatch
        </button>
      </div>
    </aside>
  );
}
