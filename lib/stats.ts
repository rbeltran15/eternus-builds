// Turns raw API numbers into the things we show: win rates, pick rates,
// tiers, and items grouped by game phase.

import type { Hero, HeroStat, Item, ItemStat } from "./api";

export const MIN_HERO_MATCHES = 30; // below this, a hero's win rate is too noisy to tier
export const MIN_ITEM_MATCHES = 3;
export const ITEMS_PER_PHASE = 12;

export function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function winRate(wins: number, matches: number): number {
  return matches > 0 ? wins / matches : 0;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ---------- Hero tier list ----------

export type Tier = "S" | "A" | "B" | "C" | "D" | "?";
export const TIERS: Tier[] = ["S", "A", "B", "C", "D", "?"];

export type HeroRow = {
  id: number;
  name: string;
  image?: string;
  matches: number;
  winRate: number;
  pickRate: number;
  kda: number;
  tier: Tier;
};

function tierFor(wr: number, matches: number): Tier {
  if (matches < MIN_HERO_MATCHES) return "?";
  if (wr >= 0.53) return "S";
  if (wr >= 0.51) return "A";
  if (wr >= 0.49) return "B";
  if (wr >= 0.47) return "C";
  return "D";
}

export function buildHeroRows(heroes: Hero[], stats: HeroStat[], imageOf: (h: Hero) => string | undefined): HeroRow[] {
  const byId = new Map(stats.map((s) => [s.hero_id, s]));
  // Each match has 12 players, so total games = total hero picks / 12.
  const totalGames = stats.reduce((sum, s) => sum + s.matches, 0) / 12;

  return heroes
    .map((hero) => {
      const s = byId.get(hero.id);
      const matches = s?.matches ?? 0;
      const wr = s ? winRate(s.wins, s.matches) : 0;
      const kda = s ? (s.total_kills + s.total_assists) / Math.max(1, s.total_deaths) : 0;
      return {
        id: hero.id,
        name: hero.name,
        image: imageOf(hero),
        matches,
        winRate: wr,
        pickRate: totalGames > 0 ? matches / totalGames : 0,
        kda,
        tier: tierFor(wr, matches),
      };
    })
    .sort((a, b) => b.winRate - a.winRate);
}

// ---------- Items by game phase ----------

export type Phase = { key: string; title: string; subtitle: string; tiers: number[] };

export const PHASES: Phase[] = [
  { key: "early", title: "Early game", subtitle: "800 – 1,600 souls", tiers: [1, 2] },
  { key: "mid", title: "Mid game", subtitle: "3,200 souls", tiers: [3] },
  { key: "late", title: "Late game", subtitle: "6,400+ souls", tiers: [4, 5] },
];

export type ItemRow = {
  item: Item;
  matches: number;
  pickRate: number;
  winRate: number;
  avgBuyTime: number;
};

export function groupItemsByPhase(
  itemStats: ItemStat[],
  items: Map<number, Item>,
  heroMatches: number,
): Record<string, ItemRow[]> {
  const rows: ItemRow[] = [];
  for (const s of itemStats) {
    const item = items.get(s.item_id);
    if (!item || s.matches < MIN_ITEM_MATCHES) continue;
    rows.push({
      item,
      matches: s.matches,
      pickRate: heroMatches > 0 ? Math.min(1, s.matches / heroMatches) : 0,
      winRate: winRate(s.wins, s.matches),
      avgBuyTime: s.avg_buy_time_s,
    });
  }

  const result: Record<string, ItemRow[]> = {};
  for (const phase of PHASES) {
    result[phase.key] = rows
      .filter((r) => phase.tiers.includes(r.item.item_tier))
      .sort((a, b) => b.pickRate - a.pickRate)
      .slice(0, ITEMS_PER_PHASE);
  }
  return result;
}
