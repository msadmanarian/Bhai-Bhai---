"use client";

import { Bell, CheckCircle2, CircleDot, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { useLanguage } from "@/i18n/language-provider";
import Link from "next/link";

export default function DashboardPage() {
  const { dictionary } = useLanguage();
  const metrics = [
    { label: dictionary.dashboard.activeTasks, value: "—", icon: CircleDot, tone: "bg-saffron-pale text-ink", href: "/dashboard/tasks" },
    { label: dictionary.dashboard.communities, value: "—", icon: UsersRound, tone: "bg-mint text-emerald", href: "/dashboard/communities" },
    { label: dictionary.dashboard.completed, value: "—", icon: CheckCircle2, tone: "bg-blue-pale text-blue", href: "/dashboard/submissions" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6 hidden items-center justify-end gap-3 lg:flex">
        <LanguageSwitcher />
        <button type="button" className="grid size-11 place-items-center rounded-radius-md border border-line bg-white text-ink" aria-label="Notifications">
          <Bell aria-hidden="true" className="size-5" />
        </button>
      </div>
      <section aria-labelledby="dashboard-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-emerald">{dictionary.dashboard.welcome}</p>
            <h1 id="dashboard-heading" className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              {dictionary.common.dashboard}
            </h1>
          </div>
          <Badge>Participant workspace</Badge>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Link key={metric.label} href={metric.href}>
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-ink-muted">{metric.label}</p>
                  <span className={`grid size-10 place-items-center rounded-radius-md ${metric.tone}`}>
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-3xl font-black text-ink">{metric.value}</p>
              </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]">
        <Card id="activity" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-black text-ink">{dictionary.dashboard.activity}</h2>
            <button type="button" className="min-h-10 text-sm font-bold text-emerald hover:underline">
              {dictionary.dashboard.viewAll}
            </button>
          </div>
          <div className="px-5 py-8 text-center text-sm text-ink-muted">
            No tasks or activity yet.
          </div>
        </Card>

        <Card id="communities" className="p-5">
          <h2 className="text-base font-black text-ink">{dictionary.dashboard.communityTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">{dictionary.dashboard.communityDescription}</p>
          <div className="mt-5 rounded-radius-md border border-line px-4 py-6 text-center text-sm text-ink-muted">
            No communities yet.
          </div>
          <button type="button" className="mt-5 min-h-11 w-full rounded-radius-md border border-line text-sm font-bold text-ink hover:border-emerald">
            {dictionary.dashboard.communityAction}
          </button>
        </Card>
      </div>
    </div>
  );
}
