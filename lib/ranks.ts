// The ranks you can switch between. Badges are tier * 10 + subtier (1–6),
// so Ascendant (tier 10) is 100–106 and Eternus (tier 11) is 110–116.
// To add another rank, add an entry here; the switcher picks it up automatically.

export const RANKS = {
  eternus: { label: "Eternus", min: 110, max: 116 },
  ascendant: { label: "Ascendant", min: 100, max: 106 },
} as const;

export type RankKey = keyof typeof RANKS;
export type Rank = (typeof RANKS)[RankKey];

export const DEFAULT_RANK: RankKey = "eternus";

export function parseRank(value: string | string[] | undefined): RankKey {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v in RANKS ? (v as RankKey) : DEFAULT_RANK;
}

// "?rank=ascendant" for non-default ranks, "" for Eternus, so links keep the chosen rank.
export function rankQuery(rank: RankKey): string {
  return rank === DEFAULT_RANK ? "" : `?rank=${rank}`;
}
