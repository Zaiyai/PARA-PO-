"use client";

import React, { useState } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { AdminRoleRecord } from "@/lib/admin-data";

function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
        checked ? "bg-primary-container" : "bg-outline-variant"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-on-primary shadow transition duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function SystemSettingsPage() {
  const { roles, addRole, auditChanges, addAuditChange, showToast } = useAdmin();

  const [standardSla, setStandardSla] = useState("72 Hours");
  const [escalationThreshold, setEscalationThreshold] = useState(
    "48 Hours Unresolved"
  );
  const [posoHotline, setPosoHotline] = useState("(02) 8555-7676");
  const [activeOrdinance, setActiveOrdinance] = useState(
    "Taguig Ord. No. 2025-04"
  );
  const [overchargeThreshold, setOverchargeThreshold] = useState(
    "> ₱5.00 above matrix rate"
  );
  const [digestSchedule, setDigestSchedule] = useState("Daily at 8:00 AM");

  const [autoAcknowledge, setAutoAcknowledge] = useState(true);
  const [anonymousReporting, setAnonymousReporting] = useState(true);
  const [autoSummons, setAutoSummons] = useState(true);
  const [smsUpdates, setSmsUpdates] = useState(true);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRole, setNewRole] = useState<{
    name: string;
    roleTitle: string;
    department: string;
    accessLevel: AdminRoleRecord["accessLevel"];
  }>({
    name: "",
    roleTitle: "",
    department: "POSO Command",
    accessLevel: "Dispatcher",
  });

  const handleSaveAll = () => {
    addAuditChange("Saved TFRB & POSO dispatch configuration");
    showToast("All TFRB & POSO dispatch settings saved.");
  };

  const handleResetDefaults = () => {
    setStandardSla("72 Hours");
    setEscalationThreshold("48 Hours Unresolved");
    setPosoHotline("(02) 8555-7676");
    setActiveOrdinance("Taguig Ord. No. 2025-04");
    setOverchargeThreshold("> ₱5.00 above matrix rate");
    setDigestSchedule("Daily at 8:00 AM");
    setAutoAcknowledge(true);
    setAnonymousReporting(true);
    setAutoSummons(true);
    setSmsUpdates(true);
    addAuditChange("Restored Taguig Ord. No. 2025-04 default settings");
    showToast("Settings restored to Taguig Ord. No. 2025-04 defaults.");
  };

  const handleAddRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.name.trim()) return;
    addRole({
      name: newRole.name.trim(),
      roleTitle: newRole.roleTitle.trim() || "Field Dispatcher",
      department: newRole.department.trim() || "POSO Command",
      accessLevel: newRole.accessLevel,
      status: "Active",
    });
    addAuditChange(`Added ${newRole.name.trim()} (${newRole.accessLevel})`);
    setRoleModalOpen(false);
    setNewRole({
      name: "",
      roleTitle: "",
      department: "POSO Command",
      accessLevel: "Dispatcher",
    });
    showToast("New admin/dispatcher role added.");
  };

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 min-w-0">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-label-sm font-label-sm text-primary uppercase">
            <span>TFRB &amp; POSO Administration</span>
            <span>/</span>
            <span>Configuration</span>
          </div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg text-on-surface">
            System Settings &amp; Dispatch Configuration
          </h1>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl">
            Manage TFRB SLA thresholds, automated TODA summons rules, hotline
            routing, and admin user permissions.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="h-11 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-semibold hover:bg-surface-container-low transition-all active:scale-95 cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="h-11 px-5 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-semibold flex items-center gap-2 shadow-sm hover:bg-primary transition-all active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* 2-Column Content Grid: Settings Sections (Left) + System Health & Audit (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Section 1: General & Dispatch SLA */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">schedule</span>
                </div>
                <div>
                  <h2 className="text-headline-sm font-headline-sm text-on-surface">
                    General &amp; Dispatch SLA
                  </h2>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Response timelines, escalation triggers, and POSO hotline
                    routing.
                  </p>
                </div>
              </div>
              <span className="text-label-sm font-label-sm bg-surface-container text-primary px-2.5 py-1 rounded-full">
                SLA ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="standardSla"
                  className="text-body-sm font-body-sm font-semibold text-on-surface"
                >
                  Standard Response SLA
                </label>
                <input
                  id="standardSla"
                  type="text"
                  value={standardSla}
                  onChange={(e) => setStandardSla(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="escalationThreshold"
                  className="text-body-sm font-body-sm font-semibold text-on-surface"
                >
                  Escalation Threshold to TMO
                </label>
                <input
                  id="escalationThreshold"
                  type="text"
                  value={escalationThreshold}
                  onChange={(e) => setEscalationThreshold(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="posoHotline"
                  className="text-body-sm font-body-sm font-semibold text-on-surface"
                >
                  POSO Emergency Hotline
                </label>
                <input
                  id="posoHotline"
                  type="text"
                  value={posoHotline}
                  onChange={(e) => setPosoHotline(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-label-md text-label-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-body-sm font-body-sm font-semibold text-on-surface">
                  SMS Gateway Status
                </span>
                <div className="h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-low flex items-center justify-between">
                  <span className="text-body-sm font-body-sm font-medium text-on-surface">
                    Connected (Taguig-Alert)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-label-sm font-label-sm text-primary bg-primary-fixed px-2.5 py-0.5 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    ONLINE
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col divide-y divide-outline-variant/50 pt-1">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-body-md font-body-md font-medium text-on-surface">
                    Auto-Acknowledge Commuter Reports
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Immediately send case tracking ID via SMS/email upon
                    submission.
                  </p>
                </div>
                <ToggleSwitch
                  checked={autoAcknowledge}
                  onToggle={() => setAutoAcknowledge((v) => !v)}
                  label="Auto-Acknowledge Commuter Reports"
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-body-md font-body-md font-medium text-on-surface">
                    Anonymous Reporting Allowed
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Permit commuters to file incident reports without mandatory
                    phone verification.
                  </p>
                </div>
                <ToggleSwitch
                  checked={anonymousReporting}
                  onToggle={() => setAnonymousReporting((v) => !v)}
                  label="Anonymous Reporting Allowed"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Fare & Ordinance Rules */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined">gavel</span>
                </div>
                <div>
                  <h2 className="text-headline-sm font-headline-sm text-on-surface">
                    Fare &amp; Ordinance Rules
                  </h2>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    City ordinance enforcement, statutory discounts, and
                    overcharge flags.
                  </p>
                </div>
              </div>
              <span className="text-label-sm font-label-sm bg-secondary-fixed text-on-secondary-fixed px-2.5 py-1 rounded-full">
                ORD. 2025-04
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="activeOrdinance"
                  className="text-body-sm font-body-sm font-semibold text-on-surface"
                >
                  Active City Ordinance
                </label>
                <input
                  id="activeOrdinance"
                  type="text"
                  value={activeOrdinance}
                  onChange={(e) => setActiveOrdinance(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="overchargeThreshold"
                  className="text-body-sm font-body-sm font-semibold text-on-surface"
                >
                  Auto-flag Overcharge Threshold
                </label>
                <input
                  id="overchargeThreshold"
                  type="text"
                  value={overchargeThreshold}
                  onChange={(e) => setOverchargeThreshold(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            <div className="rounded-lg bg-surface-container-low border-l-4 border-primary p-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">
                  lock
                </span>
                <div>
                  <p className="text-body-md font-body-md font-semibold text-on-surface">
                    Mandatory Student / PWD / Senior Discount: 20% (RA 11314)
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Locked &amp; enforced by national statute across all Taguig
                    TODA zones.
                  </p>
                </div>
              </div>
              <button
                aria-checked="true"
                disabled
                role="switch"
                type="button"
                className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed rounded-full border-2 border-transparent bg-primary-container opacity-90"
              >
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-on-primary shadow" />
              </button>
            </div>
          </section>

          {/* Section 3: Notification & Summons Templates */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">
                    mark_email_read
                  </span>
                </div>
                <div>
                  <h2 className="text-headline-sm font-headline-sm text-on-surface">
                    Notification &amp; Summons Templates
                  </h2>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Automated notices to TODA presidents, commuters, and TFRB
                    leadership.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col divide-y divide-outline-variant/50">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-body-md font-body-md font-medium text-on-surface">
                    Automated TODA Summons Notice
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Dispatch official digital summons to TODA marshal desk upon
                    verified violation.
                  </p>
                </div>
                <ToggleSwitch
                  checked={autoSummons}
                  onToggle={() => setAutoSummons((v) => !v)}
                  label="Automated TODA Summons Notice"
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-body-md font-body-md font-medium text-on-surface">
                    Commuter SMS Status Updates
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Notify complainants when case status moves to In Action or
                    Resolved.
                  </p>
                </div>
                <ToggleSwitch
                  checked={smsUpdates}
                  onToggle={() => setSmsUpdates((v) => !v)}
                  label="Commuter SMS Status Updates"
                />
              </div>
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-body-md font-body-md font-medium text-on-surface">
                    Email Digest for TFRB Chief
                  </p>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">
                    Consolidated daily summary of unresolved cases and TODA
                    compliance.
                  </p>
                </div>
                <select
                  value={digestSchedule}
                  onChange={(e) => setDigestSchedule(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-sm font-body-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="Daily at 8:00 AM">Daily at 8:00 AM</option>
                  <option value="Daily at 5:00 PM">Daily at 5:00 PM</option>
                  <option value="Weekly (Mondays)">Weekly (Mondays)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section 4: Admin & Dispatcher Roles */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-headline-sm font-headline-sm text-on-surface">
                  Admin &amp; Dispatcher Roles
                </h2>
                <p className="text-body-sm font-body-sm text-on-surface-variant">
                  Authorized TFRB, TMO, and POSO personnel with dashboard access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                className="h-9 px-3.5 rounded-lg bg-surface-container-low border border-outline-variant text-primary font-body-sm text-body-sm font-semibold hover:bg-surface-container transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  person_add
                </span>
                <span>Add Role</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant text-label-sm font-label-sm text-on-surface-variant uppercase">
                    <th className="py-3 pr-4">Name &amp; Role</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Access Level</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50 text-body-sm font-body-sm">
                  {roles.map((role) => (
                    <tr
                      key={role.id}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-on-surface">
                          {role.name}
                        </p>
                        <p className="text-on-surface-variant">
                          {role.roleTitle}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-on-surface">
                        {role.department}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full ${
                            role.accessLevel === "Super Admin"
                              ? "bg-primary-fixed text-primary"
                              : role.accessLevel === "Moderator"
                                ? "bg-secondary-fixed text-on-secondary-fixed"
                                : role.accessLevel === "Dispatcher"
                                  ? "bg-surface-container text-on-surface"
                                  : "bg-surface-container-low border border-outline-variant text-on-surface-variant"
                          }`}
                        >
                          {role.accessLevel}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-primary font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {role.status}
                        </span>
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            showToast(
                              `Viewing permissions for ${role.name} (${role.accessLevel}).`
                            )
                          }
                          className="text-primary hover:underline font-medium cursor-pointer"
                        >
                          {role.accessLevel === "Read-Only Audit"
                            ? "View"
                            : "Edit"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right-hand Summary / Audit Log Panel (4 cols) */}
        <aside className="xl:col-span-4 flex flex-col gap-6 xl:sticky xl:top-24">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-on-surface">
                System Health &amp; Audit
              </h2>
              <span className="material-symbols-outlined text-primary">
                verified_user
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                <span className="text-body-sm font-body-sm text-on-surface-variant">
                  API Status
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label-sm text-primary bg-primary-fixed px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                <span className="text-body-sm font-body-sm text-on-surface-variant">
                  Last Backup
                </span>
                <span className="text-body-sm font-body-sm font-semibold text-on-surface">
                  Today, 04:00 AM
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                <span className="text-body-sm font-body-sm text-on-surface-variant">
                  Active Dispatchers
                </span>
                <span className="text-body-sm font-body-sm font-semibold text-primary">
                  {roles.length} online
                </span>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-on-surface">
                Recent Configuration Changes
              </h2>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                history
              </span>
            </div>
            <ul className="flex flex-col gap-4">
              {auditChanges.slice(0, 5).map((item) => (
                <li key={item.id} className="flex gap-3 items-start">
                  <div
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      item.dotColor === "primary"
                        ? "bg-primary"
                        : item.dotColor === "secondary"
                          ? "bg-secondary-container"
                          : "bg-outline"
                    }`}
                  />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-body-sm font-body-sm font-medium text-on-surface">
                      {item.summary}
                    </p>
                    <span className="text-label-sm font-label-sm text-on-surface-variant">
                      {item.meta}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Add Role Modal */}
      {roleModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm"
          onClick={() => setRoleModalOpen(false)}
        >
          <form
            onSubmit={handleAddRoleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Add Authorized Dispatcher Role
              </h3>
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div>
              <label className="block text-body-sm font-semibold mb-1">
                Full Name
              </label>
              <input
                required
                value={newRole.name}
                onChange={(e) =>
                  setNewRole({ ...newRole, name: e.target.value })
                }
                placeholder="e.g. K. Bautista"
                className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Role Title
                </label>
                <input
                  value={newRole.roleTitle}
                  onChange={(e) =>
                    setNewRole({ ...newRole, roleTitle: e.target.value })
                  }
                  placeholder="Field Officer"
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                />
              </div>
              <div>
                <label className="block text-body-sm font-semibold mb-1">
                  Access Level
                </label>
                <select
                  value={newRole.accessLevel}
                  onChange={(e) =>
                    setNewRole({
                      ...newRole,
                      accessLevel: e.target.value as AdminRoleRecord["accessLevel"],
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
                >
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Read-Only Audit">Read-Only Audit</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-body-sm font-semibold mb-1">
                Department
              </label>
              <input
                value={newRole.department}
                onChange={(e) =>
                  setNewRole({ ...newRole, department: e.target.value })
                }
                className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-body-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                className="h-10 px-4 rounded-lg border border-outline-variant text-body-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-body-sm font-semibold hover:bg-primary cursor-pointer"
              >
                Save Role
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
