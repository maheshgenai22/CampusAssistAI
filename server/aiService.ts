import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';
import path from 'path';
import type { AuthUser } from './auth.ts';
import { db } from './db.ts';

export interface AISource {
  type: 'Notice' | 'Material' | 'Exam' | 'Timetable' | 'Assignment' | 'Event';
  id: number;
  title: string;
  meta: string;
}

export interface AIChatResult {
  answer: string;
  sources: AISource[];
}

function getAuthorizedContext(user: AuthUser) {
  const isStudent = user.role === 'student';
  const sp = user.student_profile;

  const notices = isStudent && sp
    ? (db
        .prepare(
          `SELECT id, title, description, category, priority, target_audience, published_at, attachment_name
           FROM notices
           WHERE status = 'Published'
             AND (target_year = 'All' OR target_year = ?)
             AND (target_department = 'All' OR target_department = ? OR target_branch = 'All' OR target_branch = ?)
           ORDER BY published_at DESC LIMIT 12`
        )
        .all(sp.year, sp.department, sp.branch) as any[])
    : (db
        .prepare(
          `SELECT id, title, description, category, priority, target_audience, published_at, attachment_name
           FROM notices ORDER BY published_at DESC LIMIT 12`
        )
        .all() as any[]);

  const materials = isStudent && sp
    ? (db
        .prepare(
          `SELECT id, title, description, subject, category, file_type, file_name, year, department, created_at
           FROM study_materials
           WHERE (year = 'All' OR year = ?)
             AND (department = 'All' OR department = ? OR branch = 'All' OR branch = ?)
           ORDER BY created_at DESC LIMIT 15`
        )
        .all(sp.year, sp.department, sp.branch) as any[])
    : (db
        .prepare(
          `SELECT id, title, description, subject, category, file_type, file_name, year, department, created_at
           FROM study_materials ORDER BY created_at DESC LIMIT 15`
        )
        .all() as any[]);

  const exams = isStudent && sp
    ? (db
        .prepare(
          `SELECT id, exam_name, subject, subject_code, date, start_time, end_time, room, year, department, semester
           FROM exams
           WHERE (year = 'All' OR year = ?)
             AND (department = 'All' OR department = ? OR branch = 'All' OR branch = ?)
           ORDER BY date ASC`
        )
        .all(sp.year, sp.department, sp.branch) as any[])
    : (db
        .prepare(
          `SELECT id, exam_name, subject, subject_code, date, start_time, end_time, room, year, department, semester
           FROM exams ORDER BY date ASC LIMIT 20`
        )
        .all() as any[]);

  const timetable = isStudent && sp
    ? (db
        .prepare(
          `SELECT id, day, subject, faculty, start_time, end_time, room, slot_type
           FROM timetable
           WHERE (year = 'All' OR year = ?)
             AND (department = 'All' OR department = ? OR branch = 'All' OR branch = ?)
           ORDER BY CASE day
             WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
             WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 ELSE 7 END, start_time ASC`
        )
        .all(sp.year, sp.department, sp.branch) as any[])
    : (db
        .prepare(`SELECT id, day, subject, faculty, start_time, end_time, room, slot_type, year, branch FROM timetable LIMIT 25`)
        .all() as any[]);

  const assignments = isStudent && sp
    ? (db
        .prepare(
          `SELECT a.id, a.title, a.description, a.subject, a.deadline,
                  COALESCE(s.status, 'Pending') as submission_status
           FROM assignments a
           LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.student_user_id = ?
           WHERE (a.year = 'All' OR a.year = ?)
             AND (a.department = 'All' OR a.department = ? OR a.branch = 'All' OR a.branch = ?)
           ORDER BY a.deadline ASC`
        )
        .all(user.id, sp.year, sp.department, sp.branch) as any[])
    : (db
        .prepare(`SELECT id, title, description, subject, deadline, year, department FROM assignments ORDER BY deadline ASC LIMIT 15`)
        .all() as any[]);

  const events = isStudent && sp
    ? (db
        .prepare(
          `SELECT id, title, description, date, time, venue, organizer, target_audience
           FROM events
           WHERE target_department = 'All' OR target_department = ?
           ORDER BY date ASC`
        )
        .all(sp.department) as any[])
    : (db
        .prepare(`SELECT id, title, description, date, time, venue, organizer, target_audience FROM events ORDER BY date ASC`)
        .all() as any[]);

  // Include snippet excerpts of readable text attachments in uploads/
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  const materialExcerpts: Array<{ title: string; subject: string; excerpt: string }> = [];
  for (const m of materials.slice(0, 6)) {
    if (m.file_name && m.file_name.endsWith('.txt')) {
      const fullPath = path.join(uploadsDir, path.basename(m.file_name));
      if (fs.existsSync(fullPath)) {
        const text = fs.readFileSync(fullPath, 'utf8').slice(0, 750);
        materialExcerpts.push({ title: m.title, subject: m.subject, excerpt: text });
      }
    }
  }

  return { notices, materials, exams, timetable, assignments, events, materialExcerpts };
}

export async function generateCampusAIAnswer(user: AuthUser, userMessage: string): Promise<AIChatResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in Settings > Secrets.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const ctx = getAuthorizedContext(user);
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const todayDate = now.toISOString().split('T')[0];

  const recentHistory = db
    .prepare('SELECT message, response FROM chat_messages WHERE user_id = ? ORDER BY id DESC LIMIT 4')
    .all(user.id) as Array<{ message: string; response: string }>;

  const profileSummary =
    user.role === 'student' && user.student_profile
      ? `Role: Student | Name: ${user.name} | Student ID: ${user.student_profile.student_id} | Year: ${user.student_profile.year} | Semester: ${user.student_profile.semester} | Department: ${user.student_profile.department} (${user.student_profile.branch})`
      : `Role: Faculty (${user.role}) | Name: ${user.name} | Designation: ${user.faculty_profile?.designation || user.role} | Department: ${user.faculty_profile?.department || 'Administration'}`;

  const systemInstruction = `You are CampusAI, the official intelligent academic and college assistant.
Current date: ${todayDate} (${weekday}).
Authenticated User: ${profileSummary}

CRITICAL RULES:
1. For college-specific queries (exams, timetable, notices, study materials, assignments, events), answer STRICTLY and ACCURATELY using ONLY the authorized college records provided in the prompt context. Never fabricate dates, room numbers, or notices.
2. For general academic or conceptual questions (e.g., "Explain AVL trees simply", "What is overfitting in ML?"), provide a clear, structured, helpful academic explanation, and reference relevant study materials from the user's library if available.
3. Keep responses concise, structured with clean markdown bullet points or short paragraphs, and directly actionable.
4. In the JSON output, include "sources" referencing ONLY records from the provided context that directly support your answer (use an empty array if it is purely a general academic explanation).`;

  const promptPayload = {
    question: userMessage,
    recentConversation: recentHistory.reverse(),
    authorizedCollegeData: {
      notices: ctx.notices,
      upcomingExams: ctx.exams,
      timetable: ctx.timetable,
      studyMaterials: ctx.materials,
      materialExcerpts: ctx.materialExcerpts,
      assignments: ctx.assignments,
      events: ctx.events,
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: JSON.stringify(promptPayload),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description: 'Clear, helpful, well-formatted answer for the user.',
          },
          sources: {
            type: Type.ARRAY,
            description: 'Authorized college records cited in the answer.',
            items: {
              type: Type.OBJECT,
              properties: {
                type: {
                  type: Type.STRING,
                  description: 'One of: Notice, Material, Exam, Timetable, Assignment, Event',
                },
                id: {
                  type: Type.INTEGER,
                  description: 'ID of the referenced record',
                },
                title: {
                  type: Type.STRING,
                  description: 'Short title or subject of the referenced record',
                },
                meta: {
                  type: Type.STRING,
                  description: 'Key metadata such as date, time, room, or file type',
                },
              },
              required: ['type', 'id', 'title', 'meta'],
            },
          },
        },
        required: ['answer', 'sources'],
      },
    },
  });

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Empty response received from Gemini AI service.');
  }

  const parsed = JSON.parse(rawText) as { answer: string; sources?: AISource[] };
  return {
    answer: parsed.answer,
    sources: Array.isArray(parsed.sources) ? parsed.sources : [],
  };
}
