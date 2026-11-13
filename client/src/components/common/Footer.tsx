import React from 'react';
import { Compass, Heart, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-500 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                CareerPath <span className="text-brand-400">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-driven career roadmaps, daily coding assignments, and CodeTantra-inspired proctored assessments built for student career readiness.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-800/80 rounded-full text-[11px] text-emerald-400 border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>MongoDB Engine & Sandbox Active</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Career Roadmaps
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/roadmap?track=Full%20Stack%20Developer" className="hover:text-brand-400 transition-colors">
                  Full Stack Developer
                </Link>
              </li>
              <li>
                <Link to="/roadmap?track=AI%2FML%20Engineer" className="hover:text-brand-400 transition-colors">
                  AI / ML Engineer
                </Link>
              </li>
              <li>
                <Link to="/roadmap?track=DevOps%20Engineer" className="hover:text-brand-400 transition-colors">
                  DevOps & Cloud Engineer
                </Link>
              </li>
              <li>
                <Link to="/onboarding" className="hover:text-brand-400 transition-colors">
                  Explore All 12 Tech Tracks
                </Link>
              </li>
            </ul>
          </div>

          {/* Assessments & LMS */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Learning & Assessments
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/assignments" className="hover:text-brand-400 transition-colors">
                  Daily Tasks & Streaks
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-brand-400 transition-colors">
                  CodeTantra-Style Exams
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-brand-400 transition-colors">
                  AI Diagnostic Reports
                </Link>
              </li>
              <li>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                  Proctoring Shield Enabled
                </span>
              </li>
            </ul>
          </div>

          {/* Attribution & Open Source Notice */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Open Educational Attribution
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Learning pathway curricula are curated and inspired by community roadmaps from{' '}
              <a
                href="https://roadmap.sh"
                target="_blank"
                rel="noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5"
              >
                Roadmap.sh <ExternalLink className="w-3 h-3" />
              </a>
              . Built with respect for educational content licensing and fair open attribution.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} CareerPath AI. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for computer science students worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
};
