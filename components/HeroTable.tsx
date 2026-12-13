"use client";

import Link from "next/link";
import { useState } from "react";
import type { HeroRow } from "@/lib/stats";

type SortKey = "name" | "winRate" | "pickRate" | "matches" | "kda";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "winRate", label: "Win rate" },
  { key: "pickRate", label: "Pick rate" },
  { key: "kda", label: "KDA" },
  { key: "matches", label: "Matches" },
];

export default function HeroTable({ rows, linkQuery }: { rows: HeroRow[]; linkQuery: string }) {
  const [sortKey, setSortKey] = useState<SortKey>("winRate");
  const [desc, setDesc] = useState(true);

  const sorted = [...rows].sort((a, b) => {
    const diff = sortKey === "name" ? a.name.localeCompare(b.name) : a[sortKey] - b[sortKey];
    return desc ? -diff : diff;
  });

  function clickHeader(key: SortKey) {
    if (key === sortKey) setDesc(!desc);
    else {
      setSortKey(key);
      setDesc(key !== "name");
    }
  }

  const arrow = (key: SortKey) => (key === sortKey ? (desc ? " ▼" : " ▲") : "");

  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-panel-2 text-left text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="p-2">
              <button onClick={() => clickHeader("name")}>Hero{arrow("name")}</button>
            </th>
            {COLUMNS.map((c) => (
              <th key={c.key} className="p-2 text-right">
                <button onClick={() => clickHeader(c.key)}>
                  {c.label}
                  {arrow(c.key)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((h) => (
            <tr key={h.id} className="border-t border-line bg-panel hover:bg-panel-2">
              <td className="p-2">
                <Link href={`/hero/${h.id}${linkQuery}`} className="flex items-center gap-2 font-medium hover:text-gold">
                  {h.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={h.image} alt="" className="h-8 w-8 rounded object-cover" />
                  )}
                  {h.name}
                </Link>
              </td>
              <td className={`p-2 text-right font-semibold ${h.winRate >= 0.5 ? "text-win" : "text-loss"}`}>
                {h.matches > 0 ? `${(h.winRate * 100).toFixed(1)}%` : "—"}
              </td>
              <td className="p-2 text-right">{(h.pickRate * 100).toFixed(1)}%</td>
              <td className="p-2 text-right">{h.kda.toFixed(2)}</td>
              <td className="p-2 text-right text-muted">{h.matches.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
