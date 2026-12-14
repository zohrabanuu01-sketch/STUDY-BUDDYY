import { useState } from "react";
import { createRoot } from "react-dom/client";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import "./style.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const save = (t) => {
    t ? localStorage.setItem("token", t) : localStorage.removeItem("token");
    setToken(t);
  };
  return token ? <Dashboard logout={() => save(null)} /> : <Login onLogin={save} />;
}
createRoot(document.getElementById("root")).render(<App />);
