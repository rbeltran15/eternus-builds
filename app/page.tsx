import Link from "next/link";
import { getHeroes, getHeroStats, heroImage } from "@/lib/api";
import { buildHeroRows, MIN_HERO_MATCHES, TIERS, type Tier } from "@/lib/stats";
import HeroTable from "@/components/HeroTable";
import { parseRank, rankQuery, RANKS } from "@/lib/ranks";

const TIER_COLORS: Record<Tier, string> = {
  S: "bg-[#e3b765] text-black",
  A: "bg-[#6cc46c] text-black",
  B: "bg-[#5aa0e0] text-black",
  C: "bg-[#9a9284] text-black",
  D: "bg-[#e0685a] text-black",
  "?": "bg-panel-2 text-muted",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ rank?: string }> }) {
  const rank = parseRank((await searchParams).rank);
  const label = RANKS[rank].label;
  const q = rankQuery(rank);
  const [heroes, stats] = await Promise.all([getHeroes(), getHeroStats(rank)]);
  const rows = buildHeroRows(heroes, stats, heroImage);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold">{label} tier list</h1>
        <p className="mt-1 text-sm text-muted">
          Based on win rate in {label}-rank matches over the last 30 days. Click a hero to see top items and builds.
        </p>
      </section>

      <section className="space-y-2">
        {TIERS.map((tier) => {
          const inTier = rows.filter((r) => r.tier === tier);
          if (inTier.length === 0) return null;
          return (
            <div key={tier} className="flex overflow-hidden rounded-lg border border-line bg-panel">
              <div className={`flex w-12 shrink-0 items-center justify-center text-xl font-black ${TIER_COLORS[tier]}`}>
                {tier}
              </div>
              <div className="flex flex-wrap gap-2 p-2">
                {inTier.map((h) => (
                  <Link
                    key={h.id}
                    href={`/hero/${h.id}${q}`}
                    title={`${h.name} — ${(h.winRate * 100).toFixed(1)}% win rate`}
                    className="group flex w-16 flex-col items-center gap-1"
                  >
                    {h.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={h.image}
                        alt={h.name}
                        className="h-14 w-14 rounded-md border border-line object-cover transition group-hover:border-gold"
                      />
                    )}
                    <span className="w-full truncate text-center text-[11px] text-muted group-hover:text-ink">
                      {h.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
        <p className="text-xs text-muted">
          S ≥ 53% · A ≥ 51% · B ≥ 49% · C ≥ 47% · D below. &quot;?&quot; = fewer than {MIN_HERO_MATCHES} {label}{" "}
          matches, so not enough data.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All heroes</h2>
        <HeroTable rows={rows} linkQuery={q} />
      </section>
    </div>
  );
}
