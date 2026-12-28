import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field, inputClass } from "./ui";

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";
  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { access_token } = isRegister
        ? await api.register(form.name, form.email, form.password)
        : await api.login(form.email, form.password);
      await onAuth(access_token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-12 px-6 py-12 md:grid-cols-[1.1fr_1fr]">
      <section>
        <h1 className="font-display text-6xl font-bold tracking-tight md:text-7xl">Khata</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
          Write down what comes in and what goes out. At the end of each month, see exactly where
          your rupees went.
        </p>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold">
          {isRegister ? "Create your account" : "Log in"}
        </h2>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          {isRegister && (
            <Field label="Name" htmlFor="name">
              <input id="name" className={inputClass} value={form.name} onChange={update("name")} required autoComplete="name" />
            </Field>
          )}
          <Field label="Email" htmlFor="email">
            <input id="email" type="email" className={inputClass} value={form.email} onChange={update("email")} required autoComplete="email" />
          </Field>
          <Field label="Password" htmlFor="password" hint={isRegister ? "At least 8 characters." : undefined}>
            <input
              id="password"
              type="password"
              className={inputClass}
              value={form.password}
              onChange={update("password")}
              required
              minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
          </Field>

          {error && (
            <p role="alert" className="rounded-md bg-expense/10 px-3 py-2 text-sm text-expense">
              {error}
            </p>
          )}

          <Button type="submit" disabled={busy} className="mt-2">
            {busy ? "One moment…" : isRegister ? "Create account" : "Log in"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-muted">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            className="font-semibold text-accent underline-offset-4 hover:underline"
            onClick={() => {
              setMode(isRegister ? "login" : "register");
              setError("");
            }}
          >
            {isRegister ? "Log in" : "Create an account"}
          </button>
        </p>
      </section>
    </main>
  );
}
