import React, { useEffect, useState } from 'react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyAnalytics() {
  const { showToast } = useToast();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/faculty/dashboard')
      .then((res) => setData(res))
      .catch((err) => showToast(err?.message || 'Unable to load analytics.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Reports & Analytics"
      subtitle="Institutional content engagement, downloads, notice reads, and cohort metrics"
    >
      {loading || !data ? (
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs font-semibold text-slate-500">Material Downloads</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
                {data.stats.totalDownloads}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs font-semibold text-slate-500">Notice Acknowledgements</p>
              <p className="font-mono text-3xl font-bold text-blue-600 tabular-nums mt-2">
                {data.stats.totalReads}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs font-semibold text-slate-500">Assignment Submissions</p>
              <p className="font-mono text-3xl font-bold text-emerald-600 tabular-nums mt-2">
                {data.stats.totalSubmissions}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-slate-200">
              <p className="text-xs font-semibold text-slate-500">CampusAI Chat Queries</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
                {data.stats.totalAIQueries}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-xl bg-white border border-slate-200 p-6">
              <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                Downloads by Resource Category
              </h2>
              <div className="space-y-4">
                {data.analytics.materialsByCategory.map((row: any) => {
                  const pct = Math.min(
                    100,
                    Math.round(((row.downloads || 0) / Math.max(1, data.stats.totalDownloads)) * 100)
                  );
                  return (
                    <div key={row.category}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-medium text-slate-800">
                          {row.category} ({row.count} resources)
                        </span>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          {row.downloads || 0} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl bg-white border border-slate-200 p-6">
              <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                Enrolled Students by Cohort
              </h2>
              <div className="divide-y divide-slate-100">
                {data.analytics.studentsByDepartment.map((row: any, idx: number) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{row.department}</p>
                      <p className="text-xs text-slate-500">
                        {row.year} · {row.branch}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
