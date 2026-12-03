import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Admin, Profile, Project, Skill, Experience, Education, Certification, Message } from '../models/index.js';
import { httpError, protect, rateLimit } from '../middleware/index.js';

const router = express.Router();

// Only the listed fields can be written, whatever the request body contains.
const pick = (body, fields) => Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// ---------- Auth ----------
const loginLimiter = rateLimit({ max: 10, windowMs: 15 * 60 * 1000, message: 'Too many login attempts. Try again in a few minutes.' });

router.post('/auth/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');

  const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
  const ok = admin && (await bcrypt.compare(String(password), admin.password));
  if (!ok) throw httpError(401, 'Invalid email or password');

  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, email: admin.email });
});

router.get('/auth/me', protect, (req, res) => res.json({ email: req.admin.email }));

router.put('/auth/password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (String(newPassword || '').length < 8) throw httpError(400, 'New password must be at least 8 characters');
  const admin = await Admin.findById(req.admin._id);
  if (!(await bcrypt.compare(String(currentPassword || ''), admin.password))) throw httpError(401, 'Current password is incorrect');
  admin.password = await bcrypt.hash(String(newPassword), 10);
  await admin.save();
  res.json({ message: 'Password changed' });
});

// ---------- Everything the public site needs, in one request ----------
const sorted = (Model) => Model.find().sort({ order: 1, createdAt: 1 });

router.get('/portfolio', async (req, res) => {
  const [profile, projects, skills, experience, education, certifications] = await Promise.all([
    Profile.getSingleton(),
    sorted(Project),
    sorted(Skill),
    sorted(Experience),
    sorted(Education),
    sorted(Certification),
  ]);
  res.json({ profile, projects, skills, experience, education, certifications });
});

// ---------- Profile ----------
const PROFILE_FIELDS = ['name', 'title', 'roles', 'tagline', 'about', 'location', 'availability', 'email', 'github', 'linkedin', 'resumeUrl', 'photo', 'accent', 'stats'];

router.put('/profile', protect, async (req, res) => {
  const profile = await Profile.getSingleton();
  Object.assign(profile, pick(req.body, PROFILE_FIELDS));
  await profile.save();
  res.json(profile);
});

// ---------- Lists: projects, skills, experience, education, certifications ----------
// Reading is public, changing needs the dashboard login.
const collections = {
  projects: [Project, ['title', 'description', 'role', 'tech', 'image', 'github', 'live', 'featured', 'order']],
  skills: [Skill, ['name', 'group', 'order']],
  experience: [Experience, ['role', 'company', 'location', 'start', 'end', 'description', 'order']],
  education: [Education, ['degree', 'school', 'start', 'end', 'description', 'order']],
  certifications: [Certification, ['name', 'issuer', 'date', 'url', 'order']],
};

for (const [path, [Model, fields]] of Object.entries(collections)) {
  router.get(`/${path}`, async (req, res) => res.json(await sorted(Model)));

  router.post(`/${path}`, protect, async (req, res) => {
    res.status(201).json(await Model.create(pick(req.body, fields)));
  });

  router.put(`/${path}/:id`, protect, async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw httpError(404, 'Item not found');
    Object.assign(doc, pick(req.body, fields));
    await doc.save();
    res.json(doc);
  });

  router.delete(`/${path}/:id`, protect, async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) throw httpError(404, 'Item not found');
    res.json({ message: 'Deleted' });
  });
}

// ---------- Contact messages ----------
const contactLimiter = rateLimit({ max: 5, windowMs: 60 * 60 * 1000, message: 'Too many messages from this device. Please try again later.' });

router.post('/messages', contactLimiter, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const message = String(req.body.message || '').trim();

  if (!name || !email || !message) throw httpError(400, 'Name, email and message are required');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, 'Please enter a valid email address');
  if (message.length < 10) throw httpError(400, 'Message is too short');
  // "website" is a hidden field real visitors never fill in; bots usually do.
  if (req.body.website) return res.status(201).json({ message: 'Message sent' });

  await Message.create({ name, email, message });
  res.status(201).json({ message: 'Message sent' });
});

router.get('/messages', protect, async (req, res) => res.json(await Message.find().sort({ createdAt: -1 })));

router.put('/messages/:id/read', protect, async (req, res) => {
  const doc = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read !== false }, { returnDocument: 'after' });
  if (!doc) throw httpError(404, 'Message not found');
  res.json(doc);
});

router.delete('/messages/:id', protect, async (req, res) => {
  const doc = await Message.findByIdAndDelete(req.params.id);
  if (!doc) throw httpError(404, 'Message not found');
  res.json({ message: 'Deleted' });
});

export default router;
