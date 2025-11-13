import React, { useState } from "react";
import { register, login } from "../api";

export default function AuthForm({ onAuth }) {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fn = isRegister ? register : login;
      const payload = isRegister
        ? {
            username: form.username,
            email: form.email,
            password: form.password,
          }
        : { email: form.email, password: form.password };
      const res = await fn(payload);
      onAuth(res.data.token);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          (err.response?.data?.errors && err.response.data.errors[0].msg) ||
          "Request failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h2>{isRegister ? "Register" : "Login"}</h2>
      <form onSubmit={submit}>
        {isRegister && (
          <div>
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>
        )}
        <div>
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <div>
          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
      </form>
      <div className="switch">
        <button onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Have an account? Login" : "No account? Register"}
        </button>
      </div>
    </div>
  );
}
