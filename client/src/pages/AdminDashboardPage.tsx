import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  ShieldCheck,
  Users,
  Award,
  AlertTriangle,
  Search,
  BookOpen,
  Code2,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'students' | 'results' | 'proctoring' | 'create-exam'>('students');

  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [proctoringFlags, setProctoringFlags] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // New exam form state
  const [examForm, setExamForm] = useState({
    title: '',
    careerTrackId: 'Full Stack Developer',
    durationMinutes: 45,
    totalMarks: 50,
    passingMarks: 25,
    negativeMarkingPerWrong: 0,
    q1Title: 'Array Index Manipulation',
    q1Statement: 'Explain the difference between find and filter in JavaScript.',
  });

  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [stuRes, resRes, procRes] = await Promise.all([
        api.get('/admin/students'),
        api.get('/admin/results'),
        api.get('/admin/proctoring-flags'),
      ]);

      if (stuRes.data.success) setStudents(stuRes.data.data);
      if (resRes.data.success) setResults(resRes.data.data);
      if (procRes.data.success) setProctoringFlags(procRes.data.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/exams', {
        title: examForm.title,
        careerTrackId: examForm.careerTrackId,
        category: 'comprehensive',
        durationMinutes: Number(examForm.durationMinutes),
        totalMarks: Number(examForm.totalMarks),
        passingMarks: Number(examForm.passingMarks),
        negativeMarkingPerWrong: Number(examForm.negativeMarkingPerWrong),
        instructions: [
          'Answer all questions within the allotted duration.',
          'Camera and microphone telemetry are active.',
        ],
        questions: [
          {
            type: 'theory',
            category: 'Core Engineering',
            title: examForm.q1Title,
            problemStatement: examForm.q1Statement,
            marks: 25,
          },
        ],
      });

      if (res.data.success) {
        setFormSuccess('Examination successfully published to student portal!');
        setExamForm({
          title: '',
          careerTrackId: 'Full Stack Developer',
          durationMinutes: 45,
          totalMarks: 50,
          passingMarks: 25,
          negativeMarkingPerWrong: 0,
          q1Title: '',
          q1Statement: '',
        });
        setTimeout(() => setFormSuccess(null), 4000);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create exam');
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentRegNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.careerGoal?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Header */}
        <div className="p-8 bg-gradient-to-r from-purple-900 via-brand-900 to-slate-900 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-bold rounded-full border border-purple-400/30 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                Administrative Oversight Console
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Faculty & Assessment Management
            </h1>
            <p className="text-xs text-purple-200 mt-1">
              Logged in as {user?.fullName} ({user?.email}) • Role: {user?.role.toUpperCase()}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center shrink-0">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10">
              <p className="text-2xl font-black">{students.length}</p>
              <p className="text-[10px] text-purple-200 uppercase font-semibold">Enrolled</p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10">
              <p className="text-2xl font-black text-emerald-400">{results.length}</p>
              <p className="text-[10px] text-purple-200 uppercase font-semibold">Evaluated</p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10">
              <p className="text-2xl font-black text-rose-400">{proctoringFlags.length}</p>
              <p className="text-[10px] text-purple-200 uppercase font-semibold">Flags</p>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'students'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Enrolled Students ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('results')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'results'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Exam Results & Diagnostics ({results.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('proctoring')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'proctoring'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Proctoring Flags ({proctoringFlags.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('create-exam')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'create-exam'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Assessment</span>
          </button>
        </div>

        {/* Tab 1: Students Directory */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-base font-bold text-slate-900">Registered Students Directory</h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, reg no, career..."
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">Reg Number</th>
                    <th className="p-3.5">Target Career Goal</th>
                    <th className="p-3.5">Roadmap Progress</th>
                    <th className="p-3.5">College / Dept</th>
                    <th className="p-3.5">Exams Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900">
                        {s.fullName}
                        <p className="text-[11px] font-normal text-slate-400">{s.email}</p>
                      </td>
                      <td className="p-3.5 font-mono">{s.studentRegNo}</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 bg-brand-50 text-brand-700 font-semibold rounded-full border border-brand-200">
                          {s.careerGoal}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-600 rounded-full"
                              style={{ width: `${s.completionPercentage}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-800">{s.completionPercentage}%</span>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-500">
                        {s.collegeName} • {s.department}
                      </td>
                      <td className="p-3.5 font-bold text-slate-800">{s.examsTaken}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Exam Results */}
        {activeTab === 'results' && (
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Examination Results & AI Diagnostics</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">Assessment Title</th>
                    <th className="p-3.5">Score</th>
                    <th className="p-3.5">Percentage</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Proctoring Flags</th>
                    <th className="p-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-50/70">
                      <td className="p-3.5 font-bold text-slate-900">
                        {r.userId?.fullName || 'Student'}
                        <p className="text-[11px] font-normal text-slate-400">{r.userId?.studentRegNo}</p>
                      </td>
                      <td className="p-3.5 font-semibold text-slate-800">{r.examId?.title}</td>
                      <td className="p-3.5 font-bold">
                        {r.totalScore} / {r.maxMarks}
                      </td>
                      <td className="p-3.5 font-extrabold text-brand-700">{r.percentage}%</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            r.isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {r.isPassed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`font-bold ${
                            r.proctoringSummary?.totalFlags > 0 ? 'text-amber-600' : 'text-slate-400'
                          }`}
                        >
                          {r.proctoringSummary?.totalFlags || 0} Flags
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500">
                        {new Date(r.evaluatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Proctoring Flags */}
        {activeTab === 'proctoring' && (
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Proctoring Telemetry Review Queue
            </h3>
            <p className="text-xs text-slate-500">
              Review flagged integrity alerts (face absent, multiple faces, tab switches) for academic verification.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Candidate</th>
                    <th className="p-3.5">Event Type</th>
                    <th className="p-3.5">Confidence</th>
                    <th className="p-3.5">Attempt Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {proctoringFlags.map((flag) => (
                    <tr key={flag._id} className="hover:bg-slate-50/70">
                      <td className="p-3.5 font-mono text-slate-500">
                        {new Date(flag.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        {flag.userId?.fullName || 'Student'} ({flag.userId?.studentRegNo || 'ID'})
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-800 font-bold rounded-lg uppercase text-[10px]">
                          {flag.eventType}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold">{Math.round((flag.confidence || 1) * 100)}%</td>
                      <td className="p-3.5 font-mono text-slate-400 text-[11px]">
                        {flag.attemptId?._id || flag.attemptId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Create Exam Form */}
        {activeTab === 'create-exam' && (
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm p-6 sm:p-8 space-y-6 max-w-2xl">
            <div>
              <h3 className="text-base font-bold text-slate-900">Publish New Career Examination</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure duration, marks, question rubrics, and proctoring settings.
              </p>
            </div>

            {formSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateExam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Examination Title *
                </label>
                <input
                  type="text"
                  required
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  placeholder="e.g. Advanced TypeScript & Node.js System Architecture"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Career Track Target
                  </label>
                  <select
                    value={examForm.careerTrackId}
                    onChange={(e) => setExamForm({ ...examForm, careerTrackId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="AI/ML Engineer">AI/ML Engineer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="Python Developer">Python Developer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    value={examForm.durationMinutes}
                    onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={examForm.totalMarks}
                    onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Passing Marks</label>
                  <input
                    type="number"
                    value={examForm.passingMarks}
                    onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Negative Mark</label>
                  <input
                    type="number"
                    value={examForm.negativeMarkingPerWrong}
                    onChange={(e) =>
                      setExamForm({ ...examForm, negativeMarkingPerWrong: Number(e.target.value) })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase">Question #1 Setup</h4>
                <div>
                  <input
                    type="text"
                    value={examForm.q1Title}
                    onChange={(e) => setExamForm({ ...examForm, q1Title: e.target.value })}
                    placeholder="Question Concept Title"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <textarea
                    rows={3}
                    value={examForm.q1Statement}
                    onChange={(e) => setExamForm({ ...examForm, q1Statement: e.target.value })}
                    placeholder="Problem Statement / Prompt"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
              >
                Publish Examination to Students
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
