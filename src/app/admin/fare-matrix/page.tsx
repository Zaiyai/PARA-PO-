"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminContext";
import { FareRouteRecord, FareStatus } from "@/lib/admin-data";

function FareStatusBadge({ status }: { status: FareStatus }) {
  if (status === "Verified") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm bg-primary-fixed text-on-primary-fixed-variant">
        <span className="material-symbols-outlined text-[14px]">
          check_circle
        </span>
        Verified
      </span>
    );
  }
  if (status === "Pending Review") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm bg-secondary-fixed text-on-secondary-fixed-variant">
        <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
        Pending Review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm bg-error-container text-on-error-container">
      <span className="material-symbols-outlined text-[14px]">flag</span>
      Flagged
    </span>
  );
}

function FareMatrixContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const {
    fareRoutes,
    todas,
    updateFareRoute,
    addFareRoute,
    deleteFareRoute,
    globalSearch,
    showToast,
  } = useAdmin();

  const [selectedCode, setSelectedCode] = useState<string>(
    fareRoutes[0]?.code ?? "WBNHS-TODA #04"
  );
  const [localSearch, setLocalSearch] = useState(initialQuery);
  const [barangayFilter, setBarangayFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | FareStatus>("all");

  const selectedRoute: FareRouteRecord | undefined =
    fareRoutes.find((f) => f.code === selectedCode) ?? fareRoutes[0];

  const [draftRegular, setDraftRegular] = useState<string>(
    selectedRoute ? selectedRoute.regular.toFixed(2) : "15.00"
  );
  const [draftSolo, setDraftSolo] = useState<string>(
    selectedRoute ? selectedRoute.solo.toFixed(2) : "40.00"
  );

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newRoute, setNewRoute] = useState({
    code: "",
    origin: "",
    destination: "",
    todaCode: "",
    distance: "2.0 km",
    barangayKey: "western-bicutan" as FareRouteRecord["barangayKey"],
    regular: "15.00",
    solo: "40.00",
  });

  const handleSelectRow = (row: FareRouteRecord) => {
    setSelectedCode(row.code);
    setDraftRegular(row.regular.toFixed(2));
    setDraftSolo(row.solo.toFixed(2));
  };

  const parsedRegular = parseFloat(draftRegular);
  const computedDiscount =
    !isNaN(parsedRegular) && parsedRegular >= 0
      ? (Math.round(parsedRegular * 0.8 * 100) / 100).toFixed(2)
      : selectedRoute?.discount.toFixed(2) ?? "12.00";

  const filteredRoutes = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return fareRoutes.filter((f) => {
      const matchesStatus = statusFilter === "all" || f.status === statusFilter;
      const matchesBarangay =
        barangayFilter === "all" || f.barangayKey === barangayFilter;
      const matchesQuery =
        !q ||
        f.code.toLowerCase().includes(q) ||
        f.route.toLowerCase().includes(q) ||
        f.via.toLowerCase().includes(q) ||
        f.barangayKey.toLowerCase().includes(q);
      return matchesStatus && matchesBarangay && matchesQuery;
    });
  }, [fareRoutes, localSearch, globalSearch, statusFilter, barangayFilter]);

  const handleSavePublish = async () => {
    if (!selectedRoute) return;
    const reg = parseFloat(draftRegular);
    const soloVal = parseFloat(draftSolo);
    const validReg = !isNaN(reg) && reg >= 0 ? reg : selectedRoute.regular;
    const validSolo = !isNaN(soloVal) && soloVal >= 0 ? soloVal : selectedRoute.solo;
    const disc = Math.round(validReg * 0.8 * 100) / 100;
    if (await updateFareRoute(selectedRoute.code, {
      regular: validReg,
      discount: disc,
      solo: validSolo,
      status: "Verified",
    })) {
      showToast(`Published updated tariff for ${selectedRoute.code}.`);
    }
  };

  const handleAddRouteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newRoute.code.trim() ||
      !newRoute.origin.trim() ||
      !newRoute.destination.trim() ||
      !newRoute.todaCode
    ) {
      return;
    }
    const reg = parseFloat(newRoute.regular) || 15;
    const solo = parseFloat(newRoute.solo) || 40;
    const disc = Math.round(reg * 0.8 * 100) / 100;
    const created: FareRouteRecord = {
      code: newRoute.code.trim().toUpperCase(),
      route: `${newRoute.origin.trim()} ⇄ ${newRoute.destination.trim()}`,
      routeDisplay: `${newRoute.origin.trim()} -> ${newRoute.destination.trim()}`,
      via: `Official TFRB Corridor • ${newRoute.distance}`,
      barangayKey: newRoute.barangayKey,
      distance: newRoute.distance,
      regular: reg,
      discount: disc,
      solo,
      ordinance: "Taguig Ord. No. 2025-04",
      inspection: "Today",
      reports: "0 incidents flagged",
      status: "Verified",
    };
    if (
      !(await addFareRoute(
        created,
        newRoute.todaCode,
        newRoute.origin.trim(),
        newRoute.destination.trim()
      ))
    ) return;
    handleSelectRow(created);
    setAddModalOpen(false);
    setNewRoute({
      code: "",
      origin: "",
      destination: "",
      todaCode: "",
      distance: "2.0 km",
      barangayKey: "western-bicutan",
      regular: "15.00",
      solo: "40.00",
    });
    showToast(`Added route tariff ${created.code} to Official Fare Matrix.`);
  };

  const handleDeleteRoute = async () => {
    if (
      !selectedRoute ||
      !window.confirm(`Permanently delete fare route ${selectedRoute.code}?`)
    ) {
      return;
    }
    if (await deleteFareRoute(selectedRoute.code)) {
      setSelectedCode("");
      showToast(`${selectedRoute.code} was deleted.`);
    }
  };

  const verifiedCount =
    131 + (fareRoutes.filter((f) => f.status === "Verified").length - 4);
  const pendingCount =
    8 + (fareRoutes.filter((f) => f.status === "Pending Review").length - 1);
  const flaggedCount =
    3 + (fareRoutes.filter((f) => f.status === "Flagged").length - 1);

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-x-hidden">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-on-surface">
            Official Fare Matrix &amp; Tariff Ordinance
          </h1>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Manage Taguig City tricycle fare rates, RA 11314 20%
            student/PWD/senior discounts, and special trip tariffs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              showToast("Generating Taguig Ord. No. 2025-04 Official Tariff PDF...")
            }
            className="inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-body-sm font-body-sm font-semibold hover:bg-surface-container-low transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              picture_as_pdf
            </span>
            <span>Export Tariff PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary-container text-on-primary text-body-sm font-body-sm font-semibold hover:bg-primary transition-all duration-200 active:scale-95 shadow-sm cursor-pointer"
          >
            <span>+ Add Route Tariff</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <section
        aria-label="Fare Matrix Key Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
          <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">
            ACTIVE ROUTES
          </p>
          <div className="flex flex-wrap items-baseline justify-between mt-2 gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {142 + (fareRoutes.length - 6)}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-primary-fixed text-on-primary-fixed-variant whitespace-nowrap">
              Across 38 TODAs
            </span>
          </div>
        </div>
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
          <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">
            BASE REGULAR FARE
          </p>
          <div className="flex flex-wrap items-baseline justify-between mt-2 gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              ₱14.00
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-surface-container text-on-surface-variant whitespace-nowrap">
              First 1.5 km
            </span>
          </div>
        </div>
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
          <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">
            STUDENT / PWD / SENIOR
          </p>
          <div className="flex flex-wrap items-baseline justify-between mt-2 gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              20% Off
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-secondary-fixed text-on-secondary-fixed-variant whitespace-nowrap">
              RA 11314 Mandated
            </span>
          </div>
        </div>
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
          <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">
            TARIFA COMPLIANCE
          </p>
          <div className="flex flex-wrap items-baseline justify-between mt-2 gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-primary">
              92.1%
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-surface-container-low text-on-surface-variant whitespace-nowrap">
              Last audit: Oct 2025
            </span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined text-on-surface-variant text-[18px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter by route, TODA, or barangay..."
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div className="w-full md:w-56">
            <select
              value={barangayFilter}
              onChange={(e) => setBarangayFilter(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="all">All Barangays</option>
              <option value="western-bicutan">Western Bicutan</option>
              <option value="upper-bicutan">Upper Bicutan</option>
              <option value="signal-village">Central Signal Village</option>
              <option value="bagumbayan">Bagumbayan</option>
              <option value="tuktukan">Tuktukan</option>
              <option value="ligid-tipas">Ligid-Tipas</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              { key: "all", label: `All Routes (${142 + (fareRoutes.length - 6)})` },
              { key: "Verified", label: `Verified (${verifiedCount})` },
              {
                key: "Pending Review",
                label: `Pending Review (${pendingCount})`,
              },
              { key: "Flagged", label: `Flagged (${flaggedCount})` },
            ] as const
          ).map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key)}
                className={
                  active
                    ? "px-3.5 py-1.5 rounded-full text-label-md font-label-md bg-primary-container text-on-primary transition-all cursor-pointer"
                    : "px-3.5 py-1.5 rounded-full text-label-md font-label-md bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Workspace: Data Table + Right-hand Inspection & Edit Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    ROUTE &amp; TODA
                  </th>
                  <th className="py-3.5 px-3 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    DISTANCE
                  </th>
                  <th className="py-3.5 px-3 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    REGULAR FARE
                  </th>
                  <th className="py-3.5 px-3 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    STUDENT / PWD (20% OFF)
                  </th>
                  <th className="py-3.5 px-3 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    SPECIAL SOLO
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    STATUS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-body-sm font-body-sm">
                {filteredRoutes.map((row) => {
                  const selected = selectedRoute?.code === row.code;
                  return (
                    <tr
                      key={row.code}
                      onClick={() => handleSelectRow(row)}
                      className={`cursor-pointer transition-colors ${
                        selected
                          ? "bg-surface-container-low/70 border-l-4 border-l-primary-container"
                          : "hover:bg-surface-container-low/50"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-on-surface">
                          {row.routeDisplay}
                        </p>
                        <p className="text-label-sm font-label-sm text-primary mt-0.5">
                          {row.code}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-on-surface-variant font-mono">
                        {row.distance}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-on-surface font-mono">
                        ₱{row.regular.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-primary font-mono">
                        ₱{row.discount.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3 text-on-surface font-mono">
                        ₱{row.solo.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <FareStatusBadge status={row.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right-hand Inspection & Edit Panel */}
        {selectedRoute && (
          <aside className="xl:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-surface-container-low border border-outline-variant text-label-sm font-label-sm text-primary">
                  {selectedRoute.code}
                </span>
                <FareStatusBadge status={selectedRoute.status} />
              </div>
              <h2 className="text-headline-sm font-headline-sm text-on-surface mt-3">
                {selectedRoute.route}
              </h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
                {selectedRoute.via}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant space-y-3.5">
              <h3 className="text-label-sm font-label-sm text-on-surface-variant uppercase">
                Tariff Breakdown
              </h3>
              <div>
                <label
                  htmlFor="inputRegularRate"
                  className="block text-body-sm font-body-sm font-medium text-on-surface mb-1"
                >
                  Regular Passenger Rate
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono font-semibold">
                    ₱
                  </span>
                  <input
                    id="inputRegularRate"
                    type="number"
                    step="0.50"
                    min="0"
                    value={draftRegular}
                    onChange={(e) => setDraftRegular(e.target.value)}
                    className="w-full h-11 pl-8 pr-3 rounded-lg bg-surface-container-lowest border border-outline-variant font-mono font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant">
                <div>
                  <p className="text-body-sm font-body-sm font-medium text-on-surface">
                    Student / PWD / Senior
                  </p>
                  <p className="text-label-sm font-label-sm text-on-surface-variant">
                    RA 11314 (Auto-calculated 20% off)
                  </p>
                </div>
                <span className="text-headline-sm font-headline-sm font-mono text-primary">
                  ₱{computedDiscount}
                </span>
              </div>

              <div>
                <label
                  htmlFor="inputSoloRate"
                  className="block text-body-sm font-body-sm font-medium text-on-surface mb-1"
                >
                  Special / Solo Trip Rate
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono font-semibold">
                    ₱
                  </span>
                  <input
                    id="inputSoloRate"
                    type="number"
                    step="1.00"
                    min="0"
                    value={draftSolo}
                    onChange={(e) => setDraftSolo(e.target.value)}
                    className="w-full h-11 pl-8 pr-3 rounded-lg bg-surface-container-lowest border border-outline-variant font-mono font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-body-sm font-body-sm border-t border-outline-variant pt-4">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">City Ordinance</span>
                <span className="font-semibold text-on-surface">
                  {selectedRoute.ordinance}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">
                  Last Tarifa Inspection
                </span>
                <span className="font-semibold text-on-surface">
                  {selectedRoute.inspection}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">
                  Overcharge Reports (30d)
                </span>
                <span className="font-semibold text-error">
                  {selectedRoute.reports}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleSavePublish}
                className="w-full h-11 rounded-lg bg-primary-container text-on-primary text-body-sm font-body-sm font-semibold hover:bg-primary transition-all duration-200 active:scale-95 shadow-sm cursor-pointer"
              >
                Save &amp; Publish Tariff
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    `Tariff update pushed to ${selectedRoute.code} terminal signage.`
                  )
                }
                className="w-full h-11 rounded-lg bg-secondary-container text-on-secondary-fixed text-body-sm font-body-sm font-semibold hover:bg-secondary-fixed-dim transition-all duration-200 active:scale-95 cursor-pointer"
              >
                Push Update to TODA
              </button>
              <button
                type="button"
                onClick={() => {
                  void (async () => {
                    if (
                      await updateFareRoute(selectedRoute.code, {
                        status: "Flagged",
                      })
                    ) {
                      showToast(
                        `${selectedRoute.code} flagged for TMO tariff audit.`
                      );
                    }
                  })();
                }}
                className="w-full h-11 rounded-lg bg-surface-container-lowest border border-error text-error text-body-sm font-body-sm font-semibold hover:bg-error-container/40 transition-all duration-200 active:scale-95 cursor-pointer"
              >
                Flag for TMO Audit
              </button>
              <button
                type="button"
                onClick={handleDeleteRoute}
                className="w-full h-10 rounded-lg border border-error text-error text-body-sm font-body-sm font-semibold hover:bg-error-container/40 cursor-pointer"
              >
                Delete Fare Route
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Add Route Tariff Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onSubmit={handleAddRouteSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Add Route Tariff
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  TODA Route Code
                </label>
                <input
                  required
                  value={newRoute.code}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, code: e.target.value })
                  }
                  placeholder="WBNHS-TODA #09"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  TODA
                </label>
                <select
                  required
                  value={newRoute.todaCode}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, todaCode: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                >
                  <option value="">Select a registered TODA</option>
                  {todas.map((toda) => (
                    <option key={toda.code} value={toda.code}>
                      {toda.code} — {toda.barangay}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Distance
                </label>
                <input
                  value={newRoute.distance}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, distance: e.target.value })
                  }
                  placeholder="2.0 km"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Origin
                </label>
                <input
                  required
                  value={newRoute.origin}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, origin: e.target.value })
                  }
                  placeholder="Pinagsama Gate"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Destination
                </label>
                <input
                  required
                  value={newRoute.destination}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, destination: e.target.value })
                  }
                  placeholder="Waterfun C5"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Regular Fare (₱)
                </label>
                <input
                  type="number"
                  step="0.50"
                  value={newRoute.regular}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, regular: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Special Solo (₱)
                </label>
                <input
                  type="number"
                  step="1.00"
                  value={newRoute.solo}
                  onChange={(e) =>
                    setNewRoute({ ...newRoute, solo: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-outline-variant text-body-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-body-sm font-semibold hover:bg-primary cursor-pointer"
              >
                Add Tariff
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function FareMatrixPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-body-sm font-body-sm text-on-surface-variant">
          Loading Official Fare Matrix...
        </div>
      }
    >
      <FareMatrixContent />
    </Suspense>
  );
}
