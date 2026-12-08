import React from "react";
import type { Metadata } from "next";
import { AdminProvider } from "@/components/admin/AdminContext";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "PARA PO! Admin — Taguig City TFRB & POSO Dispatch",
  description:
    "Taguig City Tricycle Franchising & Regulatory Board (TFRB) and POSO Admin Dispatch Console.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
