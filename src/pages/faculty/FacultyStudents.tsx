import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { SafeImage } from '../../components/SafeImage';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

export default function FacultyStudents() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('All');
  const [department, setDepartment] = useState('All');

  const loadStudents = (q = search, y = year, d = department) => {
    setLoading(true);
    const params = new URLSearchParams({ search: q, year: y, department: d });
    apiRequest<{ students: any[] }>(`/students?${params.toString()}`)
      .then((res) => setStudents(res.students))
      .catch((err) => showToast(err?.message || 'Unable to load students.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, department]);

  return (
    <DashboardShell
      portal="faculty"
      pageTitle="Student Directory"
      subtitle="Search and filter enrolled students across academic years and branches"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadStudents(e.target.value, year, department);
              }}
              placeholder="Search by student name, ID, or email..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="All">All Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="All">All Departments</option>
              <option value="AI & DS">AI &amp; DS</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-slate-500">Loading student directory...</div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No students match the selected filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Student</th>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Year &amp; Semester</th>
                    <th className="py-3 px-4">Branch</th>
                    <th className="py-3 px-4 text-right">CGPA</th>
                    <th className="py-3 px-6 text-right">Submissions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {students.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={st.avatar_url}
                            alt={st.name}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-200"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{st.name}</p>
                            <p className="text-xs text-slate-500">{st.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700">{st.student_id}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {st.year} · {st.semester}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-blue-700">{st.branch}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {st.cgpa}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {st.submissions_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
