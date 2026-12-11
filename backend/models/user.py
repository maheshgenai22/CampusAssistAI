from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db


class Department(db.Model):
    __tablename__ = "departments"
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), unique=True, nullable=False)
    name = db.Column(db.String(160), nullable=False)
    hod_name = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False)  # student, principal, dean, hod, teacher, staff
    avatar_url = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student_profile = db.relationship("StudentProfile", backref="user", uselist=False, cascade="all, delete-orphan")
    faculty_profile = db.relationship("FacultyProfile", backref="user", uselist=False, cascade="all, delete-orphan")

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        data = {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "avatar_url": self.avatar_url,
            "is_active": self.is_active,
        }
        if self.role == "student" and self.student_profile:
            data["student_profile"] = self.student_profile.to_dict()
        elif self.faculty_profile:
            data["faculty_profile"] = self.faculty_profile.to_dict()
        return data


class StudentProfile(db.Model):
    __tablename__ = "student_profiles"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    student_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    year = db.Column(db.String(32), nullable=False)
    semester = db.Column(db.String(32), nullable=False)
    department = db.Column(db.String(160), nullable=False)
    branch = db.Column(db.String(64), nullable=False)
    phone = db.Column(db.String(32))
    cgpa = db.Column(db.Float, default=8.5)

    def to_dict(self):
        return {
            "student_id": self.student_id,
            "year": self.year,
            "semester": self.semester,
            "department": self.department,
            "branch": self.branch,
            "phone": self.phone,
            "cgpa": self.cgpa,
        }


class FacultyProfile(db.Model):
    __tablename__ = "faculty_profiles"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    employee_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    designation = db.Column(db.String(120), nullable=False)
    department = db.Column(db.String(160), nullable=False)
    phone = db.Column(db.String(32))
    office_room = db.Column(db.String(64))

    def to_dict(self):
        return {
            "employee_id": self.employee_id,
            "designation": self.designation,
            "department": self.department,
            "phone": self.phone,
            "office_room": self.office_room,
        }
