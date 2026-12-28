// en-IN grouping gives lakh/crore commas: 1,25,000 — how amounts are read in Nepal.
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const paisa = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (n) => {
  const a = Math.abs(n);
  return `Rs ${Number.isInteger(Math.round(a * 100) / 100) ? whole.format(a) : paisa.format(a)}`;
};
export const signedMoney = (n) => `${n < 0 ? "−" : ""}${money(n)}`;

export const compact = (n) => {
  if (n >= 1e7) return `${+(n / 1e7).toFixed(1)} Cr`;
  if (n >= 1e5) return `${+(n / 1e5).toFixed(1)} L`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(1)}k`;
  return `${Math.round(n)}`;
};

const pad = (n) => String(n).padStart(2, "0");

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const currentMonth = () => todayISO().slice(0, 7);

export const shiftMonth = (month, delta) => {
  const [y, m] = month.split("-").map(Number);
  const idx = y * 12 + (m - 1) + delta;
  return `${Math.floor(idx / 12)}-${pad((idx % 12) + 1)}`;
};

export const monthLabel = (month, style = "long") => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
    month: style,
    ...(style === "long" ? { year: "numeric" } : {}),
  });
};

export const dayLabel = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = todayISO();
  if (iso === today) return "Today";
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  if (iso === `${yest.getFullYear()}-${pad(yest.getMonth() + 1)}-${pad(yest.getDate())}`) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
};
