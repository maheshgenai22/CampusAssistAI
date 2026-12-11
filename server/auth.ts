import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'campusai-dev-jwt-secret-change-in-production';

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

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export function getFullUserById(userId: number): AuthUser | null {
  const user = db
    .prepare('SELECT id, name, email, role, avatar_url, is_active FROM users WHERE id = ?')
    .get(userId) as
    | { id: number; name: string; email: string; role: UserRole; avatar_url: string | null; is_active: number }
    | undefined;

  if (!user || !user.is_active) return null;

  if (user.role === 'student') {
    const sp = db
      .prepare('SELECT student_id, year, semester, department, branch, phone, cgpa FROM student_profiles WHERE user_id = ?')
      .get(user.id) as AuthUser['student_profile'];
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      student_profile: sp || null,
    };
  }

  const fp = db
    .prepare('SELECT employee_id, designation, department, phone, office_room FROM faculty_profiles WHERE user_id = ?')
    .get(user.id) as AuthUser['faculty_profile'];

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar_url: user.avatar_url,
    faculty_profile: fp || null,
  };
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token is required.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { sub: number; role: UserRole };
    const fullUser = getFullUserById(Number(payload.sub));
    if (!fullUser) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive account.' });
    }
    req.user = fullUser;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

export function requireFaculty(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role === 'student') {
    return res.status(403).json({ success: false, message: 'Unauthorized access. Faculty privileges required.' });
  }
  next();
}

export function requireStudent(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'student') {
    return res.status(403).json({ success: false, message: 'Unauthorized access. Student account required.' });
  }
  next();
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}
