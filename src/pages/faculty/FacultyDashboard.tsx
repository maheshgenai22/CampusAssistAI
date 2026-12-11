import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  FileText,
  CalendarClock,
  Users,
  Upload,
  Plus,
  BarChart3,
  Clock,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/faculty/dashboard')
      .then((res) => setData(res))
      .catch((err) => showToast(err?.message || 'Unable to load faculty dashboard.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const fp = user?.faculty_profile;

  return (
    <DashboardShell
      portal="faculty"
      pageTitle={`Welcome, ${user?.name || 'Faculty'}`}
      subtitle={fp ? `${fp.designation} · ${fp.department}` : 'College Administration Portal'}
      action={
        <Link
          to="/faculty/upload-material"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Material</span>
        </Link>
      }
    >
      {loading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
          <div className="h-72 rounded-xl bg-white border border-slate-200 animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Link to="/faculty/notices" className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Total Notices</span>
                <Bell className="w-4 h-4 text-blue-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{data.stats.totalNotices}</p>
              <p className="text-xs text-slate-500 mt-1">{data.stats.totalReads} student reads</p>
            </Link>

            <Link to="/faculty/upload-material" className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Total Materials</span>
                <BookOpen className="w-4 h-4 text-sky-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{data.stats.totalMaterials}</p>
              <p className="text-xs text-slate-500 mt-1">{data.stats.totalDownloads} downloads</p>
            </Link>

            <Link to="/faculty/notes" className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Total Notes</span>
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{data.stats.totalNotes}</p>
              <p className="text-xs text-slate-500 mt-1">Course notes modules</p>
            </Link>

            <Link to="/faculty/exams" className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Total Exams</span>
                <CalendarClock className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{data.stats.totalExams}</p>
              <p className="text-xs text-slate-500 mt-1">Scheduled assessments</p>
            </Link>

            <Link to="/faculty/students" className="p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Total Students</span>
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{data.stats.totalStudents}</p>
              <p className="text-xs text-slate-500 mt-1">Active enrolled profiles</p>
            </Link>
          </div>

          {/* Upload Quick Access */}
          <section className="rounded-xl bg-[#0B1221] text-white border border-slate-800 p-6">
            <h2 className="font-display text-base font-bold text-white mb-4">Upload Quick Access</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Publish Notice', to: '/faculty/notices', icon: Bell },
                { label: 'Upload Notes', to: '/faculty/upload-material', icon: Upload },
                { label: 'Add Assignment', to: '/faculty/assignments', icon: ClipboardCheck },
                { label: 'Schedule Exam', to: '/faculty/exams', icon: CalendarClock },
                { label: 'Edit Timetable', to: '/faculty/timetable', icon: Clock },
                { label: 'Create Event', to: '/faculty/events', icon: Sparkles },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex flex-col items-start gap-2 p-3.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-sky-500/70 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full text-sky-400">
                      <Icon className="w-4 h-4" />
                      <Plus className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <span className="text-xs font-semibold text-slate-200">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Recent Uploads */}
            <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-slate-900">Recent Uploads</h2>
                <Link to="/faculty/upload-material" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Manage All →
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {data.recentUploads.map((m: any) => (
                  <div key={m.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{m.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {m.subject} · {m.category} · {m.year} ({m.branch})
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                      {m.downloads_count} dl
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Student Engagement & Analytics */}
            <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <h2 className="font-display text-base font-bold text-slate-900">Student Engagement</h2>
                </div>
                <Link to="/faculty/analytics" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Full Report →
                </Link>
              </div>

              <div className="space-y-4">
                {data.analytics.materialsByCategory.map((row: any) => {
                  const pct = Math.min(100, Math.round(((row.downloads || 0) / Math.max(1, data.stats.totalDownloads)) * 100));
                  return (
                    <div key={row.category}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">
                          {row.category} ({row.count} files)
                        </span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {row.downloads || 0} downloads
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Assignment Submissions</p>
                  <p className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                    {data.stats.totalSubmissions}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">AI Assistant Queries</p>
                  <p className="font-mono text-lg font-bold text-blue-600 tabular-nums mt-0.5">
                    {data.stats.totalAIQueries}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Notices Overview */}
          <section className="rounded-xl bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-slate-900">Notices Overview</h2>
              <Link to="/faculty/notices" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                Manage Notices →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Title</th>
                    <th className="py-2.5 px-4">Audience</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 pl-4 text-right">Reads</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.noticesOverview.map((n: any) => (
                    <tr key={n.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">{n.title}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{n.target_audience}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{n.category}</td>
                      <td className="py-3 px-4 text-xs font-medium text-emerald-700">{n.status}</td>
                      <td className="py-3 pl-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {n.read_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
