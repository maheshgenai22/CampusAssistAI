import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import Landing from './pages/Landing';
import LoginSelection from './pages/LoginSelection';
import StudentLogin from './pages/student/StudentLogin';
import FacultyLogin from './pages/faculty/FacultyLogin';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentNotices from './pages/student/StudentNotices';
import StudentMaterials from './pages/student/StudentMaterials';
import StudentExams from './pages/student/StudentExams';
import StudentTimetable from './pages/student/StudentTimetable';
import StudentAssignments from './pages/student/StudentAssignments';
import StudentEvents from './pages/student/StudentEvents';
import StudentAIAssistant from './pages/student/StudentAIAssistant';

import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyNotices from './pages/faculty/FacultyNotices';
import FacultyUploadMaterial from './pages/faculty/FacultyUploadMaterial';
import FacultyExams from './pages/faculty/FacultyExams';
import FacultyTimetable from './pages/faculty/FacultyTimetable';
import FacultyAssignments from './pages/faculty/FacultyAssignments';
import FacultyEvents from './pages/faculty/FacultyEvents';
import FacultyStudents from './pages/faculty/FacultyStudents';
import FacultyAnalytics from './pages/faculty/FacultyAnalytics';

import ProfilePage from './pages/ProfilePage';

function RequireStudent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Verifying student session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login/student" replace />;
  if (user.role !== 'student') return <Navigate to="/faculty/dashboard" replace />;
  return <>{children}</>;
}

function RequireFaculty({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Verifying faculty session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login/faculty" replace />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<LoginSelection />} />
            <Route path="/login/student" element={<StudentLogin />} />
            <Route path="/login/faculty" element={<FacultyLogin />} />

            {/* Student Protected Routes */}
            <Route path="/student/dashboard" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
            <Route path="/student/notices" element={<RequireStudent><StudentNotices /></RequireStudent>} />
            <Route path="/student/materials" element={<RequireStudent><StudentMaterials /></RequireStudent>} />
            <Route path="/student/exams" element={<RequireStudent><StudentExams /></RequireStudent>} />
            <Route path="/student/timetable" element={<RequireStudent><StudentTimetable /></RequireStudent>} />
            <Route path="/student/assignments" element={<RequireStudent><StudentAssignments /></RequireStudent>} />
            <Route path="/student/events" element={<RequireStudent><StudentEvents /></RequireStudent>} />
            <Route path="/student/ai-assistant" element={<RequireStudent><StudentAIAssistant /></RequireStudent>} />
            <Route path="/student/profile" element={<RequireStudent><ProfilePage portal="student" mode="profile" /></RequireStudent>} />
            <Route path="/student/settings" element={<RequireStudent><ProfilePage portal="student" mode="settings" /></RequireStudent>} />

            {/* Faculty Protected Routes */}
            <Route path="/faculty/dashboard" element={<RequireFaculty><FacultyDashboard /></RequireFaculty>} />
            <Route path="/faculty/notices" element={<RequireFaculty><FacultyNotices /></RequireFaculty>} />
            <Route path="/faculty/upload-material" element={<RequireFaculty><FacultyUploadMaterial /></RequireFaculty>} />
            <Route path="/faculty/notes" element={<RequireFaculty><FacultyUploadMaterial defaultCategory="Notes" /></RequireFaculty>} />
            <Route path="/faculty/assignments" element={<RequireFaculty><FacultyAssignments /></RequireFaculty>} />
            <Route path="/faculty/exams" element={<RequireFaculty><FacultyExams /></RequireFaculty>} />
            <Route path="/faculty/timetable" element={<RequireFaculty><FacultyTimetable /></RequireFaculty>} />
            <Route path="/faculty/events" element={<RequireFaculty><FacultyEvents /></RequireFaculty>} />
            <Route path="/faculty/students" element={<RequireFaculty><FacultyStudents /></RequireFaculty>} />
            <Route path="/faculty/analytics" element={<RequireFaculty><FacultyAnalytics /></RequireFaculty>} />
            <Route path="/faculty/profile" element={<RequireFaculty><ProfilePage portal="faculty" mode="profile" /></RequireFaculty>} />
            <Route path="/faculty/settings" element={<RequireFaculty><ProfilePage portal="faculty" mode="settings" /></RequireFaculty>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
