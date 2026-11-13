# CareerPath AI — AI Career Roadmap & Smart Assessment Platform

**CareerPath AI** is an AI-powered career development, structured roadmap learning, and examination platform inspired by:
1. **Roadmap.sh** — Career roadmaps, stage milestones, prerequisite tracking, and curated learning guides.
2. **CodeTantra** — Structured coding assessments, dual-pane Monaco editor, multi-language sandbox, and instant test case verification.
3. **Modern LMS Platforms** — Daily targeted challenges, streak retention tracking, and student performance metrics.
4. **AI Assessment Systems** — Deterministic rubric scoring with modular Google Gemini AI diagnostic feedback.

---

## 🌟 Key Features

- **12 Industry Career Tracks**: Full Stack Developer, AI/ML Engineer, DevOps Engineer, Cloud Engineer, Cybersecurity, Python Developer, Java Developer, Data Scientist, Data Analyst, Frontend, Backend, Software Engineer.
- **Interactive Roadmap Visualizer**: Visual stage-by-stage node hierarchy with completed, in-progress, and locked statuses. Directly syncs with MongoDB.
- **Daily Coding & Learning Streaks**: Daily challenges with streak tracking flame counter and past submission history.
- **CodeTantra-Style Examination Room**:
  - Live timer with server-side maximum expiration security.
  - Split-pane interface with Monaco Editor (Python, JavaScript, etc.).
  - Isolated subprocess sandbox execution against visible and hidden test cases.
  - Left question navigation palette with color coding (Answered, Visited, Marked for Review, Not Visited).
- **Proctoring Telemetry Shield**: Camera continuity check, audio anomaly detection, and tab-switch counter recorded for faculty review.
- **AI Diagnostic Report**: Skill proficiency breakdown (out of 100), strengths, gap analysis, and tailored roadmap node recommendations.
- **Admin Management Console**: Searchable student directory, exam results audit, proctoring flag queue, and assessment authoring tool.
- **Local MongoDB Persistence**: 14 collections managed via Mongoose ODM.

---

## 💻 Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Monaco Editor (`@monaco-editor/react`), Lucide React, Framer Motion.
- **Backend**: Node.js, Express, TypeScript, Mongoose ODM, JWT, bcryptjs, Helmet, CORS.
- **Database**: Local MongoDB Community Server (`mongodb://127.0.0.1:27017/careerpath_ai`).
- **AI Engine**: Modular AI Provider interface with Google Gemini API support + deterministic rubric fallback engine.

---

## 🚀 Quick Start Guide (Windows)

### 1. Verify Prerequisites
- **Node.js**: v18+ (tested on v24.12.0)
- **MongoDB**: Community Server installed and running locally on port `27017`.
  ```powershell
  # Check MongoDB service status
  Get-Service -Name "*mongo*"
  ```

### 2. Configure Environment Variables
- In `/server/.env`:
  ```env
  PORT=5000
  MONGODB_URI=mongodb://127.0.0.1:27017/careerpath_ai
  JWT_SECRET=super_secret_careerpath_ai_key_2026_jwt_token
  JWT_EXPIRES_IN=7d
  GEMINI_API_KEY=your_optional_gemini_api_key_here
  CLIENT_URL=http://localhost:5173
  NODE_ENV=development
  ```

### 3. Seed the Database
Seed the database with curricula, demo questions, exams, and accounts:
```powershell
cd server
npm run seed
```

### 4. Start the Application
Open two terminal windows:

**Terminal 1 (Backend Server):**
```powershell
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```powershell
cd client
npm run dev
# Client runs on http://localhost:5173
```

Access the application in your browser at: **`http://localhost:5173`**

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Student** | `student@careerpath.ai` | `student123` |
| **Admin** | `admin@careerpath.ai` | `admin123` |

*(Quick-fill demo buttons are also provided directly on the Login page!)*

---

## 🧭 Viewing in MongoDB Compass

1. Open **MongoDB Compass**.
2. Connect to URI: `mongodb://127.0.0.1:27017`.
3. Select database: **`careerpath_ai`**.
4. You will see all 14 active collections:
   `users`, `studentProfiles`, `careerRoadmaps`, `roadmapProgress`, `assignments`, `assignmentSubmissions`, `examinations`, `questions`, `examAttempts`, `examResults`, `aiEvaluations`, `proctoringEvents`, `learningStreaks`, `notifications`.

---

## 📜 Educational License & Attribution Notice
Learning curricula structures are inspired by the open community guidelines of [Roadmap.sh](https://roadmap.sh). This platform is engineered for academic evaluation, self-paced mastery, and career readiness.
