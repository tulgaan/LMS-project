//  Base URL 
const BASE_URL = "https://todu.mn/bs/lms/v1";

//  Token helpers 
const getToken   = () => localStorage.getItem("access_token");
const getRefresh = () => localStorage.getItem("refresh_token");

//  Token refresh 
async function tryRefresh() {
  const refresh_token = getRefresh();
  if (!refresh_token) return false;
  try {
    const res = await fetch(`${BASE_URL}/token/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.access_token && data.refresh_token) {
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      return data.access_token;
    }
  } catch (_) {}
  return false;
}

//  Unwrap response 
// Зарим API нь { data: [...] } эсвэл { items: [...] } хэлбэрээр буцаадаг
export function unwrap(raw) {
  if (raw === null || raw === undefined) return raw;
  if (Array.isArray(raw)) return raw;
  if (raw.data  !== undefined) return raw.data;
  if (raw.items !== undefined) return raw.items;
  if (raw.results !== undefined) return raw.results;
  return raw;
}

//  Core fetch 
async function request(path, options = {}, retry = true) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (networkErr) {
    throw new Error(`Сервертэй холбогдож чадсангүй: ${networkErr.message}`);
  }

  if ([401, 403].includes(res.status) && retry) {
    const newToken = await tryRefresh();
    if (newToken) return request(path, options, false);
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "/login";
    return;
  }

  if (res.status === 204) return null;

  let data;
  try {
    data = await res.json();
  } catch (_) {
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return null;
  }

  if (!res.ok) {
    throw new Error(
      data?.message || data?.detail || data?.error ||
      `HTTP ${res.status}: ${res.statusText}`
    );
  }
  return data;
}

//  api object 
export const api = {
  get:    (path)       => request(path),
  post:   (path, body) => request(path, { method: "POST",   body: JSON.stringify(body) }),
  put:    (path, body) => request(path, { method: "PUT",    body: JSON.stringify(body) }),
  patch:  (path, body) => request(path, { method: "PATCH",  body: JSON.stringify(body) }),
  delete: (path)       => request(path, { method: "DELETE" }),
};

//  list helper - array буцаана 
export async function getList(path) {
  const raw = await api.get(path);
  return unwrap(raw) || [];
}
