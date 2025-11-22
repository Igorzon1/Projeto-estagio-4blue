import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
});

// envia { sender: "A"|"B", content: "..." }
export async function sendMessage(sender, content) {
  const res = await api.post("/messages/", { sender, content });
  return res.data;
}

// busca com ?sender=A
export async function getMessages(sender) {
  const params = sender ? { sender } : {};
  const res = await api.get("/messages/", { params });
  return res.data;
}
