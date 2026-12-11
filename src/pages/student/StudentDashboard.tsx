import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarClock,
  Sparkles,
  Clock,
  Bot,
  Send,
  ArrowRight,
  Download,
  MapPin,
} from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, downloadFileUrl } from '../../services/api';

interface DashboardData {
  stats: {
    newNotices: number;
    totalNotices: number;
    newMaterials: number;
    upcomingExams: number;
    upcomingEvents: number;
  };
  latestNotices: any[];
  upcomingExams: any[];
  nextExam: any | null;
  scheduleDay: string;
  isSundayFallback: boolean;
  todaysSchedule: any[];
  recentMaterials: any[];
  upcomingEvents: any[];
  pendingAssignments: any[];
}

function getCountdown(dateStr: string) {
  const target = new Date(`${dateStr}T09:00:00`);
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return { days: 0, hours: 0, label: 'Today / In Progress' };
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return { days, hours, label: `${days}d ${hours}h remaining` };
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick AI panel state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState<{ question: string; answer: string; sources: any[] } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    apiRequest<DashboardData & { success: boolean }>('/student/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Failed to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickAI = async (queryText?: string) => {
    const q = (queryText ?? aiPrompt).trim();
    if (!q || aiLoading) return;
    setAiLoading(true);
    setAiPrompt('');
    try {
      const res = await apiRequest<{ success: boolean; answer: string; sources: any[] }>(
        '/ai/chat',
        {
          method: 'POST',
          body: JSON.stringify({ message: q }),
        }
      );
      setAiReply({ question: q, answer: res.answer, sources: res.sources || [] });
    } catch (err: any) {
      showToast(err?.message || 'AI Assistant could not respond.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDownloadMaterial = async (id: number) => {
    try {
      const res = await apiRequest<{ file_url: string; file_name: string }>(
        `/materials/${id}/download`,
        { method: 'POST' }
      );
      downloadFileUrl(res.file_url, res.file_name);
      showToast(`Downloading ${res.file_name}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Download failed.', 'error');
    }
  };

  const sp = user?.student_profile;
  const headerGreeting = `Hello, ${user?.name || 'Student'} 👋`;
  const headerMeta = sp
    ? `${sp.year} · ${sp.semester} · ${sp.department} (${sp.branch})`
    : 'Academic Dashboard';

  return (
    <DashboardShell
      portal="student"
      pageTitle={headerGreeting}
      subtitle={headerMeta}
      action={
        <Link
          to="/student/ai-assistant"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Bot className="w-4 h-4" />
          <span>Open AI Assistant</span>
        </Link>
      }
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 h-80 rounded-xl bg-white border border-slate-200 animate-pulse" />
            <div className="lg:col-span-4 h-80 rounded-xl bg-white border border-slate-200 animate-pulse" />
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-xl bg-white border border-rose-200 p-6 text-sm text-rose-700">
          {error || 'Unable to display student dashboard.'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Academic Context Strip */}
          <div className="rounded-xl bg-[#0B1221] text-white border border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-slate-400">Academic Year: </span>
                <span className="font-semibold text-white">{sp?.year}</span>
              </div>
              <div>
                <span className="text-slate-400">Department: </span>
                <span className="font-semibold text-sky-400">{sp?.department}</span>
              </div>
              <div>
                <span className="text-slate-400">Branch: </span>
                <span className="font-semibold text-white">{sp?.branch}</span>
              </div>
              <div>
                <span className="text-slate-400">ID: </span>
                <span className="font-mono text-slate-200">{sp?.student_id}</span>
              </div>
            </div>
            <Link
              to="/student/profile"
              className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
            >
              View Profile →
            </Link>
          </div>

          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/student/notices"
              className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">New Notices</span>
                <Bell className="w-4 h-4 text-blue-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {data.stats.newNotices}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {data.stats.totalNotices} active circulars for {sp?.branch}
              </p>
            </Link>

            <Link
              to="/student/materials"
              className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">New Materials</span>
                <BookOpen className="w-4 h-4 text-sky-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {data.stats.newMaterials}
              </p>
              <p className="text-xs text-slate-500 mt-1">Notes, PPTs &amp; past papers</p>
            </Link>

            <Link
              to="/student/exams"
              className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Upcoming Exams</span>
                <CalendarClock className="w-4 h-4 text-blue-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {data.stats.upcomingExams}
              </p>
              <p className="text-xs text-slate-500 mt-1">Scheduled for {sp?.semester}</p>
            </Link>

            <Link
              to="/student/events"
              className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Upcoming Events</span>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {data.stats.upcomingEvents}
              </p>
              <p className="text-xs text-slate-500 mt-1">Department &amp; campus-wide</p>
            </Link>
          </div>

          {/* Main Dashboard 12-Col Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Columns */}
            <div className="lg:col-span-8 space-y-6">
              {/* Today's Schedule */}
              <section className="rounded-xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Today&apos;s Schedule
                    </h2>
                    <p className="text-xs text-slate-500">
                      {data.scheduleDay}
                      {data.isSundayFallback ? ' (Preview for Monday)' : ''} · {sp?.year} {sp?.branch}
                    </p>
                  </div>
                  <Link
                    to="/student/timetable"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    Full Timetable →
                  </Link>
                </div>

                {data.todaysSchedule.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">No classes scheduled for today.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.todaysSchedule.map((slot) => (
                      <div
                        key={slot.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {slot.subject}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {slot.faculty} · {slot.slot_type} · {slot.room}
                          </p>
                        </div>
                        <div className="font-mono text-xs font-medium text-blue-700 tabular-nums shrink-0 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {slot.start_time} – {slot.end_time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Latest Notices */}
              <section className="rounded-xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">Latest Notices</h2>
                  <Link
                    to="/student/notices"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    View All Notices →
                  </Link>
                </div>

                <div className="divide-y divide-slate-100">
                  {data.latestNotices.map((notice) => (
                    <div key={notice.id} className="py-4 first:pt-1 last:pb-1">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900">{notice.title}</h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {notice.category} · {notice.target_audience} ·{' '}
                            {String(notice.published_at).slice(0, 10)}
                          </p>
                          <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                            {notice.description}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-medium shrink-0 ${
                            notice.is_read ? 'text-slate-400' : 'text-blue-600'
                          }`}
                        >
                          {notice.is_read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recent Study Materials */}
              <section className="rounded-xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Recent Study Materials
                  </h2>
                  <Link
                    to="/student/materials"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    Browse Library →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.recentMaterials.map((mat) => (
                    <div
                      key={mat.id}
                      className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-medium text-sky-700">
                          {mat.subject} · {mat.category} · {mat.file_type}
                        </p>
                        <h3 className="text-sm font-semibold text-slate-900 mt-1 line-clamp-2">
                          {mat.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">By {mat.faculty_name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadMaterial(mat.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 w-fit"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download ({mat.file_size})</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right 4 Columns: Exam Countdown + Embedded AI Assistant Panel */}
            <div className="lg:col-span-4 space-y-6">
              {/* Exam Countdown */}
              <section className="rounded-xl bg-[#0B1221] text-white border border-slate-800 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-base font-bold text-white">Exam Countdown</h2>
                  <CalendarClock className="w-4 h-4 text-sky-400" />
                </div>

                {data.nextExam ? (
                  <>
                    <p className="text-xs text-sky-400 font-medium">{data.nextExam.exam_name}</p>
                    <h3 className="font-display text-xl font-bold text-white mt-1">
                      {data.nextExam.subject}
                    </h3>
                    <p className="font-mono text-2xl font-bold text-sky-400 tabular-nums mt-3">
                      {getCountdown(data.nextExam.date).label}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-800 space-y-1.5 text-xs text-slate-300">
                      <p className="font-mono">
                        Date: {data.nextExam.date} · {data.nextExam.start_time}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{data.nextExam.room}</span>
                      </p>
                    </div>
                    <Link
                      to="/student/exams"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
                    >
                      <span>View all {data.upcomingExams.length} upcoming exams</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-slate-300">No upcoming exams scheduled.</p>
                )}
              </section>

              {/* Embedded AI Assistant Panel */}
              <section className="rounded-xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-blue-600" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      AI Assistant
                    </h2>
                  </div>
                  <Link
                    to="/student/ai-assistant"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Full View
                  </Link>
                </div>

                <p className="text-xs text-slate-500 mb-3">
                  Ask about your exams, timetable, notices, or any course topic.
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {[
                    'When is my next exam?',
                    "What is today's schedule?",
                    'Show the latest notice.',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleQuickAI(prompt)}
                      className="text-xs px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition-colors text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {aiLoading && (
                  <div className="mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    Analyzing your department records...
                  </div>
                )}

                {aiReply && !aiLoading && (
                  <div className="mb-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 max-h-56 overflow-y-auto">
                    <p className="text-xs font-semibold text-slate-900">{aiReply.question}</p>
                    <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      {aiReply.answer}
                    </p>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleQuickAI();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ask CampusAI..."
                    className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading || !aiPrompt.trim()}
                    aria-label="Send question"
                    className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </section>

              {/* Upcoming Exams List */}
              <section className="rounded-xl bg-white border border-slate-200 p-6">
                <h2 className="font-display text-base font-bold text-slate-900 mb-3">
                  Upcoming Exams
                </h2>
                <div className="divide-y divide-slate-100">
                  {data.upcomingExams.map((ex) => (
                    <div key={ex.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{ex.subject}</p>
                        <p className="text-xs text-slate-500 truncate">{ex.room}</p>
                      </div>
                      <span className="font-mono text-xs text-slate-700 tabular-nums shrink-0">
                        {ex.date}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
