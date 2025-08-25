## Arcalyze – AI Creation Suite 

Arcalyze is a full‑stack AI creation suite with authentication, content generation, and media tooling. Users can generate articles and blog titles with Gemini, create and edit images with ClipDrop + Cloudinary, review resumes from PDFs, and share/like creations in a community feed. Auth, plans, and free‑tier usage are managed via Clerk. Data is stored in Neon (Postgres over serverless driver).

Live demo: [arcalyze.vercel.app](https://arcalyze.vercel.app/)

### Features
- Article writer with adjustable length
- Blog title generator
- Image generation (premium)
- Image background removal (premium)
- Object removal from images (premium)
- Resume review from uploaded PDF (premium)
- Community feed: publish images, like/unlike
- Auth, plan checks, and free‑tier limits via Clerk user metadata

### Tech Stack
- Client: React 19, Vite, React Router, Tailwind CSS, Clerk React, Axios, React Hot Toast, React Markdown
- Server: Express 5, Clerk Express, Neon serverless Postgres, Cloudinary, Multer, Axios, pdf-parse
- AI/Media: Gemini via OpenAI-compatible API, ClipDrop (text‑to‑image), Cloudinary transformations
- Deployment: Vercel (client and server)

### Monorepo Layout
```
Arcalyze-Full-Stack/
  client/        # React app (Vite)
  server/        # Express API (Node ESM)
```

---

## Getting Started (Local)

### Prerequisites
- Node.js 18+
- Accounts/keys: Clerk, Neon (Postgres), Cloudinary, ClipDrop, Gemini API (OpenAI-compatible endpoint)

### 1) Clone and install
```bash
git clone <this-repo>
cd Arcalyze-Full-Stack

# client
cd client && npm install && cd ..

# server
cd server && npm install && cd ..
```

### 2) Environment variables

Create the following env files.

Client `client/.env`:
```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_BASE_URL=http://localhost:3000
```

Server `server/.env`:
```bash
PORT=3000

# Clerk (server-side)
CLERK_SECRET_KEY=sk_test_...

# Database (Neon Postgres)
DATABASE_URL=postgres://<user>:<password>@<host>/<db>?sslmode=require

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# ClipDrop
CLIPDROP_API_KEY=...

# Gemini via OpenAI-compatible API (Google Generative Language)
GEMINI_API_KEY=...
```

Notes:
- The client sets `axios.defaults.baseURL` from `VITE_BASE_URL`.
- Clerk middleware protects all API routes. The client passes `Authorization: Bearer <token>` from Clerk where required.

### 3) Run locally
In two terminals:
```bash
# Terminal 1 – API
cd server
npm start

# Terminal 2 – Client
cd client
npm run dev
```

Open the app at the dev server URL printed by Vite. Sign in with Clerk to access `/ai/*` tools.

---

## Client

Scripts (in `client/package.json`):
- `npm run dev`: start Vite dev server
- `npm run build`: production build
- `npm run preview`: preview built app
- `npm run lint`: run ESLint

Routing (in `client/src/App.jsx`):
- `/` home (marketing: `Navbar`, `Hero`, `AiTools`, `Plan`, etc.)
- `/ai` protected layout (Clerk `SignIn` gate in `Layout.jsx`)
  - `/ai` dashboard
  - `/ai/write-article`
  - `/ai/blog-titles`
  - `/ai/generate-images` (premium)
  - `/ai/remove-background` (premium)
  - `/ai/remove-object` (premium)
  - `/ai/review-resume` (premium)
  - `/ai/community`

Auth provider (in `client/src/main.jsx`):
- `ClerkProvider` with `VITE_CLERK_PUBLISHABLE_KEY`
- `BrowserRouter`

Axios base URL (per page components):
- `axios.defaults.baseURL = import.meta.env.VITE_BASE_URL`

Vercel client routing (in `client/vercel.json`):
- Rewrite all paths to `/` for SPA routing

---

## Server (API)

Scripts (in `server/package.json`):
- `npm start`: run `node server.js`
- `npm run server`: run with `nodemon`

Server entry (`server/server.js`):
- Middleware: `cors`, `express.json`, `clerkMiddleware`
- Health: `GET /` → "Server is Live!"
- All API routes require `requireAuth()`
- Routers: `/api/ai`, `/api/user`

Auth/plan middleware (`server/middlewares/auth.js`):
- Reads `req.auth()` from Clerk
- Checks `has({ plan: 'premium' })`
- Stores `req.plan` as `premium` or `free`
- Tracks free tier usage via `user.privateMetadata.free_usage` (10 free uses for non‑premium on text tools)

Cloudinary (`server/configs/cloudinary.js`):
- Requires `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

Database (`server/configs/db.js`):
- Neon serverless driver via `DATABASE_URL`

Uploads (`server/configs/multer.js`):
- Disk storage, single‑file fields per route

### API Endpoints
All endpoints are protected (Clerk) and expect `Authorization: Bearer <token>` except initial `GET /`.

Base URL: `${VITE_BASE_URL}` (client) → points to server origin.

- POST `/api/ai/generate-article`
  - Body: `{ prompt: string, length: number }`
  - Premium: free up to 10 uses for non‑premium
  - Response: `{ success, content }` (content is Markdown/text)

- POST `/api/ai/generate-blog-title`
  - Body: `{ prompt: string }`
  - Premium: free up to 10 uses for non‑premium
  - Response: `{ success, content }`

- POST `/api/ai/generate-image` (premium only)
  - Body: `{ prompt: string, publish?: boolean }`
  - Uses ClipDrop for image generation, uploads to Cloudinary
  - Response: `{ success, content }` where `content` is Cloudinary URL

- POST `/api/ai/remove-image-background` (premium only)
  - Form‑Data: `image` (file)
  - Cloudinary background removal transformation
  - Response: `{ success, content }` (Cloudinary URL)

- POST `/api/ai/remove-image-object` (premium only)
  - Form‑Data: `image` (file), Body: `{ object: string }`
  - Cloudinary gen_remove transformation
  - Response: `{ success, content }` (transformed image URL)

- POST `/api/ai/resume-review` (premium only)
  - Form‑Data: `resume` (pdf, ≤ 5MB)
  - Extracts text via `pdf-parse`, reviews with Gemini
  - Response: `{ success, content }`

- GET `/api/user/get-user-creations`
  - Response: `{ success, creations }` (current user)

- GET `/api/user/get-published-creations`
  - Response: `{ success, creations }` (published)

- POST `/api/user/toggle-like-creation`
  - Body: `{ id: string | number }` (creation id)
  - Response: `{ success, message }` (liked/unliked)

Data persistence:
- Insertions recorded in `creations` table with columns like `(id, user_id, prompt, content, type, publish, likes, created_at)`

---

## Deployment (Vercel)

Client (`client/vercel.json`): SPA rewrite to support React Router.

Server (`server/vercel.json`):
- Uses `@vercel/node` builder for `server.js`
- Routes all requests to `server.js`

Steps:
1) Create two Vercel projects (client and server) or a monorepo configuration.
2) Set environment variables in Vercel for each project (see env sections above).
3) For the client, set `VITE_BASE_URL` to your deployed server URL.
4) For Clerk, configure Allowed Origins/Redirects for both client and server URLs.

Live demo reference: [arcalyze.vercel.app](https://arcalyze.vercel.app/)

---

## Notes & Limitations
- Premium‑only features are gated server‑side; clients must pass a valid Clerk session token.
- Free tier text tools are limited to 10 uses per non‑premium user (tracked in Clerk user private metadata).
- Resume uploads are limited to ≤ 5MB.

