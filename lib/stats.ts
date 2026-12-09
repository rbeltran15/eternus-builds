// Turns raw API numbers into the things we show: win rates, pick rates,
// tiers, and items grouped by game phase.

import type { Hero, HeroStat, Item, ItemStat } from "./api";

export const MIN_HERO_MATCHES = 30; // below this, a hero's win rate is too noisy to tier
export const MIN_ITEM_MATCHES = 3;
export const ITEMS_PER_PHASE = 12;

// Counter items
export const COUNTER_MIN_MATCHES = 100; // item needs this many games vs the hero to count
export const COUNTER_PRIOR_GAMES = 200; // pulls small samples toward the item's normal win rate
export const COUNTERS_TO_SHOW = 3;
export const COUNTER_MIN_BUY_LIFT = 1.15; // must be bought at least 15% more often vs the hero than normal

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

// ---------- Counter items ----------

export type CounterRow = {
  item: Item;
  buyLift: number; // 1.96 = bought 96% more often vs this hero than normal
  score: number; // win-rate boost vs this hero compared to normal (0.021 = +2.1%)
  winRateVs: number;
  matches: number;
};

function totals(stats: ItemStat[]) {
  let wins = 0;
  let matches = 0;
  for (const s of stats) {
    wins += s.wins;
    matches += s.matches;
  }
  return { wins, matches, winRate: matches > 0 ? wins / matches : 0.5 };
}

// A real counter is an item top players SWITCH TO when facing a hero (they buy it
// much more often than usual) and that doesn't hurt their win rate.
// Generic strong items (Refresher, cooldown items...) are bought about as often
// against everyone, so the buy-rate check filters them out.
export function findCounterItems(
  vsStats: ItemStat[],
  baseStats: ItemStat[],
  items: Map<number, Item>,
): CounterRow[] {
  const baseById = new Map(baseStats.map((s) => [s.item_id, s]));
  const vsTotal = totals(vsStats);
  const baseTotal = totals(baseStats);

  // If the hero is weak, everyone facing them wins more, no matter what they buy.
  // Subtract that so we only credit the item itself.
  const matchupEffect = vsTotal.winRate - baseTotal.winRate;

  const rows: CounterRow[] = [];
  for (const s of vsStats) {
    const item = items.get(s.item_id);
    const base = baseById.get(s.item_id);
    if (!item || !base || s.matches < COUNTER_MIN_MATCHES) continue;

    // What we'd expect this item to win vs the hero if it were NOT a counter.
    const expectedWr = winRate(base.wins, base.matches) + matchupEffect;
    const adjustedWr = (s.wins + COUNTER_PRIOR_GAMES * expectedWr) / (s.matches + COUNTER_PRIOR_GAMES);
    // Share of all purchases vs this hero, compared to the usual share.
    const buyLift = s.matches / vsTotal.matches / (base.matches / baseTotal.matches);
    rows.push({
      item,
      buyLift,
      score: adjustedWr - expectedWr,
      winRateVs: winRate(s.wins, s.matches),
      matches: s.matches,
    });
  }

  return rows
    .filter((r) => r.buyLift >= COUNTER_MIN_BUY_LIFT && r.score >= 0)
    .sort((a, b) => b.buyLift - a.buyLift)
    .slice(0, COUNTERS_TO_SHOW);
}
