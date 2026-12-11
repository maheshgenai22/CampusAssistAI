import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { SafeImage } from '../../components/SafeImage';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function StudentEvents() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ events: any[] }>('/events')
      .then((res) => setEvents(res.events))
      .catch((err) => showToast(err?.message || 'Unable to load events.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <DashboardShell
      portal="student"
      pageTitle="Campus Events"
      subtitle="Departmental symposiums, hackathons, and college-wide celebrations"
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-80 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          No upcoming events published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <article
              key={ev.id}
              className="rounded-xl bg-white border border-slate-200 overflow-hidden flex flex-col"
            >
              <div className="h-52 w-full bg-slate-900 overflow-hidden">
                <SafeImage
                  src={ev.image_url}
                  alt={ev.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={ev.title}
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-600 mb-1">
                    {ev.organizer} · {ev.target_audience}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                    {ev.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{ev.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    {ev.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {ev.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5 sm:col-span-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {ev.venue}
                  </span>
                  <span className="inline-flex items-center gap-1.5 sm:col-span-2 text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    Published by {ev.creator_name}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
