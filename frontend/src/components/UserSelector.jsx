import React, { useContext } from "react";
import { UserContext } from "../contexts/UserContext";

export default function UserSelector() {
  const { currentUser, setCurrentUser } = useContext(UserContext);

  return (
    <div style={{ marginBottom: 20 }}>
      <strong>Usuário atual:</strong>
      <select
        value={currentUser}
        onChange={(e) => setCurrentUser(e.target.value)}
        style={{ marginLeft: 10 }}
      >
        <option value="A">Usuário A</option>
        <option value="B">Usuário B</option>
      </select>
    </div>
  );
}
