import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { ExamResult } from '../types';
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Brain,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

export const ExamResultPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [attemptId]);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/exams/results/${attemptId}`);
      if (res.data.success) {
        setResult(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching exam result:', err);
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

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center max-w-md">
          <p className="text-sm font-bold text-slate-800">Result Record Not Found</p>
          <Link to="/exams" className="mt-4 inline-block text-xs text-brand-600 font-bold hover:underline">
            Back to Examinations
          </Link>
        </div>
      </div>
    );
  }

  const correctCount = result.questionBreakdown.filter((q) => q.isCorrect).length;
  const totalCount = result.questionBreakdown.length;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Banner Card */}
        <div
          className={`p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
            result.isPassed
              ? 'bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700'
              : 'bg-gradient-to-r from-slate-800 via-slate-700 to-slate-900'
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-3">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Assessment Completed & Evaluated</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {result.examId?.title || 'Examination Assessment'}
            </h1>
            <p className="text-xs sm:text-sm text-purple-100 mt-1 max-w-xl">
              {result.isPassed
                ? 'Congratulations! You met the career readiness criteria for this milestone.'
                : 'You scored below the passing threshold. Review the AI diagnostic report for focused guidance.'}
            </p>
          </div>

          <div className="text-center md:text-right shrink-0 p-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
            <p className="text-xs text-purple-100 font-medium">Your Score</p>
            <h3 className="text-4xl font-black mt-0.5">
              {result.totalScore} <span className="text-xl text-purple-200">/ {result.maxMarks}</span>
            </h3>
            <span
              className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-extrabold ${
                result.isPassed ? 'bg-emerald-400 text-emerald-950' : 'bg-rose-400 text-rose-950'
              }`}
            >
              {result.percentage}% • {result.isPassed ? 'PASSED' : 'NEEDS REVISION'}
            </span>
          </div>
        </div>

        {/* Quick Diagnostics Action Pill */}
        <div className="p-6 bg-gradient-to-r from-purple-50 via-white to-indigo-50 rounded-3xl border border-purple-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Detailed AI Diagnostic & Roadmap Recommendations
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect your skill radar chart, strengths, weaknesses, and revision roadmaps.
              </p>
            </div>
          </div>
          <Link
            to={`/exams/ai-report/${result._id}`}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20 inline-flex items-center gap-1.5 shrink-0"
          >
            <span>View AI Report</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Question Breakdown List */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Question-by-Question Evaluation Breakdown
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {correctCount} of {totalCount} Correct
            </span>
          </div>

          <div className="space-y-4">
            {result.questionBreakdown.map((q, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border ${
                  q.isCorrect ? 'border-emerald-200 bg-emerald-50/30' : 'border-rose-200 bg-rose-50/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {q.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        Q{idx + 1}: {q.questionId?.title || 'Question'}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1">{q.feedback}</p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-lg shrink-0 ${
                      q.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {q.marksAwarded} / {q.maxMarks} Marks
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Proctoring Summary Review */}
        <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-brand-600" />
            Academic Integrity & Proctoring Summary
          </h4>
          <p className="text-xs text-slate-500">
            Total Telemetry Flags Recorded: <span className="font-bold text-slate-800">{result.proctoringSummary?.totalFlags || 0}</span>
          </p>
          {result.proctoringSummary?.flagSummary && result.proctoringSummary.flagSummary.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {result.proctoringSummary.flagSummary.map((f, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-slate-100 text-slate-700 text-[11px] font-semibold rounded-full border border-slate-200"
                >
                  {f.eventType}: {f.count}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-600 font-semibold">
              No suspicious integrity anomalies detected.
            </p>
          )}
        </div>

        {/* Back Link */}
        <div className="flex items-center justify-between pt-4">
          <Link
            to="/dashboard"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            Return to Dashboard
          </Link>
          <Link
            to="/roadmap"
            className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
          >
            Continue Learning Roadmap <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
