import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { CATEGORIES } from "../lib/categories";
import { currentMonth, todayISO } from "../lib/format";
import { Button, Field, inputClass } from "./ui";

export default function EntryDialog({ entry, defaultMonth, onClose, onSaved }) {
  const isEdit = Boolean(entry);
  const defaultDate = defaultMonth === currentMonth() ? todayISO() : `${defaultMonth}-01`;

  const [form, setForm] = useState({
    type: entry?.type ?? "expense",
    amount: entry ? String(entry.amount) : "",
    category: entry?.category ?? "",
    note: entry?.note ?? "",
    date: entry?.date ?? defaultDate,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const amountRef = useRef(null);

  useEffect(() => {
    amountRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const amount = Number(form.amount);
    if (!(amount > 0)) return setError("Enter an amount greater than zero.");
    if (!form.category.trim()) return setError("Choose or type a category.");

    const payload = { ...form, amount, category: form.category.trim(), note: form.note.trim() || null };
    setBusy(true);
    try {
      if (isEdit) await api.updateTransaction(entry.id, payload);
      else await api.createTransaction(payload);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    setBusy(true);
    try {
      await api.deleteTransaction(entry.id);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl bg-surface p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-xl"
      >
        <h2 id="entry-title" className="font-display text-2xl font-bold">
          {isEdit ? "Edit entry" : "Add entry"}
        </h2>

        <form onSubmit={save} className="mt-5 flex flex-col gap-4">
          <div role="radiogroup" aria-label="Entry type" className="grid grid-cols-2 rounded-md border border-line p-1">
            {["expense", "income"].map((t) => {
              const on = form.type === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setForm({ ...form, type: t, category: CATEGORIES[t].includes(form.category) ? form.category : "" })}
                  className={`rounded py-2 text-sm font-semibold transition ${
                    on ? (t === "income" ? "bg-income text-white" : "bg-expense text-white") : "text-muted hover:text-ink"
                  }`}
                >
                  {t === "income" ? "Money in" : "Money out"}
                </button>
              );
            })}
          </div>

          <Field label="Amount (Rs)" htmlFor="amount">
            <input
              ref={amountRef}
              id="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              className={`${inputClass} figure text-lg`}
              value={form.amount}
              onChange={update("amount")}
              placeholder="0"
              required
            />
          </Field>

          <Field label="Category" htmlFor="category" hint="Pick one or type your own.">
            <input
              id="category"
              list="category-options"
              className={inputClass}
              value={form.category}
              onChange={update("category")}
              maxLength={50}
              required
            />
            <datalist id="category-options">
              {CATEGORIES[form.type].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" htmlFor="date">
              <input id="date" type="date" className={inputClass} value={form.date} onChange={update("date")} required />
            </Field>
            <Field label="Note (optional)" htmlFor="note">
              <input id="note" className={inputClass} value={form.note} onChange={update("note")} maxLength={200} />
            </Field>
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-expense/10 px-3 py-2 text-sm text-expense">{error}</p>
          )}

          <div className="mt-2 flex items-center gap-2">
            {isEdit && (
              <Button type="button" variant="danger" onClick={remove} disabled={busy}>
                {confirmDelete ? "Confirm delete" : "Delete"}
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={onClose} className="ml-auto">Cancel</Button>
            <Button type="submit" disabled={busy}>{isEdit ? "Save changes" : "Add entry"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
