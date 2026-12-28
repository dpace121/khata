const TOKEN_KEY = "khata_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

// Turn FastAPI's error shapes into one readable sentence.
function errorMessage(body, status) {
  if (!body) return `Request failed (${status}).`;
  if (typeof body.detail === "string") return body.detail;
  if (Array.isArray(body.detail) && body.detail.length) {
    const d = body.detail[0];
    const field = d.loc?.[d.loc.length - 1];
    return field ? `${field}: ${d.msg}` : d.msg;
  }
  return `Request failed (${status}).`;
}

async function request(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = new URLSearchParams(form);
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(path, { method, headers, body: payload });
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new Error(errorMessage(data, res.status));
  }
  return data;
}

export const api = {
  register: (name, email, password) =>
    request("/api/auth/register", { method: "POST", body: { name, email, password } }),
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", form: { username: email, password } }),
  me: () => request("/api/auth/me"),

  listTransactions: (month) => request(`/api/transactions?month=${month}`),
  createTransaction: (tx) => request("/api/transactions", { method: "POST", body: tx }),
  updateTransaction: (id, tx) => request(`/api/transactions/${id}`, { method: "PUT", body: tx }),
  deleteTransaction: (id) => request(`/api/transactions/${id}`, { method: "DELETE" }),

  summary: (month, months = 6) => request(`/api/summary?month=${month}&months=${months}`),
};
