import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandMark } from '../../components/BrandMark';

export default function FacultyLogin() {
  const { loginFaculty } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Auto');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoHOD = () => {
    setIdentifier('kavita.deshmukh@campusai.edu');
    setPassword('Faculty@123');
    setRole('hod');
    setError('');
  };

  const fillDemoPrincipal = () => {
    setIdentifier('principal@campusai.edu');
    setPassword('Admin@123');
    setRole('principal');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await loginFaculty({ identifier, password, role });
      showToast(`Signed in as ${user.name}`, 'success');
      navigate('/faculty/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Verify your faculty credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1221] text-white flex flex-col justify-center px-6 py-12">
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/">
            <BrandMark light />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Switch Portal</span>
          </Link>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 p-7 sm:p-8 shadow-xl">
          <p className="text-xs font-semibold text-indigo-300 mb-1">Faculty &amp; Administration</p>
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Faculty Command Login
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            Authorized portal for Principal, Dean, HOD, Professors, and Administrative Staff.
          </p>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-rose-950/60 border border-rose-800 px-3.5 py-3 text-sm text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="faculty-id" className="block text-xs font-medium text-slate-300 mb-1.5">
                Employee ID or Email
              </label>
              <input
                id="faculty-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="FAC-AIDS-001 or kavita.deshmukh@campusai.edu"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="faculty-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="faculty-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="faculty-role" className="block text-xs font-medium text-slate-300 mb-1.5">
                Administrative Role
              </label>
              <select
                id="faculty-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Auto">Auto-detect from profile</option>
                <option value="principal">Principal</option>
                <option value="dean">Dean</option>
                <option value="hod">HOD (Head of Department)</option>
                <option value="teacher">Professor / Teacher</option>
                <option value="staff">Administrative Staff</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors mt-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'Verifying...' : 'Sign In to Faculty Portal'}</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">Demo Faculty Accounts</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={fillDemoHOD}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>HOD</span>
                </button>
                <button
                  type="button"
                  onClick={fillDemoPrincipal}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Principal</span>
                </button>
              </div>
            </div>
            <p className="font-mono text-xs text-slate-400 leading-relaxed">
              HOD: FAC-AIDS-001 · Faculty@123
              <br />
              Principal: FAC-ADM-001 · Admin@123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
