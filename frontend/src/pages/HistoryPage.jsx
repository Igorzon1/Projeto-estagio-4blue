import React, { useEffect, useState, useContext, useCallback, useRef } from "react";
import { UserContext } from "../contexts/UserContext";
import { getMessages, exportCsv } from "../api";
import FiltersPanel from "../components/FiltersPanel";
import "./HistoryPage.css"; // Importando o CSS

export default function HistoryPage() {
  const { currentUser } = useContext(UserContext);
  const [messages, setMessages] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);

  // Helpers
  const safeSet = (setter) => (value) => { if (mountedRef.current) setter(value); };
  const normalizeData = (data) => Array.isArray(data) ? data : (data.results || []);

  const fetchMessages = useCallback(async (appliedFilters = {}) => {
    if (!currentUser) return;
    const merged = { ...appliedFilters, sender: currentUser };
    
    safeSet(setLoading)(true);
    safeSet(setError)(null);

    try {
      const data = await getMessages(merged);
      safeSet(setMessages)(normalizeData(data));
      safeSet(setFilters)(merged);
    } catch (err) {
      safeSet(setError)("Erro ao carregar histórico.");
    } finally {
      safeSet(setLoading)(false);
    }
  }, [currentUser]);

  useEffect(() => {
    mountedRef.current = true;
    fetchMessages({ sender: currentUser });
    return () => { mountedRef.current = false; };
  }, [currentUser, fetchMessages]);

  const handleExport = async () => {
    try {
      setLoading(true);
      const res = await exportCsv(filters);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `historico_${currentUser}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Erro ao exportar CSV");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-container">
      <header className="history-header">
        <h2>📂 Histórico de Atendimentos</h2>
        <span>Usuário: <strong>{currentUser}</strong></span>
      </header>

      {/* Filtros */}
      <FiltersPanel onApply={(newFilters) => fetchMessages(newFilters)} initial={{ sender: currentUser }} />

      {/* Ações e Contador */}
      <div className="history-actions">
        <button className="btn-export" onClick={handleExport} disabled={loading || !messages.length}>
          📥 Exportar CSV
        </button>
        <div className="history-count">
          {loading ? "Carregando..." : `${messages.length} registros encontrados`}
        </div>
      </div>

      {/* Erros */}
      {error && <div className="error-box">{error}</div>}

      {/* Lista */}
      {loading && !messages.length ? (
        <div className="empty-history">⏳ Buscando dados...</div>
      ) : messages.length === 0 ? (
        <div className="empty-history">
          <p>📭 Nenhum registro encontrado para este filtro.</p>
        </div>
      ) : (
        <ul className="history-list">
          {messages.map((m) => (
            <li key={m.id} className="history-item">
              <div className="history-sender">
                👤 Você disse: "{m.content}"
              </div>
              
              {m.bot_response && (
                <div className="history-bot-response">
                  <strong>🤖 Resposta Automática:</strong> <br/>
                  {m.bot_response}
                </div>
              )}

              <div className="history-meta">
                <span>📅 {new Date(m.created_at).toLocaleString()}</span>
                {/* <span>ID: {m.id}</span> */}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}