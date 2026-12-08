"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ADMIN_ASSETS,
  AdminReport,
  AdminRoleRecord,
  AuditChange,
  FareRouteRecord,
  FareStatus,
  INITIAL_ADMIN_ROLES,
  INITIAL_AUDIT_CHANGES,
  ReportStatus,
  TodaRecord,
  TodaStanding,
} from "@/lib/admin-data";

interface AdminContextValue {
  reports: AdminReport[];
  updateReportStatus: (id: string, status: ReportStatus) => Promise<boolean>;
  deleteReport: (id: string) => Promise<boolean>;
  todas: TodaRecord[];
  addToda: (toda: TodaRecord) => Promise<boolean>;
  updateTodaStatus: (code: string, status: TodaStanding) => Promise<boolean>;
  deleteToda: (code: string) => Promise<boolean>;
  fareRoutes: FareRouteRecord[];
  updateFareRoute: (
    code: string,
    updates: Partial<Pick<FareRouteRecord, "regular" | "discount" | "solo" | "status">>
  ) => Promise<boolean>;
  addFareRoute: (
    route: FareRouteRecord,
    todaCode: string,
    origin: string,
    destination: string
  ) => Promise<boolean>;
  deleteFareRoute: (code: string) => Promise<boolean>;
  roles: AdminRoleRecord[];
  addRole: (role: Omit<AdminRoleRecord, "id">) => void;
  updateRole: (id: string, updates: Partial<AdminRoleRecord>) => void;
  auditChanges: AuditChange[];
  addAuditChange: (summary: string, meta?: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  showToast: (message: string) => void;
  isLoading: boolean;
}

const AdminContext = createContext<AdminContextValue | null>(null);

async function requestAdminApi<T>(
  resource: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: object
): Promise<T> {
  const response = await fetch(`/api/admin?resource=${resource}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null &&
      "error" in result &&
      typeof result.error === "string"
        ? result.error
        : "The database request failed.";
    throw new Error(message);
  }
  return result as T;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [todas, setTodas] = useState<TodaRecord[]>([]);
  const [fareRoutes, setFareRoutes] = useState<FareRouteRecord[]>([]);
  const [roles, setRoles] = useState<AdminRoleRecord[]>(INITIAL_ADMIN_ROLES);
  const [auditChanges, setAuditChanges] = useState<AuditChange[]>(
    INITIAL_AUDIT_CHANGES
  );
  const [globalSearch, setGlobalSearch] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      requestAdminApi<AdminReport[]>("reports", "GET"),
      requestAdminApi<TodaRecord[]>("todas", "GET"),
      requestAdminApi<FareRouteRecord[]>("fare-routes", "GET"),
    ])
      .then(([loadedReports, loadedTodas, loadedFareRoutes]) => {
        if (!active) return;
        setReports(loadedReports);
        setTodas(loadedTodas);
        setFareRoutes(loadedFareRoutes);
      })
      .catch((error: unknown) => {
        if (active) {
          showToast(
            error instanceof Error
              ? error.message
              : "Unable to load records from the database."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  const updateReportStatus = useCallback(
    async (id: string, status: ReportStatus) => {
      try {
        await requestAdminApi("reports", "PATCH", { id, status });
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Report update failed.");
        return false;
      }
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      return true;
    },
    [showToast]
  );

  const deleteReport = useCallback(async (id: string) => {
    try {
      await requestAdminApi("reports", "DELETE", { id });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Report deletion failed.");
      return false;
    }
    setReports((prev) => prev.filter((report) => report.id !== id));
    return true;
  }, [showToast]);

  const addToda = useCallback(async (toda: TodaRecord) => {
    try {
      const created = await requestAdminApi<TodaRecord>("todas", "POST", toda);
      setTodas((prev) => [created, ...prev]);
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "TODA creation failed.");
      return false;
    }
  }, [showToast]);

  const updateTodaStatus = useCallback(async (code: string, status: TodaStanding) => {
    try {
      await requestAdminApi("todas", "PATCH", { code, status });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "TODA update failed.");
      return false;
    }
    setTodas((prev) =>
      prev.map((t) => (t.code === code ? { ...t, status } : t))
    );
    return true;
  }, [showToast]);

  const deleteToda = useCallback(async (code: string) => {
    try {
      await requestAdminApi("todas", "DELETE", { code });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "TODA deletion failed.");
      return false;
    }
    setTodas((prev) => prev.filter((toda) => toda.code !== code));
    return true;
  }, [showToast]);

  const updateFareRoute = useCallback(
    async (
      code: string,
      updates: Partial<Pick<FareRouteRecord, "regular" | "discount" | "solo" | "status">>
    ) => {
      try {
        await requestAdminApi("fare-routes", "PATCH", { code, ...updates });
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Fare route update failed.");
        return false;
      }
      setFareRoutes((prev) =>
        prev.map((f) => (f.code === code ? { ...f, ...updates } : f))
      );
      return true;
    },
    [showToast]
  );

  const addFareRoute = useCallback(async (
    route: FareRouteRecord,
    todaCode: string,
    origin: string,
    destination: string
  ) => {
    try {
      const created = await requestAdminApi<FareRouteRecord>("fare-routes", "POST", {
        code: route.code,
        origin,
        destination,
        distance: route.distance,
        via: route.via,
        regular: route.regular,
        solo: route.solo,
        ordinance: route.ordinance,
        todaCode,
      });
      setFareRoutes((prev) => [created, ...prev]);
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Fare route creation failed.");
      return false;
    }
  }, [showToast]);

  const deleteFareRoute = useCallback(async (code: string) => {
    try {
      await requestAdminApi("fare-routes", "DELETE", { code });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Fare route deletion failed.");
      return false;
    }
    setFareRoutes((prev) => prev.filter((route) => route.code !== code));
    return true;
  }, [showToast]);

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
        deleteReport,
        todas,
        addToda,
        updateTodaStatus,
        deleteToda,
        fareRoutes,
        updateFareRoute,
        addFareRoute,
        deleteFareRoute,
        roles,
        addRole,
        updateRole,
        auditChanges,
        addAuditChange,
        globalSearch,
        setGlobalSearch,
        showToast,
        isLoading,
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
