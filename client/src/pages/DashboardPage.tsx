import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Compass,
  Map,
  BookOpen,
  Code2,
  Flame,
  Award,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  Brain,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/summary');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading your personalized workspace...</p>
        </div>
      </div>
    );
  }

  const completionPct = data?.roadmapProgress?.completionPercentage || 0;
  const streakDays = data?.streak?.currentStreak || 1;
  const careerGoal = data?.careerGoal || user?.careerGoal || 'Full Stack Developer';

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/40 via-white to-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 rounded-3xl text-white shadow-xl shadow-brand-500/15 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Target Career: {careerGoal}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName || 'Student'}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-purple-100 mt-1 max-w-xl leading-relaxed">
              Continue your structured journey in {careerGoal}. Complete your daily code challenge to keep your {streakDays}-day streak burning!
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <Link
              to="/roadmap"
              className="px-5 py-2.5 bg-white text-brand-700 hover:bg-purple-50 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Map className="w-4 h-4" />
              <span>Open Roadmap</span>
            </Link>
            <Link
              to="/exams"
              className="px-5 py-2.5 bg-brand-800/80 hover:bg-brand-800 text-white border border-white/20 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
            >
              <Code2 className="w-4 h-4" />
              <span>Take Assessment</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* KPI 1 */}
          <div className="p-5 bg-white rounded-2xl border border-purple-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Roadmap Progress</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{completionPct}%</h3>
              <p className="text-[11px] text-brand-600 mt-1">
                {data?.roadmapProgress?.completedCount || 0} topics completed
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Map className="w-6 h-6" />
            </div>
          </div>

          {/* KPI 2 */}
          <div className="p-5 bg-white rounded-2xl border border-amber-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Daily Learning Streak</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-1.5">
                {streakDays} Days <Flame className="w-6 h-6 text-amber-500 fill-amber-500 animate-bounce" />
              </h3>
              <p className="text-[11px] text-amber-600 mt-1">
                Best: {data?.streak?.longestStreak || streakDays} Days
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
          </div>

          {/* KPI 3 */}
          <div className="p-5 bg-white rounded-2xl border border-indigo-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Average Exam Score</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {data?.stats?.avgScore || 0}%
              </h3>
              <p className="text-[11px] text-indigo-600 mt-1">
                {data?.stats?.passedExams || 0} passed of {data?.stats?.totalExams || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          {/* KPI 4 */}
          <div className="p-5 bg-white rounded-2xl border border-emerald-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Daily Task Status</p>
              <h3 className="text-lg font-black text-slate-900 mt-1.5 flex items-center gap-1.5">
                {data?.dailyAssignment?.isCompleted ? (
                  <span className="text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-5 h-5" /> Completed
                  </span>
                ) : (
                  <span className="text-amber-600 flex items-center gap-1">
                    <Clock className="w-5 h-5" /> Pending
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                {data?.dailyAssignment ? data.dailyAssignment.title.slice(0, 24) + '...' : 'Available'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Main Content Grid (2 Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Roadmap Completion Visual Banner */}
            <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-brand-600" />
                  <h3 className="font-bold text-slate-900 text-base">
                    {careerGoal} Milestone Track
                  </h3>
                </div>
                <span className="text-xs font-extrabold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
                  {completionPct}% Complete
                </span>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-brand-600 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(5, completionPct)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Stage 1: Fundamentals</span>
                <span>Stage 3: Backend & DB</span>
                <span>Stage 5: DevOps & Cloud</span>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
                <Link
                  to="/roadmap"
                  className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                >
                  Explore Interactive Roadmap Tree <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Today's Daily Challenge Card */}
            <div className="p-6 bg-gradient-to-br from-white to-purple-50/40 rounded-3xl border border-purple-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Today's Daily Task</h3>
                    <p className="text-[11px] text-slate-500">Build coding consistency & maintain your streak</p>
                  </div>
                </div>
                {data?.dailyAssignment?.isCompleted ? (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                    Score: {data.dailyAssignment.scoreAwarded} Marks
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                    {data?.dailyAssignment?.totalMarks || 10} Marks
                  </span>
                )}
              </div>

              {data?.dailyAssignment ? (
                <div className="space-y-3">
                  <h4 className="text-base font-bold text-slate-900">
                    {data.dailyAssignment.title}
                  </h4>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="capitalize">Type: {data.dailyAssignment.type}</span>
                    <span className="capitalize">Difficulty: {data.dailyAssignment.difficulty}</span>
                  </div>
                  <div className="pt-2">
                    <Link
                      to="/assignments"
                      className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm inline-flex items-center gap-2"
                    >
                      <span>{data.dailyAssignment.isCompleted ? 'Review Submission' : 'Solve Assignment Now'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No daily assignments scheduled for today.</p>
              )}
            </div>

            {/* Recent Submissions */}
            <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm">
              <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" />
                Recent Task Submissions & Marks
              </h3>

              {data?.recentSubmissions && data.recentSubmissions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {data.recentSubmissions.map((sub: any) => (
                    <div key={sub._id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-800">
                          {sub.assignmentId?.title || 'Assignment Challenge'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Submitted on {new Date(sub.submittedAt).toLocaleDateString()} • {sub.feedback}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        +{sub.score} / {sub.maxScore}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No submissions yet. Complete your first daily task above!
                </p>
              )}
            </div>
          </div>

          {/* Right Column (1 Col Sidebar) */}
          <div className="space-y-8">
            {/* AI Performance Mentorship Box */}
            <div className="p-6 bg-gradient-to-br from-brand-900 via-brand-800 to-indigo-900 rounded-3xl text-white shadow-xl shadow-brand-950/20">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-brand-300" />
                <h3 className="font-bold text-sm tracking-tight text-brand-100">AI Mentor Recommendations</h3>
              </div>

              <div className="space-y-3">
                {data?.aiRecommendations?.map((rec: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-purple-100 bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-white/20">
                <Link
                  to="/exams"
                  className="w-full py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl text-xs text-center block transition-colors"
                >
                  Take Practice Assessment
                </Link>
              </div>
            </div>

            {/* Upcoming Proctored Exams */}
            <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-brand-600" />
                  Upcoming Assessments
                </h3>
                <Link to="/exams" className="text-[11px] font-bold text-brand-600 hover:underline">
                  View All
                </Link>
              </div>

              {data?.upcomingExams && data.upcomingExams.length > 0 ? (
                <div className="space-y-3">
                  {data.upcomingExams.map((exam: any) => (
                    <div
                      key={exam._id}
                      className="p-3.5 bg-slate-50 hover:bg-purple-50/50 rounded-2xl border border-slate-200 transition-colors"
                    >
                      <h4 className="text-xs font-bold text-slate-800">{exam.title}</h4>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                        <span>{exam.durationMinutes} Mins</span>
                        <span>{exam.totalMarks} Marks</span>
                        <span className="capitalize">{exam.category}</span>
                      </div>
                      <div className="mt-3">
                        <Link
                          to={`/exams/${exam._id}/instructions`}
                          className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 shadow-sm"
                        >
                          <span>Start Exam</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">
                  No upcoming exams right now.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
