"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminAvatar, useAdmin } from "@/components/admin/AdminContext";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { createClient } from "@/utils/supabase/client";
import logo from "../../../assets/para-po-logo.png";

const TOP_NAV_ITEMS = [
  { href: "/admin", label: "Incident Reports" },
  { href: "/admin/toda", label: "TODA Zones" },
  { href: "/admin/fare-matrix", label: "Fare Matrix" },
  { href: "/admin/analytics", label: "Analytics" },
];

const SEARCH_PLACEHOLDERS: Record<string, string> = {
  "/admin": "Search Case ID, Body #, TODA...",
  "/admin/toda": "Search TODA name, code, or barangay...",
  "/admin/fare-matrix": "Search route, TODA code, or barangay...",
  "/admin/settings": "Search settings, ordinances...",
  "/admin/analytics": "Search metrics, TODAs, routes...",
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { globalSearch, setGlobalSearch, showToast, isLoading } = useAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchUnit, setDispatchUnit] = useState("WBNHS-TODA Marshal Desk");
  const [dispatchNote, setDispatchNote] = useState("");

  const handleSignOut = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast("Unable to sign out. Please try again.");
      return;
    }
    router.replace("/login");
    router.refresh();
  };

  const isRouteActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const searchPlaceholder =
    SEARCH_PLACEHOLDERS[pathname] ?? "Search Case ID, Body #, TODA...";

  const handleQuickDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchModalOpen(false);
    showToast(`POSO Quick Dispatch alert transmitted to ${dispatchUnit}.`);
    setDispatchNote("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md text-body-md antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* TopNavBar */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant/60 shadow-sm h-16 flex items-center">
        <div className="flex justify-between items-center w-full px-4 sm:px-6 lg:px-8 gap-4">
          <div className="flex items-center gap-4 md:gap-8">
            <button
              type="button"
              aria-label="Toggle admin navigation"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
            <Link
              href="/admin"
              className="text-headline-md font-headline-md font-extrabold tracking-tight text-primary flex items-center gap-2 shrink-0"
            >
              <Image
                src={logo}
                alt="PARA PO! logo"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
              />
              <span>PARA PO!</span>
            </Link>
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-6"
            >
              {TOP_NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "text-primary font-bold border-b-2 border-primary pb-1 font-body-sm text-body-sm transition-all duration-200 active:scale-95"
                        : "text-on-surface-variant font-body-sm text-body-sm font-medium px-2 py-1 rounded-lg hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 active:scale-95"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 relative">
            <div className="hidden lg:flex items-center relative w-64 xl:w-72">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[20px] pointer-events-none">
                search
              </span>
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-container-low border border-outline-variant text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-surface-container-low border border-outline-variant text-label-sm font-label-sm text-primary hover:bg-surface-container transition-colors"
              title="Switch to Commuter Mobile Portal"
            >
              <span className="material-symbols-outlined text-[16px]">
                smartphone
              </span>
              <span>Commuter View</span>
            </Link>

            <button
              aria-label="Notifications"
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setHelpOpen(false);
              }}
              className="relative p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-error border-2 border-surface-container-lowest" />
            </button>

            <button
              aria-label="Help"
              type="button"
              onClick={() => {
                setHelpOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined">help</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <span className="material-symbols-outlined">logout</span>
            </button>

            <div className="h-6 w-px bg-outline-variant mx-1 hidden sm:block" />

            <Link
              href="/admin/settings"
              className="flex items-center gap-2.5 p-1 pr-2 rounded-full hover:bg-surface-container-low transition-all duration-200 active:scale-95"
              title="Admin Profile & System Settings"
            >
              <AdminAvatar className="w-8 h-8 rounded-full object-cover border border-outline-variant" />
              <div className="hidden xl:block text-left">
                <p className="font-body-sm text-body-sm font-semibold text-on-surface leading-none">
                  Dir. M. Santos
                </p>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                  TFRB Chief
                </p>
              </div>
            </Link>

            {/* Notifications Popover */}
            {notifOpen && (
              <div className="absolute right-0 top-14 w-80 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-4 space-y-3 z-50">
                <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    Dispatch Alerts (3)
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      close
                    </span>
                  </button>
                </div>
                <div className="space-y-2.5 text-body-sm font-body-sm">
                  <Link
                    href="/admin"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <p className="font-semibold text-primary">
                      #PP-TAG-2025-8840 • Pending Review
                    </p>
                    <p className="text-on-surface-variant">
                      SIG-042 overcharging report awaiting triage.
                    </p>
                  </Link>
                  <Link
                    href="/admin/toda"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <p className="font-semibold text-secondary">
                      SIG-TODA Compliance Alert
                    </p>
                    <p className="text-on-surface-variant">
                      5 active complaints under probation watch.
                    </p>
                  </Link>
                  <Link
                    href="/admin/fare-matrix"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <p className="font-semibold text-error">
                      TUK-TODA #03 Flagged
                    </p>
                    <p className="text-on-surface-variant">
                      11 overcharge reports flagged for TMO audit.
                    </p>
                  </Link>
                </div>
              </div>
            )}

            {/* Help Popover */}
            {helpOpen && (
              <div className="absolute right-0 top-14 w-80 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-4 space-y-3 z-50">
                <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    TFRB &amp; POSO Desk Guide
                  </span>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      close
                    </span>
                  </button>
                </div>
                <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">
                  Navigate between <strong>Reports Queue</strong>,{" "}
                  <strong>TODA Registry</strong>, <strong>Fare Matrix</strong>,{" "}
                  <strong>Analytics</strong>, and{" "}
                  <strong>System Settings</strong> using the top bar or left
                  sidebar.
                </p>
                <div className="flex gap-2 pt-1">
                  <Link
                    href="/"
                    onClick={() => setHelpOpen(false)}
                    className="flex-1 h-9 rounded-lg bg-primary text-on-primary text-label-sm font-label-sm flex items-center justify-center"
                  >
                    Open Commuter App
                  </Link>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="px-3 h-9 rounded-lg border border-outline-variant text-label-sm font-label-sm text-on-surface cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-surface-container-lowest border-b border-outline-variant shadow-lg px-4 py-4 space-y-2 z-40">
            {[
              { href: "/admin", label: "Reports Queue", icon: "assignment" },
              { href: "/admin/toda", label: "TODA Registry", icon: "local_taxi" },
              {
                href: "/admin/fare-matrix",
                label: "Fare Matrix",
                icon: "payments",
              },
              { href: "/admin/analytics", label: "Analytics", icon: "analytics" },
              {
                href: "/admin/settings",
                label: "System Settings",
                icon: "settings",
              },
            ].map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-body-sm ${
                    active
                      ? "bg-surface-container-low text-primary font-bold border-l-4 border-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-body-sm text-primary bg-primary-fixed/40 font-semibold"
            >
              <span className="material-symbols-outlined text-[20px]">
                smartphone
              </span>
              <span>Switch to Commuter App</span>
            </Link>
          </div>
        )}
      </header>

      {/* Main Workspace: Left SideNavBar + Content */}
      <div className="flex flex-1 min-h-0 w-full">
        <AdminSidebar onQuickDispatch={() => setDispatchModalOpen(true)} />

        {/* Page Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {isLoading ? (
            <p role="status" className="p-8 text-body-sm text-on-surface-variant">
              Loading database records...
            </p>
          ) : (
            children
          )}
        </div>
      </div>

      {/* Quick Dispatch Modal */}
      {dispatchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setDispatchModalOpen(false)}
        >
          <form
            onSubmit={handleQuickDispatch}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  campaign
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  POSO Quick Dispatch
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-1.5">
              <label className="block font-body-sm text-body-sm font-semibold text-on-surface">
                Target Dispatch Desk / Marshal
              </label>
              <select
                value={dispatchUnit}
                onChange={(e) => setDispatchUnit(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface"
              >
                <option>WBNHS-TODA Marshal Desk</option>
                <option>SIG-TODA Patrol Unit</option>
                <option>DOST-TODA Terminal Desk</option>
                <option>TMO Field Enforcement Team</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block font-body-sm text-body-sm font-semibold text-on-surface">
                Advisory / Action Directive
              </label>
              <textarea
                rows={3}
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
                placeholder="e.g. Verify student discount compliance at Gate 1 terminal..."
                className="w-full p-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-outline-variant text-body-sm font-body-sm font-semibold text-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-body-sm font-body-sm font-semibold hover:bg-primary cursor-pointer"
              >
                Transmit Alert
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
