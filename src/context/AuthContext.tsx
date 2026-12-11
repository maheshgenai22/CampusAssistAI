import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../services/api';

export type UserRole = 'student' | 'principal' | 'dean' | 'hod' | 'teacher' | 'staff';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  student_profile?: {
    student_id: string;
    year: string;
    semester: string;
    department: string;
    branch: string;
    phone: string | null;
    cgpa: number;
  } | null;
  faculty_profile?: {
    employee_id: string;
    designation: string;
    department: string;
    phone: string | null;
    office_room: string | null;
  } | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  loginStudent: (payload: {
    identifier: string;
    password: string;
    year?: string;
    department?: string;
  }) => Promise<AuthUser>;
  loginFaculty: (payload: {
    identifier: string;
    password: string;
    role?: string;
  }) => Promise<AuthUser>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<{ success: boolean; user: AuthUser }>('/auth/me');
      setUser(res.user);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const loginStudent = async (payload: {
    identifier: string;
    password: string;
    year?: string;
    department?: string;
  }) => {
    const res = await apiRequest<{ success: boolean; token: string; user: AuthUser }>(
      '/auth/student/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const loginFaculty = async (payload: {
    identifier: string;
    password: string;
    role?: string;
  }) => {
    const res = await apiRequest<{ success: boolean; token: string; user: AuthUser }>(
      '/auth/faculty/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginStudent, loginFaculty, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
