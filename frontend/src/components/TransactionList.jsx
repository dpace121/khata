import { useMemo, useState } from "react";
import { dayLabel, money } from "../lib/format";
import { Button } from "./ui";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expenses" },
];

export default function TransactionList({ transactions, loading, onEdit, onAdd }) {
  const [filter, setFilter] = useState("all");

  const groups = useMemo(() => {
    const shown = filter === "all" ? transactions : transactions.filter((t) => t.type === filter);
    const byDay = new Map();
    for (const t of shown) {
      if (!byDay.has(t.date)) byDay.set(t.date, []);
      byDay.get(t.date).push(t);
    }
    return [...byDay.entries()];
  }, [transactions, filter]);

  return (
    <section aria-labelledby="entries-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="entries-heading" className="font-display text-xl font-bold">Entries</h2>
        <div role="tablist" aria-label="Filter entries" className="flex rounded-md border border-line p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded px-3 py-1.5 text-sm font-medium transition ${
                filter === f.id ? "bg-ink text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && transactions.length === 0 ? (
        <p className="mt-6 text-muted">Loading entries…</p>
      ) : groups.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line px-6 py-10 text-center">
          <p className="text-muted">
            {transactions.length === 0 ? "No entries this month. Add your first one to get started." : "No entries match this filter."}
          </p>
          {transactions.length === 0 && (
            <Button className="mt-4" onClick={onAdd}>Add entry</Button>
          )}
        </div>
      ) : (
        <div className={`mt-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {groups.map(([day, items]) => (
            <div key={day} className="mt-4 first:mt-0">
              <h3 className="border-b border-line pb-1.5 text-sm font-semibold text-muted">{dayLabel(day)}</h3>
              <ul>
                {items.map((t) => (
                  <li key={t.id}>
                    <button
                      onClick={() => onEdit(t)}
                      className="flex w-full items-center gap-4 border-b border-line/60 px-1 py-3 text-left transition hover:bg-surface"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-8 w-1 shrink-0 rounded-full ${t.type === "income" ? "bg-income" : "bg-expense"}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{t.category}</span>
                        {t.note && <span className="block truncate text-sm text-muted">{t.note}</span>}
                      </span>
                      <span className={`figure shrink-0 font-semibold ${t.type === "income" ? "text-income" : "text-ink"}`}>
                        {t.type === "income" ? "+" : "−"}
                        {money(t.amount)}
                      </span>
                      <span className="sr-only">, edit</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
