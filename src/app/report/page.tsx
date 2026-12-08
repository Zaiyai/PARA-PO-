"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TERMINAL_ZONES, VIOLATION_CHIPS, type CaseDossier } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

export default function ReportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showEmergencyBanner, setShowEmergencyBanner] = useState(true);
  const [terminal, setTerminal] = useState("wbnhs-fti");
  const [sidecarNumber, setSidecarNumber] = useState("");
  const [timestampLabel, setTimestampLabel] = useState(
    "Today, Just now (12:42 PM)"
  );
  const [isTimeEdited, setIsTimeEdited] = useState(false);

  const [selectedViolations, setSelectedViolations] = useState<string[]>(
    VIOLATION_CHIPS.filter((c) => c.defaultSelected).map((c) => c.id)
  );

  const [amountPaid, setAmountPaid] = useState("35.00");
  const [attachment, setAttachment] = useState<{
    name: string;
    meta: string;
    url: string;
  } | null>();

  const [narrative, setNarrative] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submittedCaseId, setSubmittedCaseId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const currentTerminal =
    TERMINAL_ZONES.find((z) => z.value === terminal) ?? TERMINAL_ZONES[0];
  const officialTariff = currentTerminal.baseTariff;
  const paidNum = parseFloat(amountPaid) || 0;
  const diff = paidNum - officialTariff;

  const toggleViolation = (id: string) => {
    setSelectedViolations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleEditTime = () => {
    if (!isTimeEdited) {
      const now = new Date();
      setTimestampLabel(
        `Updated: ${now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      );
      setIsTimeEdited(true);
    } else {
      setTimestampLabel("Today, Just now (12:42 PM)");
      setIsTimeEdited(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const objectUrl = URL.createObjectURL(file);
    setAttachment({
      name: file.name,
      meta: `Local preview only (${sizeMb} MB); not submitted`,
      url: objectUrl,
    });
  };

  const handleSubmit = async () => {
    if (!sidecarNumber.trim()) {
      setSubmitError("Enter the tricycle body number before submitting.");
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) {
      console.error("Unable to verify report submitter:", authError.message);
      setSubmitError("Your session could not be verified. Please try again.");
      setIsSubmitting(false);
      return;
    }
    const reporterUserId = isAnonymous ? null : user?.id ?? null;
    if (!isAnonymous && !reporterUserId) {
      setSubmitError("Sign in before submitting a report with your identity.");
      setIsSubmitting(false);
      return;
    }

    const selectedLabels = VIOLATION_CHIPS.filter((c) =>
      selectedViolations.includes(c.id)
    ).map((c) => c.label);
    const { data: report, error } = await supabase
      .from("reports")
      .insert({
        reporter_user_id: reporterUserId,
        body_number: sidecarNumber.trim(),
        reported_route: currentTerminal.label,
        violation: selectedLabels.join(", ") || "Reported fare or service incident",
        narrative: narrative.trim() || null,
        overcharge_amount: diff > 0 ? Math.round(diff * 100) / 100 : null,
        keep_anonymous: isAnonymous,
        complainant_label: isAnonymous ? null : "Registered Commuter",
      })
      .select("id,created_at")
      .single();

    if (error) {
      console.error("Unable to submit incident report:", error.message);
      setSubmitError("Your report could not be saved. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const reportYear = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      year: "numeric",
    }).format(new Date(report.created_at));
    const newCaseId = `PP-TAG-${reportYear}-${report.id}`;

    const newCase: CaseDossier = {
      caseNumber: newCaseId,
      filedAt: timestampLabel,
      statusTitle: "Dispatched to TODA Marshal Desk",
      tricycleBody: sidecarNumber.trim() || "UNSPECIFIED",
      terminalLabel: currentTerminal.label,
      charterDeadline: "Day 1 of 3",
      charterTarget: "Target: 72-Hour Resolution",
      violation:
        selectedLabels.length > 0
          ? selectedLabels.join(" & ")
          : "Reported Fare / Service Incident",
      routeLabel: `Route: ${currentTerminal.label}`,
      zoneLabel: "Zone 4-A",
      stageLabel: "Stage 1 of 4",
      officerName: "Taguig POSO Dispatch Intake",
      officerInitials: "PD",
      officerUpdated: "Just now",
      officerNote: `“${narrative || "Incident report received for verification."}”`,
      timeline: [
        {
          title: "Complaint Received",
          timestamp: "Just now",
          description:
            "Logged into Taguig City POSO Dispatch database for officer verification.",
          status: "active",
          icon: "mark_email_read",
          badgeText: isAnonymous
            ? "Anonymous Commuter Protection Enabled"
            : "Registered Commuter",
        },
        {
          title: "Summons Transmitted",
          timestamp: "Pending",
          description:
            "Official summons will be delivered to the TODA Headquarters upon verification.",
          status: "upcoming",
          icon: "gavel",
        },
        {
          title: "Mediation Hearing",
          timestamp: "Upcoming",
          description: "Grievance session with Barangay TODA Marshal.",
          status: "upcoming",
          icon: "record_voice_over",
        },
        {
          title: "Refund & Sanction Executed",
          timestamp: "Upcoming",
          description:
            "Overcharge refund remittance + Association compliance action.",
          status: "upcoming",
          icon: "price_check",
        },
      ],
    };

    try {
      const existingRaw = localStorage.getItem("parapo_cases");
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      existing[newCaseId] = newCase;
      localStorage.setItem("parapo_cases", JSON.stringify(existing));
    } catch {
      // Ignore storage errors in private browsing
    }

    setSubmittedCaseId(newCaseId);
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Emergency Roadside Dispute Banner */}
      {showEmergencyBanner && (
        <aside className="flex flex-col bg-surface-container-highest rounded-xl p-space-md shadow-md gap-2 relative">
          <button
            type="button"
            aria-label="Dismiss alert"
            onClick={() => setShowEmergencyBanner(false)}
            className="absolute top-3 right-3 p-1 text-on-surface-variant hover:text-error transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
          <div className="flex items-start gap-space-sm pr-10">
            <div className="w-9 h-9 rounded-full bg-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-error text-[20px]">
                fmd_bad
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Emergency Roadside Dispute?
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                If facing harassment or stranded on the road, contact Taguig
                Franchising &amp; Regulatory Board immediately.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="font-label-md text-label-md text-primary font-bold">
              TFRB Dispatch Desk
            </span>
            <a
              className="min-h-[44px] px-3.5 rounded-full bg-error text-on-error flex items-center gap-1.5 font-label-md text-label-md font-bold shadow-sm active:scale-95 transition-transform"
              href="tel:0287893200"
            >
              <span className="material-symbols-outlined text-[16px]">
                call
              </span>
              <span>(02) 8789-3200</span>
            </a>
          </div>
        </aside>
      )}

      {/* STEP 1: Body Number & Terminal Details */}
      <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
              1
            </span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Tricycle &amp; Route Info
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Step 1 of 5
          </span>
        </div>

        {/* Terminal Selection Dropdown */}
        <div className="flex flex-col gap-1">
          <label
            className="font-label-md text-label-md text-on-surface font-semibold flex items-center justify-between"
            htmlFor="terminal-select"
          >
            <span>TODA Terminal / Route Zone</span>
            <span className="text-error font-body-sm text-body-sm">*</span>
          </label>
          <div className="relative">
            <select
              className="w-full h-12 bg-surface-container-low text-on-surface rounded-lg px-space-md pr-10 font-body-sm min-[360px]:font-body-md text-body-sm min-[360px]:text-body-md appearance-none whitespace-nowrap overflow-hidden text-ellipsis focus:bg-surface-container-lowest focus:outline-none transition-all cursor-pointer shadow-inner"
              id="terminal-select"
              value={terminal}
              onChange={(e) => setTerminal(e.target.value)}
            >
              {TERMINAL_ZONES.map((zone) => (
                <option key={zone.value} value={zone.value}>
                  {zone.label}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-on-surface-variant absolute right-3 top-3 pointer-events-none text-[22px]">
              expand_more
            </span>
          </div>
        </div>

        {/* Sidecar Body Number */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              className="font-label-md text-label-md text-on-surface font-semibold"
              htmlFor="sidecar-number"
            >
              Sidecar Body Number
            </label>
          </div>
          <div className="relative">
            <input
              className="w-full h-12 bg-surface-container-low text-on-surface font-label-md text-label-md uppercase tracking-wider rounded-lg px-space-md pl-11 focus:bg-surface-container-lowest focus:outline-none transition-all shadow-inner"
              id="sidecar-number"
              placeholder="e.g. WBNHS-087"
              type="text"
              value={sidecarNumber}
              onChange={(e) => setSidecarNumber(e.target.value.toUpperCase())}
            />
            <span className="material-symbols-outlined text-on-surface-variant absolute left-3 top-3 text-[22px]">
              pin
            </span>
          </div>
        </div>

        {/* Date & Time Stamp */}
        <div className="flex flex-col gap-1">
          <label className="font-label-md text-label-md text-on-surface font-semibold">
            Incident Timestamp
          </label>
          <div className="flex items-center justify-between h-12 px-space-md bg-surface-container-low rounded-lg shadow-inner">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                schedule
              </span>
              <span
                className="font-body-md text-body-md text-on-surface font-medium truncate"
                id="timestamp-label"
              >
                {timestampLabel}
              </span>
            </div>
            <button
              className="font-label-sm text-label-sm font-bold text-primary px-2.5 py-1 rounded bg-surface-container active:scale-95 transition-transform cursor-pointer shrink-0"
              id="edit-time-btn"
              type="button"
              onClick={handleEditTime}
            >
              {isTimeEdited ? "Reset" : "Edit"}
            </button>
          </div>
        </div>
      </section>

      {/* STEP 2: One-Tap Multi-Select Violation Chips */}
      <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
              2
            </span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Select Violations
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Tap all that apply
          </span>
        </div>

        <div className="flex flex-wrap gap-2" id="violation-chip-group">
          {VIOLATION_CHIPS.map((chip) => {
            const isSelected = selectedViolations.includes(chip.id);
            return (
              <button
                key={chip.id}
                type="button"
                data-selected={isSelected ? "true" : "false"}
                onClick={() => toggleViolation(chip.id)}
                className={`violation-chip min-h-[48px] px-3.5 py-2 rounded-full font-label-md text-label-md font-semibold text-left flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? "bg-secondary-container text-on-secondary-container shadow-sm"
                    : "bg-surface-container text-on-surface-variant"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isSelected ? "check_circle" : "add"}
                </span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 3: Quick Overcharge Differential Calculator Card */}
      <section className="flex flex-col bg-surface-container-high rounded-xl p-space-md shadow-sm gap-space-sm relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold shrink-0">
              3
            </span>
            <h2 className="font-headline-sm text-base min-[360px]:text-headline-sm font-bold text-primary leading-tight">
              Overcharge Calculator
            </h2>
          </div>
          <span className="font-label-sm text-[10px] min-[360px]:text-label-sm bg-surface-container-lowest text-primary font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
            Zone 4 Rate Table
          </span>
        </div>

        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Calculated automatically using the current Western Bicutan City
          Ordinance matrix.
        </p>

        {/* Calculation Ledger */}
        <div className="bg-surface-container-lowest rounded-lg p-3 min-[360px]:p-space-md flex flex-col gap-space-sm shadow-sm mt-1">
          <div className="flex items-center justify-between gap-3 pb-2">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-body-sm text-xs min-[360px]:text-body-sm text-on-surface-variant leading-snug">
                Actual Amount Demanded &amp; Paid
              </span>
              <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-primary">
                Per commuter trip
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span className="font-label-md text-label-md font-bold text-on-surface">
                ₱
              </span>
              <input
                className="w-16 min-[360px]:w-20 text-right font-headline-sm text-base min-[360px]:text-headline-sm font-bold text-error bg-surface-container-low rounded px-1.5 py-0.5 focus:outline-none"
                id="input-paid"
                step="1.00"
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-body-sm text-xs min-[360px]:text-body-sm text-on-surface-variant">
                Official Student Tariff
              </span>
              <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-secondary">
                RA 11314 Taguig Rate
              </span>
            </div>
            <span
              className="font-headline-sm text-base min-[360px]:text-headline-sm font-bold text-on-surface shrink-0"
              id="official-tariff"
            >
              ₱{officialTariff.toFixed(2)}
            </span>
          </div>

          {/* Discrepancy Highlight Pill */}
          <div className="mt-2 bg-error-container text-on-error-container rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-1.5 shadow-sm">
            <div className="flex items-center gap-1 min-w-0">
              <span className="material-symbols-outlined text-error text-[18px] shrink-0">
                warning
              </span>
              <span className="font-label-sm min-[360px]:font-label-md text-[10px] min-[360px]:text-label-md font-bold uppercase tracking-wide">
                Excess Discrepancy
              </span>
            </div>
            <span
              className="font-headline-sm text-sm min-[360px]:text-headline-sm font-black text-error whitespace-nowrap"
              id="diff-output"
            >
              {diff > 0
                ? `+₱${diff.toFixed(2)} Overcharge`
                : diff === 0
                  ? "₱0.00 (Exact Tariff)"
                  : `-₱${Math.abs(diff).toFixed(2)} Discounted`}
            </span>
          </div>
        </div>
      </section>

      {/* STEP 4: Photo Evidence & Narrative */}
      <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
              4
            </span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Evidence &amp; Incident Story
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Step 4 of 5
          </span>
        </div>

        {/* Big Touch Camera Trigger */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-on-surface font-semibold">
            Sidecar Photo or Fare Ticket
          </label>
          <input
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            id="evidence-upload"
            type="file"
            onChange={handleFileChange}
          />
          <button
            className="w-full min-h-[96px] bg-surface-container-low hover:bg-surface-container rounded-xl flex flex-col items-center justify-center gap-1.5 p-space-md text-primary active:scale-[0.99] transition-all shadow-inner cursor-pointer"
            id="camera-trigger"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">
                photo_camera
              </span>
            </div>
            <span className="font-headline-sm text-headline-sm font-bold text-primary">
              Snap / Upload Evidence
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              Local preview only; evidence upload is not configured yet
            </span>
          </button>

          {/* Attached thumbnail preview strip */}
          {attachment && (
            <div className="flex items-center gap-space-sm mt-1 bg-surface-container rounded-lg p-2">
              <div className="w-14 h-14 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0 overflow-hidden relative shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="w-full h-full object-cover"
                  alt="Sidecar evidence attachment showing tricycle body number stencil"
                  src={attachment.url}
                />
                <span className="material-symbols-outlined text-[16px] text-on-surface absolute top-1 right-1 bg-surface-container-lowest/80 rounded-full">
                  check
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm font-bold text-on-surface truncate">
                  {attachment.name}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {attachment.meta}
                </span>
              </div>
              <button
                className="ml-auto text-on-surface-variant hover:text-error p-1 cursor-pointer"
                type="button"
                aria-label="Remove attachment"
                onClick={() => setAttachment(null)}
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Narrative Textarea */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              className="font-label-md text-label-md text-on-surface font-semibold"
              htmlFor="incident-narrative"
            >
              Describe the Picture
            </label>
            <span
              className="font-label-sm text-label-sm text-on-surface-variant"
              id="char-counter"
            >
              {narrative.length}/300
            </span>
          </div>
          <textarea
            className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-space-md focus:bg-surface-container-lowest focus:outline-none transition-all shadow-inner resize-none"
            id="incident-narrative"
            placeholder="e.g. Driver charged ₱35 from WBNHS to FTI even after presenting senior high school ID."
            maxLength={300}
            rows={3}
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
          />
        </div>
      </section>

      {/* STEP 5: Anonymity Toggle & Submission */}
      <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
              5
            </span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Privacy &amp; Submit
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Protected
          </span>
        </div>

        {/* Anonymity Toggle */}
        <div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[24px]">
              visibility_off
            </span>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Keep Me Anonymous
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Identity hidden from the driver &amp; TODA
              </span>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer min-h-[44px]">
            <input
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="sr-only peer"
              id="anon-toggle"
              type="checkbox"
            />
            <div className="w-12 h-7 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[11px] after:left-[4px] after:bg-surface-container-lowest after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
          </label>
        </div>

        {submitError && (
          <p role="alert" className="text-error text-body-sm font-body-sm">
            {submitError}
          </p>
        )}

        {/* Big Civic Submit Button */}
        <button
          className="w-full min-h-[52px] bg-primary text-on-primary rounded-xl font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer"
          id="submit-btn"
          type="button"
          onClick={() => void handleSubmit()}
          disabled={isSubmitting}
        >
          <span className="material-symbols-outlined text-[20px]">
            arrow_forward
          </span>
          <span>{isSubmitting ? "Submitting..." : "Submit Incident Report"}</span>
        </button>
      </section>

      {/* Instant Confirmation Modal */}
      {submittedCaseId && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center px-margin pb-safe pb-8 bg-primary/40 backdrop-blur-sm"
          id="toast-modal"
        >
          <div className="bg-surface-container-lowest w-full max-w-sm rounded-xl p-space-md shadow-xl flex flex-col items-center text-center gap-space-sm">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                task_alt
              </span>
            </div>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Case Filed Successfully
            </h3>
            <div className="bg-surface-container px-3 py-1.5 rounded font-label-md text-label-md font-bold text-primary tracking-wide">
              {submittedCaseId}
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Your {isAnonymous ? "anonymous " : ""}report was saved as{" "}
              {submittedCaseId} and is pending review by Taguig City dispatch.
            </p>
            <div className="flex flex-col gap-2 w-full mt-2">
              <button
                className="w-full min-h-[48px] bg-primary text-on-primary rounded-lg font-label-md text-label-md font-bold cursor-pointer"
                id="close-toast-btn"
                type="button"
                onClick={() => {
                  setSubmittedCaseId(null);
                  router.push("/");
                }}
              >
                Done &amp; Return to Home
              </button>
              <button
                className="w-full min-h-[44px] bg-surface-container text-primary rounded-lg font-label-md text-label-md font-bold cursor-pointer"
                type="button"
                onClick={() => {
                  const id = submittedCaseId;
                  setSubmittedCaseId(null);
                  router.push(`/track?case=${encodeURIComponent(id)}`);
                }}
              >
                Track Case Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
