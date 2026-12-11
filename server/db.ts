import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const dbPath = path.join(dataDir, 'campusai.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      hod_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'principal', 'dean', 'hod', 'teacher', 'staff')),
      avatar_url TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS student_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      student_id TEXT UNIQUE NOT NULL,
      year TEXT NOT NULL,
      semester TEXT NOT NULL,
      department TEXT NOT NULL,
      branch TEXT NOT NULL,
      phone TEXT,
      cgpa REAL DEFAULT 8.75,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS faculty_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      employee_id TEXT UNIQUE NOT NULL,
      designation TEXT NOT NULL,
      department TEXT NOT NULL,
      phone TEXT,
      office_room TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT DEFAULT 'Academic',
      priority TEXT DEFAULT 'Normal',
      attachment_name TEXT,
      attachment_url TEXT,
      target_year TEXT NOT NULL DEFAULT 'All',
      target_department TEXT NOT NULL DEFAULT 'All',
      target_branch TEXT NOT NULL DEFAULT 'All',
      target_semester TEXT NOT NULL DEFAULT 'All',
      target_audience TEXT NOT NULL DEFAULT 'All Students',
      status TEXT NOT NULL DEFAULT 'Published',
      scheduled_at TEXT,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notice_reads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notice_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      read_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(notice_id, user_id),
      FOREIGN KEY (notice_id) REFERENCES notices(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Notes',
      file_url TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size TEXT DEFAULT '1.4 MB',
      year TEXT NOT NULL,
      department TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'All',
      semester TEXT NOT NULL DEFAULT 'All',
      uploaded_by INTEGER NOT NULL,
      downloads_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      subject_code TEXT DEFAULT 'CS301',
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      room TEXT NOT NULL,
      year TEXT NOT NULL,
      department TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'All',
      semester TEXT NOT NULL DEFAULT '5th Semester',
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS timetable (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      subject TEXT NOT NULL,
      faculty TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      room TEXT NOT NULL,
      slot_type TEXT NOT NULL DEFAULT 'Lecture',
      year TEXT NOT NULL,
      department TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'All',
      semester TEXT NOT NULL DEFAULT '5th Semester',
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      subject TEXT NOT NULL,
      deadline TEXT NOT NULL,
      attachment_name TEXT,
      attachment_url TEXT,
      year TEXT NOT NULL,
      department TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'All',
      semester TEXT NOT NULL DEFAULT '5th Semester',
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS assignment_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assignment_id INTEGER NOT NULL,
      student_user_id INTEGER NOT NULL,
      submission_note TEXT,
      file_name TEXT,
      file_url TEXT,
      status TEXT DEFAULT 'Submitted',
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(assignment_id, student_user_id),
      FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
      FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      venue TEXT NOT NULL,
      organizer TEXT NOT NULL,
      image_url TEXT,
      target_audience TEXT NOT NULL DEFAULT 'All Students',
      target_department TEXT NOT NULL DEFAULT 'All',
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      response TEXT NOT NULL,
      sources_json TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (existingUsers.count === 0) {
    seedDatabase();
  }
}

function seedDatabase() {
  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  // Departments
  const insertDept = db.prepare('INSERT INTO departments (code, name, hod_name) VALUES (?, ?, ?)');
  insertDept.run('AIDS', 'Artificial Intelligence and Data Science', 'Dr. Kavita Deshmukh');
  insertDept.run('CSE', 'Computer Science and Engineering', 'Dr. Rajesh Kulkarni');
  insertDept.run('ECE', 'Electronics and Communication Engineering', 'Dr. Sanjay Verma');
  insertDept.run('MECH', 'Mechanical Engineering', 'Dr. Arvind Joshi');

  // Users
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role, avatar_url, is_active) VALUES (?, ?, ?, ?, ?, 1)'
  );

  // Student 1: Mahesh Aiwale (Primary demo user)
  const maheshId = insertUser.run(
    'Mahesh Aiwale',
    'mahesh.aiwale@campusai.edu',
    hash('Student@123'),
    'student',
    '/src/assets/images/avatar_student_mahesh_1797002771886.jpg'
  ).lastInsertRowid as number;

  // Student 2: Ananya Sharma (3rd Year AI & DS)
  const ananyaId = insertUser.run(
    'Ananya Sharma',
    'ananya.sharma@campusai.edu',
    hash('Student@123'),
    'student',
    null
  ).lastInsertRowid as number;

  // Student 3: Rohan Patil (2nd Year CSE) - verifies year/dept isolation
  const rohanId = insertUser.run(
    'Rohan Patil',
    'rohan.patil@campusai.edu',
    hash('Student@123'),
    'student',
    null
  ).lastInsertRowid as number;

  // Faculty 1: HOD (Dr. Kavita Deshmukh)
  const hodId = insertUser.run(
    'Dr. Kavita Deshmukh',
    'kavita.deshmukh@campusai.edu',
    hash('Faculty@123'),
    'hod',
    '/src/assets/images/avatar_faculty_hod_1797002773598.jpg'
  ).lastInsertRowid as number;

  // Faculty 2: Principal
  const principalId = insertUser.run(
    'Dr. Vikramaditya Rao',
    'principal@campusai.edu',
    hash('Admin@123'),
    'principal',
    null
  ).lastInsertRowid as number;

  // Faculty 3: Teacher / Professor
  const profId = insertUser.run(
    'Prof. Arjun Mehta',
    'arjun.mehta@campusai.edu',
    hash('Faculty@123'),
    'teacher',
    null
  ).lastInsertRowid as number;

  // Faculty 4: Dean
  const deanId = insertUser.run(
    'Dr. Meenakshi Iyer',
    'dean@campusai.edu',
    hash('Faculty@123'),
    'dean',
    null
  ).lastInsertRowid as number;

  // Student Profiles
  const insertStudentProfile = db.prepare(
    'INSERT INTO student_profiles (user_id, student_id, year, semester, department, branch, phone, cgpa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertStudentProfile.run(
    maheshId,
    'STU2024AIDS014',
    '3rd Year',
    '5th Semester',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '+91 98230 44120',
    9.12
  );
  insertStudentProfile.run(
    ananyaId,
    'STU2024AIDS029',
    '3rd Year',
    '5th Semester',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '+91 98230 55812',
    8.94
  );
  insertStudentProfile.run(
    rohanId,
    'STU2025CSE042',
    '2nd Year',
    '3rd Semester',
    'Computer Science and Engineering',
    'CSE',
    '+91 97650 12904',
    8.45
  );

  // Faculty Profiles
  const insertFacultyProfile = db.prepare(
    'INSERT INTO faculty_profiles (user_id, employee_id, designation, department, phone, office_room) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertFacultyProfile.run(
    hodId,
    'FAC-AIDS-001',
    'Professor & Head of Department',
    'Artificial Intelligence and Data Science',
    '+91 94220 11203',
    'Block B - Room 302'
  );
  insertFacultyProfile.run(
    principalId,
    'FAC-ADM-001',
    'Principal',
    'Administration',
    '+91 94220 00001',
    'Admin Block - Suite 101'
  );
  insertFacultyProfile.run(
    profId,
    'FAC-AIDS-012',
    'Assistant Professor',
    'Artificial Intelligence and Data Science',
    '+91 94220 33890',
    'Block B - Room 308'
  );
  insertFacultyProfile.run(
    deanId,
    'FAC-ADM-004',
    'Dean of Academics',
    'Administration',
    '+91 94220 00012',
    'Admin Block - Suite 104'
  );

  // Create sample downloadable documents in uploads/
  const sampleFiles: Array<{ filename: string; content: string }> = [
    {
      filename: 'internal_exam_schedule_3rd_year_aids.txt',
      content:
        'CAMPUSAI INSTITUTE OF TECHNOLOGY\nINTERNAL EXAMINATION NOTICE — 3RD YEAR AI & DS (5TH SEMESTER)\n\n1. Data Structures & Algorithms: 2026-12-18 | 10:00 AM - 12:00 PM | Hall A-204\n2. Database Management Systems: 2026-12-21 | 10:00 AM - 12:00 PM | Hall A-204\n3. Machine Learning Foundations: 2026-12-24 | 10:00 AM - 12:00 PM | Hall B-102\n4. Operating Systems: 2026-12-28 | 02:00 PM - 04:00 PM | Hall A-204\n\nInstructions: Bring valid Student ID card and scientific non-programmable calculator.\nIssued by: Examination Cell & HOD AI & DS'
    },
    {
      filename: 'data_structures_notes_unit1_to_4.txt',
      content:
        'DATA STRUCTURES — COMPREHENSIVE LECTURE NOTES (3RD YEAR AI & DS)\nPrepared by: Prof. Arjun Mehta\n\nUnit 1: Asymptotic Complexity & Recurrence Relations (Master Theorem, Big-O, Theta, Omega)\nUnit 2: Trees & Balanced Search Structures (AVL Rotations, Red-Black Trees, B-Trees, Tries)\nUnit 3: Graph Algorithms (BFS, DFS, Topological Sort, Dijkstra, Bellman-Ford, Kruskal & Prim MST)\nUnit 4: Dynamic Programming & Greedy Paradigms (Knapsack, LCS, Matrix Chain Multiplication)\n\nKey Exam Tips: Focus on time-space trade-offs and AVL balancing rotations.'
    },
    {
      filename: 'dbms_question_paper_2025.txt',
      content:
        'DATABASE MANAGEMENT SYSTEMS — PREVIOUS YEAR QUESTION PAPER (SEMESTER V)\nTime: 3 Hours | Max Marks: 70\n\nQ1. Explain BCNF and 3NF with functional dependency decomposition examples. (10 Marks)\nQ2. Construct a B+ Tree of order 4 for keys: 12, 5, 18, 22, 7, 3, 15, 29. (12 Marks)\nQ3. Write relational algebra and SQL queries for nested aggregation and window functions. (12 Marks)\nQ4. Explain Two-Phase Locking (2PL), Deadlock Prevention, and ARIES Recovery Protocol. (12 Marks)'
    },
    {
      filename: 'machine_learning_notes_complete.txt',
      content:
        'MACHINE LEARNING — CORE CONCEPTS & DERIVATIONS (3RD YEAR AI & DS)\nPrepared by: Dr. Kavita Deshmukh\n\nModule 1: Supervised Learning — Linear & Logistic Regression, Bias-Variance Tradeoff, Regularization (L1/L2)\nModule 2: Support Vector Machines — Margin Maximization, KKT Conditions, RBF & Polynomial Kernels\nModule 3: Ensemble Methods — Random Forests, Gradient Boosting, XGBoost\nModule 4: Unsupervised Learning — K-Means, DBSCAN, PCA Eigen-decomposition, t-SNE'
    },
    {
      filename: 'operating_systems_notes.txt',
      content:
        'OPERATING SYSTEMS — STUDY NOTES (3RD YEAR AI & DS)\n\n1. Process Scheduling: FCFS, SJF, SRTF, Round Robin, Multi-Level Feedback Queue\n2. Synchronization: Semaphores, Monitors, Dining Philosophers, Producer-Consumer\n3. Memory Management: Paging, TLB Hit Ratio, Page Replacement (LRU, Optimal, Clock)\n4. Deadlocks: Banker Algorithm, Resource Allocation Graphs'
    },
    {
      filename: 'ml_assignment_3_brief.txt',
      content:
        'ASSIGNMENT 3: ENSEMBLE CLASSIFICATION ON HEALTHCARE TELEMETRY\nSubject: Machine Learning\nDeadline: 2026-12-16 11:59 PM\n\nObjective:\nImplement Random Forest and Gradient Boosted Decision Trees from scratch / scikit-learn on the provided clinical dataset. Compare ROC-AUC, precision-recall curves, and SHAP feature importance.\nDeliverables: Jupyter Notebook + 4-page technical report.'
    }
  ];

  for (const sf of sampleFiles) {
    fs.writeFileSync(path.join(uploadsDir, sf.filename), sf.content, 'utf8');
  }

  // Seed Notices
  const insertNotice = db.prepare(`
    INSERT INTO notices (
      title, description, category, priority, attachment_name, attachment_url,
      target_year, target_department, target_branch, target_semester, target_audience,
      status, created_by, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published', ?, ?)
  `);

  insertNotice.run(
    'Internal Examination Notice — 5th Semester Mid-Term Assessment',
    'The Winter 2026 Internal Examination for 3rd Year Artificial Intelligence and Data Science begins on December 18, 2026. Students must carry their verified Campus ID cards and report 20 minutes prior to the scheduled slot in Block A & B.',
    'Examination',
    'High',
    'internal_exam_schedule_3rd_year_aids.txt',
    '/api/files/internal_exam_schedule_3rd_year_aids.txt',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    '3rd Year AI & DS',
    hodId,
    '2026-12-10 09:30:00'
  );

  insertNotice.run(
    'College Annual Function — TechNova & Cultural Gala 2026',
    'Registrations are now open for the College Annual Function scheduled at the Main Amphitheater on December 29, 2026. All undergraduate and postgraduate students are invited to participate in technical showcases, robotics demos, and evening cultural performances.',
    'Event',
    'Normal',
    null,
    null,
    'All',
    'All',
    'All',
    'All',
    'All Students',
    principalId,
    '2026-12-09 14:15:00'
  );

  insertNotice.run(
    'Library Book Return & No-Dues Clearance Notice',
    'All students holding semester reference books from the Central Digital Library must return or renew their issued volumes on or before December 22, 2026 to receive automatic examination hall ticket clearance.',
    'Administration',
    'High',
    null,
    null,
    'All',
    'All',
    'All',
    'All',
    'All Students',
    deanId,
    '2026-12-08 11:00:00'
  );

  insertNotice.run(
    'AI & DS Department Industry Capstone Project Review Schedule',
    'Third-year AI & DS project teams must submit their Phase-2 architecture slides and repository links to their faculty mentors before December 20, 2026. External jury evaluations will take place in Innovation Lab 304.',
    'Academic',
    'Normal',
    null,
    null,
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    '3rd Year AI & DS',
    profId,
    '2026-12-11 08:45:00'
  );

  // Second-year CSE notice (should NOT appear for Mahesh Aiwale, verifying role/year isolation)
  insertNotice.run(
    '2nd Year CSE Embedded Systems Workshop Registration',
    'Mandatory hands-on microcontroller workshop for 2nd Year Computer Science & Engineering students in Lab C-105.',
    'Workshop',
    'Normal',
    null,
    null,
    '2nd Year',
    'Computer Science and Engineering',
    'CSE',
    '3rd Semester',
    '2nd Year CSE',
    profId,
    '2026-12-07 10:00:00'
  );

  // Seed Study Materials
  const insertMaterial = db.prepare(`
    INSERT INTO study_materials (
      title, description, subject, category, file_url, file_name, file_type, file_size,
      year, department, branch, semester, uploaded_by, downloads_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertMaterial.run(
    'Data Structures Notes (Units 1–4 Complete)',
    'Comprehensive lecture notes covering AVL Trees, Red-Black Trees, Graph Shortest Paths, and Dynamic Programming with worked dry-run traces.',
    'Data Structures',
    'Notes',
    '/api/files/data_structures_notes_unit1_to_4.txt',
    'data_structures_notes_unit1_to_4.txt',
    'PDF',
    '2.8 MB',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    profId,
    142,
    '2026-12-09 10:15:00'
  );

  insertMaterial.run(
    'DBMS Question Paper (2025 End-Sem & Solution Key)',
    'Official university question paper for Database Management Systems with B+ Tree indexing, normalization proofs, and SQL query solutions.',
    'DBMS',
    'Question Paper',
    '/api/files/dbms_question_paper_2025.txt',
    'dbms_question_paper_2025.txt',
    'PDF',
    '1.6 MB',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId,
    198,
    '2026-12-08 16:40:00'
  );

  insertMaterial.run(
    'Machine Learning Notes — SVMs, Ensembles & PCA',
    'Module-wise mathematical derivations and Python implementation patterns for Support Vector Machines, Random Forests, XGBoost, and PCA.',
    'Machine Learning',
    'Notes',
    '/api/files/machine_learning_notes_complete.txt',
    'machine_learning_notes_complete.txt',
    'PPT',
    '4.2 MB',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId,
    167,
    '2026-12-10 11:20:00'
  );

  insertMaterial.run(
    'Operating Systems Notes — Scheduling & Memory',
    'Concise exam-ready handbook covering CPU scheduling algorithms, semaphores, deadlocks, virtual memory, and page replacement.',
    'Operating Systems',
    'Notes',
    '/api/files/operating_systems_notes.txt',
    'operating_systems_notes.txt',
    'DOCX',
    '1.9 MB',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    profId,
    114,
    '2026-12-06 13:05:00'
  );

  // 2nd year CSE material (isolated from 3rd year AI & DS)
  insertMaterial.run(
    'Digital Logic Design Lab Manual',
    'Lab manual for 2nd year CSE hardware verification experiments.',
    'Digital Logic',
    'Study Material',
    '/api/files/operating_systems_notes.txt',
    'digital_logic_manual.txt',
    'PDF',
    '1.1 MB',
    '2nd Year',
    'Computer Science and Engineering',
    'CSE',
    '3rd Semester',
    profId,
    54,
    '2026-12-05 09:00:00'
  );

  // Seed Exams (Upcoming realistic dates relative to 2026-12-11)
  const insertExam = db.prepare(`
    INSERT INTO exams (exam_name, subject, subject_code, date, start_time, end_time, room, year, department, branch, semester, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertExam.run(
    'Internal Assessment II',
    'Data Structures',
    'AIDS301',
    '2026-12-18',
    '10:00 AM',
    '12:00 PM',
    'Exam Hall A-204',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId
  );

  insertExam.run(
    'Internal Assessment II',
    'DBMS',
    'AIDS302',
    '2026-12-21',
    '10:00 AM',
    '12:00 PM',
    'Exam Hall A-204',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId
  );

  insertExam.run(
    'Internal Assessment II',
    'Machine Learning',
    'AIDS303',
    '2026-12-24',
    '10:00 AM',
    '12:00 PM',
    'Block B - Room 102',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId
  );

  insertExam.run(
    'Practical Viva & Lab Exam',
    'Operating Systems',
    'AIDS304',
    '2026-12-28',
    '02:00 PM',
    '04:30 PM',
    'Systems Lab C-201',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    profId
  );

  // Seed Timetable (Monday - Saturday for 3rd Year AI & DS)
  const insertTT = db.prepare(`
    INSERT INTO timetable (day, subject, faculty, start_time, end_time, room, slot_type, year, department, branch, semester, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const ttRows: Array<[string, string, string, string, string, string, string]> = [
    ['Monday', 'Machine Learning', 'Dr. Kavita Deshmukh', '09:00 AM', '10:00 AM', 'Room B-301', 'Lecture'],
    ['Monday', 'Data Structures', 'Prof. Arjun Mehta', '10:15 AM', '11:15 AM', 'Room B-301', 'Lecture'],
    ['Monday', 'DBMS Lab', 'Prof. Sneha Kulkarni', '11:30 AM', '01:30 PM', 'Database Lab 2', 'Lab'],
    ['Tuesday', 'Operating Systems', 'Prof. Rajesh Nair', '09:00 AM', '10:00 AM', 'Room B-304', 'Lecture'],
    ['Tuesday', 'Machine Learning Lab', 'Dr. Kavita Deshmukh', '10:15 AM', '12:15 PM', 'AI Compute Lab 1', 'Lab'],
    ['Tuesday', 'DBMS', 'Prof. Sneha Kulkarni', '01:30 PM', '02:30 PM', 'Room B-301', 'Lecture'],
    ['Wednesday', 'Data Structures', 'Prof. Arjun Mehta', '09:00 AM', '10:00 AM', 'Room B-301', 'Lecture'],
    ['Wednesday', 'DBMS', 'Prof. Sneha Kulkarni', '10:15 AM', '11:15 AM', 'Room B-301', 'Lecture'],
    ['Wednesday', 'Deep Learning Seminar', 'Dr. Kavita Deshmukh', '02:00 PM', '03:30 PM', 'Seminar Hall B', 'Tutorial'],
    ['Thursday', 'Operating Systems', 'Prof. Rajesh Nair', '09:00 AM', '10:00 AM', 'Room B-304', 'Lecture'],
    ['Thursday', 'Data Structures Lab', 'Prof. Arjun Mehta', '10:15 AM', '12:15 PM', 'Algorithms Lab 1', 'Lab'],
    ['Thursday', 'Machine Learning', 'Dr. Kavita Deshmukh', '01:30 PM', '02:30 PM', 'Room B-301', 'Lecture'],
    ['Friday', 'Machine Learning', 'Dr. Kavita Deshmukh', '09:00 AM', '10:00 AM', 'Room B-301', 'Lecture'],
    ['Friday', 'DBMS', 'Prof. Sneha Kulkarni', '10:15 AM', '11:15 AM', 'Room B-302', 'Lecture'],
    ['Friday', 'Operating Systems Lab', 'Prof. Rajesh Nair', '11:30 AM', '01:30 PM', 'Systems Lab C-201', 'Lab'],
    ['Friday', 'Capstone Project Mentoring', 'Prof. Arjun Mehta', '02:30 PM', '04:00 PM', 'Innovation Hub', 'Tutorial'],
    ['Saturday', 'Competitive Coding & DSA Clinic', 'Prof. Arjun Mehta', '09:30 AM', '11:30 AM', 'Lab A-101', 'Tutorial'],
  ];

  for (const r of ttRows) {
    insertTT.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], '3rd Year', 'Artificial Intelligence and Data Science', 'AI & DS', '5th Semester', hodId);
  }

  // Seed Assignments
  const insertAssignment = db.prepare(`
    INSERT INTO assignments (title, description, subject, deadline, attachment_name, attachment_url, year, department, branch, semester, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAssignment.run(
    'Assignment 3: Ensemble Classification on Telemetry Data',
    'Train and evaluate Random Forest and Gradient Boosted Decision Trees. Submit your Python notebook with ROC-AUC comparison charts and feature importance discussion.',
    'Machine Learning',
    '2026-12-16 23:59',
    'ml_assignment_3_brief.txt',
    '/api/files/ml_assignment_3_brief.txt',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    hodId
  );

  insertAssignment.run(
    'Graph Shortest-Path & Minimum Spanning Tree Implementation',
    'Implement Dijkstra, Bellman-Ford, and Kruskal MST in C++ or Python and benchmark runtime across sparse vs dense adjacency lists.',
    'Data Structures',
    '2026-12-19 18:00',
    'data_structures_notes_unit1_to_4.txt',
    '/api/files/data_structures_notes_unit1_to_4.txt',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    profId
  );

  insertAssignment.run(
    'B+ Tree Indexing & Query Optimization Report',
    'Analyze EXPLAIN ANALYZE execution plans for multi-join SQL queries before and after composite B+ Tree indexing.',
    'DBMS',
    '2026-12-23 23:59',
    'dbms_question_paper_2025.txt',
    '/api/files/dbms_question_paper_2025.txt',
    '3rd Year',
    'Artificial Intelligence and Data Science',
    'AI & DS',
    '5th Semester',
    profId
  );

  // Seed Events
  const insertEvent = db.prepare(`
    INSERT INTO events (title, description, date, time, venue, organizer, image_url, target_audience, target_department, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertEvent.run(
    'National Symposium on AI & Data Science 2026',
    'Keynote sessions from industry AI researchers, live LLM engineering workshops, and student poster presentations on applied machine learning.',
    '2026-12-19',
    '09:30 AM - 04:30 PM',
    'Main Auditorium — Innovation Center',
    'Department of AI & DS',
    '/src/assets/images/event_tech_symposium_1797002775687.jpg',
    'All Students',
    'Artificial Intelligence and Data Science',
    hodId
  );

  insertEvent.run(
    'College Annual Function & Cultural Gala',
    'Annual convocation honors, inter-departmental innovation awards, live acoustic showcase, and campus twilight celebration.',
    '2026-12-29',
    '05:30 PM - 09:30 PM',
    'Central Campus Amphitheater',
    'Student Council & Administration',
    '/src/assets/images/event_annual_convocation_1797002774852.jpg',
    'All Students',
    'All',
    principalId
  );

  insertEvent.run(
    '24-Hour Campus Hackathon: Smart Campus Solutions',
    'Build full-stack civic and campus automation prototypes in teams of 4. Mentorship by senior faculty and alumni founders.',
    '2027-01-09',
    '10:00 AM Onwards',
    'Innovation Lab Block B',
    'IEEE & AI Club',
    null,
    'All Students',
    'All',
    profId
  );
}
