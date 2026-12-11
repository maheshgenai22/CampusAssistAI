import React, { useEffect, useState } from 'react';
import { Download, Upload, CheckCircle2, Clock, X } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest, downloadFileUrl } from '../../services/api';

export default function StudentAssignments() {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAssignment, setActiveAssignment] = useState<any | null>(null);
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;
    if (!note.trim() && !file) {
      showToast('Please attach a file or enter a submission note/URL.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('submission_note', note.trim());
      if (file) fd.append('file', file);

      await apiRequest(`/assignments/${activeAssignment.id}/submit`, {
        method: 'POST',
        body: fd,
      });

      showToast('Assignment submitted successfully.', 'success');
      setActiveAssignment(null);
      setNote('');
      setFile(null);
      loadAssignments();
    } catch (err: any) {
      showToast(err?.message || 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      portal="student"
      pageTitle="Assignments"
      subtitle="Track deadlines, download briefs, and submit coursework"
    >
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : assignments.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-900">No assignments posted yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((item) => {
            const isSubmitted = item.submission_status === 'Submitted';
            return (
              <div
                key={item.id}
                className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-blue-600">{item.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>Assigned by {item.faculty_name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono inline-flex items-center gap-1 text-amber-700 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        Due {item.deadline}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">{item.title}</h2>
                  </div>

                  <div className="shrink-0">
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Submitted</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-amber-700">Pending Submission</span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

                {isSubmitted && item.submission_note && (
                  <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                    Submitted note: <span className="font-medium text-slate-800">{item.submission_note}</span>
                    {item.submitted_file_name && ` · File: ${item.submitted_file_name}`}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {item.attachment_url && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadFileUrl(item.attachment_url, item.attachment_name || 'brief.txt')
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Brief ({item.attachment_name})</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveAssignment(item);
                      setNote(item.submission_note || '');
                      setFile(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isSubmitted ? 'Update Submission' : 'Submit Assignment'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal */}
      {activeAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-blue-600">{activeAssignment.subject}</p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {activeAssignment.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAssignment(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Attach Solution File (PDF, ZIP, PY, IPYNB)
                </label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Submission Notes or Repository URL
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Describe your implementation or paste GitHub / Drive link..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveAssignment(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white"
                >
                  {submitting ? 'Submitting...' : 'Confirm Submission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
