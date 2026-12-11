import React, { useEffect, useState } from 'react';
import { Search, Download, Eye, X, FileText } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest, downloadFileUrl } from '../../services/api';

export default function StudentMaterials() {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [subject, setSubject] = useState('All');
  const [previewItem, setPreviewItem] = useState<any | null>(null);

  const loadMaterials = async (q = search, cat = category, sub = subject) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: q, category: cat, subject: sub });
      const res = await apiRequest<{ materials: any[] }>(`/materials?${params.toString()}`);
      setMaterials(res.materials);
    } catch (err: any) {
      showToast(err?.message || 'Unable to load study materials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subject]);

  const handleDownload = async (item: any) => {
    try {
      const res = await apiRequest<{ file_url: string; file_name: string }>(
        `/materials/${item.id}/download`,
        { method: 'POST' }
      );
      downloadFileUrl(res.file_url, res.file_name);
      setMaterials((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, downloads_count: m.downloads_count + 1 } : m))
      );
      showToast(`Downloading ${res.file_name}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to download file.', 'error');
    }
  };

  const uniqueSubjects = ['All', 'Data Structures', 'DBMS', 'Machine Learning', 'Operating Systems'];
  const categories = ['All', 'Notes', 'Question Paper', 'Study Material', 'Slides'];

  return (
    <DashboardShell
      portal="student"
      pageTitle="Study Materials & Notes"
      subtitle="Lecture notes, slides, and university question papers for your curriculum"
    >
      <div className="space-y-6">
        {/* Filter Toolbar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadMaterials(e.target.value, category, subject);
                }}
                placeholder="Search notes, question papers, or topics..."
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:border-blue-600"
            >
              {uniqueSubjects.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Subjects' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Materials Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : materials.length === 0 ? (
          <div className="rounded-xl bg-white border border-slate-200 p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No study materials found</p>
            <p className="text-xs text-slate-500 mt-1">Adjust your subject or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {materials.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-blue-600">
                      {item.subject} · {item.category}
                    </span>
                    <span className="font-mono">
                      {item.file_type} · {item.file_size}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1.5">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-2">{item.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    <span>By {item.faculty_name}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{item.downloads_count} downloads</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-slate-400 text-xs font-medium text-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Metadata Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-5 leading-relaxed">{previewItem.description}</p>
            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-b border-slate-100 py-4 mb-5">
              <div>
                <dt className="text-slate-500">Subject</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{previewItem.subject}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Category &amp; Format</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {previewItem.category} ({previewItem.file_type})
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Faculty</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{previewItem.faculty_name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Target Cohort</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {previewItem.year} · {previewItem.semester}
                </dd>
              </div>
            </dl>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDownload(previewItem);
                  setPreviewItem(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
