"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageContext";

export default function HomePage() {
  const { lang } = useLanguage();
  const [trackCode, setTrackCode] = useState("");
  const [showTrackingResult, setShowTrackingResult] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);

  const handleTrackSubmit = () => {
    if (!trackCode.trim()) return;
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setShowTrackingResult(true);
    }, 300);
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Hero Civic Identity Card */}
      <div className="relative overflow-hidden rounded-xl bg-primary text-on-primary p-space-md shadow-md">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-primary-container opacity-40 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high/20 text-on-primary font-label-sm text-label-sm">
                Taguig City
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest/15 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px] text-secondary-fixed">
                shield
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-0.5 mt-1">
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold tracking-tight text-surface-container-lowest">
              {lang === "fil"
                ? "Makatarungang Pamasahe, Proteksyon ng Pasahero"
                : "Fare Justice, Commuter Protection"}
            </h1>
            <p className="font-body-sm text-body-sm text-surface-container-high/90 leading-snug">
              <span className="font-medium text-secondary-fixed">P</span>lataporma
              ng <span className="font-medium text-secondary-fixed">A</span>garang{" "}
              <span className="font-medium text-secondary-fixed">R</span>eklamo at{" "}
              <span className="font-medium text-secondary-fixed">A</span>ksyon para
              sa <span className="font-medium text-secondary-fixed">P</span>asaherong{" "}
              <span className="font-medium text-secondary-fixed">O</span>rdinaryo.
            </p>
          </div>

          <div className="pt-2 flex items-center gap-space-xs text-surface-container-high">
            <span className="material-symbols-outlined text-[16px] text-secondary-container">
              policy
            </span>
            <span className="font-label-sm text-label-sm tracking-wide">
              {lang === "fil"
                ? "Direktang Pagsusuri ng TODA Regulatory Board"
                : "Direct Escalation to TODA Regulatory Board"}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action Desk */}
      <div className="flex flex-col gap-space-sm">
        {/* Fast Report Button Card */}
        <Link
          href="/report"
          className="relative overflow-hidden group rounded-xl bg-tertiary-container text-on-tertiary p-space-md shadow-md active:scale-[0.99] transition-transform flex items-center justify-between gap-space-sm"
        >
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary-fixed text-[24px]">
                campaign
              </span>
              <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-surface-container-lowest">
                {lang === "fil"
                  ? "Isumbong ang Labis na Singil"
                  : "Report Fare Violation"}
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-surface-container-lowest text-tertiary-container flex items-center justify-center shrink-0 shadow-sm group-hover:translate-x-1 transition-transform">
            <span className="material-symbols-outlined text-[24px]">
              arrow_forward
            </span>
          </div>
        </Link>

        {/* Quick Tracking Box */}
        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <label
              className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5"
              htmlFor="case-track-input"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">
                travel_explore
              </span>
              Subaybayan ang Reklamo (Track Status)
            </label>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                className="w-full h-12 rounded-lg bg-surface-container px-3 font-label-md text-label-md text-on-surface uppercase tracking-wider focus:outline-none focus:bg-surface-container-high transition-colors"
                id="case-track-input"
                placeholder="e.g. PP-TAG-2025-XXXX"
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleTrackSubmit();
                }}
              />
            </div>
            <button
              className={`h-12 px-4 rounded-lg bg-primary text-on-primary font-headline-sm text-headline-sm text-[0.875rem] font-bold shrink-0 flex items-center justify-center gap-1 active:bg-primary-container transition-colors shadow-sm cursor-pointer ${
                isSearching ? "opacity-70" : ""
              }`}
              id="btn-track-submit"
              type="button"
              onClick={handleTrackSubmit}
            >
              <span>Suriin</span>
              <span className="material-symbols-outlined text-[18px]">
                search
              </span>
            </button>
          </div>

          {showTrackingResult && (
            <Link
              href={`/track?case=${encodeURIComponent(trackCode.trim() || "PP-TAG-2025-8841")}`}
              className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors"
              id="tracking-result-pill"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-container animate-pulse shrink-0" />
                <span className="font-label-sm text-label-sm font-semibold truncate">
                  TODA Marshal Assigned (Branch 4)
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-primary font-bold shrink-0">
                In-Action →
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Instant Fare Matrix Quick Calc */}
      <Link
        href="/fare-guide"
        className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-space-sm active:scale-[0.99] transition-transform"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">
                payments
              </span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                {lang === "fil"
                  ? "Mabilisang Kwenta ng Pamasahe"
                  : "Instant Fare Calculator"}
              </h2>
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                Approved City Ordinance Rates
              </p>
            </div>
          </div>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-bold">
            2025 Matrix
          </span>
        </div>

        {/* Route Selector Display */}
        <div className="rounded-lg bg-surface-container p-3 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1 pt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="w-0.5 h-6 bg-outline-variant" />
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
            </div>
            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  MULA (ORIGIN)
                </span>
                <span className="font-body-sm text-body-sm font-semibold text-on-surface truncate">
                  Western Bicutan NHS (Gate 1)
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  PATUNGO (DESTINATION)
                </span>
                <span className="font-body-sm text-body-sm font-semibold text-on-surface truncate">
                  FTI Terminal / Sunshine Mall
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fare Output Badges */}
        <div className="grid grid-cols-2 gap-space-sm pt-1">
          <div className="rounded-lg bg-surface-container-low pt-6 pb-3 px-2 flex flex-col items-center justify-center text-center min-w-0">
            <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-on-surface-variant uppercase font-semibold">
              Regular Fare
            </span>
            <span className="font-headline-md text-headline-md font-bold text-on-surface mt-0.5">
              ₱15.00
            </span>
            <span className="font-label-sm text-label-sm text-outline">
              Standard Rate
            </span>
          </div>
          <div className="rounded-lg bg-secondary-fixed/50 pt-6 pb-3 px-2 flex flex-col items-center justify-center text-center relative overflow-hidden min-w-0">
            <div className="absolute top-0 right-0 bg-secondary text-on-secondary px-2 py-0.5 rounded-bl font-label-sm text-[0.625rem] font-bold">
              20% Bawas
            </div>
            <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-on-secondary-container uppercase font-semibold">
              Estudyante / PWD
            </span>
            <span className="font-headline-md text-headline-md font-bold text-secondary mt-0.5">
              ₱12.00
            </span>
            <span className="font-label-sm text-label-sm text-on-secondary-container font-medium">
              Batas RA 11314
            </span>
          </div>
        </div>
      </Link>

      {/* Live Civic Stats (2x2 Grid) */}
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-bold">
            Taguig Transit Integrity Blotter
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-space-sm">
          <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col min-w-0">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-[20px]">
                task_alt
              </span>
            </div>
            <span className="font-headline-lg-mobile text-xl min-[360px]:text-headline-lg-mobile font-bold text-primary">
              1,420+
            </span>
            <span className="font-label-md text-label-md text-on-surface-variant mt-0.5">
              Resolved Cases
            </span>
            <span className="font-label-sm text-label-sm text-outline mt-1 font-mono">
              98.4% resolution
            </span>
          </div>

          <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col min-w-0">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-[20px]">bolt</span>
            </div>
            <span className="font-headline-lg-mobile text-xl min-[360px]:text-headline-lg-mobile font-bold text-primary">
              48h
            </span>
            <span className="font-label-md text-label-md text-on-surface-variant mt-0.5">
              Avg Response
            </span>
            <span className="font-label-sm text-label-sm text-outline mt-1 font-mono">
              City Marshal alert
            </span>
          </div>

          <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col min-w-0">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-[20px]">
                moped
              </span>
            </div>
            <span className="font-headline-lg-mobile text-xl min-[360px]:text-headline-lg-mobile font-bold text-primary">
              38
            </span>
            <span className="font-label-md text-label-md text-on-surface-variant mt-0.5">
              Verified TODAs
            </span>
            <span className="font-label-sm text-label-sm text-outline mt-1 font-mono">
              District 1 &amp; 2
            </span>
          </div>

          <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col min-w-0">
            <div className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-[20px]">
                currency_ruble
              </span>
            </div>
            <span className="font-headline-lg-mobile text-xl min-[360px]:text-headline-lg-mobile font-bold text-secondary">
              ₱18,450
            </span>
            <span className="font-label-md text-label-md text-on-surface-variant mt-0.5">
              Fares Refunded
            </span>
            <span className="font-label-sm text-label-sm text-outline mt-1 font-mono">
              Back to commuters
            </span>
          </div>
        </div>
      </div>

      {/* Recent Public Civic Blotter Feed */}
      <div className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">
              feed
            </span>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Recent Civic Blotter
            </h3>
          </div>
          <Link
            className="font-label-sm text-label-sm text-primary font-bold"
            href="/track"
          >
            Tingnan Lahat
          </Link>
        </div>

        <div className="flex flex-col gap-space-xs">
          {/* Item 1 */}
          <Link
            href="/track?case=WBNHS-087"
            className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-2 hover:bg-surface-container-low transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-bold font-mono text-primary bg-surface-container px-2 py-0.5 rounded">
                CASE #WBNHS-087
              </span>
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-bold">
                <span className="material-symbols-outlined text-[14px]">
                  check_circle
                </span>{" "}
                Resolved
              </span>
            </div>
            <p className="font-body-sm text-body-sm font-semibold text-on-surface">
              Overcharge refunded to Grade 11 Student (₱25 excess returned)
            </p>
            <div className="flex items-center justify-between text-on-surface-variant pt-1">
              <span className="font-label-sm text-label-sm">
                Western Bicutan TODA • Unit #042
              </span>
              <span className="font-label-sm text-label-sm font-mono">
                Kanina 10:14 AM
              </span>
            </div>
          </Link>

          {/* Item 2 */}
          <Link
            href="/track?case=BGBY-2025-11"
            className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-2 hover:bg-surface-container-low transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-bold font-mono text-primary bg-surface-container px-2 py-0.5 rounded">
                CASE #BGBY-2025-11
              </span>
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-bold">
                <span className="material-symbols-outlined text-[14px]">
                  check_circle
                </span>{" "}
                Resolved
              </span>
            </div>
            <p className="font-body-sm text-body-sm font-semibold text-on-surface">
              Conciliation hearing held with Barangay Marshal regarding service
              refusal
            </p>
            <div className="flex items-center justify-between text-on-surface-variant pt-1">
              <span className="font-label-sm text-label-sm">
                Bagumbayan TODA Terminal
              </span>
              <span className="font-label-sm text-label-sm font-mono">
                Kahapon 3:30 PM
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* Capstone Academic & Civic Acknowledgement Banner */}
      <div className="rounded-xl bg-surface-container-low p-space-md flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]">school</span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary">
            Senior High School Capstone Project
          </span>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight mt-0.5">
            Developed by{" "}
            <span className="font-semibold text-on-surface">
              Western Bicutan NHS TVL-ICT
            </span>{" "}
            in direct partnership with the{" "}
            <span className="font-semibold text-on-surface">
              City Government of Taguig
            </span>{" "}
            Public Transport Office.
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-center gap-2 py-2 text-center">
        <button
          type="button"
          onClick={() => setLegalModal("privacy")}
          className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          Privacy Policy
        </button>
        <span className="font-label-sm text-label-sm text-outline-variant">
          •
        </span>
        <button
          type="button"
          onClick={() => setLegalModal("terms")}
          className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          Terms of Service
        </button>
        <span className="font-label-sm text-label-sm text-outline-variant">
          •
        </span>
        <Link
          href="/admin"
          className="font-label-sm text-label-sm text-primary font-semibold hover:underline"
        >
          Admin Portal
        </Link>
      </footer>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-margin bg-primary/40 backdrop-blur-sm"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-sm rounded-xl p-space-md shadow-xl flex flex-col gap-space-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
                {legalModal === "privacy"
                  ? "Privacy Policy"
                  : "Terms of Service"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {legalModal === "privacy"
                ? "PARA PO! protects commuter identity under Taguig City data privacy guidelines. Anonymous reports hide personal contact details from drivers and TODA operators while allowing TFRB and POSO marshals to mediate verified incidents."
                : "Reports submitted through PARA PO! are routed to the Taguig Franchising & Regulatory Board (TFRB) and POSO Desk for 72-hour civic resolution under RA 11314 and local TODA fare ordinances."}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full h-11 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
