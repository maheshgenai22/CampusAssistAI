import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Bell,
  BookOpen,
  CalendarClock,
  ShieldCheck,
  Layers,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { SafeImage } from '../components/SafeImage';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#0B1221]/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandMark light />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#why-campusai" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Why CampusAI
            </a>
            <a href="#student-features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Students
            </a>
            <a href="#faculty-features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Faculty
            </a>
            <a href="#ai-assistant" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              AI Assistant
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#0B1221] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-sm font-medium text-sky-400 mb-3">
                CampusAI · AI Powered College Assistant
              </p>
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.1] mb-5"
                style={{ textWrap: 'balance' }}
              >
                Learn. Ask. Explore. Your College, Smarter.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                Centralize notices, study materials, exam schedules, timetables, assignments, and campus events in one role-aware academic workspace backed by an authorized AI assistant.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login/student"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-200 border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Login to Portal</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                <SafeImage
                  src="/src/assets/images/hero_campus_ai_1797002772885.jpg"
                  alt="Modern university academic innovation atrium with students collaborating"
                  className="w-full h-full object-cover"
                  fallbackLabel="CampusAI Academic Innovation Hub"
                />
              </div>
            </motion.div>
          </div>

          {/* Full-width metric strip below hero split */}
          <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">100%</p>
              <p className="text-sm text-slate-400 mt-1">Department & year-filtered content delivery</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-sky-400 tabular-nums">6 Roles</p>
              <p className="text-sm text-slate-400 mt-1">Student, Teacher, HOD, Dean, Principal, Staff</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">&lt; 2s</p>
              <p className="text-sm text-slate-400 mt-1">Grounded AI answers from verified notices</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-sky-400 tabular-nums">8 Modules</p>
              <p className="text-sm text-slate-400 mt-1">Notices, Notes, Exams, Timetable, Events & more</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why CampusAI? */}
      <section id="why-campusai" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-600 mb-2">Why CampusAI?</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ textWrap: 'balance' }}>
              Replace fragmented group chats with one authoritative campus system
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/60">
              <p className="font-mono text-xs text-blue-600 mb-3">01. Targeted Delivery</p>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                Zero irrelevant clutter
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                A 3rd Year AI & Data Science student automatically sees 3rd Year AI & DS notices, notes, exams, and college-wide announcements without sifting through other departments.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/60">
              <p className="font-mono text-xs text-blue-600 mb-3">02. Grounded Academic AI</p>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                Answers backed by real records
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Students ask natural questions like "When is my next exam?" or "What is today's schedule?" and receive accurate answers citing authorized college notices and timetables.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/60">
              <p className="font-mono text-xs text-blue-600 mb-3">03. Faculty Command Center</p>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                Publish once, reach the right cohort
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Principals, Deans, HODs, and Professors publish materials, schedule exams, track assignment submissions, and monitor student engagement from one clean portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Capabilities: Student & Faculty Features */}
      <section id="student-features" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-blue-600 mb-2">Built for Every Academic Role</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ textWrap: 'balance' }}>
                Dedicated portals for students and college administration
              </h2>
            </div>
            <p className="lg:col-span-6 text-base text-slate-600 leading-relaxed">
              Every API route and dashboard module enforces role-based access control. Students receive tailored academic feeds while faculty manage curriculum assets and institutional communications.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Student Portal Card (span 2) */}
            <div className="lg:col-span-2 p-8 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold text-sky-600 mb-1">Student Experience</p>
                  <h3 className="font-display text-2xl font-bold text-slate-900">
                    Personalized Academic Workspace
                  </h3>
                </div>
                <Link
                  to="/login/student"
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
                >
                  Student Login →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex items-start gap-3">
                  <Bell className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Smart Notifications</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Search, filter, mark notices as read, and download official circulars instantly.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Study Materials & Question Papers</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Filter lecture notes, PPTs, and past papers by subject and semester.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CalendarClock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Exams & Live Countdown</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Track days remaining to your next paper alongside hall numbers and timings.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">Today&apos;s Schedule & Assignments</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Daily lectures, lab venues, and direct assignment deadline submissions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Faculty Portal Card */}
            <div id="faculty-features" className="p-8 rounded-xl bg-[#0B1221] text-white border border-slate-800">
              <p className="text-xs font-semibold text-sky-400 mb-1">Faculty & Admin</p>
              <h3 className="font-display text-2xl font-bold text-white mb-4">
                Institutional Control
              </h3>
              <ul className="space-y-3 text-sm text-slate-300 mb-6">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Target notices by Year, Dept &amp; Branch</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Upload Notes, PDFs, Slides &amp; Papers</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Schedule Exams &amp; Weekly Timetables</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Monitor Engagement &amp; Submissions</span>
                </li>
              </ul>
              <Link
                to="/login/faculty"
                className="inline-flex items-center gap-2 text-sm font-semibold text-sky-400 hover:text-sky-300"
              >
                <span>Faculty Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Spotlight */}
      <section id="ai-assistant" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <SafeImage
                src="/src/assets/images/feature_ai_assistant_1797002773085.jpg"
                alt="Student study desk using CampusAI academic workspace"
                className="w-full h-full object-cover"
                fallbackLabel="CampusAI Study Assistant"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 mb-2">
              <Bot className="w-4 h-4" />
              <span>Authorized Campus Intelligence</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4" style={{ textWrap: 'balance' }}>
              Ask CampusAI anything about your courses, exams, or campus
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              Our modular AI service connects securely on the backend to your department&apos;s verified notices, uploaded study notes, exam timetables, and assignment deadlines—while keeping all API credentials strictly server-side.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                &ldquo;When is my next exam?&rdquo;
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                &ldquo;Give me Data Structures notes.&rdquo;
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                &ldquo;What is today&apos;s schedule?&rdquo;
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                &ldquo;Explain AVL tree rotations simply.&rdquo;
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works & Institutional Benefits */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-600 mb-2">How It Works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Three steps from campus publication to student clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="p-6 rounded-xl bg-white border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                01. Faculty Publish Targeted Data
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Faculty upload notes, notices, exams, and events with explicit year, department, and semester targeting.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                02. JWT Role Filtering Enforces Scope
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Students log in with their Student ID and automatically see only authorized academic records for their cohort.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                03. Instant Search &amp; AI Assistance
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Students browse dashboards, download study materials, submit assignments, and query CampusAI anytime.
              </p>
            </div>
          </div>

          {/* Final Conversion Banner */}
          <div className="rounded-xl bg-[#0B1221] text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                Ready to explore the live CampusAI platform?
              </h3>
              <p className="text-slate-300 text-sm sm:text-base max-w-xl">
                Sign in with the pre-configured 3rd Year AI &amp; DS student account or the HOD faculty portal to test every feature immediately.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Launch Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span aria-hidden="true">·</span>
            <span>AI Powered College Assistant</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login/student" className="hover:text-slate-900 transition-colors">
              Student Portal
            </Link>
            <Link to="/login/faculty" className="hover:text-slate-900 transition-colors">
              Faculty Portal
            </Link>
            <span>© {new Date().getFullYear()} CampusAI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
