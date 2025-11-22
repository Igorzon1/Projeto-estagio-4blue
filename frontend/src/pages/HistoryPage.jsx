import React, { useEffect, useState, useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { getMessages } from "../api";

export default function HistoryPage() {
  const { currentUser } = useContext(UserContext);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const data = await getMessages(currentUser);
      setMessages(data);
    }
    fetchData();
  }, [currentUser]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Histórico de {currentUser}</h2>

      <ul>
        {messages.map((m) => (
          <li key={m.id} style={{ marginBottom: 15 }}>
            <p><strong>Enviado:</strong> {m.content}</p>
            <p><strong>Resposta:</strong> {m.bot_response}</p>
            <small>{new Date(m.created_at).toLocaleString()}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
