import React, { useEffect, useState, useContext, useCallback, useRef } from "react";
import { UserContext } from "../contexts/UserContext";
import { getMessages, exportCsv } from "../api";
import FiltersPanel from "../components/FiltersPanel";

const TEST_FILE_PATH = "/mnt/data/Teste Tecnico .pdf"; // caminho local do PDF (referência)

export default function HistoryPage() {
  const { currentUser } = useContext(UserContext);

  const [messages, setMessages] = useState([]);
  const [filters, setFilters] = useState(() => ({ sender: undefined }));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ref para cancelar setState quando o componente desmontar
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // util: normaliza resposta da API em um array de mensagens
  const extractResults = (apiData) => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData;
    if (Array.isArray(apiData.results)) return apiData.results;
    if (Array.isArray(apiData.data)) return apiData.data;
    // caso venha objeto único
    if (apiData.id) return [apiData];
    return [];
  };

  // util: centraliza setState seguro (só se montado)
  const safeSet = (setter) => (value) => {
    if (mountedRef.current) setter(value);
  };
  const safeSetMessages = safeSet(setMessages);
  const safeSetLoading = safeSet(setLoading);
  const safeSetError = safeSet(setError);
  const safeSetFilters = safeSet(setFilters);

  // Função para buscar mensagens com filtros (memoizada)
  const fetchMessages = useCallback(
    async (appliedFilters = {}) => {
      if (!currentUser) {
        safeSetMessages([]);
        return;
      }

      const merged = { ...appliedFilters, sender: currentUser };

      safeSetLoading(true);
      safeSetError(null);

      try {
        const data = await getMessages(merged);
        const items = extractResults(data);
        safeSetMessages(items);
        // atualiza estado de filtros (mantém sender)
        safeSetFilters(merged);
      } catch (err) {
        console.error("Erro ao buscar histórico:", err);
        safeSetError("Não foi possível carregar o histórico. Veja o console para detalhes.");
        safeSetMessages([]);
      } finally {
        safeSetLoading(false);
      }
    },
    [currentUser]
  );

  // Carrega ao montar e sempre que currentUser mudar
  useEffect(() => {
    // quando trocar de usuário, limpa mensagens e carrega
    safeSetMessages([]);
    safeSetError(null);

    if (!currentUser) return;
    fetchMessages({ sender: currentUser });
  }, [currentUser, fetchMessages]);

  // Handler para aplicar filtros vindos do painel de filtros
  const applyFilters = useCallback(
    async (newFilters = {}) => {
      // merge garantido no fetchMessages
      await fetchMessages(newFilters);
    },
    [fetchMessages]
  );

  // util para baixar blob (CSV)
  const downloadBlob = (blob, filename = "data.csv") => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  // Export CSV com os filtros atuais (memoizado)
  const handleExport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await exportCsv(filters);
      // res is a blob response
      const blob = new Blob([res.data], { type: "text/csv" });
      downloadBlob(blob, `messages_${filters.sender || "all"}.csv`);
    } catch (err) {
      console.error("Erro export CSV:", err);
      safeSetError("Falha ao exportar CSV. Veja o console para mais detalhes.");
    } finally {
      safeSetLoading(false);
    }
  }, [filters]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Histórico — Usuário {currentUser || "?"}</h2>

      <p style={{ fontSize: 12, color: "#666" }}>
        (Arquivo de referência do teste: <code>{TEST_FILE_PATH}</code>)
      </p>

      <FiltersPanel onApply={applyFilters} initial={{ sender: currentUser }} />

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        <button onClick={handleExport} disabled={loading || !messages.length}>
          {loading ? "Processando..." : "Exportar CSV"}
        </button>

        <div style={{ marginLeft: "auto", fontSize: 13, color: "#555" }}>
          {loading ? "Carregando..." : `${messages.length} mensagem(ens)`}
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: 12, padding: 12, background: "#fee", border: "1px solid #fcc" }}>
          <strong>Erro:</strong> {error}
        </div>
      )}

      <section aria-live="polite">
        {loading && messages.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", color: "#777" }}>
            Carregando histórico...
          </div>
        ) : messages.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", color: "#777" }}>
            <p style={{ margin: 0 }}>📭 Nenhuma mensagem encontrada</p>
            <small style={{ color: "#999" }}>Tente ajustar os filtros ou envie uma mensagem no chat.</small>
          </div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {messages.map((m) => (
              <li key={m.id ?? `${m.created_at}-${Math.random()}`} style={{ marginBottom: 12, borderBottom: "1px solid #eee", paddingBottom: 8 }}>
                <p style={{ margin: 0 }}>
                  <strong>Enviado:</strong> {m.content}
                </p>
                <p style={{ margin: "6px 0 0 0" }}>
                  <strong>Resposta:</strong> {m.bot_response}
                </p>
                <p style={{ margin: "6px 0 0 0", fontSize: 12, color: "#666" }}>
                  <strong>Read:</strong> {String(m.read ?? m.is_read ?? false)} •{" "}
                  <span>{m.created_at ? new Date(m.created_at).toLocaleString() : "Data não disponível"}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
