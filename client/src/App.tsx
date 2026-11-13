import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { ExamListPage } from './pages/ExamListPage';
import { ExamInstructionsPage } from './pages/ExamInstructionsPage';
import { ExamProctoringCheckPage } from './pages/ExamProctoringCheckPage';
import { ExamAttemptPage } from './pages/ExamAttemptPage';
import { ExamResultPage } from './pages/ExamResultPage';
import { AiReportPage } from './pages/AiReportPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ModuleExamPage } from './pages/ModuleExamPage';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  // Hide Navbar & Footer in full-screen CodeTantra-style examination room
  const isExamAttempt = location.pathname.includes('/attempt') || location.pathname.includes('/module-exam');

  return (
    <div className="flex flex-col min-h-screen">
      {!isExamAttempt && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isExamAttempt && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Student Protected Pages */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/roadmap"
              element={
                <ProtectedRoute>
                  <RoadmapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/module-exam/:moduleId"
              element={
                <ProtectedRoute>
                  <ModuleExamPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignments"
              element={
                <ProtectedRoute>
                  <AssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams"
              element={
                <ProtectedRoute>
                  <ExamListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams/:id/instructions"
              element={
                <ProtectedRoute>
                  <ExamInstructionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams/:id/proctoring-check"
              element={
                <ProtectedRoute>
                  <ExamProctoringCheckPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams/:id/attempt"
              element={
                <ProtectedRoute>
                  <ExamAttemptPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams/results/:attemptId"
              element={
                <ProtectedRoute>
                  <ExamResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exams/ai-report/:resultId"
              element={
                <ProtectedRoute>
                  <AiReportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Console (RBAC Guarded) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
