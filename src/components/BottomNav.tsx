"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";

const NAV_ITEMS = [
  {
    href: "/",
    pathKey: "home-desk",
    icon: "home",
    labelEn: "Home",
    labelFil: "Tahanan",
  },
  {
    href: "/report",
    pathKey: "file-complaint",
    icon: "assignment_late",
    labelEn: "Report",
    labelFil: "Magsumbong",
  },
  {
    href: "/track",
    pathKey: "track-complaint",
    icon: "radar",
    labelEn: "Track",
    labelFil: "Subaybayan",
  },
  {
    href: "/fare-guide",
    pathKey: "fare-matrix-guide",
    icon: "calculate",
    labelEn: "Fare Guide",
    labelFil: "Taripa",
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const { lang } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-1px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-md mx-auto flex justify-around items-center h-20 px-space-xs">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              data-path={item.pathKey}
              className={`flex flex-1 min-w-0 flex-col items-center justify-center min-h-[44px] py-1 transition-colors ${
                isActive ? "text-primary font-bold" : "text-on-surface-variant"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? "bg-secondary-container text-on-secondary-container shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
                    : "text-inherit"
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    isActive ? "text-[22px]" : "text-[24px]"
                  }`}
                >
                  {item.icon}
                </span>
              </div>
              <span
                className={`font-label-sm text-[10px] min-[360px]:text-label-sm mt-0.5 whitespace-nowrap ${
                  isActive ? "font-bold" : ""
                }`}
              >
                {lang === "fil" ? item.labelFil : item.labelEn}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
