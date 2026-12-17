import type { Ability } from "@/lib/api";
import { formatTime, pct, type AbilityOrderSummary } from "@/lib/stats";

function AbilityIcon({ ability, size }: { ability: Ability; size: number }) {
  const src = ability.image_webp ?? ability.image;
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center rounded-md border border-line bg-panel-2"
      title={ability.name}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={ability.name} className="h-[80%] w-[80%] object-contain" />
      )}
      <span className="absolute -right-1 -top-1 rounded bg-gold px-1 text-[10px] font-bold leading-4 text-black">
        {ability.slot}
      </span>
    </div>
  );
}

export default function AbilityOrder({ summary, abilities }: { summary: AbilityOrderSummary; abilities: Ability[] }) {
  const byId = new Map(abilities.map((a) => [a.id, a]));

  return (
    <div className="space-y-4 rounded-lg border border-line bg-panel p-4">
      {/* Max priority */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold">Max order:</span>
        {summary.maxOrder.map((id, i) => {
          const a = byId.get(id);
          if (!a) return null;
          return (
            <div key={id} className="flex items-center gap-2">
              {i > 0 && <span className="text-muted">›</span>}
              <AbilityIcon ability={a} size={40} />
              <span className="hidden text-sm sm:inline">{a.name}</span>
            </div>
          );
        })}
      </div>

      {/* Point-by-point order */}
      <div>
        <div className="mb-2 text-xs uppercase tracking-wide text-muted">Point by point</div>
        <div className="flex flex-wrap gap-2">
          {summary.order.map((id, i) => {
            const a = byId.get(id);
            if (!a) return null;
            return (
              <div key={i} className="flex flex-col items-center gap-1" title={`${a.name} at ~${formatTime(summary.times[i] ?? 0)}`}>
                <AbilityIcon ability={a} size={34} />
                <span className="text-[10px] text-muted">{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted">
        Most common order: {summary.matches.toLocaleString()} games ({pct(summary.share)} of all orders),{" "}
        <span className={summary.winRate >= 0.5 ? "text-win" : "text-loss"}>{pct(summary.winRate)} win rate</span>.
        Hover a point to see when it&apos;s usually spent.
      </p>
    </div>
  );
}
