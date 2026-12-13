"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { RANKS, parseRank, rankQuery, type RankKey } from "@/lib/ranks";

// Eternus / Ascendant tabs in the header. Keeps you on the same page when switching.
export default function RankSwitcher() {
  const pathname = usePathname();
  const current = parseRank(useSearchParams().get("rank") ?? undefined);

  return (
    <nav className="flex overflow-hidden rounded-full border border-gold/40 text-xs">
      {(Object.keys(RANKS) as RankKey[]).map((key) => {
        const active = key === current;
        return (
          <Link
            key={key}
            href={`${pathname}${rankQuery(key)}`}
            className={`px-3 py-1 transition ${active ? "bg-gold font-semibold text-black" : "text-gold hover:bg-gold/10"}`}
          >
            {RANKS[key].label}
          </Link>
        );
      })}
    </nav>
  );
}
