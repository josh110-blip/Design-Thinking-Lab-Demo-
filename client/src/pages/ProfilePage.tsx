import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Building,
  GraduationCap,
  Calendar,
  Hash,
  Compass,
  Award,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  Shield,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/students/profile');
      if (res.data.success) {
        setProfile(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Profile Card Header */}
        <div className="p-8 bg-white rounded-3xl border border-purple-100 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-lg shadow-brand-500/20 shrink-0">
              {user?.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{user?.fullName}</h1>
                <span className="px-2.5 py-0.5 bg-brand-50 text-brand-700 text-xs font-bold rounded-full border border-brand-200 capitalize">
                  {user?.role}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {user?.email}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                {user?.collegeName} • {user?.department}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col gap-2 shrink-0">
            <Link
              to="/onboarding"
              className="px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-xl text-xs transition-colors text-center"
            >
              Update Career Goal
            </Link>
          </div>
        </div>

        {/* Academic & University Details */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-brand-600" />
            University Academic Credentials
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-[11px] font-semibold text-slate-400">Registration Number</p>
              <p className="text-sm font-black text-slate-800 mt-1">{user?.studentRegNo || 'N/A'}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-[11px] font-semibold text-slate-400">Year of Study</p>
              <p className="text-sm font-black text-slate-800 mt-1">{user?.yearOfStudy || '3rd Year'}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-[11px] font-semibold text-slate-400">Target Role</p>
              <p className="text-sm font-black text-brand-700 mt-1">{profile?.careerGoal || user?.careerGoal || 'Full Stack'}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-[11px] font-semibold text-slate-400">Proficiency Tier</p>
              <p className="text-sm font-black text-emerald-600 capitalize mt-1">{profile?.skillLevel || 'Intermediate'}</p>
            </div>
          </div>
        </div>

        {/* Technical Profile & Skills */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-purple-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-brand-600" />
            Technical Roadmap & Interests
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Languages & Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {profile?.knownLanguages && profile.knownLanguages.length > 0 ? (
                  profile.knownLanguages.map((lang: string) => (
                    <span
                      key={lang}
                      className="px-3.5 py-1.5 bg-brand-50 border border-brand-200 text-brand-800 rounded-full text-xs font-bold"
                    >
                      {lang}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">JavaScript, Python, TypeScript</span>
                )}
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Short-Term Objective
              </p>
              <p className="text-xs text-slate-700 p-4 bg-slate-50 rounded-2xl border border-slate-200 leading-relaxed">
                {profile?.shortTermObjective || 'Preparation for tier-1 product software engineering internships and placements.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
