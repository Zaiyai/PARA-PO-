import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminProvider } from "@/components/admin/AdminContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "PARA PO! Admin — Taguig City TFRB & POSO Dispatch",
  description:
    "Taguig City Tricycle Franchising & Regulatory Board (TFRB) and POSO Admin Dispatch Console.",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Unable to verify admin session:", error.message);
    redirect("/login?error=session");
  }
  if (!data.user) redirect("/login");
  if (data.user.app_metadata.role !== "admin") {
    redirect("/login?error=not-admin");
  }

  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
