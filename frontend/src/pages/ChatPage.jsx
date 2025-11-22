import React, { useState, useContext, useEffect } from "react";
import { UserContext } from "../contexts/UserContext";
import { sendMessage, getMessages } from "../api";

export default function ChatPage() {
  const { currentUser } = useContext(UserContext);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  // carrega histórico sempre que o usuário muda
  useEffect(() => {
    (async () => {
      try {
        const data = await getMessages(currentUser);
        setMessages(data);
      } catch (err) {
        console.error("Erro ao buscar histórico:", err);
      }
    })();
  }, [currentUser]);

  const handleSend = async () => {
    if (!input.trim()) return;

    try {
      const created = await sendMessage(currentUser, input);
      // opção A: refazer fetch para garantir consistência
      const data = await getMessages(currentUser);
      setMessages(data);

      // alternativa (aproveitar created): setMessages(prev => [...prev, created]);
      setInput("");
    } catch (err) {
      console.error("Erro ao enviar mensagem:", err);
      alert("Erro ao enviar mensagem");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Chat — Usuário {currentUser}</h2>

      <div
        style={{
          border: "1px solid #ccc",
          height: 300,
          overflowY: "auto",
          padding: 10,
          marginBottom: 10,
        }}
      >
        {messages.map((m) => (
          <div key={m.id} style={{ marginBottom: 15 }}>
            <div><strong>Você:</strong> {m.content}</div>
            <div style={{ color: "blue" }}><strong>Bot:</strong> {m.bot_response}</div>
            <small style={{ color: "#888" }}>{new Date(m.created_at).toLocaleString()}</small>
          </div>
        ))}
      </div>

      <input
        style={{ width: "80%" }}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button style={{ width: "18%" }} onClick={handleSend}>Enviar</button>
    </div>
  );
}
