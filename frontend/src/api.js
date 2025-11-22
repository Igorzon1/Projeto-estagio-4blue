// frontend/src/api.js
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
});

/**
 * sendMessage(sender, content, tagNames = [])
 *  - sender: "A" | "B"
 *  - content: string
 */
export async function sendMessage(sender, content, tagNames = []) {
  const payload = { sender, content };
  if (Array.isArray(tagNames) && tagNames.length) payload.tag_names = tagNames;
  const res = await api.post("/messages/", payload);
  return res.data;
}

/**
 * getMessages(filters)
 * Accepts:
 *  - a string -> treated as sender ("A" or "B")
 *  - an object -> used as params (e.g. { sender: 'A', keyword: 'x' })
 */
export async function getMessages(filters = {}) {
  let params;
  if (!filters) {
    params = {};
  } else if (typeof filters === "string") {
    // if caller passed "A" or "B"
    params = { sender: filters };
  } else if (typeof filters === "object" && !Array.isArray(filters)) {
    params = filters;
  } else {
    // fallback safe object
    params = {};
  }

  const res = await api.get("/messages/", { params });
  return res.data;
}

export async function exportCsv(filters = {}) {
  let params;
  if (typeof filters === "string") params = { sender: filters };
  else params = filters || {};
  const res = await api.get("/messages/export_csv/", { params, responseType: "blob" });
  return res;
}
