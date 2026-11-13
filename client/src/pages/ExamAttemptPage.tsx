import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Exam, ExamQuestion } from '../types';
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
  Eye,
  Camera,
  Mic,
  Volume2,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  User,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const ExamAttemptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [attemptId, setAttemptId] = useState<string | null>(location.state?.attemptId || null);
  const [exam, setExam] = useState<Exam | null>(location.state?.examData || null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  // Answers Map keyed by questionId
  const [answers, setAnswers] = useState<
    Record<
      string,
      {
        selectedOption?: number;
        codeSolution?: string;
        language?: string;
        theoryAnswer?: string;
        isMarkedForReview?: boolean;
        visited?: boolean;
      }
    >
  >({});

  // Coding states
  const [selectedLanguage, setSelectedLanguage] = useState<string>('python');
  const [customInput, setCustomInput] = useState<string>('');
  const [executingCode, setExecutingCode] = useState<boolean>(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);

  // Timer states (in seconds)
  const [timeLeft, setTimeLeft] = useState<number>(45 * 60);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);

  // ==========================================
  // JEE PROCTORING: FULLSCREEN & SENSOR STATES
  // ==========================================
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fullscreenViolations, setFullscreenViolations] = useState<number>(0);
  const [showFullscreenModal, setShowFullscreenModal] = useState<boolean>(false);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [tabWarning, setTabWarning] = useState<string | null>(null);

  // Camera & Voice states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [faceDetected, setFaceDetected] = useState<boolean>(true);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [audioAnomalyDetected, setAudioAnomalyDetected] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // 1. Enter Fullscreen Function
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
      console.warn('Fullscreen request blocked or failed:', err);
    }
  }, []);

  // 2. Fullscreen Listener & Tab Switch Prevention
  useEffect(() => {
    // Attempt fullscreen on component mount
    enterFullscreen();

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement || (document as any).webkitFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);

      if (!isCurrentlyFullscreen) {
        setFullscreenViolations((prev) => {
          const next = prev + 1;
          logProctoringTelemetry('fullscreen_exit', {
            violationCount: next,
            timestamp: new Date().toISOString(),
          });
          return next;
        });
        setShowFullscreenModal(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => {
          const next = prev + 1;
          setTabWarning(`⚠️ Security Warning: Tab switch / Window blur detected (${next}/3 limit).`);
          logProctoringTelemetry('tab_switch', {
            switchCount: next,
            timestamp: new Date().toISOString(),
          });
          return next;
        });
      }
    };

    // Prevent context menu (right click) and inspection shortcuts
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12, Ctrl+Shift+I, Ctrl+U, Alt+Tab warning
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'C' || e.key === 'J')) ||
        (e.ctrlKey && e.key === 'u')
      ) {
        e.preventDefault();
        setTabWarning('⚠️ Developer shortcut keys are locked during JEE proctored examination.');
        return false;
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
  }, [enterFullscreen]);

  // 3. Initialize Live Camera & Voice Monitoring
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let animFrame: number;

    const startMediaSensors = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, frameRate: 15 },
          audio: true,
        });

        activeStream = stream;
        setMediaStream(stream);
        setCameraActive(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Web Audio API Level Meter
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          const analyser = audioCtx.createAnalyser();
          analyserRef.current = analyser;
          analyser.fftSize = 256;
          const mic = audioCtx.createMediaStreamSource(stream);
          mic.connect(analyser);

          const pcmData = new Uint8Array(analyser.frequencyBinCount);
          const checkVolume = () => {
            analyser.getByteFrequencyData(pcmData);
            let sum = 0;
            for (let i = 0; i < pcmData.length; i++) {
              sum += pcmData[i];
            }
            const avg = sum / pcmData.length;
            const normalized = Math.min(100, Math.round((avg / 128) * 100));
            setAudioLevel(normalized);

            // Anomaly trigger if sound level is high (voice detected)
            if (normalized > 65) {
              setAudioAnomalyDetected(true);
              logProctoringTelemetry('audio_anomaly', { level: normalized });
            } else {
              setAudioAnomalyDetected(false);
            }

            animFrame = requestAnimationFrame(checkVolume);
          };
          animFrame = requestAnimationFrame(checkVolume);
        }
      } catch (err) {
        console.warn('Camera/Voice proctoring feed inactive:', err);
        setCameraActive(false);
      }
    };

    startMediaSensors();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
      if (animFrame) {
        cancelAnimationFrame(animFrame);
      }
    };
  }, []);

  const logProctoringTelemetry = (eventType: string, metadata: any) => {
    if (!attemptId) return;
    api.post('/proctoring/event', {
      attemptId,
      eventType,
      confidence: 1.0,
      metadata,
    }).catch((e) => console.warn('Telemetry log silent warning', e));
  };

  // 4. Load Exam and Attempt
  useEffect(() => {
    if (!exam) {
      loadExamAttempt();
    } else {
      setQuestions(exam.questions || []);
      if (location.state?.maxAllowedEndTime) {
        const remaining = Math.max(
          0,
          Math.floor((new Date(location.state.maxAllowedEndTime).getTime() - Date.now()) / 1000)
        );
        setTimeLeft(remaining);
      } else {
        setTimeLeft(exam.durationMinutes * 60);
      }
    }
  }, [id]);

  const loadExamAttempt = async () => {
    try {
      const res = await api.post(`/exams/${id}/start`);
      if (res.data.success) {
        setAttemptId(res.data.data.attemptId);
        setExam(res.data.data.exam);
        setQuestions(res.data.data.exam.questions || []);

        const remaining = Math.max(
          0,
          Math.floor((new Date(res.data.data.maxAllowedEndTime).getTime() - Date.now()) / 1000)
        );
        setTimeLeft(remaining);

        if (res.data.data.savedAnswers) {
          const map: any = {};
          res.data.data.savedAnswers.forEach((ans: any) => {
            map[ans.questionId] = {
              selectedOption: ans.selectedOption,
              codeSolution: ans.codeSolution,
              language: ans.language,
              theoryAnswer: ans.theoryAnswer,
              isMarkedForReview: ans.isMarkedForReview,
              visited: true,
            };
          });
          setAnswers(map);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to initialize exam attempt.');
      navigate('/exams');
    }
  };

  // 5. Timer Countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQ = questions[currentIdx];

  const getCurrentAnswer = () => {
    if (!currentQ) return {};
    return answers[currentQ._id] || {};
  };

  const updateCurrentAnswer = (patch: Partial<(typeof answers)[string]>) => {
    if (!currentQ) return;
    const current = answers[currentQ._id] || {};
    const updated = { ...current, ...patch, visited: true };
    setAnswers((prev) => ({
      ...prev,
      [currentQ._id]: updated,
    }));

    if (attemptId) {
      api.post(`/exams/${attemptId}/save-answer`, {
        questionId: currentQ._id,
        selectedOption: updated.selectedOption,
        codeSolution: updated.codeSolution,
        language: updated.language,
        theoryAnswer: updated.theoryAnswer,
        isMarkedForReview: updated.isMarkedForReview,
      }).catch((e) => console.warn('Autosave silent failure', e));
    }
  };

  // Run Code in Sandbox
  const handleRunCode = async () => {
    if (!currentQ) return;
    setExecutingCode(true);
    setConsoleOutput(null);

    const codeToRun =
      getCurrentAnswer().codeSolution ||
      currentQ.codingData?.starterCode?.[selectedLanguage] ||
      '';

    try {
      const res = await api.post('/exams/execute-code', {
        language: selectedLanguage,
        code: codeToRun,
        questionId: currentQ._id,
        customInput,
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
      setExecutingCode(false);
    }
  };

  // JEE Navigation Handlers
  const handleSaveAndNext = () => {
    updateCurrentAnswer({ visited: true });
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleMarkForReviewAndNext = () => {
    updateCurrentAnswer({ isMarkedForReview: true, visited: true });
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleClearResponse = () => {
    updateCurrentAnswer({
      selectedOption: undefined,
      codeSolution: undefined,
      theoryAnswer: undefined,
      isMarkedForReview: false,
    });
  };

  const handleFinalSubmit = async () => {
    if (submitting || !attemptId) return;
    setSubmitting(true);

    try {
      const res = await api.post(`/exams/${attemptId}/submit`);
      if (res.data.success) {
        // Exit fullscreen on submit
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        navigate(`/exams/results/${attemptId}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error finalizing exam attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  // Question Status Calculation for JEE Palette
  const answeredCount = Object.values(answers).filter(
    (a) =>
      a.selectedOption !== undefined ||
      (a.codeSolution && a.codeSolution.trim().length > 10) ||
      (a.theoryAnswer && a.theoryAnswer.trim().length > 10)
  ).length;

  const markedForReviewCount = Object.values(answers).filter((a) => a.isMarkedForReview).length;
  const answeredAndMarkedCount = Object.values(answers).filter(
    (a) =>
      a.isMarkedForReview &&
      (a.selectedOption !== undefined ||
        (a.codeSolution && a.codeSolution.trim().length > 10) ||
        (a.theoryAnswer && a.theoryAnswer.trim().length > 10))
  ).length;

  const notAnsweredCount = Object.values(answers).filter(
    (a) =>
      a.visited &&
      a.selectedOption === undefined &&
      (!a.codeSolution || a.codeSolution.trim().length <= 10) &&
      (!a.theoryAnswer || a.theoryAnswer.trim().length <= 10) &&
      !a.isMarkedForReview
  ).length;

  const notVisitedCount = questions.length - Object.keys(answers).length;

  const getQuestionPaletteBadge = (idx: number, q: ExamQuestion) => {
    const ans = answers[q._id];
    const isCurrent = currentIdx === idx;
    const isAnswered =
      ans?.selectedOption !== undefined ||
      (ans?.codeSolution && ans.codeSolution.trim().length > 10) ||
      (ans?.theoryAnswer && ans.theoryAnswer.trim().length > 10);
    const isMarked = ans?.isMarkedForReview;
    const isVisited = ans?.visited;

    let badgeClass = 'relative w-10 h-10 rounded-lg text-xs font-bold flex items-center justify-center border transition-all ';

    if (isCurrent) {
      badgeClass += 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900 scale-105 z-10 ';
    }

    if (isMarked && isAnswered) {
      // Violet with green dot (Answered & Marked for review)
      return (
        <button
          key={q._id}
          onClick={() => setCurrentIdx(idx)}
          className={badgeClass + 'bg-purple-600 border-purple-400 text-white shadow-sm'}
        >
          {idx + 1}
          <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400 border border-purple-600" />
        </button>
      );
    } else if (isMarked) {
      // Violet (Marked for review)
      return (
        <button
          key={q._id}
          onClick={() => setCurrentIdx(idx)}
          className={badgeClass + 'bg-purple-700 border-purple-500 text-white shadow-sm'}
        >
          {idx + 1}
        </button>
      );
    } else if (isAnswered) {
      // Green (Answered)
      return (
        <button
          key={q._id}
          onClick={() => setCurrentIdx(idx)}
          className={badgeClass + 'bg-emerald-600 border-emerald-400 text-white shadow-sm'}
        >
          {idx + 1}
        </button>
      );
    } else if (isVisited) {
      // Red (Not Answered)
      return (
        <button
          key={q._id}
          onClick={() => setCurrentIdx(idx)}
          className={badgeClass + 'bg-rose-600 border-rose-400 text-white shadow-sm'}
        >
          {idx + 1}
        </button>
      );
    } else {
      // Silver/Gray (Not Visited)
      return (
        <button
          key={q._id}
          onClick={() => setCurrentIdx(idx)}
          className={badgeClass + 'bg-slate-700/80 border-slate-600 text-slate-300 hover:bg-slate-600'}
        >
          {idx + 1}
        </button>
      );
    }
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col select-none overflow-hidden font-sans">
      {/* ==================================================== */}
      {/* 1. JEE NTA CBT PROCTORED HEADER                      */}
      {/* ==================================================== */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-md z-30">
        {/* Left: Test Info & JEE CBT Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-black text-white text-xs shadow-md">
            CBT
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-white tracking-wide">
                {exam?.title || 'JEE Standard Assessment Platform'}
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-md font-bold uppercase">
                {exam?.category} CBT
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Candidate: <span className="text-white font-semibold">{user?.fullName || 'Candidate'}</span> | Roll No:{' '}
              <span className="text-amber-400 font-mono font-bold">{user?.studentRegNo || 'JEE-2026-9021'}</span>
            </p>
          </div>
        </div>

        {/* Center: Live JEE Countdown Clock */}
        <div className="flex items-center gap-3">
          <div
            className={`px-4 py-1.5 rounded-xl font-mono text-sm sm:text-base font-black flex items-center gap-2.5 border shadow-inner ${
              timeLeft < 300
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                : 'bg-slate-800/90 text-amber-400 border-slate-700'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <div className="flex flex-col text-right">
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-sans font-bold leading-none">
                Time Remaining
              </span>
              <span>{formatTimer(timeLeft)}</span>
            </div>
          </div>

          {!isFullscreen && (
            <button
              onClick={enterFullscreen}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md animate-bounce"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full Screen</span>
            </button>
          )}
        </div>

        {/* Right: Submit Test Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-xs shadow-lg shadow-emerald-900/30 transition-all flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>SUBMIT TEST</span>
          </button>
        </div>
      </header>

      {/* Security alert bar if active */}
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
      {/* 2. MAIN SPLIT EXAM ROOM                              */}
      {/* ==================================================== */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Side: Question Display & Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/70 border-r border-slate-800">
          {/* Section Bar */}
          <div className="h-10 bg-slate-900 px-6 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white uppercase tracking-wider">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400 font-semibold">{currentQ?.category || 'General'}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-emerald-400 font-bold">+{currentQ?.marks || 5} Marks</span>
              <span className="text-slate-600">•</span>
              <span className="text-rose-400 font-bold">-{exam?.negativeMarkingPerWrong || 1} Neg. Mark</span>
            </div>
          </div>

          {/* Question Content & Interactive Answering */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {currentQ ? (
              <div className="max-w-4xl space-y-6">
                {/* Question Statement */}
                <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800/80 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {currentQ.type.toUpperCase()} Challenge
                    </span>
                    <span className="text-xs text-slate-400 capitalize">
                      Difficulty: <strong className="text-slate-200">{currentQ.difficulty}</strong>
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {currentQ.title}
                  </h2>
                  <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line font-mono bg-slate-950/60 p-4 rounded-xl border border-slate-800/60">
                    {currentQ.problemStatement}
                  </div>
                </div>

                {/* Multiple Choice Options */}
                {currentQ.type === 'mcq' && currentQ.mcqData && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Select Your Answer:
                    </p>
                    <div className="space-y-2.5">
                      {currentQ.mcqData.options.map((option) => {
                        const isSelected = getCurrentAnswer().selectedOption === option.id;
                        return (
                          <div
                            key={option.id}
                            onClick={() => updateCurrentAnswer({ selectedOption: option.id })}
                            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-3.5 ${
                              isSelected
                                ? 'bg-brand-600/20 border-brand-500 text-white ring-1 ring-brand-500/50 shadow-md'
                                : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                            }`}
                          >
                            <div
                              className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                                isSelected
                                  ? 'border-brand-400 bg-brand-500 text-white'
                                  : 'border-slate-600 text-slate-400'
                              }`}
                            >
                              {String.fromCharCode(65 + option.id)}
                            </div>
                            <span className="text-xs sm:text-sm font-medium">{option.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* CodeTantra-Style Monaco Editor Sandbox */}
                {currentQ.type === 'coding' && (
                  <div className="space-y-4">
                    {/* Monaco Editor Toolbar */}
                    <div className="flex items-center justify-between bg-slate-950 p-3 rounded-t-2xl border border-slate-800">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-brand-400" />
                        <span className="text-xs font-bold text-slate-300">Monaco Code Sandbox</span>
                        <select
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="ml-3 px-3 py-1 bg-slate-850 border border-slate-700 rounded-lg text-xs font-bold text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        >
                          <option value="python">Python 3</option>
                          <option value="javascript">Node.js (JavaScript)</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={executingCode}
                        onClick={handleRunCode}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow transition-all disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{executingCode ? 'Testing...' : 'Run & Test Code'}</span>
                      </button>
                    </div>

                    {/* Monaco Editor Component */}
                    <div className="h-80 border-x border-b border-slate-800 rounded-b-2xl overflow-hidden shadow-inner">
                      <Editor
                        height="100%"
                        language={selectedLanguage}
                        theme="vs-dark"
                        value={
                          getCurrentAnswer().codeSolution !== undefined
                            ? getCurrentAnswer().codeSolution
                            : currentQ.codingData?.starterCode?.[selectedLanguage] || ''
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

                    {/* Console & Test Case Output */}
                    {consoleOutput && (
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 font-mono text-xs text-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1.5 mb-1.5 font-bold">
                          <span>Sandbox Execution Console</span>
                          <button
                            onClick={() => setConsoleOutput(null)}
                            className="hover:text-white"
                          >
                            Clear
                          </button>
                        </div>
                        <pre className="whitespace-pre-wrap leading-relaxed">{consoleOutput}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                No question selected.
              </div>
            )}
          </div>

          {/* Bottom Action Footer (JEE NTA Standard Buttons) */}
          <footer className="h-16 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveAndNext}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <span>Save & Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleClearResponse}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Response</span>
              </button>

              <button
                type="button"
                onClick={handleMarkForReviewAndNext}
                className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Mark for Review & Next</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all flex items-center gap-1 disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all flex items-center gap-1 disabled:opacity-40"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </footer>
        </div>

        {/* ==================================================== */}
        {/* Right Side: JEE Proctoring HUD & Question Palette    */}
        {/* ==================================================== */}
        <aside className="w-80 bg-slate-950 p-4 flex flex-col justify-between shrink-0 overflow-y-auto border-l border-slate-800 space-y-4">
          {/* 1. JEE LIVE PROCTORING HUD BOX */}
          <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 space-y-3 shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                JEE Proctoring Shield
              </span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live
              </span>
            </div>

            {/* Live Camera View with Watermark */}
            <div className="relative w-full h-36 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />

              {!cameraActive && (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-slate-500 text-xs">
                  <Camera className="w-6 h-6 mb-1 text-slate-600" />
                  <span>Camera Standby</span>
                </div>
              )}

              {/* Watermark Overlay */}
              <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] text-white/80 font-mono bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                <span>{user?.studentRegNo || 'ID: 8842'}</span>
                <span>{new Date().toLocaleTimeString()}</span>
              </div>
            </div>

            {/* Audio Decibel Level & Anomaly Warning */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-400 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5 text-slate-400" />
                  Voice Monitor:
                </span>
                <span
                  className={`font-mono text-[10px] font-bold ${
                    audioAnomalyDetected ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                  }`}
                >
                  {audioAnomalyDetected ? 'Voice Detected!' : `${audioLevel}% Normal`}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    audioAnomalyDetected ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, audioLevel)}%` }}
                />
              </div>
            </div>

            {/* Security Integrity Indicators */}
            <div className="grid grid-cols-2 gap-2 text-[10px] pt-1 border-t border-slate-800/80">
              <div className="p-1.5 rounded-lg bg-slate-950/60 border border-slate-800/60">
                <span className="text-slate-400 block">Fullscreen Mode</span>
                <span className={`font-bold ${isFullscreen ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isFullscreen ? 'Protected' : 'Exited'}
                </span>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-950/60 border border-slate-800/60">
                <span className="text-slate-400 block">Focus Loss</span>
                <span className={`font-bold ${tabSwitchCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {tabSwitchCount} times
                </span>
              </div>
            </div>
          </div>

          {/* 2. JEE STANDARD QUESTION PALETTE & LEGEND */}
          <div className="flex-1 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Question Palette
            </h4>

            {/* Palette Grid */}
            <div className="grid grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1">
              {questions.map((q, idx) => getQuestionPaletteBadge(idx, q))}
            </div>

            {/* Official JEE Color Legend */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 text-[11px]">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                JEE Color Legend
              </p>
              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-emerald-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {answeredCount}
                  </span>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {notAnsweredCount}
                  </span>
                  <span>Not Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-slate-700 text-[10px] font-bold text-slate-300 flex items-center justify-center">
                    {notVisitedCount}
                  </span>
                  <span>Not Visited</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-purple-700 text-[10px] font-bold text-white flex items-center justify-center">
                    {markedForReviewCount}
                  </span>
                  <span>Marked Review</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ==================================================== */}
      {/* 3. FULLSCREEN INTEGRITY LOCK MODAL                   */}
      {/* ==================================================== */}
      {showFullscreenModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border-2 border-rose-500 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto text-rose-400">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
            </div>

            <div>
              <span className="px-3 py-1 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full text-xs font-bold uppercase">
                Proctoring Violation Recorded ({fullscreenViolations}/3)
              </span>
              <h2 className="text-xl font-black text-white mt-3">
                Fullscreen Environment Exited!
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                National Testing Agency and JEE examination guidelines require all proctored assessments to remain in full-screen mode. Exiting full-screen is prohibited and recorded.
              </p>
            </div>

            <button
              type="button"
              onClick={enterFullscreen}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              <span>RETURN TO FULLSCREEN MODE</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. JEE SUBMIT CONFIRMATION SUMMARY MODAL             */}
      {/* ==================================================== */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
            <div>
              <span className="px-3 py-1 bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-full text-xs font-bold uppercase">
                Examination Summary
              </span>
              <h2 className="text-xl font-black text-white mt-2">
                Submit Your Examination?
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Verify your question status breakdown below before final submission.
              </p>
            </div>

            {/* Summary Table */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Total Questions</span>
                <span className="text-base font-extrabold text-white">{questions.length}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60">
                <span className="text-emerald-400 block text-[10px]">Answered</span>
                <span className="text-base font-extrabold text-emerald-400">{answeredCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60">
                <span className="text-rose-400 block text-[10px]">Not Answered</span>
                <span className="text-base font-extrabold text-rose-400">{notAnsweredCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/60">
                <span className="text-purple-400 block text-[10px]">Marked for Review</span>
                <span className="text-base font-extrabold text-purple-400">{markedForReviewCount}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all"
              >
                Return to Test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-xs shadow-lg transition-all disabled:opacity-50"
              >
                {submitting ? 'Evaluating...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
