import React from "react";
import { Routes, Route, Link } from "react-router-dom";

import ChatPage from "./pages/ChatPage";
import HistoryPage from "./pages/HistoryPage";
import UserSelector from "./components/UserSelector";

export default function App() {
  return (
    <div>
      <nav style={{ padding: 10, background: "#eee" }}>
        <Link to="/" style={{ marginRight: 10 }}>
          Chat
        </Link>
        <Link to="/history">Histórico</Link>
      </nav>

      <div style={{ padding: 20 }}>
        <UserSelector />

        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </div>
    </div>
  );
}
