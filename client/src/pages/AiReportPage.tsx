import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { AIDiagnosticReport } from '../types';
import {
  Brain,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Map,
  Compass,
  Award,
} from 'lucide-react';

export const AiReportPage: React.FC = () => {
  const { resultId } = useParams<{ resultId: string }>();
  const [report, setReport] = useState<AIDiagnosticReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAIReport();
  }, [resultId]);

  const fetchAIReport = async () => {
    try {
      const res = await api.get(`/exams/ai-diagnostic/${resultId}`);
      if (res.data.success) {
        setReport(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching AI report:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Generating AI Diagnostic Report...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center max-w-md">
          <p className="text-sm font-bold text-slate-800">Diagnostic Report Not Available</p>
          <Link to="/dashboard" className="mt-4 inline-block text-xs text-brand-600 font-bold hover:underline">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="p-8 bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 rounded-3xl text-white shadow-xl space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="px-3.5 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold flex items-center gap-1.5 border border-white/10">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>AI Career Readiness Diagnostic</span>
            </span>
            <span className="text-[11px] text-brand-200 uppercase tracking-widest font-mono">
              Engine: {report.providerUsed.toUpperCase()}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Performance Diagnostic & Revision Blueprint
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 leading-relaxed max-w-2xl">
            {report.executiveSummary}
          </p>
        </div>

        {/* Skill Proficiency Breakdown */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-600" />
            Skill Proficiency Analysis (Out of 100)
          </h3>

          <div className="space-y-4">
            {report.skillProficiency?.map((skill, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{skill.skillName}</span>
                  <span className="font-extrabold text-brand-700">{skill.scoreOutOf100}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(8, skill.scoreOutOf100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Weaknesses 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="p-6 bg-white rounded-3xl border border-emerald-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Demonstrated Strengths
            </h3>
            <div className="space-y-2.5">
              {report.strengths?.map((str, i) => (
                <div key={i} className="p-3 bg-emerald-50/60 rounded-xl text-xs text-emerald-900 leading-relaxed flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                  <span>{str}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Weaknesses / Growth Areas */}
          <div className="p-6 bg-white rounded-3xl border border-rose-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-rose-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              Gaps Requiring Attention
            </h3>
            <div className="space-y-2.5">
              {report.weaknesses?.map((weak, i) => (
                <div key={i} className="p-3 bg-rose-50/60 rounded-xl text-xs text-rose-900 leading-relaxed flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                  <span>{weak}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Items */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-600" />
            Recommended Action Items
          </h3>
          <div className="space-y-3">
            {report.suggestedActionItems?.map((action, i) => (
              <div key={i} className="p-3.5 bg-slate-50 rounded-2xl text-xs text-slate-700 leading-relaxed flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center shrink-0 text-xs">
                  {i + 1}
                </span>
                <span>{action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Roadmap Topics for Revision */}
        {report.recommendedRoadmapTopics && report.recommendedRoadmapTopics.length > 0 && (
          <div className="p-6 sm:p-8 bg-gradient-to-br from-white to-purple-50/60 rounded-3xl border border-purple-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Map className="w-5 h-5 text-brand-600" />
              Flagged Roadmap Milestones to Restudy
            </h3>
            <div className="space-y-3">
              {report.recommendedRoadmapTopics.map((topic, i) => (
                <div key={i} className="p-4 bg-white rounded-2xl border border-purple-100 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 capitalize">
                      Milestone Topic: {topic.topicId.replace(/-/g, ' ')}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{topic.reason}</p>
                  </div>
                  <Link
                    to="/roadmap"
                    className="px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-xl shrink-0 transition-colors"
                  >
                    Open Topic
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4">
          <Link
            to="/dashboard"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            Back to Dashboard
          </Link>
          <Link
            to="/assignments"
            className="px-6 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md inline-flex items-center gap-1.5"
          >
            <span>Practice Daily Challenges</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
