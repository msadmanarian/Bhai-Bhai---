"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/shared/brand";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/language-provider";

export function PublicHeader() {
  const { dictionary } = useLanguage();

  return (
    <header className="border-b border-line/80 bg-white/95">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="rounded-radius-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald" aria-label="Bhai Bhai home">
          <Brand />
        </Link>
        <nav className="flex items-center gap-2" aria-label="Primary navigation">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link href="/login" className="hidden text-sm font-bold text-ink-muted hover:text-ink sm:block">
            {dictionary.common.signIn}
          </Link>
          <Link href="/register">
            <Button className="h-11 px-3 sm:px-4">
              {dictionary.common.getStarted}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
