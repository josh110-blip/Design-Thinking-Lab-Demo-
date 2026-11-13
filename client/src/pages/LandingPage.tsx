import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Map,
  BookOpen,
  Code2,
  CheckCircle2,
  ShieldCheck,
  Brain,
  Flame,
  ArrowRight,
  Sparkles,
  Award,
  Terminal,
  HelpCircle,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/60 via-white to-slate-50 text-slate-900">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Background glow orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-brand-300/30 to-indigo-300/30 blur-3xl -z-10 rounded-full" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold shadow-sm mb-6 animate-bounce">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>AI-Powered Career Guidance & Coding Assessments</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.15]">
            Master Your Tech Career with{' '}
            <span className="bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Smart Roadmaps & AI Exams
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Inspired by Roadmap.sh and CodeTantra. Choose your career path, master curated curriculum milestones, solve daily coding tasks, and clear proctored exams with instant AI diagnostic feedback.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 rounded-2xl shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              Start Your Career Journey
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-sm transition-all"
            >
              Sign In to Your Workspace
            </Link>
          </div>

          {/* Metric Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto pt-10 border-t border-purple-100">
            <div className="p-4 rounded-2xl bg-white/60 border border-purple-50 shadow-sm">
              <p className="text-3xl font-extrabold text-brand-600">12+</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Specialized Tech Tracks</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 border border-purple-50 shadow-sm">
              <p className="text-3xl font-extrabold text-indigo-600">100%</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Isolated Code Sandbox</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 border border-purple-50 shadow-sm">
              <p className="text-3xl font-extrabold text-emerald-600">Live</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Camera/Mic Proctoring</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 border border-purple-50 shadow-sm">
              <p className="text-3xl font-extrabold text-purple-600">Real-Time</p>
              <p className="text-xs font-medium text-slate-500 mt-1">AI Diagnostic Reports</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Feature Previews */}
      <section id="features" className="py-20 bg-white border-y border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-brand-600 uppercase tracking-widest">Platform Core</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Everything Students Need to Go from Beginner to Job-Ready
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="rounded-3xl p-8 bg-gradient-to-b from-purple-50/50 to-white border border-purple-100 hover:border-brand-300 transition-all hover:shadow-xl hover:shadow-brand-100/50 group">
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Map className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Roadmap.sh-Inspired Paths</h3>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Visual stage-by-stage node trees for Full Stack, AI/ML, DevOps, and more. Track prerequisites, mark topics completed, and access curated documentation.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-brand-600">
                <span>Interactive Node Tree</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="rounded-3xl p-8 bg-gradient-to-b from-indigo-50/50 to-white border border-indigo-100 hover:border-indigo-300 transition-all hover:shadow-xl hover:shadow-indigo-100/50 group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Terminal className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">CodeTantra-Style Assessments</h3>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Professional dual-pane exam workspace with embedded Monaco editor, multiple language runners (Python, JS, Java), and instant test case validation.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-indigo-600">
                <span>Monaco Editor + Hidden Tests</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 3 */}
            <div className="rounded-3xl p-8 bg-gradient-to-b from-emerald-50/50 to-white border border-emerald-100 hover:border-emerald-300 transition-all hover:shadow-xl hover:shadow-emerald-100/50 group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">AI Diagnostic Mentorship</h3>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Deterministic rubrics and Gemini AI analyze your exam attempts to generate skill radar charts, strengths, growth areas, and personalized roadmap reviews.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <span>Radar Charts & Revision Plan</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Career Roadmaps Showcase */}
      <section id="roadmaps" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-xs font-bold text-brand-600 uppercase tracking-widest">Targeted Tracks</h2>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">Explore Available Career Roadmaps</p>
            </div>
            <Link
              to="/signup"
              className="mt-4 md:mt-0 text-sm font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View All 12 Career Goals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Track 1 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">
                  20 Weeks
                </span>
                <span className="text-xs text-slate-400">High Demand</span>
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Stack Developer</h4>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                HTML, CSS, Modern JS, React, TypeScript, Node.js, Express, MongoDB, and Docker.
              </p>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">5 Structured Stages</span>
                <Link
                  to="/signup"
                  className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
                >
                  Start Track <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Track 2 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
                  24 Weeks
                </span>
                <span className="text-xs text-slate-400">Top Growth</span>
              </div>
              <h4 className="text-lg font-bold text-slate-900">AI / ML Engineer</h4>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                Linear Algebra, Calculus, Python, Scikit-Learn, Deep Learning, PyTorch, and LLMs.
              </p>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">3 Structured Stages</span>
                <Link
                  to="/signup"
                  className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
                >
                  Start Track <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Track 3 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                  18 Weeks
                </span>
                <span className="text-xs text-slate-400">Enterprise Core</span>
              </div>
              <h4 className="text-lg font-bold text-slate-900">DevOps & Cloud Engineer</h4>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                Linux administration, Bash automation, Docker, Kubernetes clusters, and CI/CD pipelines.
              </p>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">3 Structured Stages</span>
                <Link
                  to="/signup"
                  className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
                >
                  Start Track <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-brand-600 uppercase tracking-widest">Workflow</h2>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">How CareerPath AI Guides You to Success</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 font-black text-xl flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-base">Select Your Goal</h4>
              <p className="text-xs text-slate-500 mt-2">
                Choose from 12 industry career tracks based on your interests and current university syllabus.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 font-black text-xl flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-base">Follow the Roadmap</h4>
              <p className="text-xs text-slate-500 mt-2">
                Learn topics in sequence with clear prerequisites, verified guides, and progress tracking.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 font-black text-xl flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-base">Solve Daily Challenges</h4>
              <p className="text-xs text-slate-500 mt-2">
                Build learning consistency with daily assignments, instant grading, and streak tracking.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 font-black text-xl flex items-center justify-center mx-auto mb-4">
                4
              </div>
              <h4 className="font-bold text-slate-900 text-base">Clear Proctored Exams</h4>
              <p className="text-xs text-slate-500 mt-2">
                Attempt CodeTantra-style coding and MCQ exams with camera proctoring and AI diagnosis.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ Section */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-purple-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold text-brand-600 uppercase tracking-widest">Questions</h2>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">Frequently Asked Questions</p>
          </div>

          <div className="space-y-4">
            <div className="p-6 bg-white rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-sm">How does the coding examination sandbox work?</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Code submitted in the Monaco editor is dispatched to an isolated execution sandbox subprocess with a strict 4-second timeout. Your code runs against visible test cases during practice, and both public and hidden test cases during final exam grading.
              </p>
            </div>
            <div className="p-6 bg-white rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-sm">How is my camera and microphone monitored during exams?</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                All monitoring requires your explicit hardware permission and consent. The system checks whether your camera is active and logs timestamped events (e.g. face absent or microphone disconnects) as review flags. Raw audio and video streams are not recorded or sold.
              </p>
            </div>
            <div className="p-6 bg-white rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-sm">How does the AI evaluation engine score responses?</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                MCQ answers are matched deterministically with database answer keys. Coding answers are scored strictly on test cases passed. The AI engine diagnoses conceptual gaps, provides actionable study suggestions, and recommends specific roadmap nodes to revise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Bottom Banner CTA */}
      <section className="py-20 bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Accelerate Your Career Readiness?
          </h2>
          <p className="mt-4 text-purple-100 text-base max-w-xl mx-auto">
            Join students learning with structured career roadmaps, daily coding streaks, and proctored examinations.
          </p>
          <div className="mt-8">
            <Link
              to="/signup"
              className="px-8 py-4 bg-white text-brand-700 hover:bg-purple-50 font-bold rounded-2xl shadow-xl text-base inline-flex items-center gap-2 hover:scale-105 transition-transform"
            >
              Get Started with CareerPath AI <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
