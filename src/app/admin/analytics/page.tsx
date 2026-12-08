"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminContext";
import { ANALYTICS_DATASETS } from "@/lib/admin-data";

type DateRangeKey = keyof typeof ANALYTICS_DATASETS;

export default function AdminAnalyticsPage() {
  const { showToast } = useAdmin();
  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const dataset = ANALYTICS_DATASETS[dateRange];
  const violations = ANALYTICS_DATASETS["30d"].violations;

  return (
    <main className="flex-1 p-4 md:p-6 space-y-6 min-w-0">
      {/* 1. Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-label-sm font-label-sm text-primary-container tracking-wider">
            TFRB &amp; POSO ADMINISTRATION / ANALYTICS
          </div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg text-on-surface">
            Transit &amp; Enforcement Analytics
          </h1>
          <p className="text-body-md font-body-md text-on-surface-variant">
            Monitor commuter complaint trends, RA 11314 student discount
            compliance, and TODA resolution performance across Taguig City.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative">
            <select
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
              className="h-11 pl-3.5 pr-9 rounded-lg bg-surface-container-lowest border border-outline-variant text-body-sm font-body-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm cursor-pointer"
            >
              <option value="30d">Oct 2025 (Last 30 Days)</option>
              <option value="90d">Q3 2025 (Last 90 Days)</option>
              <option value="ytd">Year to Date (2025)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast(
                `Generating PARA PO! Analytics PDF report (${dataset.label})...`
              )
            }
            className="h-11 px-4 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-body-sm font-body-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              picture_as_pdf
            </span>
            <span>Export Report PDF</span>
          </button>
        </div>
      </section>

      {/* 2. 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              TOTAL COMPLAINTS ({dateRange.toUpperCase()})
            </span>
            <span className="material-symbols-outlined text-primary-container text-[20px]">
              analytics
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {dataset.totalComplaints}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-label-sm font-label-sm whitespace-nowrap">
              {dataset.totalDelta}
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              AVG. RESOLUTION TIME
            </span>
            <span className="material-symbols-outlined text-primary-container text-[20px]">
              schedule
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {dataset.avgResolution}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm whitespace-nowrap">
              {dataset.slaBadge}
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              RA 11314 COMPLIANCE
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">
              school
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {dataset.ra11314Compliance}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-label-sm font-label-sm whitespace-nowrap">
              20% Student Discount
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              REFUNDS ISSUED ({dateRange.toUpperCase()})
            </span>
            <span className="material-symbols-outlined text-primary-container text-[20px]">
              payments
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
            <span className="text-headline-lg font-headline-lg text-on-surface">
              {dataset.refundsIssued}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-primary-fixed-variant text-label-sm font-label-sm whitespace-nowrap">
              {dataset.resolvedCount}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Main Analytics Grid (2 Columns) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Wide Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* a) Complaint Volume & Resolution Trend */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-headline-sm font-headline-sm text-on-surface">
                  Complaint Volume &amp; Resolution Trend
                </h2>
                <p className="text-body-sm font-body-sm text-on-surface-variant">
                  Filed vs. resolved commuter reports ({dataset.label})
                </p>
              </div>
              <div className="flex items-center gap-4 text-label-sm font-label-sm">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-primary-container inline-block" />
                  <span className="text-on-surface">Filed Complaints</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-secondary-container inline-block" />
                  <span className="text-on-surface">Resolved Cases</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <div className="grid grid-cols-5 gap-4 items-end h-56 border-b border-outline-variant pb-3 px-2">
                {dataset.weeklyTrend.map((week) => (
                  <div
                    key={week.label}
                    className="flex flex-col items-center gap-2 h-full justify-end group"
                  >
                    <div className="flex items-end gap-1.5 h-44 w-full justify-center">
                      <div
                        className="w-5 sm:w-7 bg-primary-container rounded-t-md transition-all duration-300 group-hover:opacity-90"
                        style={{ height: `${week.filedPct}%` }}
                        title={`${week.label} Filed: ${week.filed}`}
                      />
                      <div
                        className="w-5 sm:w-7 bg-secondary-container rounded-t-md transition-all duration-300 group-hover:opacity-90"
                        style={{ height: `${week.resolvedPct}%` }}
                        title={`${week.label} Resolved: ${week.resolved}`}
                      />
                    </div>
                    <span className="text-label-sm font-label-sm text-on-surface-variant text-center">
                      {week.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap justify-between items-center gap-2 pt-3 text-body-sm font-body-sm text-on-surface-variant">
                <span>
                  Peak filing:{" "}
                  <strong className="text-on-surface">
                    {dataset.peakLabel}
                  </strong>
                </span>
                <span>
                  Overall resolution rate:{" "}
                  <strong className="text-primary-container">
                    {dataset.resolutionRate}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* b) Violations Breakdown */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-headline-sm font-headline-sm text-on-surface">
                  Violations Breakdown
                </h2>
                <p className="text-body-sm font-body-sm text-on-surface-variant">
                  Distribution of 167 verified commuter complaints by offense
                  category
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant text-label-sm font-label-sm">
                167 TOTAL
              </span>
            </div>

            <div className="space-y-4">
              {violations.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-body-sm font-body-sm gap-2">
                    <span className="font-medium text-on-surface">
                      {item.label}
                    </span>
                    <span className="font-label-md text-label-md text-on-surface shrink-0">
                      {item.pct}%{" "}
                      <span className="text-on-surface-variant font-normal">
                        / {item.cases} cases
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barClass}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* a) Top Flagged TODA Zones */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-on-surface">
                Top Flagged TODA Zones
              </h2>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                local_taxi
              </span>
            </div>
            <div className="divide-y divide-outline-variant">
              {[
                {
                  code: "SIG-TODA",
                  meta: "38 incidents • 84% compliance",
                  badge: "FLAGGED",
                  badgeClass: "bg-error-container text-on-error-container",
                },
                {
                  code: "WBNHS-TODA",
                  meta: "29 incidents • 88% compliance",
                  badge: "WATCHLIST",
                  badgeClass: "bg-secondary-fixed text-on-secondary-fixed",
                },
                {
                  code: "TUK-TODA",
                  meta: "19 incidents • 93% compliance",
                  badge: "MONITORED",
                  badgeClass: "bg-primary-fixed text-on-primary-fixed",
                },
                {
                  code: "DOST-TODA",
                  meta: "14 incidents • 96% compliance",
                  badge: "COMPLIANT",
                  badgeClass:
                    "bg-surface-container-high text-on-primary-fixed-variant",
                },
              ].map((zone) => (
                <Link
                  key={zone.code}
                  href={`/admin/toda?code=${encodeURIComponent(zone.code)}`}
                  className="py-3 flex items-center justify-between gap-2 hover:bg-surface-container-low/60 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div>
                    <div className="text-label-md font-label-md text-on-surface">
                      {zone.code}
                    </div>
                    <div className="text-body-sm font-body-sm text-on-surface-variant">
                      {zone.meta}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-label-sm font-label-sm ${zone.badgeClass}`}
                  >
                    {zone.badge}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* b) Peak Incident Hours & Hotspots */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-on-surface">
                Peak Incident Hours &amp; Hotspots
              </h2>
              <span className="material-symbols-outlined text-secondary text-[20px]">
                schedule
              </span>
            </div>
            <div className="rounded-lg bg-surface-container-low border-l-4 border-l-secondary-container p-3.5 space-y-1">
              <div className="text-label-sm font-label-sm text-secondary">
                PEAK COMPLAINT WINDOW
              </div>
              <div className="text-headline-sm font-headline-sm text-on-surface">
                06:30 AM – 08:30 AM
              </div>
              <p className="text-body-sm font-body-sm text-on-surface-variant">
                School &amp; morning commute rush
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="text-label-sm font-label-sm text-on-surface-variant">
                TOP REPORTED CORRIDORS
              </div>
              <Link
                href="/admin/fare-matrix?q=WBNHS"
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-primary-container text-[18px]">
                  route
                </span>
                <span className="text-body-sm font-body-sm font-medium text-on-surface">
                  WBNHS Gate 1 ⇄ FTI Terminal
                </span>
              </Link>
              <Link
                href="/admin/fare-matrix?q=Signal"
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-primary-container text-[18px]">
                  route
                </span>
                <span className="text-body-sm font-body-sm font-medium text-on-surface">
                  Signal Village ⇄ Market! Market!
                </span>
              </Link>
            </div>
          </div>

          {/* c) SLA & TMO Escalation Summary */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-on-surface">
                SLA &amp; TMO Escalation Summary
              </h2>
              <span className="material-symbols-outlined text-primary-container text-[20px]">
                verified
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-headline-md font-headline-md text-primary-container">
                  {dataset.slaRate}
                </div>
                <div className="text-body-sm font-body-sm text-on-surface-variant">
                  Resolved within 72h SLA
                </div>
              </div>
              <div className="p-3 rounded-lg bg-error-container/50">
                <div className="text-headline-md font-headline-md text-error">
                  {dataset.tmoEscalated}
                </div>
                <div className="text-body-sm font-body-sm text-on-surface-variant">
                  Escalated to TMO
                </div>
              </div>
            </div>
            <Link
              href="/admin"
              className="w-full h-11 rounded-lg bg-secondary-container hover:bg-secondary-fixed-dim text-on-secondary-fixed text-body-sm font-body-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-95"
            >
              <span>View Reports Queue</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
