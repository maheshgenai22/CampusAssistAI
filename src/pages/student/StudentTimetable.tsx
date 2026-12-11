import React, { useEffect, useState } from 'react';
import { Clock, MapPin, User } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

const DAYS = ['All Week', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function StudentTimetable() {
  const { showToast } = useToast();
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const [selectedDay, setSelectedDay] = useState(
    DAYS.includes(todayName) ? todayName : 'All Week'
  );

  useEffect(() => {
    apiRequest<{ timetable: any[] }>('/timetable')
      .then((res) => setSlots(res.timetable))
      .catch((err) => showToast(err?.message || 'Unable to load timetable.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const visibleDays = selectedDay === 'All Week' ? DAYS.slice(1) : [selectedDay];

  return (
    <DashboardShell
      portal="student"
      pageTitle="Weekly Time Table"
      subtitle="Lectures, lab sessions, and mentoring schedule for your branch"
    >
      <div className="space-y-6">
        {/* Day Segmented Control */}
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-1">
          {DAYS.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedDay === day
                  ? 'bg-[#0B1221] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {day}
              {day === todayName ? ' (Today)' : ''}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : (
          <div className="space-y-6">
            {visibleDays.map((day) => {
              const daySlots = slots.filter((s) => s.day === day);
              return (
                <section key={day} className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                  <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {day}
                      {day === todayName && (
                        <span className="ml-2 text-xs font-medium text-blue-600">· Today</span>
                      )}
                    </h2>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {daySlots.length} session{daySlots.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {daySlots.length === 0 ? (
                    <p className="p-6 text-sm text-slate-500">No scheduled sessions on {day}.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs text-blue-600 font-semibold mb-0.5">
                              <span>{slot.slot_type}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-500 font-normal">{slot.semester}</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900">{slot.subject}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1">
                              <span className="inline-flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                {slot.faculty}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {slot.room}
                              </span>
                            </div>
                          </div>

                          <div className="font-mono text-xs font-semibold text-slate-800 tabular-nums inline-flex items-center gap-1.5 shrink-0">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            <span>
                              {slot.start_time} – {slot.end_time}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
