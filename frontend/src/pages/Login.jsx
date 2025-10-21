import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    setMsg('Logging in...');

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';

      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json(); // Safe JSON parse
      } catch (err) {
        data = { message: 'Server did not return valid JSON' };
      }

      if (res.ok) {
        onLogin(data);
        setMsg('✅ Login successful');
      } else {
        setMsg(data.message || `Login failed (status ${res.status})`);
      }
    } catch (err) {
      console.error('Login Error:', err);
      setMsg('❌ Network error. Is backend running and CORS enabled?');
    }
  }

  return (
    <div style={{ padding: 12 }}>
      <h3>Login</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          className="input"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          className="input"
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button className="btn" type="submit">Login</button>
        <div className="small">{msg}</div>
      </form>
    </div>
  );
}
