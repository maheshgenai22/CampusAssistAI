import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyAssignments() {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('2026-12-28 23:59');
  const [year, setYear] = useState('3rd Year');
  const [department, setDepartment] = useState('Artificial Intelligence and Data Science');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAssignments = () => {
    setLoading(true);
    apiRequest<{ assignments: any[] }>('/assignments')
      .then((res) => setAssignments(res.assignments))
      .catch((err) => showToast(err?.message || 'Unable to load assignments.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('subject', subject);
      fd.append('description', description);
      fd.append('deadline', deadline);
      fd.append('year', year);
      fd.append('department', department);
      fd.append('branch', department.includes('Artificial') ? 'AI & DS' : 'CSE');
      fd.append('semester', '5th Semester');
      if (attachment) fd.append('attachment', attachment);

      await apiRequest('/assignments', { method: 'POST', body: fd });
      showToast('Assignment published.', 'success');
      setTitle('');
      setSubject('');
      setDescription('');
      setAttachment(null);
      loadAssignments();
    } catch (err: any) {
      showToast(err?.message || 'Failed to publish assignment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/assignments/${id}`, { method: 'DELETE' });
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      showToast('Assignment deleted.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Assignments"
      subtitle="Publish coursework tasks, attach briefs, and monitor submission counts"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">Create Assignment</h2>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Assignment 4: Transformer Attention"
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
                  placeholder="Machine Learning"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
                <input
                  type="text"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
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
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Attachment (Optional)</label>
              <input
                type="file"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Publishing...' : 'Publish Assignment'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">
            Active Assignments ({assignments.length})
          </h2>
          {loading ? (
            <div className="h-40 bg-slate-50 rounded-lg animate-pulse" />
          ) : (
            <div className="divide-y divide-slate-100">
              {assignments.map((a) => (
                <div key={a.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-blue-600">{a.subject}</span> · Due{' '}
                      <span className="font-mono">{a.deadline}</span> ·{' '}
                      <span className="font-mono">{a.submissions_count || 0} submissions</span>
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{a.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{a.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    className="p-2 rounded-lg border border-slate-200 hover:border-rose-400 text-slate-500 hover:text-rose-600 shrink-0"
                    aria-label="Delete assignment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
