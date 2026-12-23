const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

let refreshing = null;

// one shared refresh, so two requests don't rotate the token at the same time
const refreshTokens = () => {
  refreshing ??= fetch(`${API}/users/refresh-token`, {
    method: "POST",
    credentials: "include",
  }).finally(() => (refreshing = null));
  return refreshing;
};

export async function request(path, { method = "GET", body, retry = true } = {}) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401 && retry) {
      const refreshed = await refreshTokens();
      if (refreshed.ok) return request(path, { method, body, retry: false });
    }
  } catch (error) {
    throw new Error("Could not reach the server");
  }

  const result = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(result.message || "Something went wrong");
    error.status = res.status;
    throw error;
  }

  return result.data;
}
