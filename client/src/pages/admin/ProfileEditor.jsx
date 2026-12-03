import { useEffect, useState } from 'react';
import * as api from '../../api.js';
import ImageInput from '../../components/ImageInput.jsx';

// Stats are edited as one line each: "3 | Full-stack projects"
const statsToText = (stats) => (stats || []).map((s) => `${s.value} | ${s.label}`).join('\n');
const textToStats = (text) =>
  String(text)
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([value, label]) => value && label)
    .map(([value, label]) => ({ value, label }));

const toForm = (p) => ({
  name: p.name || '',
  title: p.title || '',
  roles: (p.roles || []).join(', '),
  tagline: p.tagline || '',
  about: p.about || '',
  location: p.location || '',
  availability: p.availability || '',
  email: p.email || '',
  github: p.github || '',
  linkedin: p.linkedin || '',
  resumeUrl: p.resumeUrl || '',
  photo: p.photo || '',
  accent: p.accent || '#c9a35d',
  stats: statsToText(p.stats),
});

function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      await api.changePassword(form);
      setForm({ currentPassword: '', newPassword: '' });
      setMessage({ type: 'success', text: 'Password changed.' });
    } catch (err) {
      setMessage({ type: 'error', text: api.errorMessage(err) });
    }
  };

  return (
    <form className="admin-panel admin-form" onSubmit={submit}>
      <h2 className="wide">Change dashboard password</h2>
      {message && <p className={`admin-alert ${message.type} wide`}>{message.text}</p>}
      <label>
        Current password
        <input
          type="password"
          value={form.currentPassword}
          onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
          required
          autoComplete="current-password"
        />
      </label>
      <label>
        New password (8+ characters)
        <input
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          required
          minLength="8"
          autoComplete="new-password"
        />
      </label>
      <div className="wide">
        <button className="btn-admin">Change password</button>
      </div>
    </form>
  );
}

export default function ProfileEditor() {
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .fetchPortfolio()
      .then((res) => setForm(toForm(res.data.profile)))
      .catch((err) => setMessage({ type: 'error', text: api.errorMessage(err) }));
  }, []);

  if (!form) return message ? <p className="admin-alert error">{message.text}</p> : <p className="admin-muted">Loading…</p>;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await api.updateProfile({
        ...form,
        roles: form.roles.split(',').map((s) => s.trim()).filter(Boolean),
        stats: textToStats(form.stats),
      });
      setForm(toForm(res.data));
      setMessage({ type: 'success', text: 'Profile saved. Refresh the site to see it.' });
    } catch (err) {
      setMessage({ type: 'error', text: api.errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Profile &amp; photo</h1>
          <p className="admin-muted">Your name, intro, photo, links and the accent colour of the site.</p>
        </div>
      </div>

      <form className="admin-panel admin-form" onSubmit={save}>
        {message && <p className={`admin-alert ${message.type} wide`}>{message.text}</p>}

        <div className="wide">
          <span className="field-label">Photo</span>
          <ImageInput value={form.photo} onChange={(photo) => setForm({ ...form, photo })} maxSize={900} shape="tall" />
        </div>

        <label>
          Full name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Title
          <input name="title" value={form.title} onChange={onChange} placeholder="MERN Stack Developer" />
        </label>
        <label className="wide">
          Rotating words in the hero (comma separated)
          <input name="roles" value={form.roles} onChange={onChange} placeholder="MERN Stack Developer, React Developer" />
        </label>
        <label className="wide">
          Tagline (one sentence under your name)
          <textarea name="tagline" rows="2" value={form.tagline} onChange={onChange} />
        </label>
        <label className="wide">
          About me (leave an empty line between paragraphs)
          <textarea name="about" rows="8" value={form.about} onChange={onChange} />
        </label>
        <label>
          Location
          <input name="location" value={form.location} onChange={onChange} />
        </label>
        <label>
          Availability badge
          <input name="availability" value={form.availability} onChange={onChange} placeholder="Open to remote and UAE roles" />
        </label>
        <label>
          Email shown on the site
          <input name="email" type="email" value={form.email} onChange={onChange} />
        </label>
        <label>
          Link to your CV (PDF)
          <input name="resumeUrl" value={form.resumeUrl} onChange={onChange} placeholder="https://… (Google Drive link works)" />
        </label>
        <label>
          GitHub link
          <input name="github" value={form.github} onChange={onChange} />
        </label>
        <label>
          LinkedIn link
          <input name="linkedin" value={form.linkedin} onChange={onChange} />
        </label>
        <label className="wide">
          Numbers in the About section (one per line: number | label)
          <textarea name="stats" rows="3" value={form.stats} onChange={onChange} placeholder="3 | Full-stack projects" />
        </label>
        <label>
          Accent colour
          <span className="color-row">
            <input name="accent" type="color" value={form.accent} onChange={onChange} />
            <code>{form.accent}</code>
            <button type="button" className="btn-admin" onClick={() => setForm({ ...form, accent: '#c9a35d' })}>
              Reset to gold
            </button>
          </span>
        </label>

        <div className="wide admin-actions">
          <button className="btn-admin primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <PasswordForm />
    </>
  );
}
