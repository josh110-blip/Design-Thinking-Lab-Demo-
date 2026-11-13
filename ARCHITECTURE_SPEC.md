# CareerPath AI — Master System Architecture & Technical Specification

## Project Overview
**CareerPath AI** is an AI-powered career development, structured roadmap learning, and examination platform inspired by Roadmap.sh, CodeTantra, and modern LMS platforms. It provides structured career learning paths, daily assignments with streak tracking, proctored examinations (MCQ & isolated coding sandbox), and deterministic rubric-guided AI evaluation.

---

## A. Complete System Architecture

```mermaid
graph TB
    subgraph Client ["Client Layer (React + Vite + TypeScript + Tailwind CSS)"]
        UI_Public["Public Landing & Auth Pages"]
        UI_Dash["Student Dashboard & Profile"]
        UI_Roadmap["Roadmap Visualizer (Roadmap.sh-style)"]
        UI_Daily["Daily Assignment Portal & Streak"]
        UI_Exam["CodeTantra-Style Exam Hub<br/>(Monaco Editor + MCQ Nav)"]
        UI_Proctor["Proctoring Monitor (Camera + Audio)"]
        UI_Admin["Admin Analytics & Review Console"]
    end

    subgraph Gateway ["API & Middleware Layer (Express + TypeScript)"]
        Auth_MW["JWT Auth & Role-Based Guard (RBAC)"]
        Rate_Limiter["Rate Limiting & Security (Helmet + CORS)"]
        Timer_Val["Server-Side Time Verification"]
        Input_Val["Zod / Express-Validator Sanitizers"]
    end

    subgraph Services ["Backend Core Services"]
        Auth_Service["Auth & Session Manager"]
        Roadmap_Service["Roadmap & Progress Tracker"]
        Assignment_Service["Daily Assignment & Streak Engine"]
        Exam_Service["Examination & State Manager"]
        Sandbox_Service["Code Sandbox Execution Engine"]
        Proctor_Service["Proctoring Event Logger & Analyzer"]
        Admin_Service["Admin Oversight & Content Management"]
    end

    subgraph AI_Engine ["Modular AI Evaluation Subsystem"]
        AI_Router["AI Provider Router & Interface"]
        Gemini_Adapter["Gemini / Free-Tier Provider Adapter"]
        Fallback_Engine["Deterministic Rubric & Rule-Based Fallback"]
    end

    subgraph Data_Layer ["Data Persistence Layer (MongoDB 127.0.0.1:27017)"]
        Mongoose_ODM["Mongoose ODM Models (14 Collections)"]
        MongoDB_Instance[("MongoDB Community: careerpath_ai")]
    end

    %% Connections
    UI_Public & UI_Dash & UI_Roadmap & UI_Daily & UI_Exam & UI_Proctor & UI_Admin --> Auth_MW
    Auth_MW --> Rate_Limiter --> Timer_Val --> Input_Val
    Input_Val --> Services
    Services --> AI_Router
    AI_Router --> Gemini_Adapter
    AI_Router --> Fallback_Engine
    Services --> Mongoose_ODM --> MongoDB_Instance
```

### Communication Flow
1. **Client to Server**: Strict RESTful JSON API using Axios with Bearer JWT tokens in HTTP Authorization headers.
2. **Proctoring Telemetry**: Client-side media analysis (via HTML5 Canvas and Web Audio API) generates timestamped anomaly flags (e.g. `face_absent`, `multiple_faces`, `audio_spike`), dispatched asynchronously to `/api/proctoring/event` without blocking exam interactions.
3. **Code Execution**: Client sends code string, language, and custom/test inputs to `/api/exams/execute-code`. Backend passes code to an isolated sandbox process with strict resource limits (timeout: 5000ms, memory limits).
4. **AI Evaluation**: Exam submissions trigger the Modular AI engine. If Gemini API is available and configured via `GEMINI_API_KEY`, it processes answers with structured JSON schemas. If offline, unconfigured, or rate-limited, it automatically falls back to deterministic rule-based rubrics and test case verification.

---

## B. Module Dependency Diagram

```mermaid
graph LR
    Auth["1. Auth & User Management"] --> Profiles["2. Student Profiles"]
    Profiles --> CareerSelection["3. Career Goal Selection"]
    CareerSelection --> Roadmaps["4. Career Roadmap Engine"]
    Roadmaps --> RoadmapProgress["5. Progress Tracking"]
    RoadmapProgress --> DailyAssignments["6. Daily Assignments"]
    DailyAssignments --> Streaks["7. Learning Streak Engine"]
    CareerSelection --> Examinations["8. Examination Engine"]
    Examinations --> MonacoEditor["9. Code Sandbox & MCQ Runner"]
    MonacoEditor --> Proctoring["10. Camera/Mic Proctoring"]
    MonacoEditor & DailyAssignments --> AIEvaluation["11. AI Evaluation Service"]
    AIEvaluation --> Results["12. Results & Performance Reports"]
    Results & Streaks --> Dashboard["13. Student Dashboard"]
    AllModules["All Data Collections"] --> AdminPortal["14. Admin Review & Management"]
```

---

## C. UI Wireframes for All 15 Major Pages

### 1. Landing Page (`/`)
- **Header**: Logo (CareerPath AI), Nav Links (Features, Career Tracks, Roadmaps, About), Actions ("Login", "Get Started" [Purple Button]).
- **Hero Section**: Headline ("Master Your Tech Career with AI Roadmaps & Smart Assessments"), subheadline, CTAs ("Start Free Journey", "Explore Roadmaps"), interactive live metric counters (Active Students, Roadmaps, Exams Completed).
- **Roadmap Preview**: Visual node preview of Full Stack, AI/ML, and DevOps pathways.
- **Examination Preview**: CodeTantra-style split interface preview (Code Editor + Test Cases).
- **Daily Assignments & Streaks**: Preview card showing daily challenges and flame streak counter.
- **Value Props & Features**: 4-column cards with purple hover glow (Personalized Roadmaps, Code Sandbox, Proctoring Shield, AI Diagnostic Feedback).
- **How It Works**: 4-step timeline (Select Career -> Follow Pathway -> Daily Tasks -> Proctored Exams).
- **Footer**: Brand links, license attribution (referencing Roadmap.sh open curricula guidelines), privacy policy, terms.

### 2. Student Signup (`/signup`)
- **Container**: Centered glassmorphic card with gradient purple border.
- **Fields**: Full Name, Email Address, Password (strength meter), Confirm Password, College Name, Department, Year of Study (1st, 2nd, 3rd, 4th, Postgrad), Student Registration Number.
- **Actions**: "Create Account" button with loader, "Already have an account? Sign in".

### 3. Student Login (`/login`)
- **Container**: Split card layout (Left: Platform highlights; Right: Login form).
- **Fields**: Email Address, Password, "Remember Me" checkbox, "Forgot Password" link.
- **Actions**: "Sign In" button, demo quick-fill credentials button (Student Demo / Admin Demo), Link to Signup.

### 4. Student Dashboard (`/dashboard`)
- **Top Bar**: Welcome greeting with user avatar, current career track badge, streak flame counter (`5 Days 🔥`).
- **Metric Row**: 4 KPI widgets (Roadmap Completion %, Daily Assignment Status, Average Exam Score, Total Tests Taken).
- **Main Grid (2/3)**:
  - Current Roadmap Step (Active module, next milestones, "Continue Learning" CTA).
  - Learning Analytics Chart (Radar chart or bar chart of skill proficiencies).
  - Recent Submissions & Evaluation Feedback list.
- **Sidebar (1/3)**:
  - Today's Daily Assignment card with countdown deadline and "Start Assignment" button.
  - Upcoming Proctored Exams list with duration and start buttons.
  - AI Learning Recommendations tailored to weak spots.

### 5. Career Selection & Onboarding (`/onboarding`)
- **Step 1**: Target Career Tracks grid (12 options: Frontend, Backend, Full Stack, Java, Python, AI/ML, Data Science, Data Analyst, DevOps, Cybersecurity, Cloud, Software Engineer) with difficulty tags and market demand indicators.
- **Step 2**: Technical background survey (Known languages, Current skill level: Beginner/Intermediate/Advanced, Daily study time availability: 1-2h, 2-4h, 4+h).
- **Step 3**: Short-term goals (Placement prep, Skill upgrading, Internship).
- **Confirmation**: "Generate My Custom Learning Path" button.

### 6. Career Roadmap (`/roadmap`)
- **Header**: Career Title, Overall Completion Bar, Stage Filters (All, Completed, In-Progress, Locked).
- **Roadmap Canvas**: Tree/Node hierarchy with visual connecting lines, prerequisite badges, status indicators (Green: Completed, Purple: In-Progress, Gray: Locked).
- **Topic Drawer (Slide-over)**: Opens on topic click:
  - Topic Title & Complexity level.
  - Comprehensive guide & curated learning resources (Documentation, Tutorials, Video guides).
  - Mark as Complete toggle (syncs with database).
  - Direct link to "Practice Assignment for this Topic".

### 7. Daily Assignment Portal (`/assignments`)
- **Top Row**: Date picker, Current Streak badge, Today's Completion status banner.
- **Assignment Details**: Title, Difficulty, Estimated Duration (e.g. 25 mins), Topic association.
- **Interactive Workspace**:
  - For MCQ: Question prompt with 4 options, instant explanation after submission.
  - For Coding: Code prompt, starter code, run test cases button, submit answer.
  - For Technical Theory: Markdown rich text editor with word count guide.
- **History Tab**: Previous submissions table with scores, dates, and AI feedback review modal.

### 8. Examination Instructions (`/exams/:id/instructions`)
- **Header**: Exam Title, Duration (e.g. 60 Minutes), Total Marks, Negative Marking Policy.
- **Instructions List**: Clean checklist of rules (Navigation rules, Sandbox rules, Tab-switching warnings, Auto-submit on timer expiry).
- **System Requirements**: Browser verification badge, JavaScript verification.
- **Action**: "Proceed to Hardware Readiness Check" button.

### 9. Hardware Permission Screen (`/exams/:id/proctoring-check`)
- **Left Column**: Live Webcam preview container, face detection visual boundary box, microphone audio level visualizer meter.
- **Right Column**: Step-by-step checklist:
  - [x] Camera access granted & face centered
  - [x] Microphone access granted & ambient noise calibrated
  - [x] Explicit Proctoring Consent & Privacy Policy acknowledgement
- **Action**: "Start Examination" (Disabled until all hardware checks pass).

### 10. MCQ Examination (`/exams/:id/attempt`)
- **Top Bar**: Exam Title, Section Switcher, Countdown Timer with warning alerts (amber < 10m, red < 2m), Student ID, "Finish Exam" button.
- **Left Panel (Navigation Palette)**: Grid of question number buttons with color coding:
  - Gray: Not visited
  - Red: Visited but unanswered
  - Green: Answered
  - Purple: Marked for Review
  - Purple with Dot: Answered & Marked for Review
- **Center Workspace**:
  - Question Number, Marks weightage, Negative marking indicator.
  - Question text & formatting/code snippets.
  - 4 radio button answer options.
  - Bottom controls: "Clear Response", "Mark for Review", "Previous", "Save & Next".
- **Floating Proctoring Pill**: Small minimizable webcam preview showing live status ("Proctoring Active").

### 11. Coding Examination (`/exams/:id/coding`)
- **Top Bar**: Problem Title, Language Selector (Java, Python, C, C++), Timer, Run Code & Submit buttons.
- **Split Layout (CodeTantra Style)**:
  - **Left Pane**: Problem description, constraints, sample input/output, explanation.
  - **Right Top Pane**: Monaco Code Editor with syntax highlighting, line numbers, autocomplete, and reset starter code button.
  - **Right Bottom Pane (Console & Tests)**: Tabbed output area:
    - Tab 1: Test Cases (Test 1 [Passed], Test 2 [Passed], Hidden Test 3 [Locked until grading]).
    - Tab 2: Custom Input & Compiler Output / Error traces.

### 12. Exam Result Page (`/exams/results/:attemptId`)
- **Hero Card**: Congratulations / Score Summary Banner, Final Grade, Percentage, Pass/Fail status.
- **Score Breakdown**: MCQ Score, Coding Score, Theory Score, Time Spent.
- **Question Review Matrix**: Tabular overview of every question, student's answer, correct answer, and points awarded.
- **Action Buttons**: "View AI Performance Diagnostic", "Return to Dashboard", "Retake Practice Test".

### 13. AI Performance Report (`/exams/results/:attemptId/diagnostic`)
- **Executive Summary**: Comprehensive AI analysis of performance.
- **Skill Breakdown**: Radar chart of competencies (Data Structures, Syntax, Algorithmic Efficiency, Debugging).
- **Identified Strengths**: Bulleted analysis of what the student mastered.
- **Identified Weaknesses & Growth Areas**: Specific topics requiring revision.
- **Actionable Roadmap Recommendations**: Dynamic links to specific roadmap nodes to restudy based on missed questions.

### 14. Student Profile (`/profile`)
- **Profile Header**: Avatar, Name, Email, Student Reg No, College, Year, Joined Date.
- **Career Settings**: Active career goal, change career goal option, daily study target.
- **Academic Progress**: Total learning hours, assignments completed, exams cleared, current streak.
- **Certificates / Milestones**: Unlocked roadmap milestone badges.

### 15. Admin Dashboard (`/admin`)
- **Overview Stats**: Total Students, Active Exams, Submissions Today, Proctoring Flags to Review.
- **Student Management Table**: Searchable, filterable list of students with progress %, career goal, and profile view.
- **Exam Management**: Create new exam, add MCQ/Coding questions, configure timers and test cases.
- **Proctoring Flag Queue**: List of flagged student attempts (e.g. multiple faces, audio anomalies) with timestamp logs for manual review.
- **Assignment Scheduler**: Manage daily assignments and question banks.

---

## D. MongoDB Database Schema (14 Collections)

### 1. `users`
```typescript
{
  _id: ObjectId,
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
  collegeName: { type: String, required: true },
  department: { type: String, required: true },
  yearOfStudy: { type: String, required: true },
  studentRegNo: { type: String, required: true, index: true },
  avatarUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### 2. `studentProfiles`
```typescript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'users', required: true, unique: true, index: true },
  careerGoal: { type: String, required: true, index: true },
  technicalInterests: [{ type: String }],
  knownLanguages: [{ type: String }],
  skillLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  dailyAvailabilityHours: { type: Number, default: 2 },
  shortTermObjective: { type: String },
  onboardingCompleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}
```

### 3. `careerRoadmaps`
```typescript
{
  _id: ObjectId,
  careerTrackId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  estimatedWeeks: { type: Number, default: 16 },
  stages: [{
    stageId: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    topics: [{
      topicId: { type: String, required: true },
      title: { type: String, required: true },
      description: { type: String },
      difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
      prerequisites: [{ type: String }],
      resources: [{
        title: { type: String },
        url: { type: String },
        type: { type: String, enum: ['doc', 'video', 'article', 'tutorial'] }
      }]
    }]
  }],
  createdAt: { type: Date, default: Date.now }
}
```

### 4. `roadmapProgress`
```typescript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  careerTrackId: { type: String, required: true, index: true },
  completedTopics: [{ type: String }],
  inProgressTopics: [{ type: String }],
  completionPercentage: { type: Number, default: 0 },
  lastActivityAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
// Compound unique index: { userId: 1, careerTrackId: 1 }
```

### 5. `assignments`
```typescript
{
  _id: ObjectId,
  careerTrackId: { type: String, required: true, index: true },
  relatedTopicId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'coding', 'theory', 'debugging'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  estimatedMinutes: { type: Number, default: 20 },
  totalMarks: { type: Number, default: 10 },
  content: {
    mcqOptions: [{ text: String, isCorrect: Boolean }],
    starterCode: { type: String },
    testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }],
    referenceAnswer: { type: String }
  },
  scheduledDate: { type: String, index: true }, // 'YYYY-MM-DD'
  createdAt: { type: Date, default: Date.now }
}
```

### 6. `assignmentSubmissions`
```typescript
{
  _id: ObjectId,
  assignmentId: { type: ObjectId, ref: 'assignments', required: true, index: true },
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  submissionContent: {
    selectedOption: { type: Number },
    submittedCode: { type: String },
    language: { type: String },
    textAnswer: { type: String }
  },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  feedback: { type: String },
  aiEvaluated: { type: Boolean, default: false },
  submittedAt: { type: Date, default: Date.now }
}
// Unique compound index: { assignmentId: 1, userId: 1 } to prevent duplicate spam
```

### 7. `examinations`
```typescript
{
  _id: ObjectId,
  title: { type: String, required: true },
  careerTrackId: { type: String, required: true, index: true },
  category: { type: String, enum: ['mcq', 'coding', 'comprehensive'], required: true },
  durationMinutes: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  passingMarks: { type: Number, required: true },
  negativeMarkingPerWrong: { type: Number, default: 0 },
  instructions: [{ type: String }],
  proctoringConfig: {
    cameraRequired: { type: Boolean, default: true },
    microphoneRequired: { type: Boolean, default: true },
    tabSwitchLimit: { type: Number, default: 3 }
  },
  questionIds: [{ type: ObjectId, ref: 'questions' }],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}
```

### 8. `questions`
```typescript
{
  _id: ObjectId,
  type: { type: String, enum: ['mcq', 'coding', 'theory'], required: true },
  category: { type: String, required: true },
  title: { type: String, required: true },
  problemStatement: { type: String, required: true },
  marks: { type: Number, default: 5 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  mcqData: {
    options: [{ id: Number, text: String }],
    correctOptionId: { type: Number, select: false } // Hidden by default from students
  },
  codingData: {
    supportedLanguages: [{ type: String }],
    starterCode: { type: Map, of: String },
    testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }]
  },
  theoryData: {
    referenceRubric: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
}
```

### 9. `examAttempts`
```typescript
{
  _id: ObjectId,
  examId: { type: ObjectId, ref: 'examinations', required: true, index: true },
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  maxAllowedEndTime: { type: Date, required: true }, // Server-side timer defense
  status: { type: String, enum: ['in-progress', 'submitted', 'timed-out', 'flagged'], default: 'in-progress' },
  answers: [{
    questionId: { type: ObjectId, ref: 'questions' },
    selectedOption: { type: Number },
    codeSolution: { type: String },
    language: { type: String },
    theoryAnswer: { type: String },
    isMarkedForReview: { type: Boolean, default: false }
  }],
  tabSwitchCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}
```

### 10. `examResults`
```typescript
{
  _id: ObjectId,
  attemptId: { type: ObjectId, ref: 'examAttempts', required: true, unique: true, index: true },
  examId: { type: ObjectId, ref: 'examinations', required: true },
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  totalScore: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  percentage: { type: Number, required: true },
  isPassed: { type: Boolean, required: true },
  questionBreakdown: [{
    questionId: { type: ObjectId, ref: 'questions' },
    marksAwarded: { type: Number },
    maxMarks: { type: Number },
    isCorrect: { type: Boolean },
    feedback: { type: String }
  }],
  proctoringSummary: {
    totalFlags: { type: Number, default: 0 },
    flagSummary: [{ eventType: String, count: Number }]
  },
  evaluatedAt: { type: Date, default: Date.now }
}
```

### 11. `aiEvaluations`
```typescript
{
  _id: ObjectId,
  resultId: { type: ObjectId, ref: 'examResults', required: true, unique: true, index: true },
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  executiveSummary: { type: String, required: true },
  skillProficiency: [{ skillName: String, scoreOutOf100: Number }],
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  suggestedActionItems: [{ type: String }],
  recommendedRoadmapTopics: [{ topicId: String, reason: String }],
  providerUsed: { type: String, enum: ['gemini', 'fallback-rubric'] },
  createdAt: { type: Date, default: Date.now }
}
```

### 12. `proctoringEvents`
```typescript
{
  _id: ObjectId,
  attemptId: { type: ObjectId, ref: 'examAttempts', required: true, index: true },
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  eventType: {
    type: String,
    enum: ['face_absent', 'multiple_faces', 'audio_spike', 'tab_switch', 'permission_lost', 'camera_disconnected'],
    required: true
  },
  confidence: { type: Number, default: 1.0 },
  timestamp: { type: Date, default: Date.now },
  metadata: { type: Map, of: String }
}
```

### 13. `learningStreaks`
```typescript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'users', required: true, unique: true, index: true },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: String }, // 'YYYY-MM-DD'
  activeDates: [{ type: String }], // Array of 'YYYY-MM-DD'
  updatedAt: { type: Date, default: Date.now }
}
```

### 14. `notifications`
```typescript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'users', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['assignment', 'exam', 'streak', 'system'], default: 'system' },
  isRead: { type: Boolean, default: false },
  linkUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
}
```

---

## E. Frontend and Backend Folder Structure

```
carrerRoadMAp/
├── client/                     # Frontend Application (React + Vite + TS + Tailwind)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── assets/             # Logos, graphics, icons
│       ├── components/
│       │   ├── common/         # Navbar, Footer, Modal, Button, Badge, Alert
│       │   ├── dashboard/      # StatCard, StreakWidget, ProgressChart, RecommendedList
│       │   ├── roadmap/        # RoadmapCanvas, TopicNode, TopicDrawer
│       │   ├── assignment/     # DailyCard, SubmissionBox, StreakCounter
│       │   ├── exam/           # Timer, QuestionPalette, CodeEditor, TestRunner
│       │   ├── proctoring/     # WebcamFeed, MicMeter, HardwareChecklist
│       │   └── admin/          # StudentTable, ExamForm, FlagReviewModal
│       ├── context/            # AuthContext, ExamContext, ToastContext
│       ├── hooks/              # useAuth, useTimer, useProctoring, useRoadmap
│       ├── pages/
│       │   ├── LandingPage.tsx
│       │   ├── LoginPage.tsx
│       │   ├── SignupPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── OnboardingPage.tsx
│       │   ├── RoadmapPage.tsx
│       │   ├── AssignmentsPage.tsx
│       │   ├── ExamInstructionsPage.tsx
│       │   ├── ExamProctoringCheckPage.tsx
│       │   ├── ExamAttemptPage.tsx
│       │   ├── ExamResultPage.tsx
│       │   ├── AiReportPage.tsx
│       │   ├── ProfilePage.tsx
│       │   └── AdminDashboardPage.tsx
│       ├── services/           # api.ts (Axios instance), authApi, examApi, roadmapApi
│       ├── types/              # TypeScript interfaces (User, Exam, Roadmap, etc.)
│       └── utils/              # formatters, validators, constants
│
├── server/                     # Backend API Server (Node + Express + TypeScript)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── .env
│   └── src/
│       ├── config/             # db.ts (Mongoose connection), env.ts
│       ├── controllers/        # auth, student, roadmap, assignment, exam, ai, admin
│       ├── middleware/         # authMiddleware, roleMiddleware, rateLimiter, validator
│       ├── models/             # 14 Mongoose Schema definitions
│       ├── routes/             # authRoutes, studentRoutes, roadmapRoutes, examRoutes, etc.
│       ├── services/
│       │   ├── ai/             # AI Provider interface, GeminiAdapter, RuleFallbackEngine
│       │   ├── sandbox/        # Isolated Code Execution engine (Python, Java, C, C++, JS)
│       │   ├── streak/         # Streak calculation & calendar tracking
│       │   └── proctoring/     # Proctoring flag analyzer
│       ├── utils/              # logger, apiResponse, tokenHelper
│       ├── validators/         # Request validation schemas
│       └── index.ts            # Express app entrypoint & route registration
│
├── DEVELOPMENT_PROGRESS.md     # Phase-by-phase tracker
├── ARCHITECTURE_SPEC.md        # This comprehensive blueprint
└── app.txt                     # User's master prompt
```

---

## F. API Architecture (REST Endpoints)

| Method | Endpoint | Protection | Description |
|--------|----------|------------|-------------|
| **POST** | `/api/auth/signup` | Public | Register new student, hashes password with bcrypt |
| **POST** | `/api/auth/login` | Public | Authenticate user, returns signed JWT & user details |
| **POST** | `/api/auth/logout` | JWT | Invalidate/clear student session |
| **GET** | `/api/auth/me` | JWT | Get current authenticated user details |
| **GET** | `/api/students/profile` | JWT | Get student onboarding & academic profile |
| **PUT** | `/api/students/profile` | JWT | Update student profile & career goal |
| **GET** | `/api/roadmaps` | JWT | List available career tracks & roadmap summaries |
| **GET** | `/api/roadmaps/:trackId` | JWT | Get complete roadmap stages, topics, and user progress |
| **PUT** | `/api/roadmaps/:trackId/toggle-topic` | JWT | Mark a topic as completed/in-progress |
| **GET** | `/api/assignments/daily` | JWT | Get today's career-specific assignment |
| **POST** | `/api/assignments/:id/submit` | JWT | Submit assignment solution (evaluated & streak updated) |
| **GET** | `/api/assignments/history` | JWT | Retrieve previous assignment submissions & marks |
| **GET** | `/api/exams` | JWT | Get active examinations for student's career track |
| **GET** | `/api/exams/:id` | JWT | Get exam details and instructions |
| **POST** | `/api/exams/:id/start` | JWT | Initialize attempt, lock server start & max end timestamp |
| **POST** | `/api/exams/:id/save-answer` | JWT | Autosave an answer during the exam |
| **POST** | `/api/exams/:id/submit` | JWT | Finalize attempt, trigger evaluation engine |
| **POST** | `/api/exams/execute-code` | JWT | Run student code against public test cases in sandbox |
| **POST** | `/api/proctoring/event` | JWT | Log camera/microphone/tab-switch proctoring events |
| **GET** | `/api/exams/results/:attemptId` | JWT | Get exam result & question-by-question breakdown |
| **GET** | `/api/ai/diagnostic/:resultId` | JWT | Get AI performance report, radar scores & suggestions |
| **GET** | `/api/admin/students` | Admin | Search and list all enrolled students |
| **GET** | `/api/admin/results` | Admin | List all exam results and submissions |
| **POST** | `/api/admin/exams` | Admin | Create or configure a new exam with questions |
| **GET** | `/api/admin/proctoring-flags` | Admin | Review flagged exam attempts for academic integrity |

---

## G. AI Integration Architecture

### Provider Interface & Modular Fallback Design
```typescript
export interface IAIEvaluationProvider {
  evaluateTheoryAnswer(prompt: string, studentAnswer: string, rubric: string): Promise<AIEvalOutput>;
  generateDiagnosticReport(performanceData: ExamPerformanceSummary): Promise<AIDiagnosticReport>;
}
```

```mermaid
graph TD
    Submission["Student Submission Received"] --> CheckKey{"Is GEMINI_API_KEY Configured & Healthy?"}
    CheckKey -- Yes --> GeminiAPI["Gemini 1.5 / Free Tier API (Structured JSON Schema)"]
    CheckKey -- No / Error / RateLimit --> Fallback["Deterministic Rule-Based Engine (Keyword Analysis, Rubric Matrix, AST/Regex)"]
    GeminiAPI -- Valid JSON --> ResultStore["Save to aiEvaluations in MongoDB"]
    GeminiAPI -- Network Error --> Fallback
    Fallback --> ResultStore
    ResultStore --> UserReport["Generate Visual Diagnostic Dashboard"]
```

### Deterministic Fallback Engine Guarantees:
- **MCQ Questions**: Always 100% deterministic comparison against canonical database answer keys. AI never alters MCQ scores.
- **Coding Exercises**: Evaluated strictly through test case execution in the sandbox (Passed / Total). Code quality feedback is derived from static checks (time/memory, complexity heuristics).
- **Subjective / Theory**: Analyzed against required concept keywords and semantic sentence length rubrics, ensuring marks are never randomly invented.

---

## H. Phased Development & Testing Plan

### Phased Roadmap:
1. **Phase 1: Project Setup & UI Design System** — Initialize `/server` (Express+TS) and `/client` (Vite+React+TS+Tailwind), configure purple/white theme, typography, shared UI components.
2. **Phase 2: Landing Page & Public Navigation** — Build Hero, Feature grid, Roadmap preview, and FAQ.
3. **Phase 3: Authentication & Security** — JWT auth, password hashing, signup/login forms, protected routing.
4. **Phase 4: Student Onboarding & Career Track Selection** — 12 career tracks, background survey, profile persistence.
5. **Phase 5: Career Roadmap Module** — Interactive roadmap node tree, prerequisite visualization, progress tracking.
6. **Phase 6: Daily Assignment & Streak Engine** — Daily challenges, submissions, streak counter and calendar.
7. **Phase 7: CodeTantra-Style Examination System** — Monaco code editor, test runner, MCQ navigation palette.
8. **Phase 8: Camera & Microphone Proctoring** — HTML5 MediaStream integration, audio level meter, event telemetry.
9. **Phase 9: AI Evaluation Engine** — Modular AI provider, Gemini integration + deterministic rubric fallback.
10. **Phase 10: Student Dashboard** — Visual progress analytics, radar charts, recommendations.
11. **Phase 11: Admin Dashboard** — Management console, student search, proctoring flag reviews.
12. **Phase 12: Database Verification & Seed Data** — Full seed scripts with roadmaps, question banks, and demo data.
13. **Phase 13: Full REST API Integration** — Connect all frontend modules to live backend endpoints.
14. **Phase 14: Security Hardening** — Server-side timer validation, rate limiting, anti-cheat shields.
15. **Phase 15: Quality Assurance & End-to-End Testing** — Verify every flow, fix any defects.
16. **Phase 16: Windows Setup Guide & Final Delivery** — Complete documentation, scripts, and verification.
