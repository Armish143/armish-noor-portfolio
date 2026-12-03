import { useEffect, useState } from 'react';
import { FiMail, FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Messages() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .fetchMessages()
      .then((res) => setMessages(res.data))
      .catch((err) => setError(api.errorMessage(err)));
  }, []);

  const toggleRead = async (message) => {
    try {
      const res = await api.markMessage(message._id, !message.read);
      setMessages((prev) => prev.map((m) => (m._id === message._id ? res.data : m)));
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const remove = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return;
    try {
      await api.deleteMessage(message._id);
      setMessages((prev) => prev.filter((m) => m._id !== message._id));
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Messages</h1>
          <p className="admin-muted">Sent from the contact form on your site.</p>
        </div>
      </div>

      {error && <p className="admin-alert error">{error}</p>}
      {!messages && !error && <p className="admin-muted">Loading…</p>}
      {messages?.length === 0 && (
        <section className="admin-panel">
          <p className="admin-muted">No messages yet.</p>
        </section>
      )}

      {messages?.map((message) => (
        <article key={message._id} className={`admin-panel admin-message ${message.read ? '' : 'unread'}`}>
          <header>
            <div>
              <strong>{message.name}</strong>
              <a href={`mailto:${message.email}`}>{message.email}</a>
            </div>
            <time className="admin-muted">{formatDate(message.createdAt)}</time>
          </header>
          <p>{message.message}</p>
          <footer>
            <a className="btn-admin primary" href={`mailto:${message.email}?subject=${encodeURIComponent('Re: your message')}`}>
              <FiMail /> Reply by email
            </a>
            <button className="btn-admin" onClick={() => toggleRead(message)}>
              Mark as {message.read ? 'unread' : 'read'}
            </button>
            <button className="btn-admin danger" onClick={() => remove(message)}>
              <FiTrash2 /> Delete
            </button>
          </footer>
        </article>
      ))}
    </>
  );
}
