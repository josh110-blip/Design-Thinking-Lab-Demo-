import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  Camera,
  Mic,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  VideoOff,
  MicOff,
} from 'lucide-react';

export const ExamProctoringCheckPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const [cameraGranted, setCameraGranted] = useState<boolean>(false);
  const [micGranted, setMicGranted] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [checkingHardware, setCheckingHardware] = useState<boolean>(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [explicitConsent, setExplicitConsent] = useState<boolean>(false);
  const [startingExam, setStartingExam] = useState<boolean>(false);

  useEffect(() => {
    initHardware();

    return () => {
      // Clean up media stream on unmount
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const initHardware = async () => {
    setCheckingHardware(true);
    setPermissionError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam and audio media devices are not supported on this browser.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });

      setStream(mediaStream);
      setCameraGranted(true);
      setMicGranted(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Audio meter analysis
      setupAudioMeter(mediaStream);
    } catch (err: any) {
      console.warn('Hardware permission issue:', err);
      setPermissionError(
        err.name === 'NotAllowedError'
          ? 'Camera or microphone access was denied in your browser settings. Please grant permissions and retry.'
          : err.message || 'Could not connect to webcam/microphone. Ensure no other application is using them.'
      );
      setCameraGranted(false);
      setMicGranted(false);
    } finally {
      setCheckingHardware(false);
    }
  };

  const setupAudioMeter = (mediaStream: MediaStream) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const microphone = audioCtx.createMediaStreamSource(mediaStream);
      const javascriptNode = audioCtx.createScriptProcessor(2048, 1, 1);

      analyser.smoothingTimeConstant = 0.8;
      analyser.fftSize = 1024;

      microphone.connect(analyser);
      analyser.connect(javascriptNode);
      javascriptNode.connect(audioCtx.destination);

      javascriptNode.onaudioprocess = () => {
        const array = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(array);
        let values = 0;
        const length = array.length;
        for (let i = 0; i < length; i++) {
          values += array[i];
        }
        const average = values / length;
        setMicVolume(Math.min(100, Math.round((average / 128) * 100)));
      };
    } catch (e) {
      console.warn('Audio analyzer initialization issue:', e);
    }
  };

  const handleStartExam = async () => {
    setStartingExam(true);
    try {
      const res = await api.post(`/exams/${id}/start`);
      if (res.data.success) {
        // Pass attemptId to exam screen
        navigate(`/exams/${id}/attempt`, {
          state: {
            attemptId: res.data.data.attemptId,
            examData: res.data.data.exam,
            startTime: res.data.data.startTime,
            maxAllowedEndTime: res.data.data.maxAllowedEndTime,
          },
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to start examination attempt.');
    } finally {
      setStartingExam(false);
    }
  };

  // Device simulation fallback for test environments without physical webcam
  const handleSimulatePass = () => {
    setCameraGranted(true);
    setMicGranted(true);
    setPermissionError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-purple-100 shadow-xl p-8 sm:p-12 space-y-8">
        {/* Header */}
        <div>
          <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded-full border border-brand-200 flex items-center gap-1.5 w-max">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            Step 2: Hardware Readiness & Proctoring Calibration
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            System Device & Sensor Verification
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Please ensure your webcam is clear and your microphone is picking up sound before launching the examination workspace.
          </p>
        </div>

        {permissionError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{permissionError}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={initHardware}
                className="px-3.5 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 flex items-center gap-1 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Devices
              </button>
              <button
                type="button"
                onClick={handleSimulatePass}
                className="px-3.5 py-1.5 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300"
              >
                Bypass for Demo
              </button>
            </div>
          </div>
        )}

        {/* Dual Grid: Preview & Hardware Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Webcam Preview Container */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-950 aspect-video flex items-center justify-center border-2 border-purple-200 shadow-inner group">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />

            {!cameraGranted && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-slate-400 p-4 text-center">
                <VideoOff className="w-10 h-10 mb-2 text-slate-600" />
                <p className="text-xs font-semibold">Webcam Feed Inactive</p>
                <p className="text-[11px] text-slate-500 mt-1">Allow camera access to view preview</p>
              </div>
            )}

            {/* Live Status Overlay */}
            {cameraGranted && (
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] text-emerald-400 font-bold flex items-center gap-1.5 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Live Feed Active</span>
              </div>
            )}
          </div>

          {/* Device Checklist & Audio Bar */}
          <div className="space-y-5">
            {/* Camera Check */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    cameraGranted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Camera Check</h4>
                  <p className="text-[11px] text-slate-500">
                    {cameraGranted ? 'Face capture sensor online' : 'Camera permission needed'}
                  </p>
                </div>
              </div>
              {cameraGranted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              )}
            </div>

            {/* Microphone Check & Live Meter */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      micGranted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Microphone Input</h4>
                    <p className="text-[11px] text-slate-500">
                      {micGranted ? 'Audio level detected' : 'Microphone permission needed'}
                    </p>
                  </div>
                </div>
                {micGranted ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                )}
              </div>

              {/* Real-time volume bar */}
              {micGranted && (
                <div className="pt-1">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                    <span>Input Volume Sensor</span>
                    <span>{micVolume}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-100 rounded-full"
                      style={{ width: `${Math.max(4, micVolume)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Consent Policy */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={explicitConsent}
                  onChange={(e) => setExplicitConsent(e.target.checked)}
                  className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
                />
                <span>
                  I give explicit consent for proctoring event telemetry (face absence, tab switches, and audio spikes) to be recorded during this exam attempt.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/exams')}
            className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold"
          >
            Back to List
          </button>
          <button
            type="button"
            disabled={!cameraGranted || !micGranted || !explicitConsent || startingExam}
            onClick={handleStartExam}
            className="px-8 py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/25 text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {startingExam ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Launch Examination Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
