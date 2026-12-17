import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getBaselineItemStats,
  getBuild,
  getBuildStats,
  getHeroes,
  getHeroStats,
  getItems,
  getItemStats,
  getItemStatsVsHero,
  getAbilityOrders,
  getHeroAbilities,
  getHeroMatchups,
  heroImage,
} from "@/lib/api";
import {
  buildHeroRows,
  coreBuildPath,
  findCounterItems,
  groupItemsByPhase,
  heroMatchups,
  pct,
  PHASES,
  summarizeAbilityOrder,
} from "@/lib/stats";
import { parseRank, rankQuery, RANKS } from "@/lib/ranks";
import ItemRowCard from "@/components/ItemRowCard";
import BuildCard from "@/components/BuildCard";
import CounterCard from "@/components/CounterCard";
import AbilityOrder from "@/components/AbilityOrder";
import Matchups from "@/components/Matchups";
import CoreBuildPath from "@/components/CoreBuildPath";

const BUILDS_TO_SHOW = 6;

export default async function HeroPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ rank?: string }>;
}) {
  const { id } = await params;
  const heroId = Number(id);
  if (!Number.isInteger(heroId)) notFound();
  const rank = parseRank((await searchParams).rank);
  const label = RANKS[rank].label;

  const [heroes, heroStats, items, itemStats, buildStats, vsStats, baseStats, abilityOrders, matchups] =
    await Promise.all([
      getHeroes(),
      getHeroStats(rank),
      getItems(),
      getItemStats(heroId, rank),
      getBuildStats(heroId, rank),
      getItemStatsVsHero(heroId),
      getBaselineItemStats(),
      getAbilityOrders(heroId, rank).catch(() => []),
      getHeroMatchups().catch(() => []),
    ]);

  const hero = heroes.find((h) => h.id === heroId);
  if (!hero) notFound();
  const heroesById = new Map(heroes.map((h) => [h.id, h]));

  const row = buildHeroRows(heroes, heroStats, heroImage).find((r) => r.id === heroId)!;
  const phases = groupItemsByPhase(itemStats, items, row.matches);
  const counters = findCounterItems(vsStats, baseStats, items);
  const abilitySummary = summarizeAbilityOrder(abilityOrders);
  const { strong, weak } = heroMatchups(matchups, heroId);
  const corePath = coreBuildPath(itemStats, items, row.matches);

  const topBuildStats = [...buildStats].sort((a, b) => b.matches - a.matches).slice(0, BUILDS_TO_SHOW);
  const [abilities, builds] = await Promise.all([
    getHeroAbilities(hero).catch(() => []),
    Promise.all(topBuildStats.map((s) => getBuild(s.hero_build_id).catch(() => null))),
  ]);

  const cardImage = hero.images.icon_hero_card_webp ?? hero.images.icon_hero_card ?? heroImage(hero);

  return (
    <div className="space-y-8">
      <Link href={`/${rankQuery(rank)}`} className="text-sm text-muted hover:text-gold">
        ← All heroes ({label})
      </Link>

      {/* Hero header */}
      <section className="flex flex-wrap items-center gap-4">
        {cardImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cardImage} alt={hero.name} className="h-24 w-20 rounded-lg border border-line object-cover" />
        )}
        <div>
          <h1 className="text-3xl font-bold">{hero.name}</h1>
          <p className="text-xs text-muted">{label} rank · last 30 days</p>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            <Stat label="Tier" value={row.tier} />
            <Stat label="Win rate" value={pct(row.winRate)} good={row.winRate >= 0.5} />
            <Stat label="Pick rate" value={pct(row.pickRate)} />
            <Stat label="KDA" value={row.kda.toFixed(2)} />
            <Stat label="Matches" value={row.matches.toLocaleString()} />
          </div>
        </div>
      </section>

      {row.matches < 30 && (
        <p className="rounded-md border border-gold/40 bg-gold/10 p-3 text-sm text-gold">
          Only {row.matches} {label} matches recently, so these numbers may be unreliable.
        </p>
      )}

      {/* Counter items */}
      <section>
        <h2 className="text-xl font-semibold">Counter items vs {hero.name}</h2>
        <p className="mb-4 text-sm text-muted">
          Items that top players switch to when the enemy team has {hero.name}: bought much more often than usual,
          without lowering their win rate. Based on Eternus + Ascendant games.
        </p>
        {counters.length === 0 ? (
          <p className="text-sm text-muted">No clear counter items for {hero.name} right now.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {counters.map((c, i) => (
              <CounterCard key={c.item.id} row={c} rank={i + 1} heroName={hero.name} />
            ))}
          </div>
        )}
      </section>

      {/* Hero matchups */}
      <section>
        <h2 className="text-xl font-semibold">Matchups</h2>
        <p className="mb-4 text-sm text-muted">
          {hero.name}&apos;s win rate against each enemy hero, compared to their usual win rate. Based on Eternus +
          Ascendant games (at least 50 per matchup).
        </p>
        <Matchups strong={strong} weak={weak} heroes={heroesById} linkQuery={rankQuery(rank)} />
      </section>

      {/* Ability order */}
      <section>
        <h2 className="text-xl font-semibold">Ability order</h2>
        <p className="mb-4 text-sm text-muted">
          How {label} players spend their ability points on {hero.name}. The number on each icon is its key (1–4).
        </p>
        {abilitySummary && abilities.length > 0 ? (
          <AbilityOrder summary={abilitySummary} abilities={abilities} />
        ) : (
          <p className="text-sm text-muted">Not enough data yet.</p>
        )}
      </section>

      {/* Item timing */}
      <section>
        <h2 className="text-xl font-semibold">Core build path</h2>
        <p className="mb-4 text-sm text-muted">
          Items most {label} players buy on {hero.name} (at least 40% of games), in the order they usually buy them,
          with the average buy time.
        </p>
        {corePath.length === 0 ? (
          <p className="text-sm text-muted">Not enough data yet.</p>
        ) : (
          <CoreBuildPath rows={corePath} />
        )}
      </section>

      {/* Top items */}
      <section>
        <h2 className="text-xl font-semibold">Most-picked items</h2>
        <p className="mb-4 text-sm text-muted">
          Gold bar and percentage = how often {label} players buy it on {hero.name}. WR = win rate when bought.
          Time = average purchase time.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {PHASES.map((phase) => (
            <div key={phase.key} className="rounded-lg border border-line bg-panel p-3">
              <h3 className="font-semibold">{phase.title}</h3>
              <p className="mb-3 text-xs text-muted">{phase.subtitle}</p>
              <div className="space-y-2">
                {phases[phase.key].length === 0 ? (
                  <p className="text-sm text-muted">Not enough data.</p>
                ) : (
                  phases[phase.key].map((r) => <ItemRowCard key={r.item.id} row={r} />)
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular builds */}
      <section>
        <h2 className="text-xl font-semibold">Popular builds</h2>
        <p className="mb-4 text-sm text-muted">
          Published builds that {label} players used most often in the last 30 days. Hover an item to see the
          author&apos;s notes.
        </p>
        {topBuildStats.length === 0 ? (
          <p className="text-sm text-muted">No build was used in at least 5 {label} games recently.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {topBuildStats.map((stat, i) => {
              const build = builds[i];
              return build ? <BuildCard key={stat.hero_build_id} build={build} stat={stat} items={items} rankLabel={label} /> : null;
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, good }: { label: string; value: string; good?: boolean }) {
  const color = good === undefined ? "text-ink" : good ? "text-win" : "text-loss";
  return (
    <div className="rounded-md border border-line bg-panel px-3 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-muted">{label}</div>
      <div className={`font-semibold ${color}`}>{value}</div>
    </div>
  );
}
