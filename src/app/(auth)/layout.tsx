"use client";

import Link from "next/link";
import { Brand } from "@/components/shared/brand";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[minmax(280px,.8fr)_1.2fr]">
      <aside className="hidden border-r border-line bg-ink p-8 lg:flex lg:flex-col lg:justify-between">
        <Link href="/" aria-label="Bhai Bhai home"><Brand /></Link>
        <blockquote className="max-w-sm text-3xl font-black leading-tight text-white">
          <span className="text-saffron">Small tasks.</span>
          <br />
          Shared progress.
        </blockquote>
        <p className="text-xs text-white/60">BHAI BHAI · ভাই ভাই</p>
      </aside>
      <main className="flex min-h-screen flex-col">
        <div className="flex min-h-16 items-center justify-between px-4 sm:px-6 lg:justify-end lg:px-10">
          <Link href="/" className="lg:hidden" aria-label="Bhai Bhai home"><Brand /></Link>
          <LanguageSwitcher />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 items-center px-4 pb-12 sm:px-6">
          {children}
        </div>
      </main>
    </div>
  );
}
