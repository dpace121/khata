
import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { currentMonth, monthLabel, shiftMonth } from "../lib/format";
import { Button } from "./ui";
import MonthStatement from "./MonthStatement";
import TransactionList from "./TransactionList";
import EntryDialog from "./EntryDialog";
import TrendChart from "./TrendChart";
import CategoryList from "./CategoryList";
import khata from "../assets/khata.png";

export default function Dashboard({ user, onLogout }) {
  const [month, setMonth] = useState(currentMonth());
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [txs, sum] = await Promise.all([
        api.listTransactions(month),
        api.summary(month),
      ]);

      setTransactions(txs);
      setSummary(sum);
    } catch (err) {
      setError(err?.message || "Unable to load financial data.");
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  const isCurrent = month === currentMonth();
  const firstName = user?.name?.trim()?.split(" ")[0] || "there";

  const formattedDate = new Date().toLocaleDateString("en-NP", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-[#202b24]">

      {/* Top navigation */}
      <header className="sticky top-0 z-10 border-b border-[#e8eee9] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
<div className="flex items-center gap-3">
  <img
    src={khata}
    alt="Khata Logo"
    className="h-11 w-11 rounded-xl object-contain"
  />
  <div>
    <h1 className="text-2xl font-bold tracking-tight text-emerald-800">
      Khata
    </h1>
    <p className="text-xs text-gray-500">
      Your personal finance tracker
    </p>
  </div>
</div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-gray-500">Personal account</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2eee5] font-bold text-[#286341]">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <Button
              onClick={() => setDialog({ mode: "new" })}
              className="rounded-lg bg-[#194b32] px-4 py-2.5"
            >
              <span className="text-lg leading-none">+</span>
              <span className="hidden sm:inline">Add transaction</span>
              <span className="sm:hidden">Add</span>
            </Button>

            <button
              onClick={onLogout}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Welcome section */}
        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-[#668071]">
              {formattedDate}
            </p>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {firstName}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Here's how your money is looking.
            </p>
          </div>

          <div className="rounded-xl border border-[#e3ebe5] bg-white px-4 py-3">
            <p className="text-xs text-gray-500">Viewing statement</p>
            <p className="mt-1 font-semibold text-[#194b32]">
              {monthLabel(month)}
            </p>
          </div>
        </section>

        {/* Month selector */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">Financial overview</h3>
            <p className="mt-1 text-sm text-gray-500">
              Your monthly financial summary
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-1">
            <button
              onClick={() => setMonth(shiftMonth(month, -1))}
              aria-label="Previous month"
              className="rounded-lg px-3 py-2 text-lg text-gray-600 hover:bg-gray-100"
            >
              ‹
            </button>

            {!isCurrent && (
              <button
                onClick={() => setMonth(currentMonth())}
                className="rounded-lg px-2 py-2 text-xs font-semibold text-[#287348] hover:bg-green-50"
              >
                Today
              </button>
            )}

            <span className="min-w-24 text-center text-sm font-semibold">
              {monthLabel(month)}
            </span>

            <button
              onClick={() => setMonth(shiftMonth(month, 1))}
              disabled={isCurrent}
              aria-label="Next month"
              className="rounded-lg px-3 py-2 text-lg text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ›
            </button>
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>
            <Button variant="danger" onClick={load}>
              Retry
            </Button>
          </div>
        )}

        {/* Summary cards */}
        {loading && !summary ? (
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-gray-100 bg-white"
              />
            ))}
          </div>
        ) : summary ? (
          <section className="mb-8 rounded-2xl border border-[#e5ebe6] bg-white p-5 shadow-sm sm:p-7">
            <MonthStatement summary={summary} />
          </section>
        ) : !error ? (
          <div className="mb-8 rounded-2xl bg-white p-8 text-center text-sm text-gray-500">
            No financial summary available.
          </div>
        ) : null}

        {/* Main dashboard grid */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">

          {/* Transactions */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e5ebe6] bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
              <div>
                <h3 className="text-lg font-bold">Transactions</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your income and spending activity
                </p>
              </div>

              <Button
                onClick={() => setDialog({ mode: "new" })}
                className="rounded-lg"
              >
                + Add entry
              </Button>
            </div>

            <div className="p-4 sm:p-6">
              <TransactionList
                transactions={transactions}
                loading={loading}
                onEdit={(tx) => setDialog({ mode: "edit", tx })}
                onAdd={() => setDialog({ mode: "new" })}
              />
            </div>
          </section>

          {/* Analytics */}
          <aside className="flex min-w-0 flex-col gap-6">

            {/* Spending categories */}
            <section className="rounded-2xl border border-[#e5ebe6] bg-white p-5 shadow-sm">
              <CategoryList
                title="Spending by category"
                items={summary?.expense_by_category || []}
                total={summary?.expense || 0}
              />
            </section>

            {/* Income sources */}
            <section className="rounded-2xl border border-[#e5ebe6] bg-white p-5 shadow-sm">
              <CategoryList
                title="Income sources"
                items={summary?.income_by_category || []}
                total={summary?.income || 0}
                plain
              />
            </section>

            {/* Monthly trend */}
            <section className="rounded-2xl border border-[#e5ebe6] bg-white p-5 shadow-sm">
              {summary ? (
                <TrendChart
                  trend={summary.trend}
                  selected={month}
                  onSelect={setMonth}
                />
              ) : (
                <p className="text-sm text-gray-500">
                  Monthly trends will appear here.
                </p>
              )}
            </section>

          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-[#e5ebe6] py-6 text-center">
          <p className="text-sm font-semibold text-[#194b32]">
            Khata
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Take control of your money, one entry at a time.
          </p>
        </footer>
      </div>

      {/* Add/Edit transaction dialog */}
      {dialog && (
        <EntryDialog
          entry={dialog.mode === "edit" ? dialog.tx : null}
          defaultMonth={month}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            load();
          }}
        />
      )}
    </main>
  );
}
