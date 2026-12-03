import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Send the dashboard login token with every request.
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('portfolio_token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Turns any axios error into a short message that can be shown on screen.
export const errorMessage = (err) =>
  err?.response?.data?.message || (err?.request ? 'Cannot reach the server. Is the backend running?' : err?.message) || 'Something went wrong';

export const fetchPortfolio = () => API.get('/portfolio');
export const sendMessage = (data) => API.post('/messages', data);

// Dashboard
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const changePassword = (data) => API.put('/auth/password', data);
export const updateProfile = (data) => API.put('/profile', data);

// Works for: projects, skills, experience, education, certifications
export const listItems = (collection) => API.get(`/${collection}`);
export const createItem = (collection, data) => API.post(`/${collection}`, data);
export const updateItem = (collection, id, data) => API.put(`/${collection}/${id}`, data);
export const deleteItem = (collection, id) => API.delete(`/${collection}/${id}`);

export const fetchMessages = () => API.get('/messages');
export const markMessage = (id, read) => API.put(`/messages/${id}/read`, { read });
export const deleteMessage = (id) => API.delete(`/messages/${id}`);

export default API;
