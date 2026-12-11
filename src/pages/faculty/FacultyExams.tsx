import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyExams() {
  const { showToast } = useToast();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [examName, setExamName] = useState('Internal Assessment II');
  const [subject, setSubject] = useState('');
  const [subjectCode, setSubjectCode] = useState('AIDS305');
  const [date, setDate] = useState('2026-12-30');
  const [startTime, setStartTime] = useState('10:00 AM');
  const [endTime, setEndTime] = useState('12:00 PM');
  const [room, setRoom] = useState('Exam Hall A-204');
  const [year, setYear] = useState('3rd Year');
  const [department, setDepartment] = useState('Artificial Intelligence and Data Science');
  const [submitting, setSubmitting] = useState(false);

  const loadExams = () => {
    setLoading(true);
    apiRequest<{ exams: any[] }>('/exams')
      .then((res) => setExams(res.exams))
      .catch((err) => showToast(err?.message || 'Unable to load exams.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/exams', {
        method: 'POST',
        body: JSON.stringify({
          exam_name: examName,
          subject,
          subject_code: subjectCode,
          date,
          start_time: startTime,
          end_time: endTime,
          room,
          year,
          department,
          branch: department.includes('Artificial') ? 'AI & DS' : 'CSE',
          semester: '5th Semester',
        }),
      });
      showToast('Exam scheduled successfully.', 'success');
      setSubject('');
      loadExams();
    } catch (err: any) {
      showToast(err?.message || 'Unable to schedule exam.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/exams/${id}`, { method: 'DELETE' });
      setExams((prev) => prev.filter((ex) => ex.id !== id));
      showToast('Exam deleted.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Exam Management"
      subtitle="Schedule internal and semester exams with hall and cohort targeting"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">Schedule Exam</h2>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Exam Name</label>
              <input
                type="text"
                required
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Deep Learning"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Code</label>
                <input
                  type="text"
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Room</label>
                <input
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Target Year</label>
                <select value={year} onChange={(e) => setYear(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option>Artificial Intelligence and Data Science</option>
                  <option>Computer Science and Engineering</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Scheduling...' : 'Add Exam Slot'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-slate-900">
              Scheduled Examinations ({exams.length})
            </h2>
          </div>
          {loading ? (
            <div className="p-8 text-sm text-slate-500">Loading exams...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">Subject</th>
                    <th className="py-3 px-4">Date &amp; Time</th>
                    <th className="py-3 px-4">Room</th>
                    <th className="py-3 px-4">Cohort</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {exams.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-3 px-5 font-medium text-slate-900">
                        {ex.subject}
                        <span className="block text-xs text-slate-500">{ex.exam_name}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">
                        {ex.date}
                        <span className="block text-slate-500">{ex.start_time} – {ex.end_time}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{ex.room}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{ex.year} · {ex.branch}</td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(ex.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          aria-label="Delete exam"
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
