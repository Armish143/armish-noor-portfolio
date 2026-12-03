import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../../api.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.login(form);
      localStorage.setItem('portfolio_token', res.data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(api.errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <form className="admin-card" onSubmit={submit}>
        <h1>Dashboard</h1>
        <p className="admin-muted">Log in to edit your portfolio.</p>
        {error && <p className="admin-alert error">{error}</p>}
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="username" />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            autoComplete="current-password"
          />
        </label>
        <button className="btn-admin primary" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <Link to="/" className="admin-muted">
          ← Back to the site
        </Link>
      </form>
    </div>
  );
}
