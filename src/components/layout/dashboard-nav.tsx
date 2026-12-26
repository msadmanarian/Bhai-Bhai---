"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, ListChecks, UsersRound } from "lucide-react";
import { Brand } from "@/components/shared/brand";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { useLanguage } from "@/i18n/language-provider";
import { LogoutButton } from "@/components/shared/logout-button";

const links = [
  { href: "/dashboard", icon: LayoutDashboard, key: "overview" },
  { href: "/dashboard/tasks", icon: ListChecks, key: "activity" },
  { href: "/dashboard/communities", icon: UsersRound, key: "communities" },
  { href: "/dashboard/submissions", icon: Bell, key: "submissions" },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { dictionary } = useLanguage();
  const labels = {
    overview: dictionary.dashboard.overview,
    activity: dictionary.dashboard.activity,
    communities: dictionary.dashboard.communities,
    submissions: dictionary.submissions.title,
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Link href="/" className="mb-8 px-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald">
          <Brand />
        </Link>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Dashboard navigation">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-radius-md px-3 text-sm font-bold ${
                  active ? "bg-mint text-emerald" : "text-ink-muted hover:bg-surface hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="size-5" />
                {labels[link.key as keyof typeof labels]}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-line pt-4">
          <LanguageSwitcher />
          <div className="mt-2"><LogoutButton /></div>
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Link href="/" aria-label="Bhai Bhai home"><Brand /></Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <LogoutButton compact />
          <button type="button" className="grid size-11 place-items-center rounded-radius-md border border-line text-ink" aria-label="Notifications">
            <Bell aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>
    </>
  );
}
