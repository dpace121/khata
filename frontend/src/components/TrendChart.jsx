import { compact, money, monthLabel } from "../lib/format";

// Paired bars for the last six months. Tap a month to jump to it.
export default function TrendChart({ trend, selected, onSelect }) {
  const max = Math.max(1, ...trend.flatMap((m) => [m.income, m.expense]));

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold">Last six months</h2>
        <div className="flex gap-3 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-income" />In</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-expense" />Out</span>
        </div>
      </div>
      <div className="mt-4 flex h-40 items-end gap-2">
        {trend.map((m) => {
          const active = m.month === selected;
          return (
            <button
              key={m.month}
              onClick={() => onSelect(m.month)}
              aria-label={`${monthLabel(m.month)}: in ${money(m.income)}, out ${money(m.expense)}`}
              aria-current={active ? "date" : undefined}
              className={`flex h-full flex-1 flex-col items-center justify-end gap-1 rounded-md pt-1 transition ${
                active ? "bg-surface ring-1 ring-line" : "hover:bg-surface/60"
              }`}
            >
              <span className="figure text-[10px] text-muted">{m.expense ? compact(m.expense) : ""}</span>
              <span className="flex h-full w-full items-end justify-center gap-0.5 px-1.5">
                <span className="w-1/2 max-w-3 rounded-t-sm bg-income" style={{ height: `${(m.income / max) * 100}%` }} />
                <span className="w-1/2 max-w-3 rounded-t-sm bg-expense" style={{ height: `${(m.expense / max) * 100}%` }} />
              </span>
              <span className={`pb-1 text-xs ${active ? "font-semibold text-ink" : "text-muted"}`}>
                {monthLabel(m.month, "short")}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
