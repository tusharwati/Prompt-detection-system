from flask import Blueprint
from controllers.hr_controller import (
    add_employee, get_employees, get_stats,
    add_attendance, get_attendance,
    set_leave_balance, get_leave_details,
    set_salary, get_salary_details,
    add_note, get_notes, delete_note,
    upload_document, get_documents, delete_document
)

hr_bp = Blueprint("hr", __name__)

hr_bp.route("/add-employee", methods=["POST"])(add_employee)
hr_bp.route("/employees", methods=["GET"])(get_employees)
hr_bp.route("/stats", methods=["GET"])(get_stats)
hr_bp.route("/attendance", methods=["POST"])(add_attendance)
hr_bp.route("/attendance", methods=["GET"])(get_attendance)
hr_bp.route("/leave/set-balance", methods=["POST"])(set_leave_balance)
hr_bp.route("/leave/details", methods=["GET"])(get_leave_details)
hr_bp.route("/salary/set", methods=["POST"])(set_salary)
hr_bp.route("/salary/details", methods=["GET"])(get_salary_details)
hr_bp.route("/notes", methods=["POST"])(add_note)
hr_bp.route("/notes", methods=["GET"])(get_notes)
hr_bp.route("/notes/<note_id>", methods=["DELETE"])(delete_note)
hr_bp.route("/documents", methods=["POST"])(upload_document)
hr_bp.route("/documents", methods=["GET"])(get_documents)
hr_bp.route("/documents/<doc_id>", methods=["DELETE"])(delete_document)