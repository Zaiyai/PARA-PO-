"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import {
  ADMIN_ASSETS,
  AdminReport,
  AdminRoleRecord,
  AuditChange,
  FareRouteRecord,
  FareStatus,
  INITIAL_ADMIN_REPORTS,
  INITIAL_ADMIN_ROLES,
  INITIAL_AUDIT_CHANGES,
  INITIAL_FARE_ROUTES,
  INITIAL_TODA_REGISTRY,
  ReportStatus,
  TodaRecord,
  TodaStanding,
} from "@/lib/admin-data";

interface AdminContextValue {
  reports: AdminReport[];
  updateReportStatus: (id: string, status: ReportStatus) => void;
  todas: TodaRecord[];
  addToda: (toda: TodaRecord) => void;
  updateTodaStatus: (code: string, status: TodaStanding) => void;
  fareRoutes: FareRouteRecord[];
  updateFareRoute: (
    code: string,
    updates: Partial<Pick<FareRouteRecord, "regular" | "discount" | "solo" | "status">>
  ) => void;
  addFareRoute: (route: FareRouteRecord) => void;
  roles: AdminRoleRecord[];
  addRole: (role: Omit<AdminRoleRecord, "id">) => void;
  updateRole: (id: string, updates: Partial<AdminRoleRecord>) => void;
  auditChanges: AuditChange[];
  addAuditChange: (summary: string, meta?: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  showToast: (message: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<AdminReport[]>(INITIAL_ADMIN_REPORTS);
  const [todas, setTodas] = useState<TodaRecord[]>(INITIAL_TODA_REGISTRY);
  const [fareRoutes, setFareRoutes] =
    useState<FareRouteRecord[]>(INITIAL_FARE_ROUTES);
  const [roles, setRoles] = useState<AdminRoleRecord[]>(INITIAL_ADMIN_ROLES);
  const [auditChanges, setAuditChanges] = useState<AuditChange[]>(
    INITIAL_AUDIT_CHANGES
  );
  const [globalSearch, setGlobalSearch] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const updateReportStatus = useCallback(
    (id: string, status: ReportStatus) => {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    },
    []
  );

  const addToda = useCallback((toda: TodaRecord) => {
    setTodas((prev) => [toda, ...prev]);
  }, []);

  const updateTodaStatus = useCallback((code: string, status: TodaStanding) => {
    setTodas((prev) =>
      prev.map((t) => (t.code === code ? { ...t, status } : t))
    );
  }, []);

  const updateFareRoute = useCallback(
    (
      code: string,
      updates: Partial<Pick<FareRouteRecord, "regular" | "discount" | "solo" | "status">>
    ) => {
      setFareRoutes((prev) =>
        prev.map((f) => (f.code === code ? { ...f, ...updates } : f))
      );
    },
    []
  );

  const addFareRoute = useCallback((route: FareRouteRecord) => {
    setFareRoutes((prev) => [route, ...prev]);
  }, []);

  const addRole = useCallback((role: Omit<AdminRoleRecord, "id">) => {
    setRoles((prev) => [...prev, { ...role, id: `role-${Date.now()}` }]);
  }, []);

  const updateRole = useCallback(
    (id: string, updates: Partial<AdminRoleRecord>) => {
      setRoles((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
      );
    },
    []
  );

  const addAuditChange = useCallback(
    (summary: string, meta = "Just now • Dir. M. Santos") => {
      setAuditChanges((prev) => [
        {
          id: `audit-${Date.now()}`,
          summary,
          meta,
          dotColor: "primary",
        },
        ...prev,
      ]);
    },
    []
  );

  return (
    <AdminContext.Provider
      value={{
        reports,
        updateReportStatus,
        todas,
        addToda,
        updateTodaStatus,
        fareRoutes,
        updateFareRoute,
        addFareRoute,
        roles,
        addRole,
        updateRole,
        auditChanges,
        addAuditChange,
        globalSearch,
        setGlobalSearch,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-lg text-body-sm font-body-sm font-medium border border-outline/30"
        >
          <span className="material-symbols-outlined text-secondary-container text-[20px]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return ctx;
}

export function AdminAvatar({
  className = "w-8 h-8 rounded-full object-cover border border-outline-variant",
}: {
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold`}
      >
        MS
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={ADMIN_ASSETS.avatarUrl}
      alt="TFRB Admin Profile Avatar"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function TfrbSeal({
  className = "w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0",
}: {
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary-fixed text-primary flex items-center justify-center`}
      >
        <span className="material-symbols-outlined text-[20px]">verified</span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={ADMIN_ASSETS.tfrbSealUrl}
      alt="Taguig City TFRB Seal"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export type { FareStatus };
