from datetime import datetime
from extensions import db


class Notice(db.Model):
    __tablename__ = "notices"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(64), default="Academic")
    priority = db.Column(db.String(32), default="Normal")
    attachment = db.Column(db.String(255))
    target_year = db.Column(db.String(32), default="All")
    target_department = db.Column(db.String(160), default="All")
    target_branch = db.Column(db.String(64), default="All")
    target_semester = db.Column(db.String(32), default="All")
    target_audience = db.Column(db.String(120), default="All Students")
    status = db.Column(db.String(32), default="Published")
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    published_at = db.Column(db.DateTime, default=datetime.utcnow)


class StudyMaterial(db.Model):
    __tablename__ = "study_materials"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    subject = db.Column(db.String(120), nullable=False)
    category = db.Column(db.String(64), default="Notes")
    file_url = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(32), nullable=False)
    year = db.Column(db.String(32), nullable=False)
    department = db.Column(db.String(160), nullable=False)
    branch = db.Column(db.String(64), default="All")
    semester = db.Column(db.String(32), default="All")
    uploaded_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    downloads_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Exam(db.Model):
    __tablename__ = "exams"
    id = db.Column(db.Integer, primary_key=True)
    exam_name = db.Column(db.String(160), nullable=False)
    subject = db.Column(db.String(120), nullable=False)
    date = db.Column(db.String(32), nullable=False)
    start_time = db.Column(db.String(32), nullable=False)
    end_time = db.Column(db.String(32), nullable=False)
    room = db.Column(db.String(64), nullable=False)
    year = db.Column(db.String(32), nullable=False)
    department = db.Column(db.String(160), nullable=False)
    semester = db.Column(db.String(32), default="5th Semester")
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)


class Timetable(db.Model):
    __tablename__ = "timetable"
    id = db.Column(db.Integer, primary_key=True)
    day = db.Column(db.String(24), nullable=False)
    subject = db.Column(db.String(120), nullable=False)
    faculty = db.Column(db.String(120), nullable=False)
    start_time = db.Column(db.String(32), nullable=False)
    end_time = db.Column(db.String(32), nullable=False)
    room = db.Column(db.String(64), nullable=False)
    slot_type = db.Column(db.String(32), default="Lecture")
    year = db.Column(db.String(32), nullable=False)
    department = db.Column(db.String(160), nullable=False)


class Assignment(db.Model):
    __tablename__ = "assignments"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    subject = db.Column(db.String(120), nullable=False)
    deadline = db.Column(db.String(64), nullable=False)
    attachment = db.Column(db.String(255))
    year = db.Column(db.String(32), nullable=False)
    department = db.Column(db.String(160), nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)


class Event(db.Model):
    __tablename__ = "events"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    date = db.Column(db.String(32), nullable=False)
    time = db.Column(db.String(64), nullable=False)
    venue = db.Column(db.String(160), nullable=False)
    organizer = db.Column(db.String(120), nullable=False)
    target_audience = db.Column(db.String(120), default="All Students")
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)


class Notification(db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(160), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class ChatMessage(db.Model):
    __tablename__ = "chat_messages"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    message = db.Column(db.Text, nullable=False)
    response = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
