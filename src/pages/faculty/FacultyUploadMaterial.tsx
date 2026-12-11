import React, { useEffect, useState } from 'react';
import { Upload, Trash2, Download } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useToast } from '../../context/ToastContext';
import { apiRequest, downloadFileUrl } from '../../services/api';

interface FacultyUploadMaterialProps {
  defaultCategory?: string;
}

export default function FacultyUploadMaterial({ defaultCategory = 'All' }: FacultyUploadMaterialProps) {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(defaultCategory === 'Notes' ? 'Notes' : 'Notes');
  const [fileType, setFileType] = useState('PDF');
  const [year, setYear] = useState('3rd Year');
  const [department, setDepartment] = useState('Artificial Intelligence and Data Science');
  const [semester, setSemester] = useState('5th Semester');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadMaterials = () => {
    setLoading(true);
    const params = new URLSearchParams({
      category: defaultCategory === 'Notes' ? 'Notes' : 'All',
    });
    apiRequest<{ materials: any[] }>(`/materials?${params.toString()}`)
      .then((res) => setMaterials(res.materials))
      .catch((err) => showToast(err?.message || 'Unable to load materials.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCategory]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('subject', subject);
      fd.append('category', category);
      fd.append('file_type', fileType);
      fd.append('year', year);
      fd.append('department', department);
      fd.append(
        'branch',
        department.includes('Artificial')
          ? 'AI & DS'
          : department.includes('Computer')
          ? 'CSE'
          : department.includes('Electronics')
          ? 'ECE'
          : 'MECH'
      );
      fd.append('semester', semester);
      if (file) fd.append('file', file);

      await apiRequest('/materials', { method: 'POST', body: fd });
      showToast('Academic material uploaded successfully.', 'success');
      setTitle('');
      setDescription('');
      setSubject('');
      setFile(null);
      loadMaterials();
    } catch (err: any) {
      showToast(err?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/materials/${id}`, { method: 'DELETE' });
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      showToast('Material removed.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="faculty"
      pageTitle={defaultCategory === 'Notes' ? 'Course Notes Library' : 'Upload Study Material'}
      subtitle="Publish lecture notes, PPTs, DOCX handouts, and question papers with year & department targeting"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload Form */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">
            Upload New Resource
          </h2>
          <form onSubmit={handleUpload} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Neural Networks Unit 2 Notes"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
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
                  placeholder="e.g., Machine Learning"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>Notes</option>
                  <option>Question Paper</option>
                  <option>Study Material</option>
                  <option>Slides</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Topics covered in this upload..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Target Year</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>All</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>1st Semester</option>
                  <option>3rd Semester</option>
                  <option>5th Semester</option>
                  <option>7th Semester</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>Artificial Intelligence and Data Science</option>
                  <option>Computer Science and Engineering</option>
                  <option>Electronics and Communication Engineering</option>
                  <option>Mechanical Engineering</option>
                  <option>All</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">File Format</label>
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>PDF</option>
                  <option>PPT</option>
                  <option>DOCX</option>
                  <option>TXT</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Select File (PDF, PPT, DOCX)
              </label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Uploading...' : 'Publish Material'}</span>
            </button>
          </form>
        </section>

        {/* Published Library */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Published Repository ({materials.length})
            </h2>
          </div>

          {loading ? (
            <div className="h-48 rounded-lg bg-slate-50 animate-pulse" />
          ) : materials.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No materials uploaded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {materials.map((m) => (
                <div key={m.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-600">
                      {m.subject} · {m.category} · {m.file_type}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{m.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {m.year} · {m.branch} · {m.downloads_count} downloads
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadFileUrl(m.file_url, m.file_name)}
                      className="p-2 rounded-lg border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600"
                      aria-label="Download material"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="p-2 rounded-lg border border-slate-200 hover:border-rose-400 text-slate-600 hover:text-rose-600"
                      aria-label="Delete material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
