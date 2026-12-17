import ItemIcon from "./ItemIcon";
import CopyBuildId from "./CopyBuildId";
import type { Build, BuildStat, Item } from "@/lib/api";
import { pct, winRate } from "@/lib/stats";

export default function BuildCard({
  build,
  stat,
  items,
  rankLabel,
}: {
  build: Build;
  stat: BuildStat;
  items: Map<number, Item>;
  rankLabel: string;
}) {
  const wr = winRate(stat.wins, stat.matches);
  const categories = build.details?.mod_categories ?? [];

  return (
    <article className="rounded-lg border border-line bg-panel p-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold">{build.name || "Untitled build"}</h3>
          <p className="text-xs text-muted">
            Build #{build.hero_build_id} · used by {stat.players} {rankLabel} players
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 text-sm">
          <div>
            <span className={`font-semibold ${wr >= 0.5 ? "text-win" : "text-loss"}`}>{pct(wr)} WR</span>
            <span className="text-muted"> · {stat.matches} games</span>
          </div>
          <CopyBuildId id={build.hero_build_id} />
        </div>
      </header>

      <div className="mt-3 space-y-3">
        {categories.map((cat, i) => {
          const catItems = cat.mods
            .map((m) => ({ item: items.get(m.ability_id), note: m.annotation }))
            .filter((x): x is { item: Item; note: string | null | undefined } => !!x.item);
          if (catItems.length === 0) return null;
          return (
            <div key={i}>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                {cat.name}
                {cat.optional ? " (optional)" : ""}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {catItems.map(({ item, note }, j) => (
                  <ItemIcon key={j} item={item} size={36} title={note ? `${item.name}: ${note}` : item.name} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
