"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";

const links: Array<{ href: Route; label: string }> = [
  { href: "/", label: "Home" },
  { href: "/matches", label: "Matches" },
  { href: "/simulator", label: "Simulator" },
  { href: "/teams", label: "Teams" },
  { href: "/market", label: "Market Compare" }
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="mb-10 rounded-[28px] border border-white/10 bg-white/5 px-5 py-4 shadow-card backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan via-ocean to-coral text-lg font-semibold text-white">
            WC
          </div>
          <div>
            <p className="font-display text-lg font-semibold tracking-tight">World Cup Forecast Lab</p>
            <p className="text-sm text-mist/70">
              Explainable probability modeling and Monte Carlo tournament simulation
            </p>
          </div>
        </Link>
        <nav className="flex flex-wrap gap-2 text-sm text-mist/85">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={
                pathname === link.href
                  ? "rounded-full border border-cyan/30 bg-cyan/15 px-4 py-2 font-semibold text-white"
                  : "rounded-full border border-white/10 px-4 py-2 transition hover:border-cyan/50 hover:bg-white/5"
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
