import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Calendar, MapPin } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { SafeImage } from '../../components/SafeImage';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyEvents() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2027-01-15');
  const [time, setTime] = useState('10:00 AM - 03:00 PM');
  const [venue, setVenue] = useState('Main Auditorium');
  const [organizer, setOrganizer] = useState('Department of AI & DS');
  const [targetAudience, setTargetAudience] = useState('All Students');
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = () => {
    setLoading(true);
    apiRequest<{ events: any[] }>('/events')
      .then((res) => setEvents(res.events))
      .catch((err) => showToast(err?.message || 'Unable to load events.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('date', date);
      fd.append('time', time);
      fd.append('venue', venue);
      fd.append('organizer', organizer);
      fd.append('target_audience', targetAudience);
      fd.append('target_department', 'All');
      if (image) fd.append('image', image);

      await apiRequest('/events', { method: 'POST', body: fd });
      showToast('Event published.', 'success');
      setTitle('');
      setDescription('');
      setImage(null);
      loadEvents();
    } catch (err: any) {
      showToast(err?.message || 'Failed to publish event.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
      showToast('Event removed.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Campus Events"
      subtitle="Publish symposiums, workshops, and college-wide functions"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">Publish Event</h2>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Event Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., AI Ethics Panel Discussion"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
                <input
                  type="text"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Venue</label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Organizer</label>
                <input
                  type="text"
                  required
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Target Audience</label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Event Poster (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Publishing...' : 'Publish Event'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="h-48 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ) : (
            events.map((ev) => (
              <div key={ev.id} className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-36 h-28 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                  <SafeImage src={ev.image_url} alt={ev.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{ev.title}</h3>
                    <button
                      type="button"
                      onClick={() => handleDelete(ev.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 shrink-0"
                      aria-label="Delete event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      {ev.date} · {ev.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      {ev.venue}
                    </span>
                  </p>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{ev.description}</p>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
