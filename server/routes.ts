import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { db } from './db.ts';
import {
  authenticateJWT,
  getFullUserById,
  hashPassword,
  requireFaculty,
  requireStudent,
  signToken,
  verifyPassword,
  type AuthRequest,
} from './auth.ts';
import { generateCampusAIAnswer } from './aiService.ts';

const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max
});

export const apiRouter = Router();

// Health check
apiRouter.get('/health', (_req, res) => {
  res.json({ success: true, service: 'CampusAI API', status: 'healthy' });
});

// Safe file download endpoint
apiRouter.get('/files/:filename', (req, res) => {
  const safeFile = path.basename(req.params.filename);
  const fullPath = path.join(uploadsDir, safeFile);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, message: 'Requested file not found.' });
  }
  res.download(fullPath, safeFile);
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

apiRouter.post('/auth/student/login', (req, res) => {
  const { identifier, password, year, department } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ success: false, message: 'Student ID/Email and password are required.' });
  }

  const cleanId = String(identifier).trim();
  const row = db
    .prepare(
      `SELECT u.id, u.password_hash, u.role, u.is_active, sp.year, sp.department, sp.branch
       FROM users u
       JOIN student_profiles sp ON sp.user_id = u.id
       WHERE (LOWER(u.email) = LOWER(?) OR LOWER(sp.student_id) = LOWER(?))
         AND u.role = 'student'`
    )
    .get(cleanId, cleanId) as
    | {
        id: number;
        password_hash: string;
        role: string;
        is_active: number;
        year: string;
        department: string;
        branch: string;
      }
    | undefined;

  if (!row || !row.is_active || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ success: false, message: 'Invalid student credentials.' });
  }

  if (year && year !== 'Auto' && row.year !== year) {
    return res.status(401).json({
      success: false,
      message: `Academic year mismatch. Your enrolled profile is ${row.year}.`,
    });
  }

  if (
    department &&
    department !== 'Auto' &&
    row.department !== department &&
    row.branch !== department
  ) {
    return res.status(401).json({
      success: false,
      message: `Department mismatch. Your enrolled department is ${row.department}.`,
    });
  }

  const user = getFullUserById(row.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Student account is inactive.' });
  }

  const token = signToken(user);
  res.json({ success: true, token, user });
});

apiRouter.post('/auth/faculty/login', (req, res) => {
  const { identifier, password, role } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ success: false, message: 'Employee ID/Email and password are required.' });
  }

  const cleanId = String(identifier).trim();
  const row = db
    .prepare(
      `SELECT u.id, u.password_hash, u.role, u.is_active
       FROM users u
       JOIN faculty_profiles fp ON fp.user_id = u.id
       WHERE (LOWER(u.email) = LOWER(?) OR LOWER(fp.employee_id) = LOWER(?))
         AND u.role != 'student'`
    )
    .get(cleanId, cleanId) as
    | { id: number; password_hash: string; role: string; is_active: number }
    | undefined;

  if (!row || !row.is_active || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ success: false, message: 'Invalid faculty or administration credentials.' });
  }

  if (role && role !== 'Auto' && row.role !== role) {
    return res.status(403).json({
      success: false,
      message: `Role verification failed. Account role is ${row.role.toUpperCase()}.`,
    });
  }

  const user = getFullUserById(row.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Faculty account is inactive.' });
  }

  const token = signToken(user);
  res.json({ success: true, token, user });
});

apiRouter.get('/auth/me', authenticateJWT, (req: AuthRequest, res) => {
  res.json({ success: true, user: req.user });
});

apiRouter.put('/auth/profile', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  const { name, phone, office_room, currentPassword, newPassword } = req.body || {};

  if (newPassword) {
    if (!currentPassword) {
      return res.status(400).json({ success: false, message: 'Current password is required to change password.' });
    }
    const uRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as { password_hash: string };
    if (!verifyPassword(String(currentPassword), uRow.password_hash)) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(String(newPassword)), user.id);
  }

  if (name && String(name).trim().length >= 2) {
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(String(name).trim(), user.id);
  }

  if (user.role === 'student' && phone !== undefined) {
    db.prepare('UPDATE student_profiles SET phone = ? WHERE user_id = ?').run(String(phone).trim(), user.id);
  } else if (user.role !== 'student') {
    if (phone !== undefined) {
      db.prepare('UPDATE faculty_profiles SET phone = ? WHERE user_id = ?').run(String(phone).trim(), user.id);
    }
    if (office_room !== undefined) {
      db.prepare('UPDATE faculty_profiles SET office_room = ? WHERE user_id = ?').run(String(office_room).trim(), user.id);
    }
  }

  const updated = getFullUserById(user.id);
  res.json({ success: true, message: 'Profile updated successfully.', user: updated });
});

// ==========================================
// STUDENT DASHBOARD
// ==========================================

apiRouter.get('/student/dashboard', authenticateJWT, requireStudent, (req: AuthRequest, res) => {
  const user = req.user!;
  const sp = user.student_profile;
  if (!sp) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const notices = db
    .prepare(
      `SELECT n.*, u.name as author_name,
              CASE WHEN nr.id IS NOT NULL THEN 1 ELSE 0 END as is_read
       FROM notices n
       JOIN users u ON u.id = n.created_by
       LEFT JOIN notice_reads nr ON nr.notice_id = n.id AND nr.user_id = ?
       WHERE n.status = 'Published'
         AND (n.target_year = 'All' OR n.target_year = ?)
         AND (n.target_department = 'All' OR n.target_department = ? OR n.target_branch = ?)
       ORDER BY n.published_at DESC`
    )
    .all(user.id, sp.year, sp.department, sp.branch) as any[];

  const materials = db
    .prepare(
      `SELECT m.*, u.name as faculty_name
       FROM study_materials m
       JOIN users u ON u.id = m.uploaded_by
       WHERE (m.year = 'All' OR m.year = ?)
         AND (m.department = 'All' OR m.department = ? OR m.branch = ?)
       ORDER BY m.created_at DESC`
    )
    .all(sp.year, sp.department, sp.branch) as any[];

  const todayStr = new Date().toISOString().split('T')[0];
  const exams = db
    .prepare(
      `SELECT * FROM exams
       WHERE (year = 'All' OR year = ?)
         AND (department = 'All' OR department = ? OR branch = ?)
         AND date >= ?
       ORDER BY date ASC`
    )
    .all(sp.year, sp.department, sp.branch, todayStr) as any[];

  const events = db
    .prepare(
      `SELECT * FROM events
       WHERE (target_department = 'All' OR target_department = ?)
         AND date >= ?
       ORDER BY date ASC`
    )
    .all(sp.department, todayStr) as any[];

  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = weekdayNames[new Date().getDay()];
  const scheduleDay = currentDay === 'Sunday' ? 'Monday' : currentDay;

  const todaysSchedule = db
    .prepare(
      `SELECT * FROM timetable
       WHERE day = ?
         AND (year = 'All' OR year = ?)
         AND (department = 'All' OR department = ? OR branch = ?)
       ORDER BY start_time ASC`
    )
    .all(scheduleDay, sp.year, sp.department, sp.branch) as any[];

  const pendingAssignments = db
    .prepare(
      `SELECT a.*, COALESCE(s.status, 'Pending') as submission_status
       FROM assignments a
       LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.student_user_id = ?
       WHERE (a.year = 'All' OR a.year = ?)
         AND (a.department = 'All' OR a.department = ? OR a.branch = ?)
       ORDER BY a.deadline ASC LIMIT 4`
    )
    .all(user.id, sp.year, sp.department, sp.branch) as any[];

  const unreadNoticesCount = notices.filter((n) => !n.is_read).length;

  res.json({
    success: true,
    stats: {
      newNotices: unreadNoticesCount || notices.length,
      totalNotices: notices.length,
      newMaterials: materials.length,
      upcomingExams: exams.length,
      upcomingEvents: events.length,
    },
    latestNotices: notices.slice(0, 4),
    upcomingExams: exams.slice(0, 4),
    nextExam: exams[0] || null,
    scheduleDay,
    isSundayFallback: currentDay === 'Sunday',
    todaysSchedule,
    recentMaterials: materials.slice(0, 4),
    upcomingEvents: events.slice(0, 3),
    pendingAssignments,
  });
});

// ==========================================
// FACULTY DASHBOARD & ANALYTICS
// ==========================================

apiRouter.get('/faculty/dashboard', authenticateJWT, requireFaculty, (req: AuthRequest, res) => {
  const totalNotices = (db.prepare('SELECT COUNT(*) as c FROM notices').get() as { c: number }).c;
  const totalMaterials = (db.prepare("SELECT COUNT(*) as c FROM study_materials WHERE category != 'Notes'").get() as { c: number }).c;
  const totalNotes = (db.prepare("SELECT COUNT(*) as c FROM study_materials WHERE category = 'Notes'").get() as { c: number }).c;
  const totalAllMaterials = (db.prepare('SELECT COUNT(*) as c FROM study_materials').get() as { c: number }).c;
  const totalExams = (db.prepare('SELECT COUNT(*) as c FROM exams').get() as { c: number }).c;
  const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student' AND is_active = 1").get() as { c: number }).c;
  const totalAssignments = (db.prepare('SELECT COUNT(*) as c FROM assignments').get() as { c: number }).c;
  const totalEvents = (db.prepare('SELECT COUNT(*) as c FROM events').get() as { c: number }).c;

  const recentUploads = db
    .prepare(
      `SELECT m.*, u.name as faculty_name
       FROM study_materials m
       JOIN users u ON u.id = m.uploaded_by
       ORDER BY m.created_at DESC LIMIT 5`
    )
    .all();

  const noticesOverview = db
    .prepare(
      `SELECT n.*, u.name as author_name,
              (SELECT COUNT(*) FROM notice_reads nr WHERE nr.notice_id = n.id) as read_count
       FROM notices n
       JOIN users u ON u.id = n.created_by
       ORDER BY n.published_at DESC LIMIT 5`
    )
    .all();

  const materialsByCategory = db
    .prepare('SELECT category, COUNT(*) as count, SUM(downloads_count) as downloads FROM study_materials GROUP BY category')
    .all();

  const studentsByDepartment = db
    .prepare('SELECT department, branch, year, COUNT(*) as count FROM student_profiles GROUP BY department, year')
    .all();

  const submissionStats = db
    .prepare(
      `SELECT a.id, a.title, a.subject, a.deadline,
              (SELECT COUNT(*) FROM assignment_submissions s WHERE s.assignment_id = a.id) as submissions_count
       FROM assignments a
       ORDER BY a.deadline ASC LIMIT 5`
    )
    .all();

  const totalDownloads =
    (db.prepare('SELECT COALESCE(SUM(downloads_count), 0) as s FROM study_materials').get() as { s: number }).s;
  const totalReads = (db.prepare('SELECT COUNT(*) as c FROM notice_reads').get() as { c: number }).c;
  const totalSubmissions = (db.prepare('SELECT COUNT(*) as c FROM assignment_submissions').get() as { c: number }).c;
  const totalAIQueries = (db.prepare('SELECT COUNT(*) as c FROM chat_messages').get() as { c: number }).c;

  res.json({
    success: true,
    stats: {
      totalNotices,
      totalMaterials: totalAllMaterials,
      totalStudyOnly: totalMaterials,
      totalNotes,
      totalExams,
      totalStudents,
      totalAssignments,
      totalEvents,
      totalDownloads,
      totalReads,
      totalSubmissions,
      totalAIQueries,
    },
    recentUploads,
    noticesOverview,
    analytics: {
      materialsByCategory,
      studentsByDepartment,
      submissionStats,
    },
  });
});

// ==========================================
// NOTICES API
// ==========================================

apiRouter.get('/notices', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  const { search = '', category = 'All' } = req.query as Record<string, string>;

  let rows: any[];
  if (user.role === 'student' && user.student_profile) {
    const sp = user.student_profile;
    rows = db
      .prepare(
        `SELECT n.*, u.name as author_name,
                CASE WHEN nr.id IS NOT NULL THEN 1 ELSE 0 END as is_read
         FROM notices n
         JOIN users u ON u.id = n.created_by
         LEFT JOIN notice_reads nr ON nr.notice_id = n.id AND nr.user_id = ?
         WHERE n.status = 'Published'
           AND (n.target_year = 'All' OR n.target_year = ?)
           AND (n.target_department = 'All' OR n.target_department = ? OR n.target_branch = ?)
         ORDER BY n.published_at DESC`
      )
      .all(user.id, sp.year, sp.department, sp.branch) as any[];
  } else {
    rows = db
      .prepare(
        `SELECT n.*, u.name as author_name,
                (SELECT COUNT(*) FROM notice_reads nr WHERE nr.notice_id = n.id) as read_count
         FROM notices n
         JOIN users u ON u.id = n.created_by
         ORDER BY n.created_at DESC`
      )
      .all() as any[];
  }

  const filtered = rows.filter((n) => {
    const matchCat = category === 'All' || n.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.target_audience.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  res.json({ success: true, notices: filtered });
});

apiRouter.post('/notices', authenticateJWT, requireFaculty, upload.single('attachment'), (req: AuthRequest, res) => {
  const {
    title,
    description,
    category = 'Academic',
    priority = 'Normal',
    target_year = 'All',
    target_department = 'All',
    target_branch = 'All',
    target_semester = 'All',
    target_audience,
    status = 'Published',
    scheduled_at = null,
  } = req.body || {};

  if (!title || !description) {
    return res.status(400).json({ success: false, message: 'Notice title and description are required.' });
  }

  const audience =
    target_audience ||
    (target_year === 'All' && target_department === 'All'
      ? 'All Students'
      : `${target_year} ${target_branch !== 'All' ? target_branch : target_department}`.trim());

  const attachmentName = req.file ? req.file.filename : null;
  const attachmentUrl = req.file ? `/api/files/${req.file.filename}` : null;

  const result = db
    .prepare(
      `INSERT INTO notices (
        title, description, category, priority, attachment_name, attachment_url,
        target_year, target_department, target_branch, target_semester, target_audience,
        status, scheduled_at, created_by, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
    )
    .run(
      String(title).trim(),
      String(description).trim(),
      category,
      priority,
      attachmentName,
      attachmentUrl,
      target_year,
      target_department,
      target_branch,
      target_semester,
      audience,
      status,
      scheduled_at,
      req.user!.id
    );

  const created = db.prepare('SELECT * FROM notices WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Notice created successfully.', notice: created });
});

apiRouter.put('/notices/:id', authenticateJWT, requireFaculty, (req: AuthRequest, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM notices WHERE id = ?').get(id) as any;
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Notice not found.' });
  }

  const {
    title = existing.title,
    description = existing.description,
    category = existing.category,
    priority = existing.priority,
    target_year = existing.target_year,
    target_department = existing.target_department,
    target_branch = existing.target_branch,
    target_audience = existing.target_audience,
    status = existing.status,
  } = req.body || {};

  db.prepare(
    `UPDATE notices
     SET title = ?, description = ?, category = ?, priority = ?,
         target_year = ?, target_department = ?, target_branch = ?,
         target_audience = ?, status = ?
     WHERE id = ?`
  ).run(title, description, category, priority, target_year, target_department, target_branch, target_audience, status, id);

  const updated = db.prepare('SELECT * FROM notices WHERE id = ?').get(id);
  res.json({ success: true, message: 'Notice updated.', notice: updated });
});

apiRouter.delete('/notices/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM notices WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Notice not found.' });
  }
  res.json({ success: true, message: 'Notice deleted.' });
});

apiRouter.post('/notices/:id/read', authenticateJWT, (req: AuthRequest, res) => {
  const notice = db.prepare('SELECT id FROM notices WHERE id = ?').get(req.params.id);
  if (!notice) {
    return res.status(404).json({ success: false, message: 'Notice not found.' });
  }
  db.prepare('INSERT OR IGNORE INTO notice_reads (notice_id, user_id) VALUES (?, ?)').run(req.params.id, req.user!.id);
  res.json({ success: true, message: 'Notice marked as read.' });
});

// ==========================================
// STUDY MATERIALS & NOTES API
// ==========================================

apiRouter.get('/materials', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  const { search = '', category = 'All', subject = 'All' } = req.query as Record<string, string>;

  let rows: any[];
  if (user.role === 'student' && user.student_profile) {
    const sp = user.student_profile;
    rows = db
      .prepare(
        `SELECT m.*, u.name as faculty_name
         FROM study_materials m
         JOIN users u ON u.id = m.uploaded_by
         WHERE (m.year = 'All' OR m.year = ?)
           AND (m.department = 'All' OR m.department = ? OR m.branch = ?)
         ORDER BY m.created_at DESC`
      )
      .all(sp.year, sp.department, sp.branch) as any[];
  } else {
    rows = db
      .prepare(
        `SELECT m.*, u.name as faculty_name
         FROM study_materials m
         JOIN users u ON u.id = m.uploaded_by
         ORDER BY m.created_at DESC`
      )
      .all() as any[];
  }

  const filtered = rows.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchSub = subject === 'All' || m.subject === subject;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q);
    return matchCat && matchSub && matchSearch;
  });

  res.json({ success: true, materials: filtered });
});

apiRouter.post('/materials', authenticateJWT, requireFaculty, upload.single('file'), (req: AuthRequest, res) => {
  const {
    title,
    description,
    subject,
    category = 'Notes',
    file_type = 'PDF',
    year = '3rd Year',
    department = 'Artificial Intelligence and Data Science',
    branch = 'AI & DS',
    semester = '5th Semester',
  } = req.body || {};

  if (!title || !subject) {
    return res.status(400).json({ success: false, message: 'Title and subject are required.' });
  }

  let fileName: string;
  let fileSize = '1.2 MB';
  let resolvedType = String(file_type).toUpperCase();

  if (req.file) {
    fileName = req.file.filename;
    const kb = Math.max(1, Math.round(req.file.size / 1024));
    fileSize = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    const ext = path.extname(req.file.originalname).replace('.', '').toUpperCase();
    if (ext) resolvedType = ext;
  } else {
    const slug = `${Date.now()}_${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
    fs.writeFileSync(
      path.join(uploadsDir, slug),
      `${title}\nSubject: ${subject}\nCategory: ${category}\nYear: ${year} | Department: ${department}\nUploaded by: ${req.user!.name}\n\n${description || ''}`,
      'utf8'
    );
    fileName = slug;
  }

  const result = db
    .prepare(
      `INSERT INTO study_materials (
        title, description, subject, category, file_url, file_name, file_type, file_size,
        year, department, branch, semester, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(title).trim(),
      String(description || '').trim(),
      String(subject).trim(),
      category,
      `/api/files/${fileName}`,
      fileName,
      resolvedType,
      fileSize,
      year,
      department,
      branch,
      semester,
      req.user!.id
    );

  const created = db.prepare('SELECT * FROM study_materials WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Study material uploaded.', material: created });
});

apiRouter.post('/materials/:id/download', authenticateJWT, (req, res) => {
  const mat = db.prepare('SELECT * FROM study_materials WHERE id = ?').get(req.params.id) as any;
  if (!mat) {
    return res.status(404).json({ success: false, message: 'Material not found.' });
  }
  db.prepare('UPDATE study_materials SET downloads_count = downloads_count + 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true, file_url: mat.file_url, file_name: mat.file_name });
});

apiRouter.delete('/materials/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM study_materials WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Material not found.' });
  }
  res.json({ success: true, message: 'Material deleted.' });
});

// ==========================================
// EXAMS API
// ==========================================

apiRouter.get('/exams', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  if (user.role === 'student' && user.student_profile) {
    const sp = user.student_profile;
    const exams = db
      .prepare(
        `SELECT * FROM exams
         WHERE (year = 'All' OR year = ?)
           AND (department = 'All' OR department = ? OR branch = ?)
         ORDER BY date ASC`
      )
      .all(sp.year, sp.department, sp.branch);
    return res.json({ success: true, exams });
  }
  const exams = db.prepare('SELECT * FROM exams ORDER BY date ASC').all();
  res.json({ success: true, exams });
});

apiRouter.post('/exams', authenticateJWT, requireFaculty, (req: AuthRequest, res) => {
  const {
    exam_name,
    subject,
    subject_code = 'AIDS305',
    date,
    start_time,
    end_time,
    room,
    year = '3rd Year',
    department = 'Artificial Intelligence and Data Science',
    branch = 'AI & DS',
    semester = '5th Semester',
  } = req.body || {};

  if (!exam_name || !subject || !date || !start_time || !end_time || !room) {
    return res.status(400).json({ success: false, message: 'All exam schedule fields are required.' });
  }

  const result = db
    .prepare(
      `INSERT INTO exams (exam_name, subject, subject_code, date, start_time, end_time, room, year, department, branch, semester, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(exam_name, subject, subject_code, date, start_time, end_time, room, year, department, branch, semester, req.user!.id);

  const created = db.prepare('SELECT * FROM exams WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Exam scheduled successfully.', exam: created });
});

apiRouter.delete('/exams/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM exams WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Exam not found.' });
  }
  res.json({ success: true, message: 'Exam deleted.' });
});

// ==========================================
// TIMETABLE API
// ==========================================

apiRouter.get('/timetable', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  const orderSql = `ORDER BY CASE day
    WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
    WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 ELSE 7 END, start_time ASC`;

  if (user.role === 'student' && user.student_profile) {
    const sp = user.student_profile;
    const slots = db
      .prepare(
        `SELECT * FROM timetable
         WHERE (year = 'All' OR year = ?)
           AND (department = 'All' OR department = ? OR branch = ?)
         ${orderSql}`
      )
      .all(sp.year, sp.department, sp.branch);
    return res.json({ success: true, timetable: slots });
  }

  const slots = db.prepare(`SELECT * FROM timetable ${orderSql}`).all();
  res.json({ success: true, timetable: slots });
});

apiRouter.post('/timetable', authenticateJWT, requireFaculty, (req: AuthRequest, res) => {
  const {
    day,
    subject,
    faculty,
    start_time,
    end_time,
    room,
    slot_type = 'Lecture',
    year = '3rd Year',
    department = 'Artificial Intelligence and Data Science',
    branch = 'AI & DS',
    semester = '5th Semester',
  } = req.body || {};

  if (!day || !subject || !faculty || !start_time || !end_time || !room) {
    return res.status(400).json({ success: false, message: 'All timetable slot fields are required.' });
  }

  const result = db
    .prepare(
      `INSERT INTO timetable (day, subject, faculty, start_time, end_time, room, slot_type, year, department, branch, semester, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(day, subject, faculty, start_time, end_time, room, slot_type, year, department, branch, semester, req.user!.id);

  const created = db.prepare('SELECT * FROM timetable WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Timetable slot added.', slot: created });
});

apiRouter.delete('/timetable/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM timetable WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Timetable slot not found.' });
  }
  res.json({ success: true, message: 'Timetable slot removed.' });
});

// ==========================================
// ASSIGNMENTS API
// ==========================================

apiRouter.get('/assignments', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  if (user.role === 'student' && user.student_profile) {
    const sp = user.student_profile;
    const rows = db
      .prepare(
        `SELECT a.*, u.name as faculty_name,
                s.id as submission_id, s.submitted_at, s.submission_note, s.file_name as submitted_file_name,
                COALESCE(s.status, 'Pending') as submission_status
         FROM assignments a
         JOIN users u ON u.id = a.created_by
         LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.student_user_id = ?
         WHERE (a.year = 'All' OR a.year = ?)
           AND (a.department = 'All' OR a.department = ? OR a.branch = ?)
         ORDER BY a.deadline ASC`
      )
      .all(user.id, sp.year, sp.department, sp.branch);
    return res.json({ success: true, assignments: rows });
  }

  const rows = db
    .prepare(
      `SELECT a.*, u.name as faculty_name,
              (SELECT COUNT(*) FROM assignment_submissions s WHERE s.assignment_id = a.id) as submissions_count
       FROM assignments a
       JOIN users u ON u.id = a.created_by
       ORDER BY a.deadline ASC`
    )
    .all();
  res.json({ success: true, assignments: rows });
});

apiRouter.post('/assignments', authenticateJWT, requireFaculty, upload.single('attachment'), (req: AuthRequest, res) => {
  const {
    title,
    description,
    subject,
    deadline,
    year = '3rd Year',
    department = 'Artificial Intelligence and Data Science',
    branch = 'AI & DS',
    semester = '5th Semester',
  } = req.body || {};

  if (!title || !description || !subject || !deadline) {
    return res.status(400).json({ success: false, message: 'Title, subject, description, and deadline are required.' });
  }

  const attachmentName = req.file ? req.file.filename : null;
  const attachmentUrl = req.file ? `/api/files/${req.file.filename}` : null;

  const result = db
    .prepare(
      `INSERT INTO assignments (title, description, subject, deadline, attachment_name, attachment_url, year, department, branch, semester, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(title, description, subject, deadline, attachmentName, attachmentUrl, year, department, branch, semester, req.user!.id);

  const created = db.prepare('SELECT * FROM assignments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Assignment published.', assignment: created });
});

apiRouter.post('/assignments/:id/submit', authenticateJWT, requireStudent, upload.single('file'), (req: AuthRequest, res) => {
  const assignment = db.prepare('SELECT id FROM assignments WHERE id = ?').get(req.params.id);
  if (!assignment) {
    return res.status(404).json({ success: false, message: 'Assignment not found.' });
  }

  const note = String(req.body?.submission_note || '').trim();
  const fileName = req.file ? req.file.filename : null;
  const fileUrl = req.file ? `/api/files/${req.file.filename}` : null;

  if (!note && !fileName) {
    return res.status(400).json({ success: false, message: 'Please attach a file or provide a submission link/note.' });
  }

  db.prepare(
    `INSERT INTO assignment_submissions (assignment_id, student_user_id, submission_note, file_name, file_url, status, submitted_at)
     VALUES (?, ?, ?, ?, ?, 'Submitted', CURRENT_TIMESTAMP)
     ON CONFLICT(assignment_id, student_user_id)
     DO UPDATE SET submission_note = excluded.submission_note,
                   file_name = COALESCE(excluded.file_name, assignment_submissions.file_name),
                   file_url = COALESCE(excluded.file_url, assignment_submissions.file_url),
                   status = 'Submitted',
                   submitted_at = CURRENT_TIMESTAMP`
  ).run(req.params.id, req.user!.id, note, fileName, fileUrl);

  res.json({ success: true, message: 'Assignment submitted successfully.' });
});

apiRouter.delete('/assignments/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM assignments WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Assignment not found.' });
  }
  res.json({ success: true, message: 'Assignment deleted.' });
});

// ==========================================
// EVENTS API
// ==========================================

apiRouter.get('/events', authenticateJWT, (req: AuthRequest, res) => {
  const user = req.user!;
  if (user.role === 'student' && user.student_profile) {
    const events = db
      .prepare(
        `SELECT e.*, u.name as creator_name
         FROM events e
         JOIN users u ON u.id = e.created_by
         WHERE e.target_department = 'All' OR e.target_department = ?
         ORDER BY e.date ASC`
      )
      .all(user.student_profile.department);
    return res.json({ success: true, events });
  }

  const events = db
    .prepare(
      `SELECT e.*, u.name as creator_name
       FROM events e
       JOIN users u ON u.id = e.created_by
       ORDER BY e.date ASC`
    )
    .all();
  res.json({ success: true, events });
});

apiRouter.post('/events', authenticateJWT, requireFaculty, upload.single('image'), (req: AuthRequest, res) => {
  const {
    title,
    description,
    date,
    time,
    venue,
    organizer,
    target_audience = 'All Students',
    target_department = 'All',
  } = req.body || {};

  if (!title || !description || !date || !time || !venue || !organizer) {
    return res.status(400).json({ success: false, message: 'All event fields are required.' });
  }

  const imageUrl = req.file ? `/api/files/${req.file.filename}` : null;

  const result = db
    .prepare(
      `INSERT INTO events (title, description, date, time, venue, organizer, image_url, target_audience, target_department, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(title, description, date, time, venue, organizer, imageUrl, target_audience, target_department, req.user!.id);

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Event published.', event: created });
});

apiRouter.delete('/events/:id', authenticateJWT, requireFaculty, (req, res) => {
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: 'Event not found.' });
  }
  res.json({ success: true, message: 'Event deleted.' });
});

// ==========================================
// STUDENTS DIRECTORY (FACULTY ONLY)
// ==========================================

apiRouter.get('/students', authenticateJWT, requireFaculty, (req, res) => {
  const { year = 'All', department = 'All', search = '' } = req.query as Record<string, string>;
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.avatar_url, u.is_active, u.created_at,
              sp.student_id, sp.year, sp.semester, sp.department, sp.branch, sp.phone, sp.cgpa,
              (SELECT COUNT(*) FROM assignment_submissions s WHERE s.student_user_id = u.id) as submissions_count
       FROM users u
       JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY sp.year DESC, u.name ASC`
    )
    .all() as any[];

  const filtered = rows.filter((s) => {
    const matchY = year === 'All' || s.year === year;
    const matchD = department === 'All' || s.department === department || s.branch === department;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.student_id.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchY && matchD && matchQ;
  });

  res.json({ success: true, students: filtered });
});

// ==========================================
// AI ASSISTANT API
// ==========================================

apiRouter.get('/ai/history', authenticateJWT, (req: AuthRequest, res) => {
  const rows = db
    .prepare('SELECT id, message, response, sources_json, created_at FROM chat_messages WHERE user_id = ? ORDER BY id ASC')
    .all(req.user!.id) as Array<{
    id: number;
    message: string;
    response: string;
    sources_json: string;
    created_at: string;
  }>;

  const history = rows.map((r) => ({
    id: r.id,
    message: r.message,
    response: r.response,
    sources: JSON.parse(r.sources_json || '[]'),
    created_at: r.created_at,
  }));

  res.json({ success: true, history });
});

apiRouter.delete('/ai/history', authenticateJWT, (req: AuthRequest, res) => {
  db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user!.id);
  res.json({ success: true, message: 'Chat history cleared.' });
});

apiRouter.post('/ai/chat', authenticateJWT, async (req: AuthRequest, res) => {
  const message = String(req.body?.message || '').trim();
  if (!message) {
    return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
  }

  try {
    const result = await generateCampusAIAnswer(req.user!, message);
    db.prepare(
      'INSERT INTO chat_messages (user_id, message, response, sources_json) VALUES (?, ?, ?, ?)'
    ).run(req.user!.id, message, result.answer, JSON.stringify(result.sources));

    res.json({
      success: true,
      answer: result.answer,
      sources: result.sources,
    });
  } catch (err: any) {
    const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
    console.error('CampusAI error:', err?.message || err);
    res.status(status).json({
      success: false,
      message: err?.message || 'Unable to process AI request right now. Please try again.',
    });
  }
});
