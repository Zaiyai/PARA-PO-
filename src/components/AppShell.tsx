"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { LanguageProvider } from "@/components/LanguageContext";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <LanguageProvider>
      <Header />
      <main className="flex flex-col relative w-full max-w-md mx-auto px-margin pt-20 pb-28 bg-surface flex-1">
        {children}
      </main>
      <BottomNav />
    </LanguageProvider>
  );
}
