import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, X, Paperclip } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

const YEARS = ['All', '1st Year', '2nd Year', '3rd Year', '4th Year'];
const DEPTS = [
  'All',
  'Artificial Intelligence and Data Science',
  'Computer Science and Engineering',
  'Electronics and Communication Engineering',
  'Mechanical Engineering',
];

export default function FacultyNotices() {
  const { showToast } = useToast();
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Academic');
  const [priority, setPriority] = useState('Normal');
  const [targetYear, setTargetYear] = useState('3rd Year');
  const [targetDepartment, setTargetDepartment] = useState('Artificial Intelligence and Data Science');
  const [targetBranch, setTargetBranch] = useState('AI & DS');
  const [status, setStatus] = useState('Published');
  const [scheduledAt, setScheduledAt] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadNotices = () => {
    setLoading(true);
    apiRequest<{ notices: any[] }>('/notices')
      .then((res) => setNotices(res.notices))
      .catch((err) => showToast(err?.message || 'Unable to load notices.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('Academic');
    setPriority('Normal');
    setTargetYear('3rd Year');
    setTargetDepartment('Artificial Intelligence and Data Science');
    setTargetBranch('AI & DS');
    setStatus('Published');
    setScheduledAt('');
    setAttachment(null);
  };

  const openEdit = (n: any) => {
    setEditingId(n.id);
    setTitle(n.title);
    setDescription(n.description);
    setCategory(n.category);
    setPriority(n.priority || 'Normal');
    setTargetYear(n.target_year);
    setTargetDepartment(n.target_department);
    setTargetBranch(n.target_branch);
    setStatus(n.status);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const audience =
        targetYear === 'All' && targetDepartment === 'All'
          ? 'All Students'
          : `${targetYear} ${targetBranch !== 'All' ? targetBranch : targetDepartment}`.trim();

      if (editingId) {
        await apiRequest(`/notices/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({
            title,
            description,
            category,
            priority,
            target_year: targetYear,
            target_department: targetDepartment,
            target_branch: targetBranch,
            target_audience: audience,
            status,
          }),
        });
        showToast('Notice updated.', 'success');
      } else {
        const fd = new FormData();
        fd.append('title', title);
        fd.append('description', description);
        fd.append('category', category);
        fd.append('priority', priority);
        fd.append('target_year', targetYear);
        fd.append('target_department', targetDepartment);
        fd.append('target_branch', targetBranch);
        fd.append('target_audience', audience);
        fd.append('status', status);
        if (scheduledAt) fd.append('scheduled_at', scheduledAt);
        if (attachment) fd.append('attachment', attachment);

        await apiRequest('/notices', { method: 'POST', body: fd });
        showToast('Notice published successfully.', 'success');
      }

      setShowForm(false);
      resetForm();
      loadNotices();
    } catch (err: any) {
      showToast(err?.message || 'Failed to save notice.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/notices/${id}`, { method: 'DELETE' });
      setNotices((prev) => prev.filter((n) => n.id !== id));
      showToast('Notice deleted.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete notice.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Notice Management"
      subtitle="Create, target, schedule, and publish institutional announcements"
      action={
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Notice</span>
        </button>
      }
    >
      {showForm && (
        <div className="mb-6 rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingId ? 'Edit Notice' : 'Publish New Notice'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Close form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Notice Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Internal Examination Notice"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                >
                  <option>Academic</option>
                  <option>Examination</option>
                  <option>Administration</option>
                  <option>Event</option>
                  <option>Workshop</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write complete announcement details..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Target Year</label>
                <select
                  value={targetYear}
                  onChange={(e) => setTargetYear(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {YEARS.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Target Department</label>
                <select
                  value={targetDepartment}
                  onChange={(e) => {
                    const v = e.target.value;
                    setTargetDepartment(v);
                    setTargetBranch(
                      v === 'All'
                        ? 'All'
                        : v.includes('Artificial')
                        ? 'AI & DS'
                        : v.includes('Computer')
                        ? 'CSE'
                        : v.includes('Electronics')
                        ? 'ECE'
                        : 'MECH'
                    );
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {DEPTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>Normal</option>
                  <option>High</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Publish Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>Published</option>
                  <option>Scheduled</option>
                </select>
              </div>
            </div>

            {!editingId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Attachment (Optional PDF / Document)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold"
                  />
                </div>
                {status === 'Scheduled' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Schedule Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                {submitting ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div key={n.id} className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-blue-600">{n.category}</span> · Target:{' '}
                    <span className="font-medium text-slate-800">{n.target_audience}</span> ·{' '}
                    <span className="font-mono">{n.status}</span> ·{' '}
                    <span className="font-mono">{n.read_count || 0} reads</span>
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900">{n.title}</h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(n)}
                    className="p-2 rounded-lg border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600"
                    aria-label="Edit notice"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    className="p-2 rounded-lg border border-slate-200 hover:border-rose-400 text-slate-600 hover:text-rose-600"
                    aria-label="Delete notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-600">{n.description}</p>
              {n.attachment_name && (
                <p className="text-xs text-blue-600 inline-flex items-center gap-1">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{n.attachment_name}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
