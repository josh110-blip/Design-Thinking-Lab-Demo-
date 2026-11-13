import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Exam } from '../types';
import {
  Code2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Camera,
  Mic,
  Monitor,
} from 'lucide-react';

export const ExamInstructionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    try {
      const res = await api.get(`/exams/${id}`);
      if (res.data.success) {
        setExam(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching exam instructions:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center max-w-md">
          <p className="text-sm font-bold text-slate-800">Examination Not Found</p>
          <Link to="/exams" className="mt-4 inline-block text-xs text-brand-600 font-bold hover:underline">
            Back to Examinations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-purple-100 shadow-xl p-8 sm:p-12 space-y-8">
        {/* Header */}
        <div className="pb-6 border-b border-slate-100">
          <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded-full border border-brand-200">
            Mandatory Examination Instructions
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {exam.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 mt-3">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-600" />
              Duration: {exam.durationMinutes} Minutes
            </span>
            <span>Total Marks: {exam.totalMarks}</span>
            <span>Passing Marks: {exam.passingMarks}</span>
            {exam.negativeMarkingPerWrong > 0 && (
              <span className="text-rose-600 font-bold">
                Negative Marking: -{exam.negativeMarkingPerWrong} / wrong MCQ
              </span>
            )}
          </div>
        </div>

        {/* Rules Checklist */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Examination Rules & Navigation Protocol
          </h3>
          <div className="space-y-3">
            {exam.instructions?.map((inst, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-2xl text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <span>{inst}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Proctoring & Hardware Notice */}
        <div className="p-5 bg-purple-50/70 border border-purple-100 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-brand-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            Hardware & Integrity Monitoring Notice
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-purple-900">
            <div className="p-3 bg-white/80 rounded-xl border border-purple-100 flex items-center gap-2.5">
              <Camera className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Webcam face continuity monitoring</span>
            </div>
            <div className="p-3 bg-white/80 rounded-xl border border-purple-100 flex items-center gap-2.5">
              <Mic className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Microphone anomaly audio detection</span>
            </div>
            <div className="p-3 bg-white/80 rounded-xl border border-purple-100 flex items-center gap-2.5">
              <Monitor className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Tab-switch counter (max {exam.proctoringConfig?.tabSwitchLimit || 3})</span>
            </div>
          </div>
          <p className="text-[11px] text-purple-700 leading-relaxed">
            * Privacy Assurance: Telemetry events (e.g. face absent, tab switch) are logged as review flags for faculty. Raw video and audio streams are processed locally and never sold.
          </p>
        </div>

        {/* Agreement Checkbox */}
        <div className="pt-2">
          <label className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
            />
            <span className="text-xs font-medium text-slate-700 leading-relaxed">
              I have read, understood, and agreed to adhere to all examination guidelines, integrity protocols, and hardware requirements. I understand that severe proctoring flags will be flagged for instructor review.
            </span>
          </label>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Link
            to="/exams"
            className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold"
          >
            Cancel
          </Link>
          <button
            disabled={!agreed}
            onClick={() => navigate(`/exams/${exam._id}/proctoring-check`)}
            className="px-8 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <span>Proceed to Camera & Mic Check</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
