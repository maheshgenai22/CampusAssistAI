import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Building2, ArrowRight, ArrowLeft } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

export default function LoginSelection() {
  return (
    <div className="min-h-screen bg-[#0B1221] text-white flex flex-col">
      <header className="border-b border-slate-800/80 px-6 h-16 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link to="/">
          <BrandMark light />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-10">
            <p className="text-sm font-medium text-sky-400 mb-2">Role-Based Access</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
              Select your CampusAI portal
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Choose your academic role to access personalized coursework, institutional controls, and CampusAI assistance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Portal */}
            <Link
              to="/login/student"
              className="group p-8 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/70 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-lg bg-blue-600/20 border border-blue-500/30 text-sky-400 flex items-center justify-center mb-5">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white mb-2">
                  Student Portal
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  Access notices, study notes, exam schedules, daily timetables, assignments, campus events, and the AI Assistant tailored to your academic year and department.
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-sm font-semibold text-sky-400 group-hover:text-sky-300">
                <span>Continue as Student</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Faculty Portal */}
            <Link
              to="/login/faculty"
              className="group p-8 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/70 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center mb-5">
                  <Building2 className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white mb-2">
                  Faculty &amp; Administration
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  Dedicated command center for Principal, Dean, HOD, Professors, and Administrative Staff to publish targeted notices, upload materials, manage exams, and review analytics.
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-sm font-semibold text-indigo-300 group-hover:text-indigo-200">
                <span>Continue as Faculty / Admin</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
