# Armish Noor - Portfolio

My personal portfolio: a full-stack site with a 3D animated front page and a private dashboard where I edit everything (profile, photo, projects, skills, experience, certificates) and read messages from the contact form.

<!-- Add a screenshot or a short GIF of the home page here -->
<!-- ![Home page](docs/home.png) -->

## Features

**Site**
- 3D hero: a rotating particle globe drawn on canvas with hand-written 3D projection (no 3D library), which follows the mouse
- Cards that tilt in 3D, scroll-in animations, a typing effect and a moving skills strip
- Sections for about, skills, projects, experience, education, certificates and contact
- Contact form that saves messages to the database, with validation, a spam trap and a rate limit
- Works on phones, supports keyboard navigation and respects the "reduce motion" setting
- Still shows the built-in content if the API is slow or offline

**Dashboard** (`/admin`)
- Edit the profile text, links, rotating hero words and the accent colour
- Upload a photo or project screenshots (images are resized in the browser before saving)
- Add, edit, reorder and delete projects, skills, experience, education and certificates
- Inbox for contact messages: mark as read, reply by email, delete
- Change the dashboard password

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Canvas 2D, CSS 3D transforms |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt |
| Database | MongoDB |

## Project structure

```
client/                      React app
  src/pages/Home.jsx         The public site
  src/pages/admin/           Dashboard pages
  src/components/Hero3D.jsx  3D particle globe
  src/components/Tilt.jsx    3D tilt card
  src/data/fallback.json     Content shown if the API cannot be reached
server/                      Express API
  models/                    Mongoose models
  routes/                    API routes
  middleware/                Login check, rate limit, error handling
  content.json               Starting content used by the seed
  seed.js                    Creates the dashboard login and starting content
```

## Run it locally

You need Node.js 20+ and MongoDB (local or MongoDB Atlas).

```bash
# 1. Install dependencies
npm run install:all

# 2. Create the backend settings file, then open it and fill it in
cp server/.env.example server/.env

# 3. Create the dashboard login and the starting content
npm run seed

# 4. Start the backend and the frontend in two terminals
npm run dev:server
npm run dev:client
```

- Site: http://localhost:5173
- Dashboard: http://localhost:5173/admin (log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`)
- API: http://localhost:5001/api

### Settings (`server/.env`)

| Name | What it is |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign the dashboard login token (required) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Dashboard login created by `npm run seed` (password 8+ characters) |
| `CLIENT_URL` | Frontend URL allowed by CORS (needed when deployed) |

When deploying the frontend, set `VITE_API_URL` to the backend URL ending in `/api`.

## How a few things work

- **3D without a library.** Each point of the globe is rotated with sine and cosine, then scaled by its distance from the camera (perspective projection) before being drawn on a 2D canvas.
- **Only the dashboard can change content.** Reading is public; every create, update and delete route checks a signed JWT.
- **The contact form is protected.** Input is validated on the server, a hidden field catches simple bots, and each visitor can send only a few messages per hour.


Built by Armish Noor, MERN Stack Developer.
