import React, { useEffect, useState } from 'react';
import { CalendarClock, MapPin, Clock } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

function daysRemaining(dateStr: string) {
  const diff = new Date(`${dateStr}T09:00:00`).getTime() - Date.now();
  if (diff <= 0) return 'Completed / Today';
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return `${days} day${days === 1 ? '' : 's'} left`;
}

export default function StudentExams() {
  const { showToast } = useToast();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ exams: any[] }>('/exams')
      .then((res) => setExams(res.exams))
      .catch((err) => showToast(err?.message || 'Unable to load exams.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const todayStr = new Date().toISOString().split('T')[0];
  const upcoming = exams.filter((e) => e.date >= todayStr);
  const nextExam = upcoming[0] || null;

  return (
    <DashboardShell
      portal="student"
      pageTitle="Examination Schedule"
      subtitle="Upcoming assessments, hall assignments, and live countdown"
    >
      {loading ? (
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="space-y-6">
          {nextExam && (
            <div className="rounded-xl bg-[#0B1221] text-white border border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-sky-400 mb-1">
                  Next Scheduled Paper · {nextExam.exam_name}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {nextExam.subject}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 mt-3">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <CalendarClock className="w-4 h-4 text-sky-400" />
                    {nextExam.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="w-4 h-4 text-sky-400" />
                    {nextExam.start_time} – {nextExam.end_time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-400" />
                    {nextExam.room}
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 px-6 py-4 text-center shrink-0">
                <p className="text-xs text-slate-400 mb-1">Countdown</p>
                <p className="font-mono text-2xl font-bold text-sky-400 tabular-nums">
                  {daysRemaining(nextExam.date)}
                </p>
              </div>
            </div>
          )}

          {/* Full Exam Timetable */}
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Full Exam Timetable
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {exams.length} scheduled papers
              </span>
            </div>

            {exams.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No examination records available for your cohort yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Subject</th>
                      <th className="py-3 px-4">Exam</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Timing</th>
                      <th className="py-3 px-4">Room</th>
                      <th className="py-3 px-6 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {exams.map((ex) => (
                      <tr key={ex.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-6 font-medium text-slate-900">
                          {ex.subject}
                          <span className="block font-mono text-xs text-slate-500">
                            {ex.subject_code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{ex.exam_name}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-800 tabular-nums">
                          {ex.date}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                          {ex.start_time} – {ex.end_time}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{ex.room}</td>
                        <td className="py-3.5 px-6 text-right font-mono text-xs font-medium text-blue-700 tabular-nums">
                          {daysRemaining(ex.date)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
