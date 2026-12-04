import ItemIcon from "./ItemIcon";
import { formatTime, pct, type ItemRow } from "@/lib/stats";

export default function ItemRowCard({ row }: { row: ItemRow }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-panel-2 p-2">
      <ItemIcon item={row.item} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{row.item.name}</div>
        <div className="mt-1 h-1.5 overflow-hidden rounded bg-line" title={`Picked in ${pct(row.pickRate)} of games`}>
          <div className="h-full bg-gold" style={{ width: `${row.pickRate * 100}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>~{formatTime(row.avgBuyTime)}</span>
          <span>{row.matches} games</span>
        </div>
      </div>
      <div className="w-14 text-right">
        <div className="text-sm font-semibold text-gold">{pct(row.pickRate)}</div>
        <div className={`text-xs ${row.winRate >= 0.5 ? "text-win" : "text-loss"}`}>{pct(row.winRate)} WR</div>
      </div>
    </div>
  );
}
