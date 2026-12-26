"use client";

import { DashboardNav } from "@/components/layout/dashboard-nav";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-surface">
      <DashboardNav />
      <main className="lg:pl-64">{children}</main>
    </div>
  );
}
