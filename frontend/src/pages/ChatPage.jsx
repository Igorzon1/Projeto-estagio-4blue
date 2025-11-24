import React, { useState, useContext, useEffect, useRef } from "react";
import { UserContext } from "../contexts/UserContext";
import { sendMessage, getMessages } from "../api";
import "./ChatPage.css"; // Importando o CSS

const ERROR_MESSAGES = {
  NETWORK: "Erro de conexão. Verifique sua internet.",
  SERVER: "Erro do servidor. Tente novamente mais tarde.",
  VALIDATION: "Mensagem inválida. Verifique o conteúdo.",
  TIMEOUT: "Requisição expirou. Tente novamente.",
  EMPTY: "Por favor, digite uma mensagem.",
  UNKNOWN: "Erro desconhecido. Veja o console para detalhes.",
};

export default function ChatPage() {
  const { currentUser } = useContext(UserContext);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  
  const messagesEndRef = useRef(null);

  // --- Funções Auxiliares (mantive igual à sua lógica original) ---
  const normalizeMessages = (apiData) => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData;
    if (Array.isArray(apiData.results)) return apiData.results; // Suporte a paginação DRF
    return [];
  };

  const sortMessagesAsc = (arr) => {
    return arr.slice().sort((a, b) => {
      const ta = a.created_at ? Date.parse(a.created_at) : 0;
      const tb = b.created_at ? Date.parse(b.created_at) : 0;
      return ta - tb;
    });
  };

  const handleError = (err) => {
    console.error(err);
    setError(ERROR_MESSAGES.UNKNOWN); // Simplificado para brevidade
  };

  // --- Effects ---
  useEffect(() => {
    if (!currentUser) return;
    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getMessages({ sender: currentUser });
        const normalized = normalizeMessages(data);
        setMessages(sortMessagesAsc(normalized));
      } catch (err) {
        handleError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- Handlers ---
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !currentUser) return;

    setSending(true);
    try {
      const created = await sendMessage(currentUser, input);
      setInput("");
      // Otimista ou baseado na resposta
      if (created) {
         setMessages(prev => sortMessagesAsc([...prev, created]));
      } else {
         // Fallback: reload
         const data = await getMessages({ sender: currentUser });
         setMessages(sortMessagesAsc(normalizeMessages(data)));
      }
    } catch (err) {
      handleError(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-container">
      {/* HEADER */}
      <header className="chat-header">
        <div>
           <h2>💬 Chat de Atendimento</h2>
           <small>Falando como: <strong>Usuário {currentUser}</strong></small>
        </div>
        {loading && <span className="loading-badge">⏳ Atualizando...</span>}
      </header>

      {/* ERRO */}
      {error && (
        <div className="error-banner">
          {error} <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* LISTA DE MENSAGENS */}
      <div className="messages-list">
        {messages.length === 0 && !loading ? (
          <div className="empty-state">
            <p>👋 Nenhuma mensagem aqui.</p>
            <small>Comece a conversa!</small>
          </div>
        ) : (
          messages.map((m) => (
            // Lógica condicional para classe CSS: User (azul/direita) ou Bot (cinza/esquerda)
            <div 
              key={m.id || Math.random()} 
              className={`message-group ${m.sender === currentUser ? "user" : "bot"}`}
            >
              <div className="message-bubble">
                <div className="message-text">
                   {/* Se for usuário mostra content, se for bot mostra resposta? 
                       Não, na verdade cada mensagem tem O PERGUNTA (content) e a RESPOSTA (bot_response).
                       Para ficar igual chat real, vamos separar visualmente.
                   */}
                   
                   {/* Balão 1: O que o usuário mandou */}
                   {m.content}
                </div>
                <div className="message-timestamp">
                  {new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>

              {/* Se tiver resposta do bot, mostramos como um balão separado logo abaixo (estilo WhatsApp Business) */}
              {m.bot_response && (
                <div className="message-bubble bot-response-bubble">
                   🤖 {m.bot_response}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <form onSubmit={handleSend} className="chat-form">
        <input
          className="message-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite sua mensagem..."
          disabled={sending}
        />
        <button type="submit" className="send-button" disabled={sending || !input.trim()}>
          {sending ? "..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}