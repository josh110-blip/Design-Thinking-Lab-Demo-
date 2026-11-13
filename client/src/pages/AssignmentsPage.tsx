import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DailyAssignment } from '../types';
import Editor from '@monaco-editor/react';
import {
  BookOpen,
  Flame,
  CheckCircle2,
  Clock,
  Play,
  ArrowRight,
  Award,
  AlertCircle,
  Code2,
  FileText,
  Calendar,
  Sparkles,
  History,
  RotateCcw,
} from 'lucide-react';

export const AssignmentsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [assignment, setAssignment] = useState<DailyAssignment | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today');

  // Input states
  const [selectedOption, setSelectedOption] = useState<number | undefined>(undefined);
  const [submittedCode, setSubmittedCode] = useState<string>('');
  const [language, setLanguage] = useState<string>('python');
  const [textAnswer, setTextAnswer] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [generatingAiChallenge, setGeneratingAiChallenge] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDailyAssignment();
    fetchHistory();
  }, []);

  const fetchDailyAssignment = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments/daily');
      if (res.data.success) {
        setAssignment(res.data.data.assignment);
        setIsCompleted(res.data.data.isCompleted);
        setExistingSubmission(res.data.data.submission);
        if (res.data.data.assignment?.content?.starterCode) {
          setSubmittedCode(res.data.data.assignment.content.starterCode);
        }
      }
    } catch (err: any) {
      console.error('Error fetching daily assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAiChallenge = async () => {
    setGeneratingAiChallenge(true);
    setError(null);
    try {
      const res = await api.post('/assignments/daily/assign-ai', {
        careerTrack: user?.careerGoal || 'Full Stack Developer',
      });
      if (res.data.success) {
        setAssignment(res.data.data);
        setIsCompleted(false);
        setExistingSubmission(null);
        setSubmissionResult(null);
        setSelectedOption(undefined);
        if (res.data.data.content?.starterCode) {
          setSubmittedCode(res.data.data.content.starterCode);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error generating challenge with AI');
    } finally {
      setGeneratingAiChallenge(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/assignments/history');
      if (res.data.success) {
        setHistory(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  const handleRunSandbox = async () => {
    if (!assignment) return;
    setRunningCode(true);
    setConsoleOutput(null);
    try {
      const res = await api.post('/exams/execute-code', {
        language,
        code: submittedCode,
        customInput: assignment.content.testCases?.[0]?.input || '',
      });
      if (res.data.success) {
        setConsoleOutput(
          res.data.data.output ||
            res.data.data.error ||
            `Passed ${res.data.data.passedTests} of ${res.data.data.totalTests} test cases.`
        );
      }
    } catch (err: any) {
      setConsoleOutput(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setRunningCode(false);
    }
  };

  const handleSubmit = async () => {
    if (!assignment) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post(`/assignments/${assignment._id}/submit`, {
        selectedOption,
        submittedCode,
        language,
        textAnswer,
      });

      if (res.data.success) {
        setSubmissionResult(res.data.data);
        setIsCompleted(true);
        await refreshUser();
        fetchHistory();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Streak Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-purple-100 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-200 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
                {user?.currentStreak || 1} Days Learning Streak
              </span>
              <span className="text-xs text-slate-400">Target: {user?.careerGoal || 'Full Stack Developer'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Daily Challenge Portal
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Solve one targeted engineering exercise every day to retain technical knowledge and build discipline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleGenerateAiChallenge}
              disabled={generatingAiChallenge}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>{generatingAiChallenge ? 'Generating with Gemini...' : 'Generate New AI Challenge'}</span>
            </button>

            {/* Tab Navigation */}
            <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button
                onClick={() => setActiveTab('today')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'today'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Today's Task
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <History className="w-4 h-4" />
                History ({history.length})
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'today' ? (
          loading ? (
            <div className="py-24 text-center">
              <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-500">Retrieving today's assignment challenge...</p>
            </div>
          ) : assignment ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Task Details Panel */}
              <div className="lg:col-span-1 space-y-6">
                <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
                      Topic: {assignment.relatedTopicId}
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      {assignment.totalMarks} Marks
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{assignment.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{assignment.description}</p>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 text-[10px]">Difficulty</p>
                      <p className="font-bold text-slate-800 capitalize mt-0.5">{assignment.difficulty}</p>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 text-[10px]">Estimated Time</p>
                      <p className="font-bold text-slate-800 mt-0.5">{assignment.estimatedMinutes} Mins</p>
                    </div>
                  </div>

                  {isCompleted && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 space-y-2">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Completed & Evaluated by Gemini AI!</span>
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-800">
                        Score awarded: {existingSubmission?.score ?? submissionResult?.score} / {assignment.totalMarks} marks.
                      </p>
                      <div className="p-3 bg-white rounded-xl border border-emerald-200/60 text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {existingSubmission?.feedback ?? submissionResult?.feedback}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Workspace / Editor Panel */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-6">
                  {error && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* MCQ Workspace */}
                  {assignment.type === 'mcq' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Choose the correct option:
                      </h4>
                      <div className="space-y-2.5">
                        {assignment.content.mcqOptions?.map((opt, idx) => (
                          <label
                            key={idx}
                            className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                              selectedOption === idx
                                ? 'border-brand-600 bg-brand-50/80 ring-2 ring-brand-500/20'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="mcq"
                              checked={selectedOption === idx}
                              onChange={() => setSelectedOption(idx)}
                              disabled={isCompleted}
                              className="text-brand-600 focus:ring-brand-500"
                            />
                            <span className="text-xs font-medium text-slate-800">{opt.text}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Coding Workspace */}
                  {assignment.type === 'coding' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Code2 className="w-4 h-4 text-brand-600" />
                          Code Editor (Isolated Sandbox)
                        </h4>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700"
                        >
                          <option value="python">Python 3</option>
                          <option value="javascript">JavaScript (Node.js)</option>
                        </select>
                      </div>

                      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-inner">
                        <Editor
                          height="280px"
                          language={language === 'python' ? 'python' : 'javascript'}
                          value={submittedCode}
                          onChange={(val) => setSubmittedCode(val || '')}
                          theme="vs-dark"
                          options={{
                            minimap: { enabled: false },
                            fontSize: 13,
                            lineNumbers: 'on',
                            scrollBeyondLastLine: false,
                            automaticLayout: true,
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          disabled={runningCode}
                          onClick={handleRunSandbox}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>{runningCode ? 'Executing Sandbox...' : 'Run Test Cases'}</span>
                        </button>
                      </div>

                      {consoleOutput && (
                        <div className="p-3.5 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl border border-slate-800">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Sandbox Console Output:</p>
                          <pre className="whitespace-pre-wrap">{consoleOutput}</pre>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Theory / Debugging Workspace */}
                  {(assignment.type === 'theory' || assignment.type === 'debugging') && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-brand-600" />
                        Detailed Technical Explanation
                      </h4>
                      <textarea
                        rows={8}
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        disabled={isCompleted}
                        placeholder="Write your explanation, code snippets, or architectural justification here..."
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 leading-relaxed"
                      />
                    </div>
                  )}

                  {/* Action Button */}
                  {!isCompleted ? (
                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmit}
                        className="px-8 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md text-sm flex items-center gap-2 disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Evaluating with Gemini AI...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-amber-300" />
                            <span>Submit Solution for AI Evaluation</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400">Streak credited for today!</span>
                      <button
                        type="button"
                        onClick={handleGenerateAiChallenge}
                        disabled={generatingAiChallenge}
                        className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Practice Another AI Challenge</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 bg-white rounded-3xl border border-dashed border-slate-300 text-center space-y-4">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No challenge scheduled for today</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Generate today's personalized industry engineering task using Gemini AI!
              </p>
              <button
                onClick={handleGenerateAiChallenge}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Generate Challenge Now
              </button>
            </div>
          )
        ) : (
          /* History View */
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-700">Past Submission History</h3>
            {history.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {history.map((item) => (
                  <div
                    key={item._id}
                    className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-full capitalize">
                          {item.assignmentId?.type || 'Coding'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(item.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {item.assignmentId?.title || 'Daily Exercise'}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.feedback}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs text-slate-400 block">Score Earned</span>
                      <span className="text-lg font-black text-emerald-600">
                        {item.score} / {item.maxScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 bg-white rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
                No past submissions recorded yet. Complete today's task above!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
