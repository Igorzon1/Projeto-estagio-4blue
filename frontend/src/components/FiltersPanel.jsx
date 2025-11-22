import React, { useState } from "react";

export default function FiltersPanel({ onApply, initial = {} }) {
  const [keyword, setKeyword] = useState(initial.keyword || "");
  const [from, setFrom] = useState(initial.created_after || "");
  const [to, setTo] = useState(initial.created_before || "");
  const [read, setRead] = useState(initial.read ?? "");

  const apply = () => {
    const filters = {};
    if (initial.sender) filters.sender = initial.sender;
    if (keyword) filters.keyword = keyword;
    if (from) filters.created_after = from;
    if (to) filters.created_before = to;
    if (read !== "") filters.read = read;
    onApply(filters);
  };

  const clear = () => {
    setKeyword("");
    setFrom("");
    setTo("");
    setRead("");
    onApply({});
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
      <div style={{ marginBottom: 8 }}>
        <label>Palavra-chave: </label>
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>Data de:</label>
        <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
        <label style={{ marginLeft: 8 }}>até:</label>
        <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>Read:</label>
        <select value={read} onChange={(e) => setRead(e.target.value)}>
          <option value="">Todos</option>
          <option value="true">Lidos</option>
          <option value="false">Não lidos</option>
        </select>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={apply}>Aplicar</button>
        <button onClick={clear}>Limpar</button>
      </div>
    </div>
  );
}
