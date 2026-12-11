import React, { useState } from 'react';
import { Save, Shield } from 'lucide-react';
import { DashboardShell } from '../components/DashboardShell';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';

interface ProfilePageProps {
  portal: 'student' | 'faculty';
  mode?: 'profile' | 'settings';
}

export default function ProfilePage({ portal, mode = 'profile' }: ProfilePageProps) {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(
    portal === 'student' ? user?.student_profile?.phone || '' : user?.faculty_profile?.phone || ''
  );
  const [officeRoom, setOfficeRoom] = useState(user?.faculty_profile?.office_room || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const sp = user?.student_profile;
  const fp = user?.faculty_profile;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          phone,
          office_room: portal === 'faculty' ? officeRoom : undefined,
          currentPassword: newPassword ? currentPassword : undefined,
          newPassword: newPassword || undefined,
        }),
      });
      await refreshUser();
      setCurrentPassword('');
      setNewPassword('');
      showToast('Account details updated successfully.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      portal={portal}
      pageTitle={mode === 'settings' ? 'Account Settings' : portal === 'student' ? 'My Profile' : 'Faculty Profile'}
      subtitle={
        mode === 'settings'
          ? 'Manage password security and contact preferences'
          : 'Verified institutional identity and academic credentials'
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity Summary Card */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
            <SafeImage
              src={user?.avatar_url}
              alt={user?.name || 'User'}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                {user?.name}
              </h2>
              <p className="text-xs text-blue-600 font-semibold">
                {portal === 'student'
                  ? `${sp?.year} · ${sp?.branch}`
                  : fp?.designation || user?.role.toUpperCase()}
              </p>
              <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            {portal === 'student' && sp ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Student ID</dt>
                  <dd className="font-mono font-medium text-slate-900">{sp.student_id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Department</dt>
                  <dd className="font-medium text-slate-900 text-right">{sp.department}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Branch</dt>
                  <dd className="font-medium text-slate-900">{sp.branch}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Year &amp; Semester</dt>
                  <dd className="font-medium text-slate-900">
                    {sp.year} · {sp.semester}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Current CGPA</dt>
                  <dd className="font-mono font-semibold text-blue-700 tabular-nums">{sp.cgpa}</dd>
                </div>
              </>
            ) : fp ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Employee ID</dt>
                  <dd className="font-mono font-medium text-slate-900">{fp.employee_id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Designation</dt>
                  <dd className="font-medium text-slate-900 text-right">{fp.designation}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Department</dt>
                  <dd className="font-medium text-slate-900 text-right">{fp.department}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Office Room</dt>
                  <dd className="font-medium text-slate-900">{fp.office_room || 'Admin Block'}</dd>
                </div>
              </>
            ) : null}
          </dl>
        </section>

        {/* Editable Contact & Security Form */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
          <h3 className="font-display text-base font-bold text-slate-900 mb-4">
            {mode === 'settings' ? 'Security & Preferences' : 'Update Contact Details'}
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Contact Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {portal === 'faculty' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Office / Cabin Location
                </label>
                <input
                  type="text"
                  value={officeRoom}
                  onChange={(e) => setOfficeRoom(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
            )}

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-3">
                <Shield className="w-4 h-4 text-blue-600" />
                <span>Change Password (Optional)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardShell>
  );
}
