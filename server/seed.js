// Creates the dashboard login and fills the portfolio with the starting content
// from content.json.
//   npm run seed         -> adds content only if the portfolio is still empty
//   npm run seed:fresh   -> replaces all content with content.json (messages are kept)
import fs from 'node:fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Admin, Profile, Project, Skill, Experience, Education, Certification } from './models/index.js';

dotenv.config();

const content = JSON.parse(fs.readFileSync(new URL('./content.json', import.meta.url), 'utf8'));

const lists = [
  [Project, content.projects],
  [Skill, content.skills],
  [Experience, content.experience],
  [Education, content.education],
  [Certification, content.certifications],
];

const run = async () => {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is missing in .env');
  await mongoose.connect(process.env.MONGO_URL);
  console.log('MongoDB connected');

  // 1. Dashboard login
  const email = String(process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set in .env - no dashboard login created');
  } else if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters');
  } else if (await Admin.exists({ email })) {
    console.log(`Dashboard login already exists: ${email}`);
  } else {
    await Admin.create({ email, password: await bcrypt.hash(password, 10) });
    console.log(`Dashboard login created: ${email}`);
  }

  // 2. Content
  const fresh = process.argv.includes('--fresh');
  if (fresh) {
    await Promise.all([Profile.deleteMany(), ...lists.map(([Model]) => Model.deleteMany())]);
    console.log('Old content deleted');
  }

  if (await Profile.exists({})) {
    console.log('Content already exists - nothing added (use "npm run seed:fresh" to reset it)');
  } else {
    await Profile.create(content.profile);
    for (const [Model, items] of lists) await Model.insertMany(items);
    console.log('Starting content added');
  }

  await mongoose.disconnect();
  console.log('Done');
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
