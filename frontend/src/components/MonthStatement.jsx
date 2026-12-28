
import { money } from "../lib/format";

export default function MonthStatement({ summary }) {
  const { income, expense, balance } = summary;

  const cards = [
    {
      label: "Total income",
      value: income,
      description: "Money received",
      icon: "↗",
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Total expenses",
      value: expense,
      description: "Money spent",
      icon: "↘",
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      label: balance >= 0 ? "Available balance" : "Overspent",
      value: Math.abs(balance),
      description: balance >= 0 ? "Remaining money" : "Above your income",
      icon: "₹",
      color: balance >= 0 ? "text-[#245b3b]" : "text-rose-600",
      bg: balance >= 0 ? "bg-[#eaf3ec]" : "bg-rose-50",
    },
  ];

  return (
    <section aria-label="Monthly financial summary">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Your money at a glance</h2>
          <p className="mt-1 text-sm text-gray-500">
            A breakdown of your monthly finances
          </p>
        </div>

        <span className="rounded-full bg-[#edf5ef] px-3 py-1 text-xs font-semibold text-[#286341]">
          Monthly report
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-100 bg-[#fafcfb] p-5 transition hover:border-[#d5e5d9]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {card.label}
              </p>

              <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold ${card.bg} ${card.color}`}>
                {card.icon}
              </span>
            </div>

            <p className={`figure mt-5 wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl ${card.color}`}>
              Rs. {money(card.value)}
            </p>

            <p className="mt-2 text-xs text-gray-400">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-[#f5f8f5] p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-gray-600">
            Expense-to-income ratio
          </span>
          <span className="text-sm font-bold text-[#245b3b]">
            {income > 0
              ? `${Math.round((expense / income) * 100)}%`
              : "N/A"}
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-[#398458] transition-all"
            style={{
              width: `${income > 0
                ? Math.min((expense / income) * 100, 100)
                : 0}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-gray-500">
          {income === 0
            ? "Add income to see how much of it you have spent."
            : expense <= income
              ? `You have ${money(balance)} remaining from your income.`
              : `Your expenses exceed your income by ${money(Math.abs(balance))}.`}
        </p>
      </div>
    </section>
  );
}
