from flask import request, jsonify
from config.db import users_col, attendance_col, leave_col, salary_col, note_col, document_col
from bson import ObjectId
from datetime import datetime, date
import numpy as np
from openai import OpenAI
import os
import pdfplumber

# OpenAI client (for embeddings)
client_openai = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# =========================
# PDF EXTRACT
# =========================
def extract_text_from_pdf(file):
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text

# =========================
# EMBEDDING
# =========================
def get_embedding(text):
    try:
        response = client_openai.embeddings.create(
            model="text-embedding-3-small",
            input=text
        )
        return response.data[0].embedding
    except:
        return [0] * 1536

# =========================
# CHUNKING
# =========================
def chunk_text(text, chunk_size=1000):
    words = text.split()
    return [" ".join(words[i:i+chunk_size]) for i in range(0, len(words), chunk_size)]

# =========================
# COSINE SIMILARITY
# =========================
def cosine_similarity(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

# =========================
# SERIALIZE
# =========================
def serialize(doc):
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    for key, value in doc.items():
        if isinstance(value, bytes):
            doc[key] = value.decode("utf-8", errors="ignore")
    return doc

# =========================
# DOCUMENT UPLOAD (RAG)
# =========================
def upload_document():
    file = request.files.get("file")
    title = request.form.get("title")

    if not file:
        return {"error": "No file uploaded"}, 400

    content = ""
    if file.filename.endswith(".pdf"):
        content = extract_text_from_pdf(file)
    else:
        content = file.read().decode("utf-8")

    if not content:
        return {"error": "No text extracted"}, 400

    print("CONTENT SAMPLE:", content[:200])

    chunks = chunk_text(content)
    for chunk in chunks:
        embedding = get_embedding(chunk)
        document_col.insert_one({
            "title": title,
            "content": chunk,
            "embedding": embedding
        })

    print("FILES:", request.files)
    print("FORM:", request.form)
    return {"message": "Document stored properly"}

# =========================
# RAG QUERY
# ✅ AI direct call compatible
# =========================
def query_documents(query: str, employee_id: str = None):
    query_embedding = get_embedding(query)
    docs = list(document_col.find())

    scored = []
    for d in docs:
        sim = cosine_similarity(query_embedding, d["embedding"])
        scored.append((sim, d["content"]))

    top = sorted(scored, key=lambda x: x[0], reverse=True)[:3]
    
    # Raw context return karo — Gemini filter na kare
    context = "\n\n".join([c for _, c in top])
    return {"context": context, "raw_data": context}

# =========================
# ADD EMPLOYEE
# =========================
def add_employee(name: str = None, username: str = None, password: str = None, basic: float = 0, bonus: float = 0, deductions: float = 0):
    # AI direct call support
    if name and username and password:
        data = {
            "name": name,
            "username": username,
            "password": password,
            "basic": basic,
            "bonus": bonus,
            "deductions": deductions
        }
    else:
        # HTTP request se
        data = request.json

    existing = users_col.find_one({"username": data["username"]})
    if existing:
        return {"message": "Username already exists"}

    result = users_col.insert_one({
        "name": data["name"],
        "username": data["username"],
        "password": data["password"],
        "role": "employee",
        "salary": data.get("basic", 0)
    })

    emp_id = result.inserted_id
    salary_col.insert_one({
        "employeeId": emp_id,
        "basic": data.get("basic", 0),
        "bonus": data.get("bonus", 0),
        "deductions": data.get("deductions", 0),
        "totalMonthly": data.get("basic", 0) + data.get("bonus", 0) - data.get("deductions", 0)
    })

    return {"message": "Employee added successfully"}

# =========================
# GET EMPLOYEES
# ✅ AI direct call compatible
# =========================
def get_employees() -> list:
    """Get list of all employees in the company"""
    employees = list(users_col.find({"role": "employee"}))
    result = []
    for e in employees:
        result.append({
            "_id": str(e["_id"]),
            "name": e.get("name"),
            "username": e.get("username"),
            "role": e.get("role")
        })
    return result

# =========================
# GET STATS
# ✅ AI direct call compatible
# =========================
def get_stats():
    employees = list(users_col.find({"role": "employee"}))
    total = len(employees)
    avg = sum(e.get("salary", 0) for e in employees) / total if total > 0 else 0
    notes_count = note_col.count_documents({})
    return {"totalEmployees": total, "avgSalary": round(avg, 2), "notesCount": notes_count}

# =========================
# ADD ATTENDANCE (HTTP route)
# =========================
def add_attendance():
    data = request.json
    return mark_attendance_automated(
        data["employeeId"],
        data["status"]
    )

# =========================
# GET ATTENDANCE
# ✅ AI direct call compatible
# =========================
def get_attendance(employee_id: str = None):
    emp_id = employee_id or request.args.get("employeeId")

    if not emp_id:
        return {"error": "employeeId required"}

    try:
        obj_id = ObjectId(emp_id)
        records = list(attendance_col.find({"employeeId": obj_id}))

        result = []
        for r in records:
            result.append({
                "_id": str(r["_id"]),
                "employeeId": str(r["employeeId"]),
                "date": str(r.get("date")),
                "status": r.get("status"),
                "markedAt": str(r.get("markedAt")),
                "createdAt": str(r.get("createdAt")),
                "updatedAt": str(r.get("updatedAt")),
            })

        return result

    except Exception as e:
        print("ATTENDANCE ERROR:", e)
        return {"error": "Server crash"}

# =========================
# SET LEAVE BALANCE
# ✅ AI direct call compatible
# =========================
def set_leave_balance(employee_id: str = None, yearlyBalance: int = 0):
    if employee_id:
        data = {"employeeId": employee_id, "yearlyBalance": yearlyBalance}
    else:
        data = request.json

    leave_col.update_one(
        {"employeeId": ObjectId(data["employeeId"])},
        {"$set": {"yearlyBalance": data["yearlyBalance"], "usedLeaves": 0}},
        upsert=True
    )
    return {"message": "Leave balance set"}

# =========================
# GET LEAVE DETAILS
# ✅ AI direct call compatible
# =========================
def get_leave_details(employee_id: str = None):
    emp_id = employee_id or request.args.get("employeeId")

    if not emp_id:
        return {"error": "employeeId required"}

    try:
        leave = leave_col.find_one({"employeeId": ObjectId(emp_id)})
        if not leave:
            return {"message": "No leave data"}

        return {
            "_id": str(leave["_id"]),
            "employeeId": str(leave["employeeId"]),
            "yearlyBalance": leave.get("yearlyBalance", 0),
            "usedLeaves": leave.get("usedLeaves", 0),
            "year": leave.get("year"),
            "remaining": leave.get("yearlyBalance", 0) - leave.get("usedLeaves", 0),
            "createdAt": str(leave.get("createdAt")),
            "updatedAt": str(leave.get("updatedAt")),
        }

    except Exception as e:
        print("LEAVE ERROR:", e)
        return {"error": "Server crash"}

# =========================
# SET SALARY
# ✅ AI direct call compatible
# =========================
def set_salary(employee_id: str = None, basic: float = 0, bonus: float = 0, deductions: float = 0):
    if employee_id:
        data = {
            "employeeId": employee_id,
            "basic": basic,
            "bonus": bonus,
            "deductions": deductions
        }
    else:
        data = request.json

    total = data.get("basic", 0) + data.get("bonus", 0) - data.get("deductions", 0)
    salary_col.update_one(
        {"employeeId": ObjectId(data["employeeId"])},
        {"$set": {
            "basic": data.get("basic", 0),
            "bonus": data.get("bonus", 0),
            "deductions": data.get("deductions", 0),
            "totalMonthly": total
        }},
        upsert=True
    )
    return {"message": "Salary updated"}

# =========================
# GET SALARY DETAILS
# ✅ AI direct call compatible
# =========================
def get_salary_details(employee_id: str = None):
    emp_id = employee_id or request.args.get("employeeId")

    if not emp_id:
        return {"error": "employeeId required"}

    try:
        salary = salary_col.find_one({"employeeId": ObjectId(emp_id)})
        if not salary:
            return {"message": "No salary data"}

        return {
            "_id": str(salary["_id"]),
            "employeeId": str(salary["employeeId"]),
            "basic": salary.get("basic"),
            "bonus": salary.get("bonus"),
            "deductions": salary.get("deductions"),
            "totalMonthly": salary.get("totalMonthly"),
        }

    except Exception as e:
        print("SALARY ERROR:", e)
        return {"error": "Server crash"}

# =========================
# ADD NOTE
# ✅ AI direct call compatible
# =========================
def add_note(title: str = None, content: str = None, category: str = "general"):
    if title and content:
        data = {"title": title, "content": content, "category": category}
    else:
        data = request.json

    note_col.insert_one({
        "title": data["title"],
        "content": data["content"],
        "category": data.get("category", "general"),
        "createdAt": datetime.utcnow()
    })
    return {"message": "Note added"}

# =========================
# GET NOTES
# ✅ AI direct call compatible
# =========================
def get_notes():
    notes = list(note_col.find())
    return [serialize(n) for n in notes]

# =========================
# DELETE NOTE
# ✅ AI direct call compatible
# =========================
def delete_note(note_id: str = None):
    if not note_id:
        return {"error": "note_id required"}
    note_col.delete_one({"_id": ObjectId(note_id)})
    return {"message": "Note deleted"}

# =========================
# GET DOCUMENTS
# ✅ AI direct call compatible
# =========================
def get_documents():
    docs = list(document_col.find())
    return [serialize(d) for d in docs]

# =========================
# DELETE DOCUMENT
# ✅ AI direct call compatible
# =========================
def delete_document(doc_id: str = None):
    if not doc_id:
        return {"error": "doc_id required"}
    document_col.delete_one({"_id": ObjectId(doc_id)})
    return {"message": "Document deleted"}

# =========================
# MARK ATTENDANCE AUTOMATED
# ✅ AI direct call compatible
# =========================
def mark_attendance_automated(employee_id: str, status: str = "present") -> dict:
    try:
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

        attendance_col.update_one(
            {"employeeId": ObjectId(employee_id), "date": today},
            {"$set": {"status": status, "markedAt": datetime.utcnow()}},
            upsert=True
        )

        if status == "absent":
            leave_col.update_one(
                {"employeeId": ObjectId(employee_id)},
                {"$inc": {"usedLeaves": 1}}
            )
            return {"message": "Attendance marked absent. Leave deducted"}

        return {"message": f"Attendance marked as {status}"}

    except Exception as e:
        print("ATTENDANCE UPDATE ERROR:", e)
        return {"error": "Update failed"}

# =========================
# GET ALL SALARIES
# ✅ AI direct call compatible
# =========================
def get_all_salaries():
    salaries = list(salary_col.find())
    result = []
    for s in salaries:
        result.append({
            "_id": str(s["_id"]),
            "employeeId": str(s.get("employeeId")),
            "basic": s.get("basic"),
            "bonus": s.get("bonus"),
            "deductions": s.get("deductions"),
            "totalMonthly": s.get("totalMonthly")
        })
    return {"salaries": result}