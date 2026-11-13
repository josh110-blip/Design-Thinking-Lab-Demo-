import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Exam } from '../types';
import {
  Code2,
  Clock,
  Award,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  FileCheck,
  CheckCircle2,
  Sparkles,
  X,
  Maximize2,
  Play,
  Layers,
} from 'lucide-react';

const TRACK_OPTIONS = [
  'Full Stack Developer',
  'AI/ML Engineer',
  'DevOps Engineer',
  'Cloud Engineer',
  'Cybersecurity',
  'Python Developer',
  'Java Developer',
  'Data Scientist',
  'Data Analyst',
];

export const ExamListPage: React.FC = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  // AI Exam Generator Modal
  const [showGenModal, setShowGenModal] = useState<boolean>(false);
  const [genTrack, setGenTrack] = useState<string>('Full Stack Developer');
  const [genTitle, setGenTitle] = useState<string>('');
  const [genDuration, setGenDuration] = useState<number>(30);
  const [generating, setGenerating] = useState<boolean>(false);
  const [genSuccessMessage, setGenSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const res = await api.get('/exams');
      if (res.data.success) {
        setExams(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAiExam = async () => {
    setGenerating(true);
    setGenSuccessMessage(null);
    try {
      const res = await api.post('/exams/generate-ai', {
        careerTrackId: genTrack,
        title: genTitle.trim() || `${genTrack} 2026 Industry Assessment`,
        durationMinutes: genDuration,
        count: 4,
      });

      if (res.data.success) {
        setGenSuccessMessage('Assessment created successfully with cutting-edge 2026 questions!');
        await fetchExams();
        setTimeout(() => {
          setShowGenModal(false);
          setGenSuccessMessage(null);
        }, 1500);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error generating assessment with AI');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded-full border border-brand-200 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-brand-600" />
                CodeTantra & JEE-Style Examination Hub
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Career Readiness & Coding Assessments
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Take comprehensive MCQ and live coding tests in an isolated sandbox with camera, voice proctoring, and automated Gemini AI evaluation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => setShowGenModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-brand-600 hover:from-purple-700 hover:to-brand-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center justify-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Generate 2026 Trend Exam with AI</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold self-start md:self-auto">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Camera & Audio Proctored</span>
            </div>
          </div>
        </div>

        {/* List of Assessments */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-semibold text-slate-500">Loading examinations...</p>
          </div>
        ) : exams.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {exams.map((exam) => (
              <div
                key={exam._id}
                className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm hover:border-brand-300 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full capitalize">
                      {exam.category} Exam
                    </span>
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {exam.durationMinutes} Minutes
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{exam.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Career Track: <span className="font-semibold text-slate-700">{exam.careerTrackId}</span>
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-5 p-3 bg-slate-50 rounded-2xl text-xs text-center">
                    <div>
                      <p className="text-[10px] text-slate-400">Total Marks</p>
                      <p className="font-black text-slate-800 mt-0.5">{exam.totalMarks}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Passing Marks</p>
                      <p className="font-black text-emerald-600 mt-0.5">{exam.passingMarks}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Negative Marks</p>
                      <p className="font-black text-rose-600 mt-0.5">-{exam.negativeMarkingPerWrong || 0}</p>
                    </div>
                  </div>

                  {/* Proctoring Badges */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-600">
                    <span className="px-2 py-0.5 bg-slate-100 rounded-md flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> Web Camera
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded-md flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> Voice/Mic Check
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded-md flex items-center gap-1">
                      <Maximize2 className="w-3 h-3 text-indigo-600" /> Fullscreen CBT
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">NTA Standard Assessment</span>
                  <Link
                    to={`/exams/${exam._id}/instructions`}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-extrabold shadow-md hover:shadow-brand-500/20 transition-all flex items-center gap-1.5"
                  >
                    <span>Begin Exam</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 bg-white rounded-3xl border border-dashed border-slate-300 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No active assessments found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Use the AI generator button above to create a cutting-edge 2026 assessment tailored to your track!
            </p>
            <button
              onClick={() => setShowGenModal(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold"
            >
              Generate First Assessment
            </button>
          </div>
        )}

        {/* ========================================= */}
        {/* AI EXAM GENERATOR MODAL                  */}
        {/* ========================================= */}
        {showGenModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Generate 2026 Trend Assessment
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Powered by Google Gemini 3.5 AI
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowGenModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {genSuccessMessage ? (
                <div className="py-8 text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                  <p className="text-sm font-bold text-emerald-700">{genSuccessMessage}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Target Career Track
                    </label>
                    <select
                      value={genTrack}
                      onChange={(e) => setGenTrack(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    >
                      {TRACK_OPTIONS.map((track) => (
                        <option key={track} value={track}>
                          {track}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Assessment Title (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder={`e.g. ${genTrack} 2026 Core Architecture & Sandbox`}
                      value={genTitle}
                      onChange={(e) => setGenTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Duration (Minutes)
                    </label>
                    <select
                      value={genDuration}
                      onChange={(e) => setGenDuration(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    >
                      <option value={15}>15 Minutes (Express)</option>
                      <option value={30}>30 Minutes (Standard)</option>
                      <option value={45}>45 Minutes (Comprehensive)</option>
                    </select>
                  </div>

                  <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-[11px] text-purple-900">
                    <p className="font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      What Gemini AI will generate:
                    </p>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-600 text-[10px]">
                      <li>2x Conceptual & Architecture MCQs reflecting 2026 technology standards</li>
                      <li>2x CodeTantra Sandbox Coding Problems with live Python/JS test cases</li>
                      <li>JEE proctoring configuration (Camera, Voice level detector, Fullscreen)</li>
                      <li>Direct persistence to local MongoDB collection</li>
                    </ul>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={generating}
                      onClick={() => setShowGenModal(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={generating}
                      onClick={handleGenerateAiExam}
                      className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs shadow-md flex items-center gap-2 disabled:opacity-50"
                    >
                      {generating ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Generating with Gemini AI...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Generate Assessment</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
