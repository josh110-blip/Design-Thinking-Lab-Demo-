import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ModuleAssessment } from '../types';
import Editor from '@monaco-editor/react';
import {
  Clock,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Play,
  ArrowRight,
  ArrowLeft,
  Bookmark,
  RotateCcw,
  Send,
  Camera,
  Mic,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Award,
} from 'lucide-react';

export const ModuleExamPage: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assessment, setAssessment] = useState<ModuleAssessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Answers Map: questionId -> answer
  const [answers, setAnswers] = useState<
    Record<
      string,
      {
        selectedOptions?: string[];
        codeSolution?: string;
        language?: string;
        isMarkedForReview?: boolean;
        visited?: boolean;
      }
    >
  >({});

  // Monaco Sandbox State
  const [selectedLanguage, setSelectedLanguage] = useState<string>('python');
  const [customInput, setCustomInput] = useState<string>('');
  const [executingCode, setExecutingCode] = useState<boolean>(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);

  // Timer & Submission
  const [timeLeft, setTimeLeft] = useState<number>(60 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [resultModalData, setResultModalData] = useState<any | null>(null);

  // Proctoring States (JEE / CodeTantra SEA)
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenViolations, setFullscreenViolations] = useState(0);
  const [showFullscreenModal, setShowFullscreenModal] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [tabWarning, setTabWarning] = useState<string | null>(null);

  // Media Sensors
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioAnomaly, setAudioAnomaly] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // 1. Enter Fullscreen
  const enterFullscreen = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if ((document.documentElement as any).webkitRequestFullscreen) {
        await (document.documentElement as any).webkitRequestFullscreen();
      }
      setIsFullscreen(true);
      setShowFullscreenModal(false);
    } catch (err) {
      console.warn('Fullscreen entry prevented:', err);
    }
  }, []);

  // 2. Fetch Module Assessment
  useEffect(() => {
    const fetchAssessment = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/module-assessments/${moduleId}`);
        if (res.data.success) {
          setAssessment(res.data.data);
          setTimeLeft((res.data.data.durationMinutes || 60) * 60);
          enterFullscreen();
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Error loading module assessment');
      } finally {
        setLoading(false);
      }
    };

    if (moduleId) {
      fetchAssessment();
    }
  }, [moduleId, enterFullscreen]);

  // 3. Proctoring Listeners (Fullscreen & Tab Switches)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
      setIsFullscreen(isFull);
      if (!isFull) {
        setFullscreenViolations((v) => {
          const next = v + 1;
          return next;
        });
        setShowFullscreenModal(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          if (next > 3) {
            setTabWarning('CRITICAL: Tab switch limit exceeded (> 3). Auto-submitting assessment.');
            handleFinalSubmit(next);
          } else {
            setTabWarning(`⚠️ Security Notice: Tab switch detected (${next}/3 limit).`);
          }
          return next;
        });
      }
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
        (e.ctrlKey && e.key.toLowerCase() === 'u')
      ) {
        e.preventDefault();
        setTabWarning('⚠️ Developer shortcuts are locked in the CodeTantra SEA exam environment.');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 4. Start Live Camera & Voice Sensors
  useEffect(() => {
    let stream: MediaStream | null = null;
    let animId: number;

    const startMedia = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, frameRate: 15 },
          audio: true,
        });

        setCameraActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          const mic = ctx.createMediaStreamSource(stream);
          mic.connect(analyser);

          const pcmData = new Uint8Array(analyser.frequencyBinCount);
          const checkAudio = () => {
            analyser.getByteFrequencyData(pcmData);
            let sum = 0;
            for (let i = 0; i < pcmData.length; i++) sum += pcmData[i];
            const avg = sum / pcmData.length;
            const normalized = Math.min(100, Math.round((avg / 128) * 100));
            setAudioLevel(normalized);
            setAudioAnomaly(normalized > 65);
            animId = requestAnimationFrame(checkAudio);
          };
          animId = requestAnimationFrame(checkAudio);
        }
      } catch (e) {
        console.warn('Sensors standby:', e);
      }
    };

    startMedia();

    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  // 5. Timer Countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = assessment?.questions[currentIdx];

  const getCurrentAnswer = () => {
    if (!currentQ) return {};
    return answers[currentQ._id] || {};
  };

  const updateCurrentAnswer = (patch: Partial<(typeof answers)[string]>) => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ._id]: { ...(prev[currentQ._id] || {}), ...patch, visited: true },
    }));
  };

  // Run Code in Sandbox
  const handleRunCode = async () => {
    if (!currentQ) return;
    setExecutingCode(true);
    setConsoleOutput(null);

    const codeToRun =
      getCurrentAnswer().codeSolution ||
      currentQ.starterCode?.[selectedLanguage] ||
      '';

    try {
      const res = await api.post('/exams/execute-code', {
        language: selectedLanguage,
        code: codeToRun,
        customInput,
      });

      if (res.data.success) {
        setConsoleOutput(
          res.data.data.output ||
            res.data.data.error ||
            `Passed ${res.data.data.passedTests} of ${res.data.data.totalTests} sample test cases.`
        );
      }
    } catch (err: any) {
      setConsoleOutput(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setExecutingCode(false);
    }
  };

  // Final Submit Assessment with Gated Check
  const handleFinalSubmit = async (forcedSwitches?: number) => {
    if (submitting || !moduleId) return;
    setSubmitting(true);

    const formattedAnswers = Object.keys(answers).map((qId) => ({
      questionId: qId,
      selectedOptions: answers[qId].selectedOptions,
      codeSolution: answers[qId].codeSolution,
      language: answers[qId].language || selectedLanguage,
    }));

    try {
      const res = await api.post(`/module-assessments/${moduleId}/submit`, {
        answers: formattedAnswers,
        tabSwitches: forcedSwitches !== undefined ? forcedSwitches : tabSwitches,
      });

      if (res.data.success) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        setResultModalData(res.data.data);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-slate-300">Calibrating CodeTantra SEA Proctored Examination...</p>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-white">Module Access Gated</h2>
          <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
          <button
            onClick={() => navigate('/roadmap')}
            className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs"
          >
            Return to Learning Roadmap
          </button>
        </div>
      </div>
    );
  }

  // Question status helper for palette
  const getPaletteClass = (idx: number, q: any) => {
    const ans = answers[q._id];
    const isCurrent = currentIdx === idx;
    const isAnswered =
      ans?.selectedOptions?.length ||
      (ans?.codeSolution && ans.codeSolution.trim().length > 10);
    const isMarked = ans?.isMarkedForReview;

    let base = 'w-10 h-10 rounded-lg text-xs font-bold flex items-center justify-center border transition-all ';
    if (isCurrent) base += 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 scale-105 z-10 ';

    if (isMarked && isAnswered) return base + 'bg-purple-600 border-purple-400 text-white relative';
    if (isMarked) return base + 'bg-purple-700 border-purple-500 text-white';
    if (isAnswered) return base + 'bg-emerald-600 border-emerald-400 text-white shadow-sm';
    if (ans?.visited) return base + 'bg-rose-600 border-rose-400 text-white';
    return base + 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700';
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      {/* ==================================================== */}
      {/* 1. SEA / JEE EXAMINATION TOP BAR                     */}
      {/* ==================================================== */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-black text-white text-xs shadow-md">
            SEA
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-white">{assessment.title}</span>
              <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md font-bold uppercase">
                Gated Exam
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Candidate: <span className="text-white font-semibold">{user?.fullName}</span> | Reg:{' '}
              <span className="text-amber-400 font-mono font-bold">{user?.studentRegNo || 'STU-2026'}</span>
            </p>
          </div>
        </div>

        {/* Center Timer */}
        <div className="flex items-center gap-3">
          <div
            className={`px-4 py-1.5 rounded-xl font-mono text-sm font-black flex items-center gap-2 border shadow-inner ${
              timeLeft < 300
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                : 'bg-slate-800 text-amber-400 border-slate-700'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          {!isFullscreen && (
            <button
              onClick={enterFullscreen}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 animate-bounce shadow-md"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          )}
        </div>

        {/* Right Submit */}
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Submit your assessment for scoring and module progression unlock?')) {
              handleFinalSubmit();
            }
          }}
          disabled={submitting}
          className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-xs shadow-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{submitting ? 'Submitting...' : 'SUBMIT EXAM'}</span>
        </button>
      </header>

      {/* Security alert bar */}
      {tabWarning && (
        <div className="bg-rose-950/95 border-b border-rose-800 px-4 py-2 text-xs text-rose-200 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />
            <span className="font-semibold">{tabWarning}</span>
          </div>
          <button
            onClick={() => setTabWarning(null)}
            className="text-[11px] text-rose-300 hover:text-white underline font-bold px-2 py-0.5 rounded bg-rose-900/60"
          >
            Acknowledge
          </button>
        </div>
      )}

      {/* ==================================================== */}
      {/* 2. SPLIT WORKSPACE: QUESTION & MONACO SANDBOX        */}
      {/* ==================================================== */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Question Details & Inputs */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/70 border-r border-slate-800">
          {/* Question Subheader */}
          <div className="h-10 bg-slate-900 px-6 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
            <span className="font-bold text-white">
              Question {currentIdx + 1} of {assessment.questions.length}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400 font-bold">+{currentQ?.marks || 4} Marks</span>
              <span className="text-slate-600">•</span>
              <span className="text-rose-400 font-bold">-{currentQ?.negativeMarks || 1} Neg. Mark</span>
            </div>
          </div>

          {/* Question Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {currentQ && (
              <div className="max-w-4xl space-y-6">
                {/* Prompt Card */}
                <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {currentQ.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400">
                      Passing Score: <strong className="text-emerald-400">{assessment.passingScore}%</strong>
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {currentQ.prompt}
                  </h3>
                </div>

                {/* MCQ Options */}
                {(currentQ.type === 'MCQ_SINGLE' || currentQ.type === 'MCQ_MULTI') && currentQ.options && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Select Option(s):
                    </p>
                    <div className="space-y-2.5">
                      {currentQ.options.map((opt) => {
                        const isSelected = getCurrentAnswer().selectedOptions?.includes(opt.id);
                        return (
                          <div
                            key={opt.id}
                            onClick={() => {
                              if (currentQ.type === 'MCQ_SINGLE') {
                                updateCurrentAnswer({ selectedOptions: [opt.id] });
                              } else {
                                const current = getCurrentAnswer().selectedOptions || [];
                                const updated = current.includes(opt.id)
                                  ? current.filter((x) => x !== opt.id)
                                  : [...current, opt.id];
                                updateCurrentAnswer({ selectedOptions: updated });
                              }
                            }}
                            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-3.5 ${
                              isSelected
                                ? 'bg-brand-600/20 border-brand-500 text-white ring-1 ring-brand-500/50'
                                : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                                isSelected
                                  ? 'border-brand-400 bg-brand-500 text-white'
                                  : 'border-slate-600 text-slate-400'
                              }`}
                            >
                              {opt.id}
                            </div>
                            <span className="text-xs sm:text-sm font-medium">{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Monaco Editor for Coding Questions */}
                {currentQ.type === 'CODING' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-slate-950 p-3 rounded-t-2xl border border-slate-800">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-brand-400" />
                        <span className="text-xs font-bold text-slate-300">Monaco Multi-Language Sandbox</span>
                        <select
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="ml-3 px-3 py-1 bg-slate-850 border border-slate-700 rounded-lg text-xs font-bold text-slate-200"
                        >
                          <option value="python">Python 3</option>
                          <option value="javascript">JavaScript (Node.js)</option>
                          <option value="cpp">C++ (GCC)</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={executingCode}
                        onClick={handleRunCode}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{executingCode ? 'Compiling...' : 'Run Code'}</span>
                      </button>
                    </div>

                    <div className="h-80 border-x border-b border-slate-800 rounded-b-2xl overflow-hidden shadow-inner">
                      <Editor
                        height="100%"
                        language={selectedLanguage === 'cpp' ? 'cpp' : selectedLanguage}
                        theme="vs-dark"
                        value={
                          getCurrentAnswer().codeSolution !== undefined
                            ? getCurrentAnswer().codeSolution
                            : currentQ.starterCode?.[selectedLanguage] || ''
                        }
                        onChange={(val) =>
                          updateCurrentAnswer({
                            codeSolution: val || '',
                            language: selectedLanguage,
                          })
                        }
                        options={{
                          minimap: { enabled: false },
                          fontSize: 13,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                          automaticLayout: true,
                        }}
                      />
                    </div>

                    {consoleOutput && (
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 font-mono text-xs text-slate-200">
                        <p className="text-slate-500 font-bold mb-1">Execution Output:</p>
                        <pre className="whitespace-pre-wrap">{consoleOutput}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Action Footer */}
          <footer className="h-16 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  updateCurrentAnswer({ visited: true });
                  if (currentIdx < assessment.questions.length - 1) setCurrentIdx((p) => p + 1);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md"
              >
                <span>Save & Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  updateCurrentAnswer({ selectedOptions: [], codeSolution: '', isMarkedForReview: false });
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Response</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  updateCurrentAnswer({ isMarkedForReview: true, visited: true });
                  if (currentIdx < assessment.questions.length - 1) setCurrentIdx((p) => p + 1);
                }}
                className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Mark for Review & Next</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === assessment.questions.length - 1}
                onClick={() => setCurrentIdx((p) => Math.min(assessment.questions.length - 1, p + 1))}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        </div>

        {/* Right Side: Proctoring HUD & Palette */}
        <aside className="w-80 bg-slate-950 p-4 flex flex-col justify-between shrink-0 overflow-y-auto border-l border-slate-800 space-y-4">
          {/* Proctoring HUD */}
          <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 space-y-3 shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                CodeTantra SEA Proctor
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Active
              </span>
            </div>

            {/* Webcam feed */}
            <div className="relative w-full h-36 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
              {!cameraActive && (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-slate-500 text-xs">
                  <Camera className="w-6 h-6 mb-1 text-slate-600" />
                  <span>Proctoring Standby</span>
                </div>
              )}
              <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] text-white/80 font-mono bg-black/60 px-2 py-0.5 rounded">
                <span>{user?.studentRegNo || 'STU-ID'}</span>
                <span>{new Date().toLocaleTimeString()}</span>
              </div>
            </div>

            {/* Voice Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-400 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5 text-slate-400" />
                  Voice Sensor:
                </span>
                <span className={`font-mono text-[10px] font-bold ${audioAnomaly ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                  {audioAnomaly ? 'Voice Detected!' : `${audioLevel}% Normal`}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${audioAnomaly ? 'bg-rose-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(100, audioLevel)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="flex-1 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Question Palette
            </h4>
            <div className="grid grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1">
              {assessment.questions.map((q, idx) => (
                <button
                  key={q._id}
                  onClick={() => setCurrentIdx(idx)}
                  className={getPaletteClass(idx, q)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] space-y-1 text-slate-300">
              <p className="text-[10px] uppercase font-bold text-slate-400">JEE Legend</p>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-emerald-600" /> Answered
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-rose-600" /> Not Answered
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-purple-700" /> Marked Review
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-slate-800" /> Not Visited
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ==================================================== */}
      {/* 3. FULLSCREEN INTEGRITY WARNING MODAL                */}
      {/* ==================================================== */}
      {showFullscreenModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border-2 border-rose-500 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto text-rose-400">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <span className="px-3 py-1 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full text-xs font-bold uppercase">
                Proctoring Violation ({fullscreenViolations}/3)
              </span>
              <h2 className="text-xl font-black text-white mt-3">Fullscreen Mode Exited</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                CodeTantra SEA & JEE examination protocols require strict full-screen enforcement. Exiting fullscreen is recorded.
              </p>
            </div>
            <button
              onClick={enterFullscreen}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              <span>RETURN TO FULLSCREEN</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. GATED PROGRESSION EVALUATION RESULT MODAL         */}
      {/* ==================================================== */}
      {resultModalData && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="text-center space-y-3">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                  resultModalData.passed
                    ? 'bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400'
                    : 'bg-rose-500/20 border-2 border-rose-500 text-rose-400'
                }`}
              >
                {resultModalData.passed ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : (
                  <Lock className="w-8 h-8" />
                )}
              </div>

              <span
                className={`px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  resultModalData.passed
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}
              >
                {resultModalData.passed ? 'ASSESSMENT PASSED' : 'PASS CRITERIA NOT MET'}
              </span>

              <h2 className="text-2xl font-black text-white">
                {resultModalData.passed ? 'Module Completed!' : 'Retake Required'}
              </h2>

              <p className="text-xs text-slate-400">
                You scored{' '}
                <strong className="text-white text-sm">
                  {resultModalData.scorePercentage}%
                </strong>{' '}
                (Passing threshold: {resultModalData.passingScore}%).
              </p>
            </div>

            {/* Unlock Status Card */}
            {resultModalData.passed ? (
              <div className="p-4 bg-emerald-950/40 border border-emerald-800/80 rounded-2xl text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <Unlock className="w-4 h-4 text-emerald-400" />
                  <span>Gated Progression Unlocked!</span>
                </div>
                <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                  Current module status transitioned to <strong>COMPLETED</strong>.
                  {resultModalData.nextModuleUnlocked ? (
                    <>
                      {' '}Subsequent module (<strong>{resultModalData.nextModuleUnlocked.title}</strong>) is now <strong>UNLOCKED</strong> and ready for learning!
                    </>
                  ) : (
                    ' You have completed all modules in this roadmap!'
                  )}
                </p>
              </div>
            ) : (
              <div className="p-4 bg-rose-950/40 border border-rose-800/80 rounded-2xl text-xs space-y-2">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <Lock className="w-4 h-4 text-rose-400" />
                  <span>Subsequent Module Remains Locked</span>
                </div>
                <p className="text-[11px] text-rose-200/90 leading-relaxed">
                  In accordance with the gated progression rule, you must score at least{' '}
                  {resultModalData.passingScore}% to unlock the next module. Please review the curated tutorials and re-take the exam.
                </p>
              </div>
            )}

            <button
              onClick={() => navigate('/roadmap')}
              className="w-full py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold rounded-xl text-xs shadow-lg transition-all"
            >
              Return to Roadmap & Continue Learning
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
