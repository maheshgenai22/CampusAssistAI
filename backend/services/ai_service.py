import os
from google import genai
from models.academic import Notice, StudyMaterial, Exam, Timetable, Assignment, Event


def ask_campus_ai(user, question: str):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured in environment variables.")

    client = genai.Client(api_key=api_key)

    if user.role == "student" and user.student_profile:
        sp = user.student_profile
        notices = Notice.query.filter(
            (Notice.target_year == "All") | (Notice.target_year == sp.year),
            (Notice.target_department == "All") | (Notice.target_department == sp.department),
        ).limit(10).all()
        exams = Exam.query.filter(
            (Exam.year == "All") | (Exam.year == sp.year),
            (Exam.department == "All") | (Exam.department == sp.department),
        ).all()
        materials = StudyMaterial.query.filter(
            (StudyMaterial.year == "All") | (StudyMaterial.year == sp.year),
            (StudyMaterial.department == "All") | (StudyMaterial.department == sp.department),
        ).limit(12).all()
        timetable = Timetable.query.filter_by(year=sp.year, department=sp.department).all()
        assignments = Assignment.query.filter_by(year=sp.year, department=sp.department).all()
    else:
        notices = Notice.query.limit(10).all()
        exams = Exam.query.limit(10).all()
        materials = StudyMaterial.query.limit(12).all()
        timetable = Timetable.query.limit(20).all()
        assignments = Assignment.query.limit(10).all()

    events = Event.query.limit(8).all()

    context_lines = [
        f"User: {user.name} ({user.role})",
        f"Notices: {[{'title': n.title, 'audience': n.target_audience} for n in notices]}",
        f"Exams: {[{'subject': e.subject, 'date': e.date, 'time': e.start_time, 'room': e.room} for e in exams]}",
        f"Materials: {[{'title': m.title, 'subject': m.subject, 'type': m.file_type} for m in materials]}",
        f"Timetable: {[{'day': t.day, 'subject': t.subject, 'time': t.start_time, 'room': t.room} for t in timetable]}",
        f"Assignments: {[{'title': a.title, 'subject': a.subject, 'deadline': a.deadline} for a in assignments]}",
        f"Events: {[{'title': ev.title, 'date': ev.date, 'venue': ev.venue} for ev in events]}",
    ]

    prompt = (
        "You are CampusAI, an intelligent college assistant. "
        "Answer using the authorized college records below when relevant, or provide clear academic explanations.\n\n"
        + "\n".join(context_lines)
        + f"\n\nStudent/Faculty Question: {question}"
    )

    resp = client.models.generate_content(model="gemini-4-hydrogen", contents=prompt)
    return {"answer": resp.text, "sources": []}
