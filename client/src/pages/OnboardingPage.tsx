import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Compass,
  Code2,
  Server,
  Layers,
  Cpu,
  Database,
  BarChart3,
  Shield,
  Cloud,
  Terminal,
  CheckCircle2,
  ArrowRight,
  Clock,
  Target,
  Sparkles,
} from 'lucide-react';

const CAREER_OPTIONS = [
  { id: 'Full Stack Developer', title: 'Full Stack Developer', icon: Layers, desc: 'React, Node.js, Express, MongoDB, TypeScript, REST' },
  { id: 'Frontend Developer', title: 'Frontend Developer', icon: Code2, desc: 'HTML5, CSS3, Modern JS, React, Vue/Next.js, Tailwind' },
  { id: 'Backend Developer', title: 'Backend Developer', icon: Server, desc: 'Node.js, Go/Java, Microservices, Databases, Caching' },
  { id: 'AI/ML Engineer', title: 'AI / ML Engineer', icon: Cpu, desc: 'Math for ML, Python, PyTorch, Transformers, LLMs' },
  { id: 'Data Scientist', title: 'Data Scientist', icon: BarChart3, desc: 'Statistics, Predictive Modeling, Pandas, ML Pipelines' },
  { id: 'Data Analyst', title: 'Data Analyst', icon: Database, desc: 'SQL, PowerBI, Tableau, Python, Data Cleansing' },
  { id: 'DevOps Engineer', title: 'DevOps Engineer', icon: Terminal, desc: 'Linux, Docker, Kubernetes, CI/CD, Terraform, AWS' },
  { id: 'Cloud Engineer', title: 'Cloud Engineer', icon: Cloud, desc: 'AWS/GCP Architecture, Serverless, IAM, Networking' },
  { id: 'Cybersecurity Engineer', title: 'Cybersecurity Engineer', icon: Shield, desc: 'Network Security, Pen Testing, OWASP, Cryptography' },
  { id: 'Python Developer', title: 'Python Developer', icon: Terminal, desc: 'Python Core, Django/FastAPI, AsyncIO, Automation' },
  { id: 'Java Developer', title: 'Java Developer', icon: Code2, desc: 'Core Java, Spring Boot, Hibernate, Enterprise Design' },
  { id: 'Software Engineer', title: 'Software Engineer', icon: Compass, desc: 'DSA, System Design, OOP, Scalable Architecture' },
];

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [careerGoal, setCareerGoal] = useState('Full Stack Developer');
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [knownLanguages, setKnownLanguages] = useState<string[]>(['JavaScript', 'Python']);
  const [dailyHours, setDailyHours] = useState(2);
  const [shortTermObjective, setShortTermObjective] = useState('Campus Placement & Tier-1 Product Engineering');
  const [loading, setLoading] = useState(false);

  const toggleLanguage = (lang: string) => {
    if (knownLanguages.includes(lang)) {
      setKnownLanguages(knownLanguages.filter((l) => l !== lang));
    } else {
      setKnownLanguages([...knownLanguages, lang]);
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.put('/students/profile', {
        careerGoal,
        skillLevel,
        knownLanguages,
        technicalInterests: [careerGoal, ...knownLanguages],
        dailyAvailabilityHours: dailyHours,
        shortTermObjective,
      });
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      console.error('Error saving onboarding profile:', err);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-purple-50/70 via-white to-slate-100 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-purple-100 p-8 sm:p-12">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Step {step} of 2</span>
            <span>{step === 1 ? 'Target Career Selection' : 'Skill Background & Goals'}</span>
          </div>
          <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-indigo-600 transition-all duration-300"
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>
        </div>

        {step === 1 ? (
          <div>
            <div className="text-center max-w-xl mx-auto mb-8">
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">
                Step 1: Your Dream Tech Role
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                What career are you preparing for?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your career selection dynamically tailors your learning roadmap, daily code challenges, and assessment questions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[440px] overflow-y-auto p-1 pr-2">
              {CAREER_OPTIONS.map((opt) => {
                const IconComponent = opt.icon;
                const isSelected = careerGoal === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCareerGoal(opt.id)}
                    className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/80 shadow-md shadow-brand-500/10 ring-2 ring-brand-500/30'
                        : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-brand-600 fill-brand-100 shrink-0" />
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{opt.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {opt.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-8 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md text-sm flex items-center gap-2"
              >
                <span>Continue: Technical Survey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center max-w-xl mx-auto mb-8">
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">
                Step 2: Technical Background
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                Personalize Your Learning Pace
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Help the AI engine calibrate difficulty levels and recommend starting stages.
              </p>
            </div>

            <div className="space-y-6">
              {/* Skill level */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Current Programming Proficiency
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { val: 'beginner', label: 'Beginner', desc: 'Learning basics & syntax' },
                    { val: 'intermediate', label: 'Intermediate', desc: 'Built simple apps & projects' },
                    { val: 'advanced', label: 'Advanced', desc: 'Comfortable with full-stack / DSA' },
                  ].map((s) => (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => setSkillLevel(s.val as any)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        skillLevel === s.val
                          ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold ring-2 ring-brand-500/20'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                      }`}
                    >
                      <p className="text-xs font-bold">{s.label}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{s.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Known Languages */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Languages You Know or Want to Practice (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-2">
                  {['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'SQL', 'Go', 'PHP'].map((lang) => {
                    const isSelected = knownLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleLanguage(lang)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-brand-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Daily Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-600" /> Daily Availability
                  </label>
                  <select
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    <option value={1}>1 Hour / day (Casual pace)</option>
                    <option value={2}>2 Hours / day (Standard pace)</option>
                    <option value={3}>3 Hours / day (Accelerated)</option>
                    <option value={4}>4+ Hours / day (Intensive)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-brand-600" /> Primary Career Goal
                  </label>
                  <input
                    type="text"
                    value={shortTermObjective}
                    onChange={(e) => setShortTermObjective(e.target.value)}
                    placeholder="e.g. Placement at Tech Product Firm"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold"
              >
                Back to Tracks
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleFinish}
                className="px-8 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md text-sm flex items-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Launch My Personalized Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
