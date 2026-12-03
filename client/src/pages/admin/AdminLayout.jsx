import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FiAward, FiBookOpen, FiBriefcase, FiExternalLink, FiGrid, FiInbox, FiLayers, FiLogOut, FiMenu, FiTool, FiUser } from 'react-icons/fi';
import * as api from '../../api.js';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: FiGrid, end: true },
  { to: '/admin/profile', label: 'Profile & photo', icon: FiUser },
  { to: '/admin/projects', label: 'Projects', icon: FiLayers },
  { to: '/admin/skills', label: 'Skills', icon: FiTool },
  { to: '/admin/experience', label: 'Experience', icon: FiBriefcase },
  { to: '/admin/education', label: 'Education', icon: FiBookOpen },
  { to: '/admin/certifications', label: 'Certificates', icon: FiAward },
  { to: '/admin/messages', label: 'Messages', icon: FiInbox },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(null); // null = still checking the login
  const [open, setOpen] = useState(false);

  // Every dashboard page sits inside this layout, so the login is checked once here.
  // The API also checks the token on every change.
  useEffect(() => {
    if (!localStorage.getItem('portfolio_token')) {
      navigate('/admin/login', { replace: true });
      return;
    }
    api
      .getMe()
      .then((res) => setEmail(res.data.email))
      .catch(() => {
        localStorage.removeItem('portfolio_token');
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('portfolio_token');
    navigate('/admin/login', { replace: true });
  };

  if (!email) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin">
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <p className="admin-brand">Portfolio dashboard</p>
        <nav>
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setOpen(false)}>
              <link.icon /> {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-side-foot">
          <a href="/" target="_blank" rel="noreferrer">
            <FiExternalLink /> View site
          </a>
          <button onClick={logout}>
            <FiLogOut /> Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <button className="admin-menu" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            <FiMenu />
          </button>
          <span className="admin-muted">{email}</span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
