import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function FacultyTimetable() {
  const { showToast } = useToast();
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [day, setDay] = useState('Monday');
  const [subject, setSubject] = useState('');
  const [faculty, setFaculty] = useState('Dr. Kavita Deshmukh');
  const [startTime, setStartTime] = useState('03:30 PM');
  const [endTime, setEndTime] = useState('04:30 PM');
  const [room, setRoom] = useState('Room B-301');
  const [slotType, setSlotType] = useState('Lecture');
  const [submitting, setSubmitting] = useState(false);

  const loadSlots = () => {
    setLoading(true);
    apiRequest<{ timetable: any[] }>('/timetable')
      .then((res) => setSlots(res.timetable))
      .catch((err) => showToast(err?.message || 'Unable to load timetable.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/timetable', {
        method: 'POST',
        body: JSON.stringify({
          day,
          subject,
          faculty,
          start_time: startTime,
          end_time: endTime,
          room,
          slot_type: slotType,
          year: '3rd Year',
          department: 'Artificial Intelligence and Data Science',
          branch: 'AI & DS',
          semester: '5th Semester',
        }),
      });
      showToast('Timetable slot added.', 'success');
      setSubject('');
      loadSlots();
    } catch (err: any) {
      showToast(err?.message || 'Unable to add slot.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/timetable/${id}`, { method: 'DELETE' });
      setSlots((prev) => prev.filter((s) => s.id !== id));
      showToast('Slot removed.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Timetable Management"
      subtitle="Configure weekly lectures, labs, and mentoring sessions"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">Add Class Slot</h2>
          <form onSubmit={handleAdd} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Day</label>
                <select value={day} onChange={(e) => setDay(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  {DAYS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Session Type</label>
                <select value={slotType} onChange={(e) => setSlotType(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option>Lecture</option>
                  <option>Lab</option>
                  <option>Tutorial</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Applied NLP"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Faculty Name</label>
              <input
                type="text"
                required
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Start Time</label>
                <input
                  type="text"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">End Time</label>
                <input
                  type="text"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Classroom / Lab</label>
              <input
                type="text"
                required
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : 'Add Timetable Slot'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-slate-900">
              Active Timetable ({slots.length} slots)
            </h2>
          </div>
          {loading ? (
            <div className="p-8 text-sm text-slate-500">Loading timetable...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">Day</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Faculty</th>
                    <th className="py-3 px-4">Timing &amp; Room</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {slots.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-5 font-medium text-slate-900">{s.day}</td>
                      <td className="py-3 px-4 text-slate-800">
                        {s.subject}
                        <span className="block text-xs text-blue-600">{s.slot_type}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{s.faculty}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">
                        {s.start_time} – {s.end_time}
                        <span className="block font-sans text-slate-500">{s.room}</span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(s.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          aria-label="Delete slot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
