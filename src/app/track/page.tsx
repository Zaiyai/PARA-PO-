"use client";

import { Suspense, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  DEFAULT_CASE_DOSSIER,
  EXTRA_CASES,
  type CaseDossier,
} from "@/lib/data";

const INITIAL_EVIDENCE = [
  {
    name: "Body_No.jpg",
    alt: "High contrast clear photo taken by commuter showing the tricycle fare sticker with body number WBNHS 087 inside Western Bicutan terminal",
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBycRykRvIu--fgq6kvFcyZKMYD7nKi7i7WjiDC6cA-NTdWgJqb_eK96D3HWvElXKK3m0bj0sN7KZyjHmrybToiX4JDdZdtESXmmBVFeP8VwqxJlCmjf1DKSVfmnynKM2OmsO21Zwh0zzco4rqprS-6oM6BIsOAIqNdWLvIk88W0z5Jp07gCvnW-TH4Vx7KYsFJTn6wZUqjBAwm-ms5rGUG6Q2-1gbdgh60LnLkWqyu",
  },
  {
    name: "Student_ID.png",
    alt: "Clear image of Taguig student identification card with school seal and current academic year registration sticker",
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCM1M-SqUMa0kyA8gL6TZG8_CC3cZhM0rEcsqsbqAgVe25QeXc0z1H-JqbQjcWeXeAd8HQJx2E6_rEDv3_lYPR-eO5VFFN6g4ih9_yxKTZzyuFu7AesAcKo1HSfp670WBHucxlcPvZrvDWTLRf251n-F3qbJSYRWlZ8zyQ1S1gaGD1sZxqJA3L84UZuDAWK4hR1FzNVltyteJ7XUQTjlHQ2V-_25Pp8OWJo2lrmh8-G",
  },
];

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStoredCasesSnapshot(): string | null {
  try {
    return localStorage.getItem("parapo_cases");
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function lookupCase(
  query: string,
  storedCasesJson: string | null
): CaseDossier | null {
  const normalized = query.trim().toUpperCase().replace(/^#/, "");
  if (!normalized) return null;

  if (EXTRA_CASES[normalized]) {
    return EXTRA_CASES[normalized];
  }

  if (storedCasesJson) {
    try {
      const stored = JSON.parse(storedCasesJson) as Record<string, CaseDossier>;
      if (stored[normalized]) return stored[normalized];
    } catch {
      // Ignore malformed storage JSON
    }
  }

  return null;
}

function TrackCaseInner({ initialParam }: { initialParam: string | null }) {
  const storedCasesJson = useSyncExternalStore(
    subscribeStorage,
    getStoredCasesSnapshot,
    getServerSnapshot
  );

  const [searchQuery, setSearchQuery] = useState(initialParam || "");
  const [selectedCase, setSelectedCase] = useState<CaseDossier | null>(null);
  const [evidenceList, setEvidenceList] = useState(INITIAL_EVIDENCE);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const proofInputRef = useRef<HTMLInputElement>(null);

  const activeCase =
    selectedCase ??
    (initialParam ? lookupCase(initialParam, storedCasesJson) : null) ??
    DEFAULT_CASE_DOSSIER;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSearch = async () => {
    const found = lookupCase(searchQuery, storedCasesJson);
    if (found) {
      setSelectedCase(found);
      setLookupError("");
      showToast(`Loaded case file #${found.caseNumber}.`);
      return;
    }

    setLookupError("");
    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/track?case=${encodeURIComponent(searchQuery)}`
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Unable to load this case.";
        setLookupError(message);
        return;
      }
      setSelectedCase(result as CaseDossier);
      showToast(`Loaded case file #${searchQuery}.`);
    } catch (error) {
      console.error("Case lookup request failed:", error);
      setLookupError("Case lookup failed. Check your connection and try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setEvidenceList((prev) => [
      ...prev,
      {
        name: file.name,
        alt: `Uploaded commuter evidence ${file.name}`,
        src: url,
      },
    ]);
    showToast(`Added "${file.name}" to case #${activeCase.caseNumber}.`);
  };

  const handleShare = async () => {
    const shareText = `PARA PO! Case #${activeCase.caseNumber} (${activeCase.statusTitle}) — ${activeCase.tricycleBody}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `Case #${activeCase.caseNumber}`,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard/toast
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast("Case dossier summary copied to clipboard.");
        return;
      } catch {
        // Fallback to toast
      }
    }
    showToast("Case dossier link ready to share.");
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Track Header & Quick Search */}
      <section className="flex flex-col gap-space-md pt-2">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
              Public Resolution Desk
            </span>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-primary tracking-tight">
              Track Case Status
            </h2>
          </div>
        </div>

        {/* Search Box Card */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
          <label
            className="font-label-sm text-label-sm text-on-surface-variant font-semibold"
            htmlFor="case-search-input"
          >
            INCIDENT REFERENCE OR PHONE NO.
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[20px]">
              tag
            </span>
            <input
              className="w-full h-12 pl-10 pr-10 bg-surface-container-low text-on-surface font-label-md text-xs min-[360px]:text-label-md rounded-lg focus:outline-none focus:bg-surface-container-lowest transition-colors uppercase text-ellipsis"
              id="case-search-input"
              placeholder="e.g. PP-TAG-2025-8841 or 0917..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleSearch();
              }}
            />
            {searchQuery && (
              <button
                aria-label="Clear input"
                className="absolute right-3 text-outline hover:text-on-surface cursor-pointer"
                type="button"
                onClick={() => setSearchQuery("")}
              >
                <span className="material-symbols-outlined text-[18px]">
                  cancel
                </span>
              </button>
            )}
          </div>
          <div className="flex gap-space-sm pt-1">
            <button
              className="flex-1 h-12 bg-primary text-on-primary font-headline-sm text-headline-sm rounded-lg flex items-center justify-center gap-space-xs active:scale-98 transition-transform shadow-sm cursor-pointer"
              type="button"
              disabled={isSearching}
              onClick={() => void handleSearch()}
            >
              <span className="material-symbols-outlined text-[18px]">
                manage_search
              </span>
              <span>{isSearching ? "Searching..." : "Search Case"}</span>
            </button>
            <button
              aria-label="Scan QR Code"
              className="w-12 h-12 bg-surface-container text-primary rounded-lg flex items-center justify-center active:scale-95 transition-transform shrink-0 cursor-pointer"
              type="button"
              onClick={() => {
                setSearchQuery("PP-TAG-2025-8841");
                setSelectedCase(DEFAULT_CASE_DOSSIER);
                showToast("QR ticket #PP-TAG-2025-8841 scanned and loaded.");
              }}
            >
              <span className="material-symbols-outlined text-[22px]">
                qr_code_scanner
              </span>
            </button>
          </div>
          {lookupError && (
            <p role="alert" className="text-body-sm text-error">
              {lookupError}
            </p>
          )}
        </div>
      </section>

      {/* Active Case Dossier Card */}
      <section className="bg-surface-container-lowest rounded-xl p-space-md shadow-md flex flex-col gap-space-md relative overflow-hidden">
        {/* Subtle Taguig Civic Ribbon Decorator */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-secondary-container via-primary-container to-primary" />
        <div className="flex items-start justify-between gap-space-sm pt-1">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                CASE FILE
              </span>
              <span className="font-label-md text-label-md text-primary font-bold">
                #{activeCase.caseNumber}
              </span>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Filed: {activeCase.filedAt}
            </span>
          </div>
        </div>

        {/* Status Banner */}
        <div className="p-space-sm rounded-lg bg-secondary-fixed/40 flex items-center gap-space-sm">
          <span
            className="material-symbols-outlined text-secondary text-[24px] shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            gavel
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-tight">
              Current Operational Status
            </span>
            <span className="font-headline-sm text-base min-[360px]:text-headline-sm text-on-secondary-fixed font-bold leading-snug">
              {activeCase.statusTitle}
            </span>
          </div>
        </div>

        {/* Dossier Specifics Grid */}
        <div className="grid grid-cols-2 gap-space-sm pt-1">
          <div className="p-space-sm bg-surface-container-low rounded-lg flex flex-col">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
              Tricycle Body #
            </span>
            <span className="font-headline-sm text-headline-sm font-bold text-primary mt-0.5">
              {activeCase.tricycleBody}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate mt-0.5">
              {activeCase.terminalLabel}
            </span>
          </div>
          <div className="p-space-sm bg-surface-container-low rounded-lg flex flex-col">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
              Charter Deadline
            </span>
            <span className="font-headline-sm text-headline-sm font-bold text-secondary mt-0.5">
              {activeCase.charterDeadline}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
              {activeCase.charterTarget}
            </span>
          </div>
        </div>

        {/* Violation Details Box */}
        <div className="p-space-sm bg-error-container/40 rounded-lg flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-error">
            <span className="material-symbols-outlined text-[18px]">
              report_problem
            </span>
            <span className="font-label-sm text-label-sm font-bold uppercase">
              Reported Violation
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface font-semibold">
            {activeCase.violation}
          </p>
        </div>

        {/* Commuter Route Map Snippet */}
        <div className="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low flex items-center justify-between text-on-surface gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
              alt_route
            </span>
            <span className="font-label-sm text-label-sm font-semibold truncate">
              {activeCase.routeLabel}
            </span>
          </div>
          <span className="font-label-sm text-label-sm text-primary font-bold shrink-0">
            {activeCase.zoneLabel}
          </span>
        </div>
      </section>

      {/* Vertical Progress Tracker */}
      <section className="flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
            Civic Resolution Timeline
          </h3>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-primary font-semibold">
            {activeCase.stageLabel}
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col">
          {activeCase.timeline.map((step, idx) => {
            const isLast = idx === activeCase.timeline.length - 1;
            return (
              <div
                key={step.title}
                className={`flex items-start gap-space-md relative ${
                  isLast ? "" : "pb-6"
                }`}
              >
                {!isLast && (
                  <div
                    className={`absolute left-4 top-8 bottom-0 w-0.5 ${
                      step.status === "completed"
                        ? "bg-primary"
                        : "bg-surface-container-highest"
                    }`}
                  />
                )}

                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                    step.status === "completed"
                      ? "bg-primary text-on-primary shadow-xs"
                      : step.status === "active"
                        ? "bg-secondary-container text-on-secondary-container ring-4 ring-secondary-fixed/50 animate-pulse shadow-sm"
                        : "bg-surface-container text-outline"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {step.icon}
                  </span>
                </div>

                <div
                  className={`flex flex-col min-w-0 flex-1 pt-0.5 ${
                    step.status === "upcoming" ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-headline-sm text-headline-sm font-bold ${
                        step.status === "completed"
                          ? "text-primary"
                          : step.status === "active"
                            ? "text-on-secondary-container"
                            : "text-on-surface"
                      }`}
                    >
                      {step.title}
                    </span>
                    {step.status === "active" ? (
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold shrink-0">
                        {step.timestamp}
                      </span>
                    ) : (
                      <span
                        className={`font-label-sm text-label-sm shrink-0 ${
                          step.status === "completed"
                            ? "text-on-surface-variant font-mono"
                            : "text-outline"
                        }`}
                      >
                        {step.timestamp}
                      </span>
                    )}
                  </div>

                  <p
                    className={`font-body-sm text-body-sm mt-1 ${
                      step.status === "active"
                        ? "text-on-surface"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {step.description}
                  </p>

                  {step.badgeText && (
                    <div className="inline-flex items-center gap-1 mt-1.5 text-primary">
                      <span className="material-symbols-outlined text-[14px]">
                        badge
                      </span>
                      <span className="font-label-sm text-label-sm font-bold">
                        {step.badgeText}
                      </span>
                    </div>
                  )}

                  {step.serial && (
                    <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded bg-surface-container text-on-surface-variant w-fit font-mono font-label-sm text-label-sm">
                      <span>{step.serial}</span>
                    </div>
                  )}

                  {step.location && (
                    <div className="flex items-center gap-1.5 mt-2 text-secondary font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-[16px]">
                        location_on
                      </span>
                      <span>{step.location}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Evidence & Officer Findings Card */}
      <section className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-primary text-[20px]">
              assignment_turned_in
            </span>
            <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
              Officer Notes &amp; Findings
            </h3>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            {activeCase.officerUpdated}
          </span>
        </div>

        {/* Official Quote Callout */}
        <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-2 relative">
          <div className="flex items-center gap-space-xs">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary text-[12px] font-bold shrink-0">
              {activeCase.officerInitials}
            </div>
            <span className="font-label-sm text-label-sm font-bold text-primary">
              {activeCase.officerName}
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface italic pl-1 leading-relaxed">
            {activeCase.officerNote}
          </p>
        </div>

        {/* Incident Attachments Preview */}
        <div className="flex flex-col gap-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
            Submitted Evidence Files
          </span>
          <div className="flex gap-space-sm overflow-x-auto pb-1">
            {evidenceList.map((item) => (
              <div
                key={item.name}
                className="w-24 h-24 rounded-lg bg-surface-container overflow-hidden shrink-0 relative flex flex-col justify-end p-1.5 shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="absolute inset-0 w-full h-full object-cover"
                  alt={item.alt}
                  src={item.src}
                />
                <span className="relative z-10 px-1 py-0.5 rounded bg-primary/80 text-on-primary font-label-sm text-[10px] font-bold truncate">
                  {item.name}
                </span>
              </div>
            ))}

            <input
              ref={proofInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAddProof}
            />
            <button
              type="button"
              onClick={() => proofInputRef.current?.click()}
              className="w-24 h-24 rounded-lg bg-surface-container-high flex flex-col items-center justify-center shrink-0 text-primary gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">
                add_photo_alternate
              </span>
              <span className="font-label-sm text-label-sm font-bold text-center leading-tight">
                Add More
                <br />
                Proof
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Action Drawer & Direct Hotline */}
      <section className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between px-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
            Immediate Dispatch Assistance
          </span>
          <span className="font-label-sm text-label-sm text-primary font-semibold">
            24/7 Hotline
          </span>
        </div>

        <a
          className="w-full h-14 rounded-xl bg-error-container text-on-error-container font-headline-sm text-headline-sm font-bold flex items-center justify-between px-space-md shadow-sm active:scale-98 transition-transform"
          href="tel:0287893200"
        >
          <div className="flex items-center gap-space-sm">
            <div className="w-10 h-10 rounded-full bg-error text-on-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">
                phone_in_talk
              </span>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-label-sm text-label-sm text-error font-extrabold uppercase">
                Emergency TODA Marshal Hotline
              </span>
              <span className="font-headline-sm text-headline-sm text-on-error-container tracking-tight">
                Call Desk: (02) 8789-3200
              </span>
            </div>
          </div>
          <span className="material-symbols-outlined text-error text-[22px]">
            chevron_right
          </span>
        </a>

        {/* Supplementary Action Links */}
        <div className="grid grid-cols-2 gap-space-sm pt-1">
          <button
            className="h-11 rounded-lg bg-surface-container text-primary font-label-md text-label-md flex items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            type="button"
            onClick={handleShare}
          >
            <span className="material-symbols-outlined text-[18px]">share</span>
            <span>Share Dossier</span>
          </button>
          <button
            className="h-11 rounded-lg bg-surface-container text-primary font-label-md text-label-md flex items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            type="button"
            onClick={() =>
              showToast(
                `Preparing official PDF dossier for #${activeCase.caseNumber}...`
              )
            }
          >
            <span className="material-symbols-outlined text-[18px]">
              download
            </span>
            <span>Download PDF</span>
          </button>
        </div>
      </section>

      {/* Interactive Toast Notification */}
      <div
        className={`fixed bottom-24 left-margin right-margin max-w-md mx-auto z-50 bg-inverse-surface text-inverse-on-surface p-space-md rounded-xl shadow-xl flex items-center justify-between gap-space-sm transition-all duration-300 ${
          toastMessage
            ? "opacity-100 translate-y-0"
            : "opacity-0 pointer-events-none translate-y-4"
        }`}
        id="action-toast"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-secondary-fixed-dim text-[20px] shrink-0">
            check_circle
          </span>
          <span
            className="font-body-sm text-body-sm truncate"
            id="toast-message"
          >
            {toastMessage ?? "Escalation request acknowledged by TMO Desk."}
          </span>
        </div>
        <button
          className="text-inverse-on-surface hover:text-white shrink-0 cursor-pointer"
          id="toast-close"
          type="button"
          onClick={() => setToastMessage(null)}
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
}

function TrackCaseContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("case");
  return (
    <TrackCaseInner
      key={initialParam ?? "default"}
      initialParam={initialParam}
    />
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col w-full gap-space-lg pt-2">
          <div className="h-24 rounded-xl bg-surface-container animate-pulse" />
          <div className="h-64 rounded-xl bg-surface-container animate-pulse" />
        </div>
      }
    >
      <TrackCaseContent />
    </Suspense>
  );
}
