// Small shared building blocks so form controls look the same everywhere.
export function Field({ label, htmlFor, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-surface px-3 py-2.5 text-ink placeholder:text-muted/70 " +
  "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25";

export function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-accent text-accent-ink hover:opacity-90",
    ghost: "text-ink hover:bg-line/60",
    danger: "text-expense hover:bg-expense/10",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
