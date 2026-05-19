import { STORAGE_KEYS, LEGACY_KEYS, SESSION_EXPIRED_EVENT } from "./constants";

const BASE_URL = "https://todu.mn/bs/lms/v1";

export function getToken() {
  return (
    localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) ||
    localStorage.getItem(LEGACY_KEYS.ACCESS_TOKEN)
  );
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
  } catch {
    return null;
  }
}

export function getStoredUserId() {
  return getStoredUser()?.id ?? null;
}

// Build a full image URL. The backend returns `picture` either as an absolute
// URL, a path with leading slash, or a bare path. It also requires auth, so
// append the bearer token as a query param (the <img> tag can't send headers).
export function getImageUrl(picturePath, { bust = false } = {}) {
  if (!picturePath) return null;
  let url;
  let isExternal = false;
  if (picturePath.startsWith("http://") || picturePath.startsWith("https://")) {
    url = picturePath;
    // Only append our bearer token for our own API host — otherwise we leak
    // the token to arbitrary third parties AND break their URL.
    isExternal = !picturePath.startsWith(BASE_URL);
  } else if (picturePath.startsWith("/")) {
    url = `${BASE_URL}${picturePath}`;
  } else {
    url = `${BASE_URL}/${picturePath}`;
  }
  const params = [];
  if (!isExternal) {
    const token = getToken();
    if (token) params.push(`token=${encodeURIComponent(token)}`);
  }
  if (bust) params.push(`t=${Date.now()}`);
  if (!params.length) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${params.join("&")}`;
}

function clearSession() {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

// Some backend fields come back as JSON strings keyed with "{}fieldname".
// Parse both forms uniformly.
export function parseField(obj, key) {
  const raw = obj?.[`{}${key}`] ?? obj?.[key];
  if (raw == null) return null;
  try {
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return raw;
  }
}

let _refreshing = null;

async function refreshToken() {
  const rt = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!rt) return false;
  try {
    const res = await fetch(`${BASE_URL}/token/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: rt }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data.access_token) return false;
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
    localStorage.setItem(LEGACY_KEYS.ACCESS_TOKEN, data.access_token);
    if (data.refresh_token) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
    }
    return true;
  } catch {
    return false;
  }
}

async function request(method, path, body, isRetry = false) {
  const token = getToken();
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !isRetry) {
    if (!_refreshing) _refreshing = refreshToken();
    const ok = await _refreshing;
    _refreshing = null;
    if (ok) return request(method, path, body, true);
    clearSession();
    throw new Error("Сесс дууссан. Дахин нэвтэрнэ үү.");
  }

  if (res.status === 204) return null;

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error || text || `HTTP ${res.status}`);
  }
  return data;
}

export const apiGet = (path) => request("GET", path);
export const apiPost = (path, body) => request("POST", path, body);
export const apiPut = (path, body) => request("PUT", path, body);
export const apiDelete = (path, body) => request("DELETE", path, body);

// Convenience: most write endpoints require the acting user's id as
// `current_user`. This mirrors the helper from the reference implementation.
export function withCurrentUser(body = {}) {
  return { ...body, current_user: getStoredUserId() };
}

async function _processAuth(data, email) {
  const token = data.token ?? data.access_token ?? data.access ?? null;
  if (!token) throw new Error("Token олдсонгүй");

  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
  // Write legacy key so feature pages (Anujin/Babu/Enhjin/Munkhzaya) keep working.
  localStorage.setItem(LEGACY_KEYS.ACCESS_TOKEN, token);
  if (data.refresh_token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
  }

  let me;
  try {
    me = await apiGet("/users/me");
  } catch {
    me = { email };
  }
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(me));
  return me;
}

export async function login(identifier, password) {
  const isEmail = identifier.includes("@");
  const path = isEmail ? "/token/email" : "/token/phone";
  const body = {
    [isEmail ? "email" : "phone"]: identifier,
    password,
    push_token: "web",
  };
  const data = await apiPost(path, body);
  if (!data) throw new Error("Хоосон хариу ирлээ");
  if (data.error && !(data.token ?? data.access_token ?? data.access)) {
    throw new Error(data.message || data.error || "Нэвтрэлт амжилтгүй.");
  }
  return _processAuth(data, identifier);
}

export async function logout() {
  const userId = getStoredUserId();
  try {
    await apiDelete("/token", { current_user: userId });
  } catch {
    // ignore — clear local state regardless
  }
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  Object.values(LEGACY_KEYS).forEach((k) => localStorage.removeItem(k));
}
