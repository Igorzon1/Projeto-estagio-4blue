import React, { useState, useContext, useEffect, useRef } from "react";
import { UserContext } from "../contexts/UserContext";
import { sendMessage, getMessages } from "../api";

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
  const [errorDetails, setErrorDetails] = useState(null);
  const messagesEndRef = useRef(null);

  // Normalizar resposta da API
  const normalizeMessages = (apiData) => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData;
    if (Array.isArray(apiData.results)) return apiData.results;
    if (Array.isArray(apiData.data)) return apiData.data;
    if (apiData.id) return [apiData];
    console.warn("⚠️ Formato de resposta inesperado:", apiData);
    return [];
  };

  // Ordena mensagens por created_at asc (antigo -> novo)
  // fallback: usa id numérico se created_at não existir/for inválido
  const sortMessagesAsc = (arr) => {
    return arr
      .slice()
      .sort((a, b) => {
        const ta = a.created_at ? Date.parse(a.created_at) : (a.id ? Number(a.id) : 0);
        const tb = b.created_at ? Date.parse(b.created_at) : (b.id ? Number(b.id) : 0);
        // se parse falhar, Date.parse retorna NaN, usamos 0 como fallback
        const na = Number.isFinite(ta) ? ta : 0;
        const nb = Number.isFinite(tb) ? tb : 0;
        return na - nb;
      });
  };

  // Tratamento centralizado de erros
  const handleError = (err, context = "Operação") => {
    console.error(`❌ ${context}:`, err);

    let userMessage = ERROR_MESSAGES.UNKNOWN;
    let details = null;

    // Erros de rede
    if (!navigator.onLine) {
      userMessage = ERROR_MESSAGES.NETWORK;
    }
    // Erros HTTP (axios)
    else if (err && err.response) {
      const status = err.response.status;
      const data = err.response.data;

      details = {
        status,
        message: data?.detail || data?.erro || data?.message,
      };

      if (status === 400) {
        userMessage = data?.erro || ERROR_MESSAGES.VALIDATION;
      } else if (status === 401) {
        userMessage = "Não autorizado. Faça login novamente.";
      } else if (status === 500) {
        userMessage = ERROR_MESSAGES.SERVER;
      } else {
        userMessage = `Erro ${status}: ${data?.erro || "Desconhecido"}`;
      }
    }
    // Timeout (axios / network libs)
    else if (err && err.code === "ECONNABORTED") {
      userMessage = ERROR_MESSAGES.TIMEOUT;
    }
    // Erro customizado
    else if (err && err.message) {
      userMessage = err.message;
      details = { custom: true };
    }

    setError(userMessage);
    setErrorDetails(details);
  };

  // Carregar histórico ao montar ou trocar usuário
  useEffect(() => {
    if (!currentUser) {
      setError("Usuário não selecionado");
      setMessages([]);
      return;
    }

    let mounted = true;

    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      setErrorDetails(null);

      try {
        console.log(`📥 Carregando mensagens para ${currentUser}...`);
        const data = await getMessages({ sender: currentUser });

        if (!mounted) return;

        const normalized = normalizeMessages(data);
        const ordered = sortMessagesAsc(normalized);
        setMessages(ordered);
        console.log(`✅ ${ordered.length} mensagens carregadas`);
      } catch (err) {
        if (!mounted) return;
        handleError(err, `Carregamento de histórico (${currentUser})`);
        setMessages([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchMessages();

    return () => {
      mounted = false;
    };
  }, [currentUser]);

  // Auto-scroll para última mensagem (último elemento do array = mais novo)
  useEffect(() => {
    try {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    } catch (err) {
      // fallback simples
      messagesEndRef.current && messagesEndRef.current.scrollIntoView();
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();

    const trimmedInput = input.trim();

    // Validações locais
    if (!trimmedInput) {
      setError(ERROR_MESSAGES.EMPTY);
      return;
    }

    if (trimmedInput.length > 1000) {
      setError("Mensagem muito longa (máximo 1000 caracteres)");
      return;
    }

    if (!currentUser) {
      setError("Usuário não selecionado");
      return;
    }

    setSending(true);
    setError(null);
    setErrorDetails(null);

    try {
      console.log(`📤 Enviando mensagem de ${currentUser}...`);
      // sendMessage deve retornar o objeto criado se o backend o enviar.
      const created = await sendMessage(currentUser, trimmedInput);

      setInput("");
      console.log("✅ Mensagem enviada com sucesso");

      // Se o backend retornou o objeto criado, adicionamos ao final (append)
      if (created && (created.id || created.created_at)) {
        setMessages((prev) => {
          // evitar duplicatas: se já existe id, filtramos
          const without = prev.filter((m) => !(created.id && m.id === created.id));
          const next = [...without, created];
          return sortMessagesAsc(next);
        });
      } else {
        // fallback: refetch completo e ordenar
        setLoading(true);
        try {
          const data = await getMessages({ sender: currentUser });
          const normalized = normalizeMessages(data);
          const ordered = sortMessagesAsc(normalized);
          setMessages(ordered);
        } catch (err) {
          handleError(err, "Recarregar histórico após envio");
        } finally {
          setLoading(false);
        }
      }
    } catch (err) {
      handleError(err, "Envio de mensagem");
    } finally {
      setSending(false);
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      {/* HEADER */}
      <header className="chat-header">
        <h2>💬 Chat — Usuário {currentUser || "?"}</h2>
        {loading && <span className="loading-badge">⏳ Carregando...</span>}
      </header>

      {/* ERRO COM DETALHES */}
      {error && (
        <div className="error-container">
          <div className="error-banner">
            <div className="error-icon">⚠️</div>
            <div className="error-content">
              <p className="error-message">{error}</p>
              {errorDetails && (
                <details className="error-details">
                  <summary>Ver detalhes técnicos</summary>
                  <pre>{JSON.stringify(errorDetails, null, 2)}</pre>
                </details>
              )}
            </div>
            <button
              className="error-close"
              onClick={() => {
                setError(null);
                setErrorDetails(null);
              }}
              title="Fechar"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ÁREA DE MENSAGENS */}
      <div className="messages-wrapper">
        {loading && messages.length === 0 ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Carregando histórico...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <p>📭 Nenhuma mensagem encontrada</p>
            <span>Comece digitando uma mensagem abaixo!</span>
          </div>
        ) : (
          <div className="messages-list" role="log" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id ?? `${m.created_at}-${Math.random()}`} className="message-group">
                {/* Mensagem do Usuário */}
                <div className="message-bubble user-message">
                  <div className="message-header">
                    <strong>👤 Você</strong>
                  </div>
                  <p className="message-text">{m.content || m.conteudo}</p>
                </div>

                {/* Resposta do Bot */}
                <div className="message-bubble bot-message">
                  <div className="message-header">
                    <strong>🤖 Bot</strong>
                  </div>
                  <p className="message-text">{m.bot_response || m.resposta_bot}</p>
                </div>

                {/* Timestamp */}
                <div className="message-timestamp">
                  {m.created_at ? new Date(m.created_at).toLocaleString("pt-BR") : "Data não disponível"}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* FORMULÁRIO DE ENTRADA */}
      <form onSubmit={handleSend} className="chat-form" aria-label="Enviar mensagem">
        <div className="input-wrapper">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)"
            disabled={sending || !currentUser}
            maxLength={1000}
            rows={2}
            className="message-input"
          />
          <div className="char-counter">{input.length}/1000</div>
        </div>

        <button
          type="submit"
          disabled={sending || !input.trim() || !currentUser}
          className="send-button"
        >
          {sending ? "📤 Enviando..." : "📨 Enviar"}
        </button>
      </form>
    </div>
  );
}
