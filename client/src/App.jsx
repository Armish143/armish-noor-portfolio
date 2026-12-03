import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/admin/Login.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Overview from './pages/admin/Overview.jsx';
import ProfileEditor from './pages/admin/ProfileEditor.jsx';
import Manager from './pages/admin/Manager.jsx';
import Messages from './pages/admin/Messages.jsx';
import { COLLECTIONS } from './pages/admin/collections.js';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/admin/login" element={<Login />} />
      {/* AdminLayout checks the login and redirects to /admin/login if needed. */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="profile" element={<ProfileEditor />} />
        {Object.keys(COLLECTIONS).map((key) => (
          // The key makes React start the page fresh when switching between lists.
          <Route key={key} path={key} element={<Manager key={key} collection={key} />} />
        ))}
        <Route path="messages" element={<Messages />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
