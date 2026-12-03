import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../../api.js';

const CARDS = [
  { key: 'projects', label: 'Projects', to: '/admin/projects' },
  { key: 'skills', label: 'Skills', to: '/admin/skills' },
  { key: 'experience', label: 'Experience', to: '/admin/experience' },
  { key: 'education', label: 'Education', to: '/admin/education' },
  { key: 'certifications', label: 'Certificates', to: '/admin/certifications' },
];

export default function Overview() {
  const [data, setData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.fetchPortfolio(), api.fetchMessages()])
      .then(([portfolio, inbox]) => {
        setData(portfolio.data);
        setMessages(inbox.data);
      })
      .catch((err) => setError(api.errorMessage(err)));
  }, []);

  if (error) return <p className="admin-alert error">{error}</p>;
  if (!data) return <p className="admin-muted">Loading…</p>;

  const unread = messages.filter((m) => !m.read);
  const { profile } = data;

  // Gentle reminders for things recruiters look for.
  const todo = [
    !profile.resumeUrl && { text: 'Add a link to your CV so the "Download CV" button appears.', to: '/admin/profile' },
    data.projects.some((p) => !p.live) && { text: 'Add a live demo link to each project.', to: '/admin/projects' },
    data.projects.some((p) => !p.image) && { text: 'Add a screenshot to each project.', to: '/admin/projects' },
  ].filter(Boolean);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Welcome back, {profile.name.split(' ')[0] || 'there'}</h1>
          <p className="admin-muted">Everything you change here appears on the site straight away.</p>
        </div>
      </div>

      <div className="admin-stats">
        <Link to="/admin/messages" className={`admin-stat ${unread.length ? 'highlight' : ''}`}>
          <strong>{unread.length}</strong>
          <span>Unread message{unread.length === 1 ? '' : 's'}</span>
        </Link>
        {CARDS.map((card) => (
          <Link key={card.key} to={card.to} className="admin-stat">
            <strong>{data[card.key].length}</strong>
            <span>{card.label}</span>
          </Link>
        ))}
      </div>

      {todo.length > 0 && (
        <section className="admin-panel">
          <h2>Make it stronger</h2>
          <ul className="admin-todo">
            {todo.map((item) => (
              <li key={item.text}>
                <span>{item.text}</span>
                <Link to={item.to}>Fix</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="admin-panel">
        <h2>Latest messages</h2>
        {messages.length === 0 ? (
          <p className="admin-muted">No messages yet. They will appear here when someone uses the contact form.</p>
        ) : (
          <ul className="admin-list">
            {messages.slice(0, 4).map((m) => (
              <li key={m._id}>
                <div>
                  <strong>
                    {m.name} {!m.read && <em className="dot" />}
                  </strong>
                  <span className="admin-muted">{m.message.slice(0, 110)}</span>
                </div>
                <Link to="/admin/messages">Open</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
