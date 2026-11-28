const API_BASE = import.meta.env.VITE_API_URL || "/api";
const USER_BASE = `${API_BASE}/user`;

function construirUrl(path, base = USER_BASE) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  if (path.startsWith("/api/")) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

async function parsearRespuesta(res, method, path) {
  const texto = await res.text();
  let data = {};

  if (texto) {
    try {
      data = JSON.parse(texto);
    } catch {
      throw new Error(
        `Respuesta no JSON (${res.status}) en ${method} ${path}. Revisa la ruta o el proxy.`
      );
    }
  }

  if (!res.ok) {
    throw new Error(data.error || data.mensaje || `Error ${method} ${path} (${res.status})`);
  }

  return data;
}

export async function apiGet(path, token = null, base = USER_BASE) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = construirUrl(path, base);
  const res = await fetch(url, { method: "GET", headers });
  return parsearRespuesta(res, "GET", url);
}

export async function apiPost(path, body, token = null, base = USER_BASE) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = construirUrl(path, base);
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  return parsearRespuesta(res, "POST", url);
}