"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminContext";
import { TodaRecord, TodaStanding } from "@/lib/admin-data";

function StandingBadge({ status }: { status: TodaStanding }) {
  if (status === "Good Standing") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
        Good Standing
      </span>
    );
  }
  if (status === "Probation") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-label-sm font-label-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
        Probation
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-label-sm font-label-sm">
      <span className="w-1.5 h-1.5 rounded-full bg-error" />
      Suspended
    </span>
  );
}

function TodaRegistryContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code");

  const {
    todas,
    addToda,
    updateTodaStatus,
    deleteToda,
    globalSearch,
    showToast,
  } = useAdmin();

  const [selectedCode, setSelectedCode] = useState<string>(
    initialCode && todas.some((t) => t.code === initialCode)
      ? initialCode
      : todas[0]?.code ?? "WBNHS-TODA"
  );
  const [localSearch, setLocalSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [standingFilter, setStandingFilter] = useState<"all" | TodaStanding>(
    "all"
  );
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [newToda, setNewToda] = useState({
    code: "",
    name: "",
    district: "District 2" as "District 1" | "District 2",
    barangay: "",
    president: "",
    unitsCount: 60,
    location: "",
  });

  const filteredTodas = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return todas.filter((t) => {
      const matchesStanding =
        standingFilter === "all" || t.status === standingFilter;
      const matchesDistrict =
        districtFilter === "all" || t.district === districtFilter;
      const matchesQuery =
        !q ||
        t.code.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.barangay.toLowerCase().includes(q) ||
        t.president.toLowerCase().includes(q);
      return matchesStanding && matchesDistrict && matchesQuery;
    });
  }, [todas, localSearch, globalSearch, standingFilter, districtFilter]);

  const selectedToda: TodaRecord | undefined =
    todas.find((t) => t.code === selectedCode) ?? filteredTodas[0] ?? todas[0];

  const handleExportRegistry = () => {
    const header =
      "Code,Name,District,Barangay,President,Active Units,Compliance Status,Open Complaints\n";
    const rows = filteredTodas
      .map((t) =>
        [
          t.code,
          `"${t.name}"`,
          t.district,
          t.barangay,
          `"${t.president}"`,
          t.unitsCount,
          t.status,
          t.activeComplaints,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "para-po-toda-registry.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredTodas.length} TODA records.`);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = newToda.code.trim().toUpperCase();
    if (!code || !newToda.name.trim()) return;
    const created = await addToda({
      code,
      name: newToda.name.trim(),
      district: newToda.district,
      barangay: newToda.barangay.trim() || "Taguig City",
      president: newToda.president.trim() || "Pres. TBD",
      unitsCount: Number(newToda.unitsCount) || 50,
      status: "Good Standing",
      activeComplaints: 0,
      location: newToda.location.trim() || "Main Barangay Terminal",
      contact: "(02) 8555-7676",
      hours: "Mon-Sat, 6:00 AM - 8:00 PM",
      unitsLabel: `${Number(newToda.unitsCount) || 50} Registered Sidecars`,
      tarifa: "2025 Official Tarifa: Verified & Posted",
      inspection: "Last Inspection: Today",
      incidents: "0 reports this month • 100% resolved within 72h",
    });
    if (!created) return;
    setSelectedCode(code);
    setRegisterModalOpen(false);
    setNewToda({
      code: "",
      name: "",
      district: "District 2",
      barangay: "",
      president: "",
      unitsCount: 60,
      location: "",
    });
    showToast(`Registered ${code} in TODA Franchise Directory.`);
  };

  const handleUpdateStatus = async (code: string, status: TodaStanding) => {
    if (await updateTodaStatus(code, status)) {
      showToast(`${code} standing updated to ${status}.`);
    }
  };

  const handleDeleteToda = async () => {
    if (
      !selectedToda ||
      !window.confirm(`Permanently delete ${selectedToda.code}?`)
    ) {
      return;
    }
    if (await deleteToda(selectedToda.code)) {
      setSelectedCode("");
      showToast(`${selectedToda.code} was deleted.`);
    }
  };

  const compliantCount =
    35 + (todas.filter((t) => t.status === "Good Standing").length - 4);
  const probationCount =
    2 + (todas.filter((t) => t.status === "Probation").length - 1);
  const suspendedCount =
    1 + (todas.filter((t) => t.status === "Suspended").length - 1);

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-on-surface">
            TODA Registry &amp; Franchise Directory
          </h1>
          <p className="text-body-sm font-body-sm text-on-surface-variant max-w-2xl">
            Manage registered Tricycle Operators and Drivers Associations,
            franchise compliance, and terminal assignments across Taguig City.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportRegistry}
            className="h-11 px-4 rounded-lg bg-secondary-container text-on-secondary-fixed font-label-md text-label-md font-semibold hover:bg-secondary-fixed-dim transition-all duration-200 active:scale-95 flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">download</span>
            <span>Export Registry</span>
          </button>
          <button
            type="button"
            onClick={() => setRegisterModalOpen(true)}
            className="h-11 px-5 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container transition-all duration-200 active:scale-95 flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>+ Register New TODA</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row (4 Cards) */}
      <section
        aria-label="Registry Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">
              REGISTERED TODAs
            </span>
            <span className="material-symbols-outlined text-primary text-xl">
              groups
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {38 + (todas.length - 6)}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm whitespace-nowrap">
              District 1 &amp; 2
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">
              ACTIVE FRANCHISED UNITS
            </span>
            <span className="material-symbols-outlined text-primary text-xl">
              two_wheeler
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              4,210
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-label-sm font-label-sm whitespace-nowrap">
              +45 this quarter
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">
              COMPLIANT STANDING
            </span>
            <span className="material-symbols-outlined text-primary text-xl">
              verified
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {compliantCount}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm whitespace-nowrap">
              92.1% Tarifa posted
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">
              UNDER SUSPENSION / PROBATION
            </span>
            <span className="material-symbols-outlined text-error text-xl">
              gavel
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-error">
              {probationCount + suspendedCount}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-label-sm font-label-sm whitespace-nowrap">
              Pending TMO review
            </span>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter by TODA code, name, or barangay..."
              className="w-full h-11 pl-10 pr-3 rounded-lg border border-outline-variant bg-surface text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-11 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm font-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All Districts</option>
            <option value="District 1">District 1</option>
            <option value="District 2">District 2</option>
          </select>
        </div>

        {/* Standing Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "all", label: `All (${38 + (todas.length - 6)})` },
              {
                key: "Good Standing",
                label: `Good Standing (${compliantCount})`,
              },
              { key: "Probation", label: `Probation (${probationCount})` },
              { key: "Suspended", label: `Suspended (${suspendedCount})` },
            ] as const
          ).map((pill) => {
            const active = standingFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStandingFilter(pill.key)}
                className={
                  active
                    ? "px-3.5 py-1.5 rounded-full text-label-sm font-label-sm bg-primary text-on-primary transition-all cursor-pointer"
                    : "px-3.5 py-1.5 rounded-full text-label-sm font-label-sm bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Workspace: TODA Registry Table + Right-hand Inspection Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    TODA CODE &amp; NAME
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    DISTRICT &amp; BARANGAY
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    PRESIDENT / MARSHAL
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    ACTIVE UNITS
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    COMPLIANCE STATUS
                  </th>
                  <th className="py-3.5 px-4 text-label-sm font-label-sm text-on-surface-variant uppercase">
                    OPEN COMPLAINTS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-body-sm font-body-sm">
                {filteredTodas.map((toda) => {
                  const selected = selectedToda?.code === toda.code;
                  return (
                    <tr
                      key={toda.code}
                      onClick={() => setSelectedCode(toda.code)}
                      className={`cursor-pointer transition-colors ${
                        selected
                          ? "bg-surface-container-low/70"
                          : "hover:bg-surface-container-low"
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-primary font-bold">
                            {toda.code}
                          </span>
                          <span className="text-on-surface font-medium">
                            {toda.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-on-surface-variant">
                        {toda.district} • {toda.barangay}
                      </td>
                      <td className="py-4 px-4 text-on-surface">
                        {toda.president}
                      </td>
                      <td className="py-4 px-4 font-label-md text-label-md text-on-surface">
                        {toda.unitsCount} units
                      </td>
                      <td className="py-4 px-4">
                        <StandingBadge status={toda.status} />
                      </td>
                      <td
                        className={`py-4 px-4 font-label-md text-label-md ${
                          toda.activeComplaints >= 4
                            ? "text-error font-semibold"
                            : "text-on-surface-variant"
                        }`}
                      >
                        {toda.activeComplaints} active
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right-hand Detail / Inspection Panel */}
        {selectedToda && (
          <aside className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 space-y-6">
            <div className="space-y-3 border-b border-outline-variant pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-primary text-on-primary text-label-sm font-label-sm">
                  {selectedToda.code}
                </span>
                <StandingBadge status={selectedToda.status} />
              </div>
              <h2 className="text-headline-md font-headline-md text-on-surface">
                {selectedToda.code} — {selectedToda.name}
              </h2>
              <div className="flex items-start gap-2 text-body-sm font-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-lg shrink-0">
                  location_on
                </span>
                <span>{selectedToda.location}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-label-sm font-label-sm text-on-surface-variant uppercase">
                Leadership &amp; Dispatch Contact
              </h3>
              <div className="bg-surface-container-low rounded-lg p-4 space-y-2.5 text-body-sm font-body-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-on-surface-variant">President</span>
                  <span className="font-semibold text-on-surface">
                    {selectedToda.president}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-on-surface-variant">Contact</span>
                  <span className="font-label-sm text-label-sm text-primary">
                    {selectedToda.contact}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-on-surface-variant">Office Hours</span>
                  <span className="text-on-surface">{selectedToda.hours}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-label-sm font-label-sm text-on-surface-variant uppercase">
                Franchise &amp; Tarifa Compliance
              </h3>
              <ul className="space-y-2.5 text-body-sm font-body-sm">
                <li className="flex items-center gap-2.5 text-on-surface">
                  <span className="material-symbols-outlined text-primary text-lg">
                    check_circle
                  </span>
                  <span>{selectedToda.unitsLabel}</span>
                </li>
                <li className="flex items-center gap-2.5 text-on-surface">
                  <span className="material-symbols-outlined text-primary text-lg">
                    verified_user
                  </span>
                  <span>{selectedToda.tarifa}</span>
                </li>
                <li className="flex items-center gap-2.5 text-on-surface-variant">
                  <span className="material-symbols-outlined text-on-surface-variant text-lg">
                    event
                  </span>
                  <span>{selectedToda.inspection}</span>
                </li>
              </ul>
            </div>

            <div className="border-l-4 border-primary bg-surface-container-low rounded-r-lg p-4 space-y-1">
              <span className="text-label-sm font-label-sm text-primary uppercase">
                Recent Incidents Summary
              </span>
              <p className="text-body-sm font-body-sm text-on-surface font-medium">
                {selectedToda.incidents}
              </p>
              <div className="pt-1 flex items-center gap-3">
                <Link
                  href={`/admin?toda=${encodeURIComponent(selectedToda.code)}`}
                  className="text-label-sm font-label-sm text-primary hover:underline"
                >
                  Open Reports Queue →
                </Link>
                <Link
                  href={`/admin/fare-matrix?q=${encodeURIComponent(
                    selectedToda.barangay
                  )}`}
                  className="text-label-sm font-label-sm text-secondary hover:underline"
                >
                  View Tariffs →
                </Link>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setUnitsModalOpen(true)}
                className="w-full h-11 rounded-lg bg-primary text-on-primary text-label-md font-label-md font-semibold hover:bg-primary-container transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">
                  visibility
                </span>
                <span>View Assigned Units</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleUpdateStatus(selectedToda.code, "Probation");
                }}
                className="w-full h-11 rounded-lg bg-secondary-container text-on-secondary-fixed text-label-md font-label-md font-semibold hover:bg-secondary-fixed-dim transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">
                  description
                </span>
                <span>Issue Compliance Notice</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextStatus =
                    selectedToda.status === "Suspended"
                      ? "Good Standing"
                      : "Suspended";
                  void handleUpdateStatus(selectedToda.code, nextStatus);
                }}
                className="w-full h-11 rounded-lg border border-error text-error text-label-md font-label-md font-semibold hover:bg-error-container/50 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">block</span>
                <span>
                  {selectedToda.status === "Suspended"
                    ? "Reinstate Franchise"
                    : "Suspend Franchise"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleDeleteToda}
                className="w-full h-10 rounded-lg border border-error text-error text-label-md font-label-md font-semibold hover:bg-error-container/40 cursor-pointer"
              >
                Delete TODA Record
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Register New TODA Modal */}
      {registerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setRegisterModalOpen(false)}
        >
          <form
            onSubmit={handleRegisterSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Register New TODA Franchise
              </h3>
              <button
                type="button"
                onClick={() => setRegisterModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  TODA Code
                </label>
                <input
                  required
                  value={newToda.code}
                  onChange={(e) =>
                    setNewToda({ ...newToda, code: e.target.value })
                  }
                  placeholder="e.g. FTI-TODA"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  District
                </label>
                <select
                  value={newToda.district}
                  onChange={(e) =>
                    setNewToda({
                      ...newToda,
                      district: e.target.value as "District 1" | "District 2",
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                >
                  <option value="District 1">District 1</option>
                  <option value="District 2">District 2</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-body-sm font-semibold mb-1">
                Association Name
              </label>
              <input
                required
                value={newToda.name}
                onChange={(e) =>
                  setNewToda({ ...newToda, name: e.target.value })
                }
                placeholder="e.g. Arca South FTI TODA"
                className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Barangay
                </label>
                <input
                  value={newToda.barangay}
                  onChange={(e) =>
                    setNewToda({ ...newToda, barangay: e.target.value })
                  }
                  placeholder="Western Bicutan"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Active Units
                </label>
                <input
                  type="number"
                  min={1}
                  value={newToda.unitsCount}
                  onChange={(e) =>
                    setNewToda({
                      ...newToda,
                      unitsCount: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-body-sm font-semibold mb-1">
                President / Marshal
              </label>
              <input
                value={newToda.president}
                onChange={(e) =>
                  setNewToda({ ...newToda, president: e.target.value })
                }
                placeholder="Pres. M. Aquino"
                className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRegisterModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-outline-variant text-body-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-primary text-on-primary text-body-sm font-semibold hover:bg-primary-container cursor-pointer"
              >
                Save Franchise
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assigned Units Preview Modal */}
      {unitsModalOpen && selectedToda && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setUnitsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                {selectedToda.code} — Sample Roster Units
              </h3>
              <button
                type="button"
                onClick={() => setUnitsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-2 text-body-sm font-body-sm">
              {[
                { body: `${selectedToda.code.split("-")[0]}-014`, plate: "AB-4821", status: "Active" },
                { body: `${selectedToda.code.split("-")[0]}-042`, plate: "NC-9920", status: "Active" },
                { body: `${selectedToda.code.split("-")[0]}-087`, plate: "TG-3104", status: "Hearing" },
              ].map((u) => (
                <div
                  key={u.body}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low"
                >
                  <div>
                    <p className="font-label-md text-label-md text-primary font-bold">
                      Body #{u.body}
                    </p>
                    <p className="text-on-surface-variant">Plate {u.plate}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm">
                    {u.status}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setUnitsModalOpen(false)}
              className="w-full h-10 rounded-lg bg-primary text-on-primary text-body-sm font-semibold cursor-pointer"
            >
              Close Roster
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function TodaRegistryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-body-sm font-body-sm text-on-surface-variant">
          Loading TODA Registry...
        </div>
      }
    >
      <TodaRegistryContent />
    </Suspense>
  );
}
