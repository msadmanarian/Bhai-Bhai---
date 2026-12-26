"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartHandshake, UsersRound } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/i18n/language-provider";

export default function LandingPage() {
  const { dictionary } = useLanguage();
  const icons = [CheckCircle2, UsersRound, HeartHandshake];

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main>
        <section className="relative overflow-hidden border-b border-line bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <Badge>{dictionary.landing.eyebrow}</Badge>
              <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {dictionary.landing.title}{" "}
                <span className="text-emerald">{dictionary.landing.titleAccent}</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
                {dictionary.landing.description}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-radius-md bg-ink px-5 text-sm font-bold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
                >
                  {dictionary.landing.primaryAction}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-12 items-center justify-center rounded-radius-md border border-line bg-white px-5 text-sm font-bold text-ink transition-colors hover:border-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                >
                  {dictionary.landing.secondaryAction}
                </Link>
              </div>
            </div>
            <Card className="relative mx-auto w-full max-w-md p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">This week</p>
                  <p className="mt-1 text-lg font-black text-ink">Community momentum</p>
                </div>
                <span className="grid size-11 place-items-center rounded-radius-md bg-mint text-emerald">
                  <UsersRound aria-hidden="true" className="size-5" />
                </span>
              </div>
              <div className="space-y-3">
                {["Community cleanup", "Study plan", "Weekly check-in"].map((title, index) => (
                  <div key={title} className="flex items-center gap-3 rounded-radius-md border border-line px-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-saffron-pale text-sm font-black text-ink">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">{index === 0 ? "3 participants" : "Ready to review"}</p>
                    </div>
                    <CheckCircle2 aria-hidden="true" className="size-4 text-emerald" />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald">{dictionary.landing.howEyebrow}</p>
          <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight text-ink sm:text-4xl">{dictionary.landing.howTitle}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {dictionary.landing.steps.map((step, index) => {
              const Icon = icons[index];
              return (
                <Card key={step.title} className="p-5 sm:p-6">
                  <span className="grid size-11 place-items-center rounded-radius-md bg-mint text-emerald">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <p className="mt-5 text-xs font-black uppercase tracking-[0.14em] text-ink-faint">0{index + 1}</p>
                  <h3 className="mt-2 text-lg font-black text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">{step.description}</p>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <h2 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">{dictionary.landing.useCasesTitle}</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dictionary.landing.useCases.map((useCase, index) => (
                <Card key={useCase.title} className="p-5 sm:p-6">
                  <div className={`h-1.5 w-12 rounded-full ${index === 1 ? "bg-saffron" : "bg-emerald"}`} />
                  <h3 className="mt-5 text-lg font-black text-ink">{useCase.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">{useCase.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Card className="flex flex-col gap-6 bg-ink p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-black sm:text-3xl">{dictionary.landing.ctaTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-white/70">{dictionary.landing.ctaDescription}</p>
            </div>
            <Link
              href="/register"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-radius-md bg-saffron px-5 text-sm font-black text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {dictionary.landing.primaryAction}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Card>
        </section>
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="text-sm font-bold text-ink">BHAI BHAI <span className="text-emerald">ভাই ভাই</span></p>
          <div className="sm:hidden"><LanguageSwitcher /></div>
          <p className="text-xs text-ink-muted">© 2026 Bhai Bhai</p>
        </div>
      </footer>
    </div>
  );
}
