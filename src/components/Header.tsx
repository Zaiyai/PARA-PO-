"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";

export function Header() {
  const pathname = usePathname();
  const { lang, toggleLang } = useLanguage();
  const isHome = pathname === "/";

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe">
      <div className="max-w-md mx-auto h-20 px-margin flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-9 h-9 min-[360px]:w-10 min-[360px]:h-10 rounded-full bg-primary-container flex items-center justify-center shrink-0 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
            <span className="material-symbols-outlined text-on-primary text-[20px] min-[360px]:text-[22px]">
              local_taxi
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-base min-[360px]:text-headline-sm font-bold text-primary tracking-tight truncate">
                PARA PO!
              </span>
            </div>
            <span className="font-label-sm text-[10px] min-[360px]:text-label-sm text-on-surface-variant truncate">
              {lang === "fil"
                ? "Tanggapan ng Transportasyon"
                : "City Public Transport Desk"}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 min-[360px]:gap-space-sm shrink-0">
          {isHome && (
            <a
              className="min-h-[38px] min-[360px]:min-h-[44px] px-2 min-[360px]:px-2.5 rounded-full bg-error-container text-on-error-container flex items-center gap-1 active:scale-95 transition-transform shrink-0"
              href="tel:0287893200"
              aria-label="Call hotline 8789-3200"
            >
              <span className="material-symbols-outlined text-[15px] min-[360px]:text-[16px] text-error">
                call
              </span>
              <span className="font-label-sm text-[10px] min-[360px]:text-label-sm font-bold whitespace-nowrap">
                8789-3200
              </span>
            </a>
          )}
          <button
            className="min-h-[38px] min-w-[38px] min-[360px]:min-h-[44px] min-[360px]:min-w-[44px] px-2 rounded-full bg-surface-container text-on-surface font-label-sm text-[10px] min-[360px]:text-label-sm font-bold flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
            type="button"
            onClick={toggleLang}
            aria-label={
              lang === "en" ? "Switch to Filipino" : "Switch to English"
            }
            title={lang === "en" ? "Switch to Filipino" : "Switch to English"}
          >
            {lang === "en" ? "FIL" : "ENG"}
          </button>
          <Link
            href="/admin"
            aria-label="Open TFRB Admin Dashboard"
            title="Open TFRB Admin Dashboard"
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 hover:bg-primary-container transition-colors active:scale-95"
          >
            <span className="material-symbols-outlined text-on-primary text-[18px]">
              admin_panel_settings
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
