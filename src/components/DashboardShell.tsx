import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Bell,
  BookOpen,
  CalendarClock,
  Clock,
  Bot,
  ClipboardCheck,
  Sparkles,
  User,
  Settings,
  LogOut,
  Upload,
  FileText,
  Users,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';
import { SafeImage } from './SafeImage';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const studentNav: NavItem[] = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Notices', to: '/student/notices', icon: Bell },
  { label: 'Study Materials', to: '/student/materials', icon: BookOpen },
  { label: 'Exams', to: '/student/exams', icon: CalendarClock },
  { label: 'Time Table', to: '/student/timetable', icon: Clock },
  { label: 'AI Assistant', to: '/student/ai-assistant', icon: Bot },
  { label: 'Assignments', to: '/student/assignments', icon: ClipboardCheck },
  { label: 'Events', to: '/student/events', icon: Sparkles },
  { label: 'My Profile', to: '/student/profile', icon: User },
  { label: 'Settings', to: '/student/settings', icon: Settings },
];

const facultyNav: NavItem[] = [
  { label: 'Dashboard', to: '/faculty/dashboard', icon: LayoutDashboard },
  { label: 'Notices', to: '/faculty/notices', icon: Bell },
  { label: 'Upload Material', to: '/faculty/upload-material', icon: Upload },
  { label: 'Notes', to: '/faculty/notes', icon: FileText },
  { label: 'Assignments', to: '/faculty/assignments', icon: ClipboardCheck },
  { label: 'Exams', to: '/faculty/exams', icon: CalendarClock },
  { label: 'Time Table', to: '/faculty/timetable', icon: Clock },
  { label: 'Events', to: '/faculty/events', icon: Sparkles },
  { label: 'Students', to: '/faculty/students', icon: Users },
  { label: 'Reports & Analytics', to: '/faculty/analytics', icon: BarChart3 },
  { label: 'Profile', to: '/faculty/profile', icon: User },
  { label: 'Settings', to: '/faculty/settings', icon: Settings },
];

interface DashboardShellProps {
  portal: 'student' | 'faculty';
  pageTitle: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  portal,
  pageTitle,
  subtitle,
  action,
  children,
}: DashboardShellProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = portal === 'student' ? studentNav : facultyNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel =
    portal === 'student'
      ? `${user?.student_profile?.year || ''} · ${user?.student_profile?.branch || 'Student'}`
      : `${user?.faculty_profile?.designation || user?.role?.toUpperCase() || 'Faculty'}`;

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Portal Navigation">
      {navItems.map((item) => {
        const isActive = location.pathname === item.to;
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B1221] border-r border-slate-800 z-30">
        <div className="h-16 px-5 flex items-center border-b border-slate-800/80">
          <Link to={portal === 'student' ? '/student/dashboard' : '/faculty/dashboard'}>
            <BrandMark light />
          </Link>
        </div>

        {renderNavLinks()}

        <div className="p-3 border-t border-slate-800/80">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2">
            <SafeImage
              src={user?.avatar_url}
              alt={user?.name || 'Account avatar'}
              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#0B1221] text-white px-4 flex items-center justify-between border-b border-slate-800">
        <Link to={portal === 'student' ? '/student/dashboard' : '/faculty/dashboard'}>
          <BrandMark light />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-slate-200 hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B1221] text-white flex flex-col h-full border-r border-slate-800">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
              <BrandMark light />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Context Header */}
        <div className="bg-white border-b border-slate-200 px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 mb-0.5">
              {portal === 'student' ? 'Student Portal' : 'Faculty & Administration'} / {pageTitle}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
              {pageTitle}
            </h1>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0 flex items-center gap-3">{action}</div>}
        </div>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
