"use client";
// src/app/dashboard/layout.tsx
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
