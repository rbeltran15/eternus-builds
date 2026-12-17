import Link from "next/link";
import { heroImage, type Hero } from "@/lib/api";
import { pct, type MatchupRow } from "@/lib/stats";

function MatchupList({
  title,
  rows,
  heroes,
  linkQuery,
  good,
}: {
  title: string;
  rows: MatchupRow[];
  heroes: Map<number, Hero>;
  linkQuery: string;
  good: boolean;
}) {
  return (
    <div className="rounded-lg border border-line bg-panel p-3">
      <h3 className={`mb-2 font-semibold ${good ? "text-win" : "text-loss"}`}>{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No clear matchups.</p>
      ) : (
        <div className="space-y-2">
          {rows.map((r) => {
            const enemy = heroes.get(r.heroId);
            if (!enemy) return null;
            const img = heroImage(enemy);
            return (
              <Link
                key={r.heroId}
                href={`/hero/${r.heroId}${linkQuery}`}
                className="flex items-center gap-3 rounded-md bg-panel-2 p-2 hover:ring-1 hover:ring-gold"
              >
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="h-9 w-9 rounded object-cover" />
                )}
                <span className="flex-1 font-medium">{enemy.name}</span>
                <span className="text-right">
                  <span className={`block text-sm font-semibold ${good ? "text-win" : "text-loss"}`}>
                    {pct(r.winRate)}
                  </span>
                  <span className="block text-[11px] text-muted">{r.matches.toLocaleString()} games</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Matchups({
  strong,
  weak,
  heroes,
  linkQuery,
}: {
  strong: MatchupRow[];
  weak: MatchupRow[];
  heroes: Map<number, Hero>;
  linkQuery: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <MatchupList title="Strong against" rows={strong} heroes={heroes} linkQuery={linkQuery} good />
      <MatchupList title="Weak against" rows={weak} heroes={heroes} linkQuery={linkQuery} good={false} />
    </div>
  );
}
