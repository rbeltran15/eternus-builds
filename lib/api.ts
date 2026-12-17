// All calls to the public Deadlock API (https://api.deadlock-api.com) live here.
// Every request is cached by Next.js for 1 hour, so the API is called rarely
// and pages load fast.

const BASE = "https://api.deadlock-api.com";
const ONE_HOUR = 3600;

import { RANKS, type RankKey } from "./ranks";

function rankFilter(rank: RankKey): string {
  const r = RANKS[rank];
  return `min_average_badge=${r.min}&max_average_badge=${r.max}`;
}

// Counter items need more games, so they always use Eternus + Ascendant together (badges 100–116).
export const HIGH_RANKS = { min: 100, max: 116 };
const HIGH_RANK_FILTER = `min_average_badge=${HIGH_RANKS.min}&max_average_badge=${HIGH_RANKS.max}`;

// ---------- Types (only the fields we use) ----------

export type Hero = {
  id: number;
  name: string;
  player_selectable: boolean;
  disabled: boolean;
  in_development: boolean;
  images: {
    icon_image_small_webp?: string;
    icon_image_small?: string;
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
  // Maps slots like "signature1" to ability class names.
  items?: Record<string, string>;
};

export type Ability = {
  id: number;
  name: string;
  class_name: string;
  type: string;
  ability_type?: string;
  image_webp?: string;
  image?: string;
  slot: number; // 1–4, the key you press in game
};

export type AbilityOrderStat = {
  abilities: number[]; // one entry per ability point spent, in order
  avg_upgrade_times_s: number[];
  wins: number;
  losses: number;
  matches: number;
  players: number;
};

export type HeroMatchup = {
  hero_id: number;
  enemy_hero_id: number;
  wins: number;
  matches_played: number;
};

export type SlotType = "weapon" | "spirit" | "vitality";

export type Item = {
  id: number;
  name: string;
  item_tier: number;
  cost: number;
  item_slot_type: SlotType;
  shopable: boolean;
  image_webp?: string;
  image?: string;
  shop_image_webp?: string;
};

export type HeroStat = {
  hero_id: number;
  wins: number;
  losses: number;
  matches: number;
  total_kills: number;
  total_deaths: number;
  total_assists: number;
};

export type ItemStat = {
  item_id: number;
  wins: number;
  losses: number;
  matches: number;
  players: number;
  avg_buy_time_s: number;
};

export type BuildStat = {
  hero_build_id: number;
  wins: number;
  losses: number;
  matches: number;
  players: number;
};

export type BuildCategory = {
  name: string;
  description?: string | null;
  optional?: boolean | null;
  mods: { ability_id: number; annotation?: string | null }[];
};

export type Build = {
  hero_build_id: number;
  name: string;
  description?: string | null;
  version: number;
  last_updated_timestamp: number;
  details: { mod_categories: BuildCategory[] };
};

// ---------- Fetch helper ----------

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: ONE_HOUR } });
  if (!res.ok) {
    throw new Error(`Deadlock API error ${res.status} for ${path}`);
  }
  return res.json() as Promise<T>;
}

// ---------- Game data (names, pictures) ----------

export async function getHeroes(): Promise<Hero[]> {
  const heroes = await getJson<Hero[]>("/v1/assets/heroes?only_active=true");
  return heroes.filter((h) => h.player_selectable && !h.disabled && !h.in_development);
}

export async function getItems(): Promise<Map<number, Item>> {
  // Fetched per slot type because the full list is too big for Next's cache (2 MB limit).
  const slots: SlotType[] = ["weapon", "spirit", "vitality"];
  const lists = await Promise.all(
    slots.map((s) => getJson<Item[]>(`/v1/assets/items/by-slot-type/${s}`)),
  );
  const map = new Map<number, Item>();
  for (const item of lists.flat()) map.set(item.id, item);
  return map;
}

export function itemImage(item: Item): string | undefined {
  return item.image_webp ?? item.image ?? item.shop_image_webp;
}

export function heroImage(hero: Hero): string | undefined {
  return hero.images.icon_image_small_webp ?? hero.images.icon_image_small;
}

// ---------- Statistics for the chosen rank ----------

export function getHeroStats(rank: RankKey): Promise<HeroStat[]> {
  return getJson<HeroStat[]>(`/v1/analytics/hero-stats?${rankFilter(rank)}`);
}

export function getItemStats(heroId: number, rank: RankKey): Promise<ItemStat[]> {
  return getJson<ItemStat[]>(`/v1/analytics/item-stats?hero_ids=${heroId}&${rankFilter(rank)}`);
}

// Item stats for players whose ENEMY team had this hero (Eternus + Ascendant).
export function getItemStatsVsHero(heroId: number): Promise<ItemStat[]> {
  return getJson<ItemStat[]>(`/v1/analytics/item-stats?enemy_hero_ids=${heroId}&${HIGH_RANK_FILTER}`);
}

// Normal item stats across all games (Eternus + Ascendant), used as the comparison point.
export function getBaselineItemStats(): Promise<ItemStat[]> {
  return getJson<ItemStat[]>(`/v1/analytics/item-stats?${HIGH_RANK_FILTER}`);
}

// The hero's 4 abilities, with their key number (1–4).
export async function getHeroAbilities(hero: Hero): Promise<Ability[]> {
  const all = await getJson<Omit<Ability, "slot">[]>(`/v1/assets/items/by-hero-id/${hero.id}`);
  const abilities: Ability[] = [];
  for (let slot = 1; slot <= 4; slot++) {
    const className = hero.items?.[`signature${slot}`];
    const found = all.find((a) => a.class_name === className);
    if (found) abilities.push({ ...found, slot });
  }
  return abilities;
}

// Most common ability upgrade orders for a hero at the chosen rank.
export function getAbilityOrders(heroId: number, rank: RankKey): Promise<AbilityOrderStat[]> {
  return getJson<AbilityOrderStat[]>(`/v1/analytics/ability-order-stats?hero_id=${heroId}&${rankFilter(rank)}`);
}

// Hero-vs-hero results (Eternus + Ascendant, so there are enough games per pair).
export function getHeroMatchups(): Promise<HeroMatchup[]> {
  return getJson<HeroMatchup[]>(`/v1/analytics/hero-counter-stats?min_matches=50&${HIGH_RANK_FILTER}`);
}

export function getBuildStats(heroId: number, rank: RankKey): Promise<BuildStat[]> {
  return getJson<BuildStat[]>(
    `/v1/analytics/hero-build-stats?hero_ids=${heroId}&min_matches=5&${rankFilter(rank)}`,
  );
}

export async function getBuild(buildId: number): Promise<Build | null> {
  const res = await getJson<{ hero_build: Build }[]>(
    `/v1/builds?build_id=${buildId}&only_latest=true`,
  );
  return res[0]?.hero_build ?? null;
}
