import jwt from 'jsonwebtoken';
import { Admin } from '../models/index.js';

// Lets route code write: throw httpError(404, 'Not found')
export const httpError = (status, message) => Object.assign(new Error(message), { status });

// Requires "Authorization: Bearer <token>" from the dashboard login.
export const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw httpError(401, 'Please log in first');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, 'Session expired, please log in again');
  }

  const admin = await Admin.findById(payload.id).select('-password');
  if (!admin) throw httpError(401, 'Account no longer exists');
  req.admin = admin;
  next();
};

// Simple in-memory limiter: at most `max` requests per `windowMs` from one IP.
// Used on the login and the public contact form to slow down abuse.
export const rateLimit = ({ max, windowMs, message }) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
    if (recent.length >= max) throw httpError(429, message);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear(); // keep memory bounded
    next();
  };
};

export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Express 5 sends errors thrown inside async handlers here.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'That image is too large. Please use a smaller one.';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message });
};
