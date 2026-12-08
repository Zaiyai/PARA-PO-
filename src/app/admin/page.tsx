"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminContext";
import { AdminReport, ReportStatus } from "@/lib/admin-data";

function StatusBadge({ status }: { status: ReportStatus }) {
  if (status === "Under TODA Hearing") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed-variant">
        <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
        Under TODA Hearing
      </span>
    );
  }
  if (status === "Pending Review") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant">
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        Pending Review
      </span>
    );
  }
  if (status === "Escalated to TMO") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-error-container text-on-error-container">
        <span className="w-1.5 h-1.5 rounded-full bg-error" />
        Escalated to TMO
      </span>
    );
  }
  if (status === "Rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-error-container text-on-error-container">
        Rejected
      </span>
    );
  }
  if (status === "Duplicated" || status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant">
        {status}
      </span>
    );
  }
  if (status === "Resolved") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed">
        <span className="material-symbols-outlined text-[14px]">
          check_circle
        </span>
        Resolved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant">
      {status}
    </span>
  );
}

function EvidenceThumb({ label, src }: { label: string; src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="rounded-lg border border-outline-variant overflow-hidden bg-surface">
      {failed ? (
        <div className="w-full h-24 bg-surface-container flex items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[28px]">image</span>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={label}
          className="w-full h-24 object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <p className="px-2 py-1.5 font-label-sm text-label-sm text-on-surface-variant truncate">
        {label}
      </p>
    </div>
  );
}

function ReportsQueueContent() {
  const searchParams = useSearchParams();
  const initialToda = searchParams.get("toda") || "All TODAs";

  const {
    reports,
    updateReportStatus,
    deleteReport,
    globalSearch,
    showToast,
  } = useAdmin();

  const [selectedId, setSelectedId] = useState<string>(
    reports[0]?.id ?? "#PP-TAG-2025-8841"
  );
  const [localSearch, setLocalSearch] = useState("");
  const [todaFilter, setTodaFilter] = useState(initialToda);
  const [violationFilter, setViolationFilter] = useState("All Violations");
  const [dateRange, setDateRange] = useState("Oct 2025 (Last 30 Days)");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [advisoryOpen, setAdvisoryOpen] = useState(false);
  const [advisoryText, setAdvisoryText] = useState(
    "Reminder to all Taguig TODA marshals: strictly enforce RA 11314 20% Student, PWD & Senior discounts during school rush hours."
  );

  const filteredReports = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return reports.filter((r) => {
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const matchesToda =
        todaFilter === "All TODAs" || r.todaCode === todaFilter;
      const matchesViolation =
        violationFilter === "All Violations" ||
        r.violationCategory === violationFilter;
      const matchesDate =
        dateRange === "Oct 2025 (Last 30 Days)" ||
        dateRange === "Last 7 Days" ||
        (dateRange === "Today" && r.filedAt.startsWith("Oct 28"));
      const matchesQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.bodyNumber.toLowerCase().includes(q) ||
        r.todaCode.toLowerCase().includes(q) ||
        r.barangay.toLowerCase().includes(q) ||
        r.route.toLowerCase().includes(q) ||
        r.violation.toLowerCase().includes(q);

      return (
        matchesStatus &&
        matchesToda &&
        matchesViolation &&
        matchesDate &&
        matchesQuery
      );
    });
  }, [
    reports,
    localSearch,
    globalSearch,
    statusFilter,
    todaFilter,
    violationFilter,
    dateRange,
  ]);

  const selectedReport: AdminReport | undefined =
    reports.find((r) => r.id === selectedId) ?? filteredReports[0] ?? reports[0];

  const handleAction = async (newStatus: ReportStatus, toastMsg: string) => {
    if (!selectedReport) return;
    if (await updateReportStatus(selectedReport.id, newStatus)) {
      showToast(`${selectedReport.id}: ${toastMsg}`);
    }
  };

  const handleDeleteReport = async () => {
    if (!selectedReport || !window.confirm(`Permanently delete ${selectedReport.id}?`)) {
      return;
    }
    if (await deleteReport(selectedReport.id)) {
      showToast(`${selectedReport.id} was deleted.`);
    }
  };

  const handleExportCsv = () => {
    const header = "Case ID,Date & Time,Body #,TODA,Violation,Overcharge,Status,Route\n";
    const rows = filteredReports
      .map((r) =>
        [
          r.id,
          r.filedAt,
          r.bodyNumber,
          r.todaCode,
          `"${r.violation}"`,
          r.overcharge,
          r.status,
          `"${r.route}"`,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "para-po-incident-reports.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredReports.length} incident reports to CSV.`);
  };

  const pendingCount =
    19 +
    (reports.filter((r) => r.status === "Pending Review").length - 2);
  const hearingCount =
    14 +
    (reports.filter((r) => r.status === "Under TODA Hearing").length - 2);
  const escalatedCount =
    3 +
    (reports.filter((r) => r.status === "Escalated to TMO").length - 1);
  const resolvedCount =
    131 +
    (reports.filter((r) => r.status === "Resolved").length - 1);

  return (
    <main className="flex-1 min-w-0 flex flex-col xl:flex-row">
      {/* Center Content Area */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* 1. Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Submitted Incident Reports
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Review, triage, and dispatch commuter complaints across Taguig City
              TODA zones
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-11 px-4 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body-sm text-body-sm font-semibold hover:bg-surface-container-low transition-all duration-200 active:scale-95 flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                download
              </span>
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setAdvisoryOpen(true)}
              className="h-11 px-4 rounded-lg bg-secondary-container text-on-secondary-fixed font-body-sm text-body-sm font-bold hover:bg-secondary-fixed-dim transition-all duration-200 active:scale-95 flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                cell_tower
              </span>
              Broadcast Advisory
            </button>
          </div>
        </div>

        {/* 2. KPI Summary Row (4 cards) */}
        <section
          aria-label="KPI Summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Total Reports (This Month)
              </span>
              <span className="material-symbols-outlined text-primary text-[20px]">
                analytics
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
              <span className="font-headline-lg text-headline-lg text-on-surface">
                167
              </span>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant whitespace-nowrap">
                +12% vs last mo
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Pending Triage
              </span>
              <span className="material-symbols-outlined text-primary-container text-[20px]">
                pending_actions
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
              <span className="font-headline-lg text-headline-lg text-on-surface">
                {pendingCount}
              </span>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant whitespace-nowrap">
                Avg wait: 4.2h
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Under TODA Hearing
              </span>
              <span className="material-symbols-outlined text-secondary text-[20px]">
                gavel
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
              <span className="font-headline-lg text-headline-lg text-on-surface">
                {hearingCount}
              </span>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant whitespace-nowrap">
                72-hr SLA active
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Resolved &amp; Refunded
              </span>
              <span className="material-symbols-outlined text-primary text-[20px]">
                verified
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
              <span className="font-headline-lg text-headline-lg text-on-surface">
                {resolvedCount + 3}
              </span>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed whitespace-nowrap">
                ₱18,450 refunded
              </span>
            </div>
          </div>
        </section>

        {/* 3. Filter & Search Toolbar */}
        <section
          aria-label="Filter and Search"
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-sm space-y-4"
        >
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] pointer-events-none">
                search
              </span>
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search by Case ID, Body #, or Route..."
                className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={todaFilter}
                onChange={(e) => setTodaFilter(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="All TODAs">All TODAs</option>
                <option value="WBNHS-TODA">WBNHS-TODA</option>
                <option value="DOST-TODA">DOST-TODA</option>
                <option value="SIG-TODA">SIG-TODA</option>
                <option value="BATODA">BATODA</option>
                <option value="TUK-TODA">TUK-TODA</option>
                <option value="TIP-TODA">TIP-TODA</option>
              </select>
              <select
                value={violationFilter}
                onChange={(e) => setViolationFilter(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="All Violations">All Violations</option>
                <option value="Overcharging">Overcharging</option>
                <option value="Refused 20% Student Discount">
                  Refused 20% Student Discount
                </option>
                <option value="Reckless Driving">Reckless Driving</option>
                <option value="Refusal to Convey">Refusal to Convey</option>
                <option value="Colorum">Colorum</option>
              </select>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="Oct 2025 (Last 30 Days)">
                  Oct 2025 (Last 30 Days)
                </option>
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="Today">Today</option>
              </select>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline-variant">
            {(
              [
                { key: "all", label: `All (167)` },
                { key: "Pending Review", label: `Pending Review (${pendingCount})` },
                {
                  key: "Under TODA Hearing",
                  label: `Under Hearing (${hearingCount})`,
                },
                {
                  key: "Escalated to TMO",
                  label: `Escalated to TMO (${escalatedCount})`,
                },
                { key: "Resolved", label: `Resolved (${resolvedCount})` },
                { key: "Rejected", label: "Rejected" },
                { key: "Duplicated", label: "Duplicated" },
                { key: "Cancelled", label: "Cancelled" },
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
                      ? "px-3 py-1.5 rounded-full font-label-sm text-label-sm bg-primary-container text-on-primary transition-all cursor-pointer"
                      : "px-3 py-1.5 rounded-full font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
                  }
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Reports Data Table */}
        <section
          aria-label="Incident Reports Table"
          className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Case ID
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Date &amp; Time
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Sidecar Body # &amp; TODA
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Violation(s)
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Overcharge
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Status
                  </th>
                  <th className="py-3.5 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 px-4 text-center text-body-sm font-body-sm text-on-surface-variant"
                    >
                      No incident reports match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => {
                    const isSelected = selectedReport?.id === report.id;
                    return (
                      <tr
                        key={report.id}
                        onClick={() => setSelectedId(report.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-primary-fixed/30 hover:bg-primary-fixed/40"
                            : "hover:bg-surface-container-low"
                        }`}
                      >
                        <td className="py-3.5 px-4 font-label-md text-label-md text-primary font-bold whitespace-nowrap">
                          {report.id}
                        </td>
                        <td className="py-3.5 px-4 font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">
                          {report.filedAt}
                        </td>
                        <td className="py-3.5 px-4 font-body-sm text-body-sm text-on-surface font-medium">
                          {report.bodyNumber}{" "}
                          <span className="text-on-surface-variant font-normal">
                            ({report.barangay})
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-body-sm text-body-sm text-on-surface">
                          {report.violation}
                        </td>
                        <td
                          className={`py-3.5 px-4 font-label-md text-label-md whitespace-nowrap ${
                            report.overcharge === "—"
                              ? "text-on-surface-variant"
                              : "text-error font-semibold"
                          }`}
                        >
                          {report.overcharge}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={report.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(report.id);
                            }}
                            className="font-body-sm text-body-sm font-semibold text-primary hover:underline cursor-pointer"
                          >
                            View Dossier
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 5. Right-side Case Preview / Quick Triage Drawer */}
      {selectedReport && (
        <aside
          aria-label="Case Preview Drawer"
          className="w-full xl:w-96 bg-surface-container-lowest border-t xl:border-t-0 xl:border-l border-outline-variant p-6 flex flex-col justify-between shrink-0"
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-outline-variant">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
                    {selectedReport.id}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
                    {selectedReport.complainantLabel}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Filed {selectedReport.filedAt.replace(",", ", 2025 •")}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={selectedReport.status} />
                  <Link
                    href={`/admin/toda?code=${encodeURIComponent(
                      selectedReport.todaCode
                    )}`}
                    className="font-label-sm text-label-sm text-primary hover:underline"
                  >
                    {selectedReport.todaCode} →
                  </Link>
                </div>
              </div>
            </div>

            {/* Route */}
            <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant space-y-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Reported Route
              </span>
              <p className="font-body-sm text-body-sm font-semibold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  route
                </span>
                {selectedReport.route}
              </p>
            </div>

            {/* Incident Narrative */}
            <div className="space-y-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Incident Narrative
              </span>
              <p className="font-body-sm text-body-sm text-on-surface bg-surface p-3.5 rounded-xl border border-outline-variant leading-relaxed">
                &ldquo;{selectedReport.narrative}&rdquo;
              </p>
            </div>

            {/* Evidence Thumbnails */}
            <div className="space-y-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Submitted Evidence ({selectedReport.evidence.length})
              </span>
              <div className="grid grid-cols-2 gap-3">
                {selectedReport.evidence.map((ev) => (
                  <EvidenceThumb key={ev.label} label={ev.label} src={ev.src} />
                ))}
              </div>
            </div>
          </div>

          {/* Quick Admin Actions */}
          <div className="pt-6 mt-6 border-t border-outline-variant space-y-2.5">
            <button
              type="button"
              onClick={() =>
                handleAction(
                  "Under TODA Hearing",
                  `Summons transmitted to ${selectedReport.todaCode} marshal desk.`
                )
              }
              className="w-full h-11 px-4 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-bold hover:bg-primary transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                send
              </span>
              Transmit Summons to TODA
            </button>
            <button
              type="button"
              onClick={() =>
                handleAction(
                  "Escalated to TMO",
                  "Case escalated to Taguig Traffic Management Office (TMO)."
                )
              }
              className="w-full h-11 px-4 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm font-bold hover:bg-error hover:text-on-error transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                report
              </span>
              Escalate to TMO
            </button>
            <button
              type="button"
              onClick={() =>
                handleAction(
                  "Resolved",
                  "Marked resolved and commuter refund queued."
                )
              }
              className="w-full h-11 px-4 rounded-lg bg-secondary-container text-on-secondary-fixed font-body-sm text-body-sm font-bold hover:bg-secondary-fixed-dim transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                task_alt
              </span>
              Mark Resolved &amp; Issue Refund
            </button>
            <button
              type="button"
              onClick={handleDeleteReport}
              className="w-full h-10 px-4 rounded-lg border border-error text-error font-body-sm text-body-sm font-semibold hover:bg-error-container/40 cursor-pointer"
            >
              Delete Report
            </button>
          </div>
        </aside>
      )}

      {/* Broadcast Advisory Modal */}
      {advisoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setAdvisoryOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">
                  cell_tower
                </span>
                Broadcast TODA Advisory
              </h3>
              <button
                type="button"
                onClick={() => setAdvisoryOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={advisoryText}
              onChange={(e) => setAdvisoryText(e.target.value)}
              className="w-full p-3 rounded-lg bg-surface border border-outline-variant text-body-sm font-body-sm text-on-surface"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdvisoryOpen(false)}
                className="h-10 px-4 rounded-lg border border-outline-variant text-body-sm font-body-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdvisoryOpen(false);
                  showToast("Advisory broadcasted to 38 registered TODA terminals.");
                }}
                className="h-10 px-4 rounded-lg bg-secondary-container text-on-secondary-fixed text-body-sm font-body-sm font-bold hover:bg-secondary-fixed-dim cursor-pointer"
              >
                Send Broadcast
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function AdminReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-body-sm font-body-sm text-on-surface-variant">
          Loading incident reports queue...
        </div>
      }
    >
      <ReportsQueueContent />
    </Suspense>
  );
}
