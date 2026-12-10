# uniBridge

**uniBridge** is a full-stack university placement and career management platform connecting **Students**, **Training and Placement Officers (TPOs)**, and **Recruiters** in a unified workspace backed by **PostgreSQL** and **Gemini AI**.

---

## Key Features

- **Role-Based Portals**:
  - **Student Portal**: Resume upload (`PDF`, `DOCX`, `TXT`) and AI skill extraction, skill-gap diagnostics with Recharts visualizations, job discovery, one-click applications, and application status tracking.
  - **TPO Portal**: Placement statistics overview, campus drive scheduling, corporate MoU registry, student roster management, and AI curriculum-industry alignment.
  - **Recruiter Portal**: Job posting creation and management, candidate pipeline filtering, AI match score review, interview scheduling, and offer extension.
- **Authentication & Security**: Salted password hashing, HMAC-signed bearer tokens, role-based access control (`student`, `tpo`, `recruiter`, `admin`), and quick demo access via `/api/auth/demo`.
- **PostgreSQL Persistence**: Built with `pg` connection pooling, parameterized queries, transactional application handling, and automatic schema/seed initialization.
- **Responsive UI**: Light and Dark mode with circular reveal theme transition, desktop icon-rail navigation, and mobile drawer support.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Recharts, Lucide React
- **Backend**: Node.js (ESM), Express 4, Multer, `pdf-parse`, `mammoth`
- **Database**: PostgreSQL (`pg`)
- **AI**: Google Gemini (`@google/genai`, `gemini-2.5-flash`) with deterministic fallback heuristics

---

## Project Structure

```text
uniBridge/
├── api/                  # Vercel serverless entry point
├── backend/              # Express server, PostgreSQL service, Gemini AI, file upload
│   ├── config.js
│   ├── db.js
│   ├── gemini.js
│   ├── server.js
│   ├── upload.js
│   └── data/             # Seed data for initial setup
├── frontend/             # React + Vite application
│   ├── public/
│   ├── src/
│   └── vite.config.js
├── .env.example          # Environment variable template
├── package.json
└── vercel.json
```

---

## Local Setup

1. **Clone the repository and install dependencies**:
   ```bash
   git clone <your-repo-url>
   cd uniBridge
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=3000
   DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"
   GEMINI_API_KEY="your_gemini_api_key"
   AUTH_SECRET="your_strong_random_secret"
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build and run for production**:
   ```bash
   npm run build
   npm start
   ```

---

## Deployment

- **Backend (Render)**:
  - Build Command: `npm install && npm run build`
  - Start Command: `npm run start`
  - Set `NODE_ENV=production`, `DATABASE_URL`, `AUTH_SECRET`, and `GEMINI_API_KEY`.
- **Frontend (Vercel)**:
  - Build Command: `npm run build`
  - Output Directory: `frontend/dist`
  - Set `VITE_API_URL` to your deployed backend URL (or set backend env vars on Vercel to use the built-in `/api` serverless function).

---

## License

This project is developed for academic and institutional placement management.
