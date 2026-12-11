from functools import wraps
from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from extensions import db
from models.user import User, StudentProfile, FacultyProfile
from models.academic import Notice, StudyMaterial, Exam, Timetable, Assignment, Event, ChatMessage
from services.ai_service import ask_campus_ai

api_bp = Blueprint("api", __name__, url_prefix="/api")


def faculty_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user = User.query.get(int(get_jwt_identity()))
        if not user or user.role == "student":
            return jsonify({"success": False, "message": "Unauthorized access"}), 403
        return fn(*args, **kwargs)
    return wrapper


@api_bp.post("/auth/student/login")
def student_login():
    data = request.get_json() or {}
    identifier = (data.get("identifier") or "").strip()
    password = data.get("password") or ""

    user = User.query.filter(
        User.role == "student",
        (User.email == identifier) | (User.student_profile.has(StudentProfile.student_id == identifier)),
    ).first()

    if not user or not user.check_password(password):
        return jsonify({"success": False, "message": "Invalid student credentials"}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({"success": True, "token": token, "user": user.to_dict()})


@api_bp.post("/auth/faculty/login")
def faculty_login():
    data = request.get_json() or {}
    identifier = (data.get("identifier") or "").strip()
    password = data.get("password") or ""

    user = User.query.filter(
        User.role != "student",
        (User.email == identifier) | (User.faculty_profile.has(FacultyProfile.employee_id == identifier)),
    ).first()

    if not user or not user.check_password(password):
        return jsonify({"success": False, "message": "Invalid faculty credentials"}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({"success": True, "token": token, "user": user.to_dict()})


@api_bp.get("/auth/me")
@jwt_required()
def get_me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({"success": False, "message": "User not found"}), 404
    return jsonify({"success": True, "user": user.to_dict()})


@api_bp.post("/ai/chat")
@jwt_required()
def ai_chat():
    user = User.query.get(int(get_jwt_identity()))
    data = request.get_json() or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"success": False, "message": "Message cannot be empty"}), 400
    result = ask_campus_ai(user, message)
    chat_entry = ChatMessage(user_id=user.id, message=message, response=result["answer"])
    db.session.add(chat_entry)
    db.session.commit()
    return jsonify({"success": True, "answer": result["answer"], "sources": result["sources"]})


@api_bp.get("/notices")
@jwt_required()
def list_notices():
    user = User.query.get(int(get_jwt_identity()))
    if user.role == "student" and user.student_profile:
        sp = user.student_profile
        items = Notice.query.filter(
            (Notice.target_year == "All") | (Notice.target_year == sp.year),
            (Notice.target_department == "All") | (Notice.target_department == sp.department),
        ).order_by(Notice.published_at.desc()).all()
    else:
        items = Notice.query.order_by(Notice.created_at.desc()).all()
    return jsonify({
        "success": True,
        "notices": [
            {
                "id": n.id, "title": n.title, "description": n.description,
                "category": n.category, "target_audience": n.target_audience,
                "published_at": n.published_at.isoformat() if n.published_at else None,
            }
            for n in items
        ],
    })


@api_bp.post("/notices")
@faculty_required
def create_notice():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    notice = Notice(
        title=data["title"],
        description=data["description"],
        category=data.get("category", "Academic"),
        target_year=data.get("target_year", "All"),
        target_department=data.get("target_department", "All"),
        target_audience=data.get("target_audience", "All Students"),
        created_by=user_id,
    )
    db.session.add(notice)
    db.session.commit()
    return jsonify({"success": True, "id": notice.id}), 201
