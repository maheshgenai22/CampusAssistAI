import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandMark } from '../../components/BrandMark';

export default function StudentLogin() {
  const { loginStudent } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [year, setYear] = useState('Auto');
  const [department, setDepartment] = useState('Auto');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoCredentials = () => {
    setIdentifier('mahesh.aiwale@campusai.edu');
    setPassword('Student@123');
    setYear('3rd Year');
    setDepartment('Artificial Intelligence and Data Science');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await loginStudent({ identifier, password, year, department });
      showToast(`Welcome back, ${user.name}`, 'success');
      navigate('/student/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please verify your student credentials.');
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
          <p className="text-xs font-semibold text-sky-400 mb-1">Student Portal</p>
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Sign in to your student account
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            Enter your Student ID or college email to load your department dashboard.
          </p>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-rose-950/60 border border-rose-800 px-3.5 py-3 text-sm text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="student-id" className="block text-xs font-medium text-slate-300 mb-1.5">
                Student ID or Email
              </label>
              <input
                id="student-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="STU2024AIDS014 or mahesh.aiwale@campusai.edu"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label htmlFor="student-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="student-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="student-year" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Academic Year
                </label>
                <select
                  id="student-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="Auto">Auto-detect</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
              <div>
                <label htmlFor="student-dept" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Branch / Department
                </label>
                <select
                  id="student-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="Auto">Auto-detect</option>
                  <option value="Artificial Intelligence and Data Science">AI &amp; Data Science</option>
                  <option value="Computer Science and Engineering">Computer Science</option>
                  <option value="Electronics and Communication Engineering">ECE</option>
                  <option value="Mechanical Engineering">Mechanical</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Signing in...' : 'Sign In to Student Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-400">Demo Student Account</span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Fill Mahesh Aiwale</span>
              </button>
            </div>
            <p className="font-mono text-xs text-slate-400 leading-relaxed">
              ID: STU2024AIDS014 · mahesh.aiwale@campusai.edu
              <br />
              Pass: Student@123 · 3rd Year AI &amp; DS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
