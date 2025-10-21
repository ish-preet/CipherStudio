import React, { useState } from 'react';

export default function Register({ onRegistered }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    setMsg('Registering...');

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json(); // safe JSON parsing
      } catch (err) {
        data = { message: 'Server did not return valid JSON' };
      }

      if (res.ok) {
        setMsg('✅ Registered successfully! Please log in.');
        if (onRegistered) onRegistered(); // trigger callback if provided
      } else {
        setMsg(data.message || `Registration failed (status ${res.status})`);
      }
    } catch (err) {
      console.error('Registration Error:', err);
      setMsg('❌ Network error. Make sure backend is running and CORS is enabled.');
    }
  }

  return (
    <div style={{ padding: 12 }}>
      <h3>Register</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          className="input"
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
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
        <button className="btn" type="submit">Register</button>
        <div className="small">{msg}</div>
      </form>
    </div>
  );
}
