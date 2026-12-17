import ItemIcon from "./ItemIcon";
import { formatTime, pct, type ItemRow } from "@/lib/stats";

// The items most players buy, laid out in the order they usually buy them.
export default function CoreBuildPath({ rows }: { rows: ItemRow[] }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-4">
      <ol className="flex flex-wrap items-start gap-x-2 gap-y-4">
        {rows.map((r, i) => (
          <li key={r.item.id} className="flex items-start gap-2">
            {i > 0 && <span className="mt-3 text-muted">›</span>}
            <div className="flex w-16 flex-col items-center gap-1 text-center">
              <ItemIcon item={r.item} size={44} title={`${r.item.name}: bought in ${pct(r.pickRate)} of games`} />
              <span className="text-xs font-semibold text-gold">{formatTime(r.avgBuyTime)}</span>
              <span className="line-clamp-2 text-[10px] leading-tight text-muted">{r.item.name}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
