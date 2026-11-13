import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { UserRoadmap, RoadmapModule, CuratedResource, ResourceType } from '../types';
import {
  Sparkles,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  Play,
  Layers,
  ArrowRight,
  BookOpen,
  Video,
  Code2,
  GitBranch,
  ExternalLink,
  Plus,
  RefreshCw,
  X,
  Award,
  Zap,
  ShieldCheck,
  ChevronRight,
  Compass,
} from 'lucide-react';

export const RoadmapPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [roadmap, setRoadmap] = useState<UserRoadmap | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedModule, setSelectedModule] = useState<RoadmapModule | null>(null);
  const [activeResourceTab, setActiveResourceTab] = useState<ResourceType | 'ALL'>('ALL');

  // AI Custom Module Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [customTopicInput, setCustomTopicInput] = useState<string>('');
  const [addingModule, setAddingModule] = useState<boolean>(false);

  // AI Regenerate Roadmap Modal
  const [showRegenModal, setShowRegenModal] = useState<boolean>(false);
  const [selectedCareerPath, setSelectedCareerPath] = useState<string>(
    user?.careerGoal || 'Full Stack Developer'
  );
  const [selectedSkillLevel, setSelectedSkillLevel] = useState<string>('Intermediate');
  const [regenerating, setRegenerating] = useState<boolean>(false);

  // Resource Curator Refresh state
  const [curatingResources, setCuratingResources] = useState<boolean>(false);

  useEffect(() => {
    fetchUserRoadmap();
  }, []);

  const fetchUserRoadmap = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user-roadmaps');
      if (res.data.success) {
        setRoadmap(res.data.data);
        if (selectedModule) {
          const updated = res.data.data.modules.find((m: any) => m._id === selectedModule._id);
          if (updated) setSelectedModule(updated);
        }
      }
    } catch (err) {
      console.error('Error fetching user roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomModule = async () => {
    if (!customTopicInput.trim()) return;
    setAddingModule(true);
    try {
      const res = await api.post('/user-roadmaps/add-module', {
        topicTitle: customTopicInput.trim(),
      });
      if (res.data.success) {
        setRoadmap(res.data.data);
        setCustomTopicInput('');
        setShowAddModal(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error adding module with RoadmapArchitectAgent');
    } finally {
      setAddingModule(false);
    }
  };

  const handleRegenerateRoadmap = async () => {
    setRegenerating(true);
    try {
      const res = await api.post('/user-roadmaps/generate', {
        careerPath: selectedCareerPath,
        skillLevel: selectedSkillLevel,
      });
      if (res.data.success) {
        setRoadmap(res.data.data);
        setSelectedModule(null);
        setShowRegenModal(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error generating roadmap');
    } finally {
      setRegenerating(false);
    }
  };

  const handleRefreshResources = async (modId: string) => {
    setCuratingResources(true);
    try {
      const res = await api.post(`/user-roadmaps/modules/${modId}/curate-resources`);
      if (res.data.success) {
        if (selectedModule) {
          setSelectedModule({ ...selectedModule, resources: res.data.data });
        }
        await fetchUserRoadmap();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error curating resources with ResourceCuratorAgent');
    } finally {
      setCuratingResources(false);
    }
  };

  // Completion calculation
  const totalModules = roadmap?.modules?.length || 0;
  const completedModules = roadmap?.modules?.filter((m) => m.status === 'COMPLETED').length || 0;
  const completionPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  // Filter resources by active tab
  const getFilteredResources = () => {
    if (!selectedModule?.resources) return [];
    if (activeResourceTab === 'ALL') return selectedModule.resources;
    return selectedModule.resources.filter((r) => r.type === activeResourceTab);
  };

  const getResourceTypeIcon = (type: ResourceType) => {
    switch (type) {
      case 'WEBSITE':
      case 'DOCUMENTATION':
        return <BookOpen className="w-4 h-4 text-brand-600" />;
      case 'YOUTUBE':
        return <Video className="w-4 h-4 text-rose-600" />;
      case 'TUTORIAL':
        return <Code2 className="w-4 h-4 text-emerald-600" />;
      case 'GIT_REPO':
        return <GitBranch className="w-4 h-4 text-purple-600" />;
      default:
        return <BookOpen className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* ==================================================== */}
        {/* HEADER BAR                                           */}
        {/* ==================================================== */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded-full border border-brand-200 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-brand-600" />
                Custom Roadmap Engine (Independent DAG)
              </span>
              <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 text-xs font-bold rounded-full border border-purple-200">
                Gated Progression
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {roadmap?.title || `${user?.careerGoal || 'Full Stack'} Learning Pathway`}
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Sequential competence curriculum generated by{' '}
              <strong className="text-purple-700 font-bold">RoadmapArchitectAgent</strong> with verified learning
              materials from <strong className="text-brand-700 font-bold">ResourceCuratorAgent</strong>.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Ask AI to Add Custom Module</span>
            </button>

            <button
              onClick={() => setShowRegenModal(true)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate Roadmap</span>
            </button>
          </div>
        </div>

        {/* ==================================================== */}
        {/* GATED PROGRESSION METRIC                             */}
        {/* ==================================================== */}
        <div className="p-6 bg-white rounded-3xl border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-brand-600" />
                Gated Pathway Progress
              </span>
              <span className="text-sm font-black text-brand-700 bg-brand-50 px-3 py-0.5 rounded-full border border-brand-200">
                {completionPercentage}% Passed ({completedModules} of {totalModules} Modules)
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-600 via-purple-600 to-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, completionPercentage)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
            <div className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span>{completedModules} Completed</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="w-3 h-3 rounded-full bg-slate-300" />
              <span>{totalModules - completedModules} Gated</span>
            </div>
          </div>
        </div>

        {/* ==================================================== */}
        {/* CUSTOM ROADMAP DAG / SEQUENTIAL MILESTONE TREE       */}
        {/* ==================================================== */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-500">
              RoadmapArchitectAgent is constructing your custom curriculum DAG...
            </p>
          </div>
        ) : (
          <div className="relative py-4">
            {/* Visual connecting branch path */}
            <div className="absolute left-8 top-10 bottom-10 w-1 bg-gradient-to-b from-brand-500 via-purple-500 to-slate-200 hidden md:block -z-0" />

            <div className="space-y-6">
              {roadmap?.modules?.map((mod, idx) => {
                const isLocked = mod.status === 'LOCKED';
                const isCompleted = mod.status === 'COMPLETED';
                const isInProgress = mod.status === 'IN_PROGRESS';
                const isUnlocked = mod.status === 'UNLOCKED';

                return (
                  <div
                    key={mod._id}
                    onClick={() => setSelectedModule(mod)}
                    className={`relative z-10 p-6 sm:p-7 rounded-3xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-xl ${
                      isCompleted
                        ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                        : isInProgress
                        ? 'bg-brand-50/50 border-brand-300 hover:border-brand-500 ring-2 ring-brand-500/20'
                        : isUnlocked
                        ? 'bg-white border-slate-200 hover:border-brand-400 hover:shadow-lg'
                        : 'bg-slate-50/80 border-slate-200 opacity-70 hover:opacity-90'
                    }`}
                  >
                    {/* Left node status indicator */}
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-md ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : isInProgress
                            ? 'bg-brand-600 text-white animate-pulse'
                            : isUnlocked
                            ? 'bg-white border-2 border-brand-600 text-brand-600'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-6 h-6" />
                        ) : isLocked ? (
                          <Lock className="w-5 h-5" />
                        ) : (
                          mod.orderIndex
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              isCompleted
                                ? 'bg-emerald-100 text-emerald-800'
                                : isInProgress
                                ? 'bg-brand-100 text-brand-800'
                                : isUnlocked
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {mod.status}
                          </span>

                          {mod.bestScore !== undefined && isCompleted && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              Score: {mod.bestScore}%
                            </span>
                          )}

                          <span className="text-xs text-slate-400">
                            {mod.resources?.length || 0} Curated Resources
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">{mod.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                          {mod.description}
                        </p>

                        {/* Subtopics pill preview */}
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {mod.topics?.slice(0, 4).map((topic, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-semibold"
                            >
                              {topic}
                            </span>
                          ))}
                          {mod.topics && mod.topics.length > 4 && (
                            <span className="text-[10px] text-slate-400 px-1 py-0.5">
                              +{mod.topics.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Action & Gate Badge */}
                    <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between gap-3 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Gated Assessment
                        </span>
                        <span className="text-xs font-extrabold text-slate-700">
                          70% Pass Threshold
                        </span>
                      </div>

                      {isLocked ? (
                        <div className="px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-bold flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Locked</span>
                        </div>
                      ) : isCompleted ? (
                        <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Passed & Unlocked</span>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/module-exam/${mod._id}`);
                          }}
                          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Launch Exam</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE DETAIL DRAWER & RESOURCE SECTION              */}
        {/* ==================================================== */}
        {selectedModule && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-sm flex justify-end animate-in fade-in">
            <div className="w-full max-w-xl bg-white h-full shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded-full">
                      Module {selectedModule.orderIndex}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        selectedModule.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedModule.status === 'LOCKED'
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-brand-100 text-brand-800'
                      }`}
                    >
                      {selectedModule.status}
                    </span>
                  </div>

                  <button
                    onClick={() => setSelectedModule(null)}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-xl font-black text-slate-900">{selectedModule.title}</h2>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {selectedModule.description}
                  </p>
                </div>

                {/* Subtopics Covered */}
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Subtopics Covered
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedModule.topics?.map((topic, i) => (
                      <div
                        key={i}
                        className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                        <span>{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ============================================== */}
                {/* CATEGORIZED RESOURCES (ResourceCuratorAgent)   */}
                {/* ============================================== */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                        Curated Learning Resources
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Audited by <strong className="text-purple-600">ResourceCuratorAgent</strong>
                      </p>
                    </div>

                    <button
                      onClick={() => handleRefreshResources(selectedModule._id)}
                      disabled={curatingResources}
                      className="px-2.5 py-1 text-brand-600 hover:bg-brand-50 rounded-lg text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${curatingResources ? 'animate-spin' : ''}`} />
                      <span>{curatingResources ? 'Curating...' : 'Refresh'}</span>
                    </button>
                  </div>

                  {/* Resource Category Tabs */}
                  <div className="flex flex-wrap gap-1.5 pb-2">
                    {(['ALL', 'DOCUMENTATION', 'YOUTUBE', 'TUTORIAL', 'GIT_REPO'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveResourceTab(tab)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${
                          activeResourceTab === tab
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {tab === 'ALL' ? 'All' : tab.replace('_', ' ')}
                      </button>
                    ))}
                  </div>

                  {/* Resource Cards */}
                  <div className="space-y-2.5">
                    {getFilteredResources().map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3.5 bg-slate-50 hover:bg-purple-50 rounded-2xl border border-slate-200 hover:border-purple-200 block transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs mt-0.5">
                              {getResourceTypeIcon(res.type)}
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                                {res.title}
                              </h5>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {res.careerAlignmentNote}
                              </p>
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 shrink-0 mt-1" />
                        </div>

                        <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-200/60 text-[10px] font-semibold text-slate-500">
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Relevance: {Math.round(res.relevanceScore * 100)}%
                          </span>
                          <span>Est. Time: {res.estimatedTimeMinutes} Mins</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* ============================================== */}
                {/* GATED MODULE ASSESSMENT GATEWAY                */}
                {/* ============================================== */}
                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-purple-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      Gated Module Exam Requirements
                    </span>
                    <span className="text-brand-700 bg-white px-2 py-0.5 rounded-md border border-purple-200">
                      70% Required
                    </span>
                  </div>
                  <ul className="text-[11px] text-purple-900/80 space-y-1 list-disc list-inside">
                    <li>Fullscreen Lock & CodeTantra SEA anti-cheating monitoring</li>
                    <li>MCQ single/multi selection with JEE negative marking (+4 / -1)</li>
                    <li>Inbuilt Monaco Code Sandbox with instant test runner</li>
                    <li>
                      <strong>Progression Gate:</strong> Passing unlocks Module {selectedModule.orderIndex + 1}
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Action */}
              <div className="pt-6 border-t border-slate-100 mt-6">
                {selectedModule.status === 'LOCKED' ? (
                  <button
                    disabled
                    className="w-full py-3 bg-slate-200 text-slate-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Locked: Complete Previous Module Assessment First</span>
                  </button>
                ) : (
                  <button
                    onClick={() => navigate(`/module-exam/${selectedModule._id}`)}
                    className="w-full py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold rounded-xl text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      {selectedModule.status === 'COMPLETED'
                        ? 'Retake Assessment (Improve Score)'
                        : 'Launch Proctored Module Exam'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODAL: ASK ROADMAP ARCHITECT AGENT TO ADD MODULE    */}
        {/* ==================================================== */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Add Custom Roadmap Node
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      RoadmapArchitectAgent will validate & append
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Enter Technical Topic or Skill
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Docker & Kubernetes Containerization"
                    value={customTopicInput}
                    onChange={(e) => setCustomTopicInput(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-[11px] text-purple-900">
                  <p className="font-bold">What happens next:</p>
                  <ul className="list-disc list-inside mt-1 text-slate-600 text-[10px] space-y-0.5">
                    <li>RoadmapArchitectAgent verifies topic alignment with your career path</li>
                    <li>Generates custom subtopics and a CodeTantra-style assessment exam</li>
                    <li>ResourceCuratorAgent finds & verifies best tutorials, videos, and repos</li>
                  </ul>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowAddModal(false)}
                    disabled={addingModule}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCustomModule}
                    disabled={addingModule || !customTopicInput.trim()}
                    className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {addingModule ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Architecting Node...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Add to Roadmap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODAL: REGENERATE CUSTOM ROADMAP                     */}
        {/* ==================================================== */}
        {showRegenModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Regenerate Custom Roadmap
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Powered by RoadmapArchitectAgent
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowRegenModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Career Goal</label>
                  <select
                    value={selectedCareerPath}
                    onChange={(e) => setSelectedCareerPath(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="AI Engineer">AI Engineer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="Backend Engineer">Backend Engineer</option>
                    <option value="Frontend Engineer">Frontend Engineer</option>
                    <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Current Skill Level</label>
                  <select
                    value={selectedSkillLevel}
                    onChange={(e) => setSelectedSkillLevel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="Beginner">Beginner (Foundations)</option>
                    <option value="Intermediate">Intermediate (Industry Ready)</option>
                    <option value="Advanced">Advanced (High Scale / Principal)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowRegenModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRegenerateRoadmap}
                    disabled={regenerating}
                    className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-extrabold rounded-xl text-xs shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {regenerating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Generating Curriculum...</span>
                      </>
                    ) : (
                      <span>Generate Roadmap</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
