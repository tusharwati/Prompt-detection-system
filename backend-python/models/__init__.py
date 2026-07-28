from pymongo import ASCENDING, DESCENDING
from config.db import get_db
from datetime import datetime
from bson.objectid import ObjectId

# Get database reference
def get_users_collection():
    db = get_db()
    return db["users"]

def get_attendance_collection():
    db = get_db()
    return db["attendances"]

def get_leave_collection():
    db = get_db()
    return db["leaves"]

def get_salary_collection():
    db = get_db()
    return db["salaries"]

def get_notes_collection():
    db = get_db()
    return db["notes"]

def get_documents_collection():
    db = get_db()
    return db["documents"]

# ✅ USER MODEL
class User:
    @staticmethod
    def create(name, username, password, role="employee", salary=0):
        """Create new user"""
        users = get_users_collection()
        user = {
            "name": name,
            "username": username,
            "password": password,
            "role": role,
            "salary": salary,
            "createdAt": datetime.utcnow(),
        }
        result = users.insert_one(user)
        user["_id"] = result.inserted_id
        return user

    @staticmethod
    def find_by_username(username):
        """Find user by username"""
        users = get_users_collection()
        return users.find_one({"username": username})

    @staticmethod
    def find_by_id(user_id):
        """Find user by ID"""
        users = get_users_collection()
        return users.find_one({"_id": ObjectId(user_id)})

    @staticmethod
    def find_by_role(role):
        """Find all users by role"""
        users = get_users_collection()
        return list(users.find({"role": role}))

# ✅ ATTENDANCE MODEL
class Attendance:
    @staticmethod
    def create(employee_id, date, status="present"):
        """Record attendance"""
        attendance = get_attendance_collection()
        record = {
            "employeeId": ObjectId(employee_id),
            "date": date,
            "status": status,
            "markedAt": datetime.utcnow(),
            "createdAt": datetime.utcnow(),
        }
        result = attendance.insert_one(record)
        record["_id"] = result.inserted_id
        return record

    @staticmethod
    def find_by_employee(employee_id):
        """Get all attendance records for employee"""
        attendance = get_attendance_collection()
        return list(attendance.find({"employeeId": ObjectId(employee_id)}))

    @staticmethod
    def find_by_employee_and_date(employee_id, date):
        """Find attendance for specific date"""
        attendance = get_attendance_collection()
        return attendance.find_one({"employeeId": ObjectId(employee_id), "date": date})

# ✅ LEAVE MODEL
class Leave:
    @staticmethod
    def create(employee_id, yearly_balance=20):
        """Create leave record"""
        leaves = get_leave_collection()
        leave = {
            "employeeId": ObjectId(employee_id),
            "yearlyBalance": yearly_balance,
            "usedLeaves": 0,
            "year": datetime.utcnow().year,
            "leaveRequests": [],
            "createdAt": datetime.utcnow(),
        }
        result = leaves.insert_one(leave)
        leave["_id"] = result.inserted_id
        return leave

    @staticmethod
    def find_by_employee(employee_id):
        """Get leave info for employee"""
        leaves = get_leave_collection()
        return leaves.find_one({"employeeId": ObjectId(employee_id)})

    @staticmethod
    def update_balance(employee_id, yearly_balance):
        """Update yearly leave balance"""
        leaves = get_leave_collection()
        return leaves.update_one(
            {"employeeId": ObjectId(employee_id)},
            {"$set": {"yearlyBalance": yearly_balance}}
        )

# ✅ SALARY MODEL
class Salary:
    @staticmethod
    def create(employee_id, basic=0, bonus=0, deductions=0):
        """Create salary record"""
        salaries = get_salary_collection()
        total_monthly = basic + bonus - deductions
        salary = {
            "employeeId": ObjectId(employee_id),
            "basic": basic,
            "bonus": bonus,
            "deductions": deductions,
            "totalMonthly": total_monthly,
            "updatedAt": datetime.utcnow(),
            "createdAt": datetime.utcnow(),
        }
        result = salaries.insert_one(salary)
        salary["_id"] = result.inserted_id
        return salary

    @staticmethod
    def find_by_employee(employee_id):
        """Get salary info for employee"""
        salaries = get_salary_collection()
        return salaries.find_one({"employeeId": ObjectId(employee_id)})

    @staticmethod
    def update(employee_id, basic=None, bonus=None, deductions=None):
        """Update salary"""
        salaries = get_salary_collection()
        update_data = {}
        
        if basic is not None:
            update_data["basic"] = basic
        if bonus is not None:
            update_data["bonus"] = bonus
        if deductions is not None:
            update_data["deductions"] = deductions
        
        # Recalculate total
        salary = salaries.find_one({"employeeId": ObjectId(employee_id)})
        if salary:
            b = basic if basic is not None else salary.get("basic", 0)
            bo = bonus if bonus is not None else salary.get("bonus", 0)
            d = deductions if deductions is not None else salary.get("deductions", 0)
            update_data["totalMonthly"] = b + bo - d
            update_data["updatedAt"] = datetime.utcnow()
        
        return salaries.update_one(
            {"employeeId": ObjectId(employee_id)},
            {"$set": update_data}
        )

# ✅ NOTE MODEL
class Note:
    @staticmethod
    def create(title, content, category="general", created_by=None):
        """Create note"""
        notes = get_notes_collection()
        note = {
            "title": title,
            "content": content,
            "category": category,
            "createdBy": ObjectId(created_by) if created_by else None,
            "createdAt": datetime.utcnow(),
        }
        result = notes.insert_one(note)
        note["_id"] = result.inserted_id
        return note

    @staticmethod
    def find_all():
        """Get all notes"""
        notes = get_notes_collection()
        return list(notes.find())

    @staticmethod
    def delete(note_id):
        """Delete note"""
        notes = get_notes_collection()
        return notes.delete_one({"_id": ObjectId(note_id)})

# ✅ DOCUMENT MODEL
class Document:
    @staticmethod
    def create(title, file_name, file_size, file_type, uploaded_by=None):
        """Upload document"""
        documents = get_documents_collection()
        doc = {
            "title": title,
            "fileName": file_name,
            "fileSize": file_size,
            "fileType": file_type,
            "uploadedBy": ObjectId(uploaded_by) if uploaded_by else None,
            "uploadedAt": datetime.utcnow(),
            "createdAt": datetime.utcnow(),
        }
        result = documents.insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @staticmethod
    def find_all():
        """Get all documents"""
        documents = get_documents_collection()
        return list(documents.find())

    @staticmethod
    def delete(doc_id):
        """Delete document"""
        documents = get_documents_collection()
        return documents.delete_one({"_id": ObjectId(doc_id)})
