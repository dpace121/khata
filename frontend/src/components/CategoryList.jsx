import { colorFor } from "../lib/categories";
import { money } from "../lib/format";

export default function CategoryList({ title, items, total, plain = false }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {items.length === 0 ? (
<p className="mt-3 text-sm text-muted">
  Nothing recorded in this category yet.
</p>      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {items.map((c, i) => {
            const pct = total ? Math.round((c.total / total) * 100) : 0;
            return (
              <li key={c.category}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ background: plain ? "var(--income)" : colorFor(i) }}
                    />
                    {c.category}
                  </span>
                  <span className="figure">
                    {money(c.total)} <span className="text-muted">· {pct}%</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
