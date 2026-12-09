import ItemIcon from "./ItemIcon";
import type { CounterRow } from "@/lib/stats";

export default function CounterCard({ row, rank, heroName }: { row: CounterRow; rank: number; heroName: string }) {
  const morePct = Math.round((row.buyLift - 1) * 100);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-panel p-3">
      <span className="w-5 text-center text-lg font-black text-gold">{rank}</span>
      <ItemIcon item={row.item} size={48} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{row.item.name}</div>
        <div className="text-sm text-gold">Bought {morePct}% more vs {heroName}</div>
        <div className="text-xs text-muted">
          <span className="text-win">+{(row.score * 100).toFixed(1)}% win rate</span> ·{" "}
          {row.matches.toLocaleString()} games
        </div>
      </div>
    </div>
  );
}
