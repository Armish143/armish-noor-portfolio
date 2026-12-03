import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import * as api from '../../api.js';
import ImageInput from '../../components/ImageInput.jsx';
import { COLLECTIONS, emptyItem, toForm, toPayload } from './collections.js';

// One page that lists, adds, edits and deletes items for any collection
// described in collections.js (projects, skills, experience, ...).

function Field({ field, value, onChange }) {
  if (field.type === 'image') return <ImageInput value={value} onChange={onChange} />;
  if (field.type === 'textarea') return <textarea rows="4" value={value} onChange={(e) => onChange(e.target.value)} required={field.required} />;
  if (field.type === 'checkbox') return <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />;
  return (
    <input
      type={field.type === 'number' ? 'number' : 'text'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={field.required}
      placeholder={field.placeholder}
    />
  );
}

export default function Manager({ collection }) {
  const config = COLLECTIONS[collection];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, 'new' = add, item = edit
  const [form, setForm] = useState(() => emptyItem(collection));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () =>
    api
      .listItems(collection)
      .then((res) => {
        setItems(res.data);
        setError('');
      })
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  const open = (item) => {
    setEditing(item || 'new');
    // A new item goes to the end of the list by default.
    setForm(item ? toForm(collection, item) : { ...emptyItem(collection), order: items.length + 1 });
    setFormError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = toPayload(collection, form);
      if (editing === 'new') await api.createItem(collection, payload);
      else await api.updateItem(collection, editing._id, payload);
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(api.errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${config.title(item)}"? This cannot be undone.`)) return;
    try {
      await api.deleteItem(collection, item._id);
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{config.label}</h1>
          <p className="admin-muted">
            {items.length} item{items.length === 1 ? '' : 's'}. Lower order numbers show first on the site.
          </p>
        </div>
        <button className="btn-admin primary" onClick={() => open(null)}>
          <FiPlus /> Add {config.singular}
        </button>
      </div>

      {error && <p className="admin-alert error">{error}</p>}

      <section className="admin-panel">
        {loading ? (
          <p className="admin-muted">Loading…</p>
        ) : items.length === 0 ? (
          <p className="admin-muted">Nothing here yet. Use the button above to add your first {config.singular}.</p>
        ) : (
          <ul className="admin-list">
            {items.map((item) => (
              <li key={item._id}>
                {item.image && <img src={item.image} alt="" />}
                <div>
                  <strong>{config.title(item)}</strong>
                  <span className="admin-muted">{config.subtitle(item)}</span>
                </div>
                <span className="admin-order">#{item.order}</span>
                <button className="icon-admin" onClick={() => open(item)} aria-label={`Edit ${config.title(item)}`}>
                  <FiEdit2 />
                </button>
                <button className="icon-admin danger" onClick={() => remove(item)} aria-label={`Delete ${config.title(item)}`}>
                  <FiTrash2 />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <form className="admin-modal admin-form" onSubmit={save} role="dialog" aria-modal="true">
            <header className="wide admin-modal-head">
              <h2>
                {editing === 'new' ? 'Add' : 'Edit'} {config.singular}
              </h2>
              <button type="button" className="icon-admin" onClick={() => setEditing(null)} aria-label="Close">
                <FiX />
              </button>
            </header>
            {formError && <p className="admin-alert error wide">{formError}</p>}

            {config.fields.map((field) => {
              const isWide = ['textarea', 'image', 'list', 'url'].includes(field.type) || field.required;
              return (
                <label key={field.name} className={`${isWide ? 'wide' : ''} ${field.type === 'checkbox' ? 'check' : ''}`}>
                  {field.type !== 'checkbox' && (
                    <span>
                      {field.label}
                      {field.required && ' *'}
                    </span>
                  )}
                  <Field field={field} value={form[field.name]} onChange={(value) => setForm({ ...form, [field.name]: value })} />
                  {field.type === 'checkbox' && <span>{field.label}</span>}
                </label>
              );
            })}

            <div className="wide admin-actions">
              <button type="button" className="btn-admin" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn-admin primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
