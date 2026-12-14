import { useState } from "react";
import { api } from "./api.js";

export default function Login({ onLogin }) {
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const action = e.nativeEvent.submitter.value;
    try {
      const data = await api("/" + action, "POST", Object.fromEntries(new FormData(e.target)));
      onLogin(data.token);
    } catch (err) { setError(err.message); }
  }
  return (
    <form className="login" onSubmit={submit}>
      <h1>Study Buddy</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      <p className="error">{error}</p>
      <button value="login">Log in</button>
      <button value="register" className="plain">Create admin account</button>
    </form>
  );
}
