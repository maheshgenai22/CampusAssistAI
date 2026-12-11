import React, { useEffect, useState } from 'react';
import { Search, Download, Check } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest, downloadFileUrl } from '../../services/api';

export default function StudentNotices() {
  const { showToast } = useToast();
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const fetchNotices = async (q = search, cat = category) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: q, category: cat });
      const res = await apiRequest<{ notices: any[] }>(`/notices?${params.toString()}`);
      setNotices(res.notices);
    } catch (err: any) {
      showToast(err?.message || 'Unable to load notices.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const markAsRead = async (id: number) => {
    try {
      await apiRequest(`/notices/${id}/read`, { method: 'POST' });
      setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
      showToast('Notice marked as read.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update notice.', 'error');
    }
  };

  const categories = ['All', 'Academic', 'Examination', 'Administration', 'Event'];

  return (
    <DashboardShell
      portal="student"
      pageTitle="My Notices"
      subtitle="Official department and campus-wide announcements targeted to your cohort"
    >
      <div className="space-y-6">
        {/* Search & Filter Controls */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchNotices();
            }}
            className="relative flex-1 max-w-md"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                fetchNotices(e.target.value, category);
              }}
              placeholder="Search notices by title or keyword..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
          </form>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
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

        {/* Notices List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="rounded-xl bg-white border border-slate-200 p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No matching notices found</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <article
                key={notice.id}
                className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col gap-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-blue-600">{notice.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{notice.target_audience}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{String(notice.published_at).slice(0, 10)}</span>
                      {notice.priority === 'High' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-700">High Priority</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {notice.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {notice.is_read ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Read</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markAsRead(notice.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:border-blue-500 text-xs font-medium text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap"
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{notice.description}</p>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                  <span>Issued by {notice.author_name}</span>
                  {notice.attachment_url && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadFileUrl(notice.attachment_url, notice.attachment_name || 'notice.txt')
                      }
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Attachment ({notice.attachment_name})</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
