"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  DEST_OPTIONS,
  ORIGIN_OPTIONS,
  ROUTE_RATES,
  type RouteTariff,
} from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

type FareRouteRow = {
  code: string;
  origin: string;
  destination: string;
  via: string | null;
  distance_kms: number | null;
  regular_fare: number;
  discounted_fare: number | null;
  solo_fare: number | null;
  toda: { code: string; barangay: string } | null;
};

const BARANGAY_FILTERS = [
  { id: "all", label: "All Barangays" },
  { id: "wbicutan", label: "Western Bicutan" },
  { id: "ubicutan", label: "Upper Bicutan" },
  { id: "signal", label: "Central Signal" },
  { id: "fort", label: "Fort Bonifacio" },
  { id: "tipas", label: "Ibayo Tipas" },
] as const;

export default function FareGuidePage() {
  const [tariffRoutes, setTariffRoutes] = useState<RouteTariff[]>([]);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(true);
  const [routesError, setRoutesError] = useState("");
  const [origin, setOrigin] = useState("wbnhs");
  const [dest, setDest] = useState("arca");
  const [isDiscount, setIsDiscount] = useState(false);
  const [isSpecial, setIsSpecial] = useState(false);
  const [selectedBrgy, setSelectedBrgy] = useState<string>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const loadFareRoutes = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("fare_routes")
          .select(
            "code,origin,destination,via,distance_kms,regular_fare,discounted_fare,solo_fare,toda(code,barangay)"
          )
          .eq("status", "verified")
          .order("code")
          .overrideTypes<FareRouteRow[], { merge: false }>();
        if (!active) return;
        if (error) {
          console.error("Unable to load public fare matrix:", error.message);
          setRoutesError("Fare routes could not be loaded. Please try again later.");
          return;
        }
        const toBarangayKey = (name: string): RouteTariff["brgy"] => {
          const value = name.toLowerCase();
          if (value.includes("western")) return "wbicutan";
          if (value.includes("signal")) return "signal";
          if (value.includes("fort") || value.includes("pembo")) return "fort";
          if (value.includes("tipas") || value.includes("ligid")) return "tipas";
          return "ubicutan";
        };
        setTariffRoutes(
          data.map((route) => ({
            id: route.code,
            brgy: toBarangayKey(route.toda?.barangay ?? ""),
            todaCode: route.toda?.code ?? "TODA",
            distance:
              route.distance_kms === null ? "—" : `${route.distance_kms} km`,
            origin: route.origin,
            destination: route.destination,
            description: route.via ?? "",
            regular: Number(route.regular_fare),
            discounted: Number(
              route.discounted_fare ?? Number(route.regular_fare) * 0.8
            ),
            special: Number(route.solo_fare ?? 0),
          }))
        );
      } catch (error) {
        console.error("Unable to load public fare matrix:", error);
        if (active) {
        setRoutesError("Fare routes could not be loaded. Please try again later.");
        }
      } finally {
        if (active) setIsLoadingRoutes(false);
      }
    };
    void loadFareRoutes();

    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const originTerms: Record<string, string[]> = {
    wbnhs: ["wbnhs"],
    dost: ["dost"],
    signal: ["signal"],
    bagumbayan: ["bagumbayan"],
    tipas: ["tipas", "ligid"],
  };
  const destinationTerms: Record<string, string[]> = {
    arca: ["arca", "fti"],
    smbicutan: ["bicutan"],
    marketmarket: ["market"],
    tenement: ["tenement"],
    napindan: ["napindan"],
  };
  const databaseRoute = tariffRoutes.find((route) => {
    const routeOrigin = route.origin.toLowerCase();
    const routeDestination = route.destination.toLowerCase();
    return (
      originTerms[origin]?.some((term) => routeOrigin.includes(term)) &&
      destinationTerms[dest]?.some((term) => routeDestination.includes(term))
    );
  });
  const pricing =
    databaseRoute
      ? { reg: databaseRoute.regular, special: databaseRoute.special }
      : ROUTE_RATES[`${origin}-${dest}`] ?? { reg: 15, special: 40 };
  const baseFare = isSpecial ? pricing.special : pricing.reg;
  const discountApplied = isDiscount && !isSpecial;
  const finalFare = discountApplied ? Math.round(baseFare * 0.8) : baseFare;
  const savings = baseFare - finalFare;

  const fareSubtext = discountApplied
    ? "/ passenger (20% Student/PWD/Senior)"
    : isSpecial
      ? "charter trip (exclusive cab)"
      : "/ passenger regular";

  const filteredRoutes =
    selectedBrgy === "all"
      ? tariffRoutes
      : tariffRoutes.filter((r) => r.brgy === selectedBrgy);

  return (
    <div className="flex flex-col w-full gap-space-md">
      {/* Instant Fare Calculator Card */}
      <section className="w-full bg-surface-container-lowest rounded-xl p-space-md shadow-md flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-secondary text-[22px]">
              calculate
            </span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
              Tricycle Fare Calculator
            </h2>
          </div>
          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-semibold">
            TODA Matrix
          </span>
        </div>

        {/* Terminal & Destination Selectors */}
        <div className="flex flex-col gap-space-sm">
          {/* Origin Selector */}
          <div className="flex flex-col gap-1">
            <label
              className="font-label-sm text-label-sm font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1"
              htmlFor="calc-origin"
            >
              <span className="material-symbols-outlined text-[14px] text-secondary">
                trip_origin
              </span>
              Origin Terminal
            </label>
            <div className="relative w-full">
              <select
                className="w-full h-12 bg-surface-container-low text-on-surface font-body-sm min-[360px]:font-body-md text-body-sm min-[360px]:text-body-md font-semibold px-3 pr-9 rounded-lg appearance-none whitespace-nowrap overflow-hidden text-ellipsis focus:outline-none cursor-pointer"
                id="calc-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              >
                {ORIGIN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] absolute right-3 top-3.5 pointer-events-none">
                expand_more
              </span>
            </div>
          </div>

          {/* Destination Selector */}
          <div className="flex flex-col gap-1">
            <label
              className="font-label-sm text-label-sm font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1"
              htmlFor="calc-dest"
            >
              <span className="material-symbols-outlined text-[14px] text-error">
                location_on
              </span>
              Drop-off Destination
            </label>
            <div className="relative w-full">
              <select
                className="w-full h-12 bg-surface-container-low text-on-surface font-body-sm min-[360px]:font-body-md text-body-sm min-[360px]:text-body-md font-semibold px-3 pr-9 rounded-lg appearance-none whitespace-nowrap overflow-hidden text-ellipsis focus:outline-none cursor-pointer"
                id="calc-dest"
                value={dest}
                onChange={(e) => setDest(e.target.value)}
              >
                {DEST_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] absolute right-3 top-3.5 pointer-events-none">
                expand_more
              </span>
            </div>
          </div>
        </div>

        {/* Passenger Type Pill Toggle */}
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-space-xs p-1 bg-surface-container rounded-lg">
            <button
              className={`py-2.5 px-2 rounded-lg font-label-md text-label-md font-bold text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                !isDiscount
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant"
              }`}
              id="btn-regular"
              type="button"
              onClick={() => setIsDiscount(false)}
            >
              <span className="material-symbols-outlined text-[16px]">
                person
              </span>
              Regular
            </button>
            <button
              className={`py-2.5 px-2 rounded-lg font-label-md text-label-md font-bold text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${
                isDiscount
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant"
              }`}
              id="btn-discount"
              type="button"
              onClick={() => setIsDiscount(true)}
            >
              <span className="material-symbols-outlined text-[16px]">
                school
              </span>
              Student / PWD / Senior
            </button>
          </div>
        </div>

        {/* Service Mode Toggle */}
        <label
          htmlFor="toggle-special"
          className="flex items-center justify-between px-3 py-2 bg-surface-container-low rounded-lg cursor-pointer"
        >
          <div className="flex flex-col">
            <span className="font-label-md text-label-md font-bold text-primary">
              Special Trip (Solo/Direct)
            </span>
          </div>
          <input
            className="w-6 h-6 rounded accent-primary cursor-pointer"
            id="toggle-special"
            type="checkbox"
            checked={isSpecial}
            onChange={(e) => setIsSpecial(e.target.checked)}
          />
        </label>

        {/* Result Box */}
        <div className="p-space-md rounded-xl bg-surface-container-high flex flex-col gap-space-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              Fare Rate
            </span>
            {discountApplied && (
              <span
                className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold"
                id="discount-badge"
              >
                20% OFF APPLIED
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-space-xs gap-y-0.5 mt-1">
            <span
              className="font-display-lg-mobile text-display-lg-mobile font-extrabold text-primary"
              id="fare-amount"
            >
              ₱{finalFare.toFixed(2)}
            </span>
            <span
              className="font-label-md text-xs min-[360px]:text-label-md text-on-surface-variant font-medium"
              id="fare-subtext"
            >
              {fareSubtext}
            </span>
          </div>
          {discountApplied && (
            <div
              className="font-label-sm text-label-sm font-bold text-primary flex items-center gap-1"
              id="savings-row"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">
                savings
              </span>
              <span>
                You save ₱{savings.toFixed(2)} under Republic Act 11314
              </span>
            </div>
          )}
        </div>

        {/* Immediate Reporting Link */}
        <Link
          className="w-full min-h-[48px] px-space-md rounded-lg bg-tertiary-container text-on-tertiary flex items-center justify-center gap-space-xs active:scale-95 transition-transform shadow-sm"
          data-path="file-complaint"
          href="/report"
        >
          <span className="font-label-md text-label-md font-bold">
            Report overcharging
          </span>
          <span className="material-symbols-outlined text-[20px]">
            arrow_forward
          </span>
        </Link>
      </section>

      {/* Barangay Route Filter Bar */}
      <section className="flex flex-col gap-space-xs w-full">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
            Taguig TODA Tariff Directory
          </h3>
        </div>
        <div className="flex gap-space-xs overflow-x-auto pb-1 pt-0.5 no-scrollbar">
          {BARANGAY_FILTERS.map((chip) => {
            const active = selectedBrgy === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                data-brgy={chip.id}
                onClick={() => setSelectedBrgy(chip.id)}
                className={`filter-chip px-3 py-1.5 rounded-full font-label-sm text-label-sm whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-on-primary font-bold shadow-sm"
                    : "bg-surface-container text-on-surface-variant font-semibold"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Route Matrix Cards List */}
      <section
        className="flex flex-col gap-space-sm w-full"
        id="routes-container"
      >
        {isLoadingRoutes && (
          <p role="status" className="text-body-sm text-on-surface-variant">
            Loading current fare routes...
          </p>
        )}
        {routesError && (
          <p role="alert" className="text-body-sm text-error">
            {routesError}
          </p>
        )}
        {!isLoadingRoutes && !routesError && filteredRoutes.length === 0 && (
          <p className="text-body-sm text-on-surface-variant">
            No verified fare routes are available for this barangay.
          </p>
        )}
        {filteredRoutes.map((route) => (
          <article
            key={route.id}
            className="route-card w-full bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs"
            data-brgy={route.brgy}
          >
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm font-bold px-2 py-0.5 rounded bg-surface-container-high text-primary uppercase">
                {route.todaCode}
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                Dist: {route.distance}
              </span>
            </div>
            <div className="flex items-center gap-space-xs mt-1">
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                {route.origin}
              </span>
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0">
                arrow_forward
              </span>
              <span className="font-headline-sm text-headline-sm font-bold text-primary truncate">
                {route.destination}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {route.description}
            </p>
            <div className="grid grid-cols-3 gap-space-xs pt-2 mt-1">
              <div className="flex flex-col p-1.5 min-[360px]:p-2 rounded-lg bg-surface-container-low text-center min-w-0">
                <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-on-surface-variant font-semibold">
                  Regular
                </span>
                <span className="font-headline-sm text-[13px] min-[380px]:text-headline-sm font-extrabold text-on-surface">
                  ₱{route.regular.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col p-1.5 min-[360px]:p-2 rounded-lg bg-surface-container text-center min-w-0">
                <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-primary font-bold">
                  Student / PWD
                </span>
                <span className="font-headline-sm text-[13px] min-[380px]:text-headline-sm font-extrabold text-primary">
                  ₱{route.discounted.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col p-1.5 min-[360px]:p-2 rounded-lg bg-surface-container-low text-center min-w-0">
                <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-on-surface-variant font-semibold">
                  Special Solo
                </span>
                <span className="font-headline-sm text-[13px] min-[380px]:text-headline-sm font-bold text-on-surface">
                  ₱{route.special.toFixed(2)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Offline PDF Tariff & POSO Marshals Help Desk */}
      <section className="w-full grid grid-cols-1 gap-space-xs mb-2">
        <button
          type="button"
          onClick={() =>
            showToast("Taguig Full TODA Gazette (1.4 MB) queued for download.")
          }
          className="w-full bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between active:scale-95 transition-transform text-left cursor-pointer"
        >
          <div className="flex items-center gap-space-sm">
            <div className="w-10 h-10 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">
                download_for_offline
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-headline-sm font-bold text-primary">
                Download Official PDF Tariff
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Updated Taguig Full TODA Gazette (1.4 MB)
              </span>
            </div>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            chevron_right
          </span>
        </button>

        {/* POSO Traffic Marshal Direct Line */}
        <div className="w-full bg-primary p-space-md rounded-xl shadow-sm flex items-center justify-between text-on-primary">
          <div className="flex items-center gap-space-sm">
            <div className="w-10 h-10 rounded-full bg-surface-container-highest/20 text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                support_agent
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-headline-sm font-bold text-on-primary">
                POSO Transport Marshals
              </span>
            </div>
          </div>
          <a
            className="min-h-[44px] px-3 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold flex items-center gap-1 active:scale-95 transition-transform shrink-0"
            href="tel:0287893200"
          >
            <span className="material-symbols-outlined text-[16px]">call</span>
            <span>Call POSO</span>
          </a>
        </div>
      </section>

      {/* Toast Notification */}
      <div
        className={`fixed bottom-24 left-margin right-margin max-w-md mx-auto z-50 bg-inverse-surface text-inverse-on-surface p-space-md rounded-xl shadow-xl flex items-center justify-between gap-space-sm transition-all duration-300 ${
          toastMessage
            ? "opacity-100 translate-y-0"
            : "opacity-0 pointer-events-none translate-y-4"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-secondary-fixed-dim text-[20px] shrink-0">
            check_circle
          </span>
          <span className="font-body-sm text-body-sm truncate">
            {toastMessage}
          </span>
        </div>
        <button
          className="text-inverse-on-surface hover:text-white shrink-0 cursor-pointer"
          type="button"
          onClick={() => setToastMessage(null)}
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
}
